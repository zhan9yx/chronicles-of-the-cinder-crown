/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/at2_04_shop_furn_pawnbroker_high_desk.js
 * AT2-04 Seat 6 Standalone Atomic Furnishing Module:
 * `c8_shop_furn_pawnbroker_high_desk` - 当铺高脚验当柜桌 (Pawnbroker Elevated Appraisal Counter).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: elevated dark-walnut pawnbroker appraisal desk resting flush on
 *     Y = 0 with forged-iron floor ferrules, brass-clad rear footrest crossbar, lower iron-bound
 *     locked pledge safe (`door_pledge_safe`), right under-desk pawn-ticket drawer bank
 *     (`drawer_pawn_tickets`), sloped left writing lectern with hinged secret-compartment lid
 *     (`lid_desk_compartment`), bare right appraisal inspection deck, three-sided low brass
 *     gallery rail, and front customer-facing anti-theft wrought-iron grate balustrade with an
 *     unobstructed central pledge pass-through wicket.
 *  2. Strictly zero baked pickupable goods (no baked pawn tickets, jewelry, coin pouches,
 *     magnifiers, abacuses, antique vessels, or ledger books); all trade items, tools, and
 *     records bind dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 12`,
 *     flush floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_pawnbroker_high_desk';

const VS = 0.016; // 16mm fine cabinetmaking grain
const DIM_X = 112; // 1.792m width
const DIM_Y = 98; // 1.568m height
const DIM_Z = 60; // 0.96m depth

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +(62 * VS).toFixed(4); // 0.992m main appraisal desk surface

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'lid_desk_compartment_hinge',
    kind: 'hinged_sloped_desk_lid',
    node: 'lid_desk_compartment',
    pivotMeters: [toLocalX(37), toLocalY(66), toLocalZ(35)],
    axis: 'x',
    swingDeg: 75,
  }),
  Object.freeze({
    id: 'door_pledge_safe_hinge',
    kind: 'iron_bound_pledge_safe_door',
    node: 'door_pledge_safe',
    pivotMeters: [toLocalX(16), toLocalY(33), toLocalZ(14)],
    axis: 'y',
    swingDeg: 100,
  }),
  Object.freeze({
    id: 'drawer_pawn_tickets_slide',
    kind: 'sliding_ticket_drawer',
    node: 'drawer_pawn_tickets',
    pivotMeters: [toLocalX(78), toLocalY(48), toLocalZ(14)],
    axis: 'z',
    travelMeters: 0.24,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '当铺高脚验当柜桌',
  nameEn: 'Pawnbroker Elevated Appraisal Counter',
  lore: '深胡桃木高脚验当柜桌配三面低矮黄铜围栏与前侧锻铁防盗隔断低栏，桌面左侧设带可翻起暗格的斜坡书写台面，右侧保留平整验当台，下方嵌挂锁铁箍典当金柜、票据抽屉与黄铜踏脚横档，静待鉴宝估价与典当交易。',
  category: 'furnishing',
  domain: 'premises',
  functionalSlotType: 'counter',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 1,
  heightM: 1.44,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'premises',
    'furnishing',
    'pawnbroker',
    'counter',
    'high_counter',
    'atomic_host',
    'at2_04',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 12,
    capacityKg: 60,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'lid_desk_compartment',
      kind: 'hinge',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 75]),
      pivot: Object.freeze([toLocalX(37), toLocalY(66), toLocalZ(35)]),
    }),
    Object.freeze({
      node: 'door_pledge_safe',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 100]),
      pivot: Object.freeze([toLocalX(16), toLocalY(33), toLocalZ(14)]),
    }),
    Object.freeze({
      node: 'drawer_pawn_tickets',
      kind: 'slide',
      axis: Object.freeze([0, 0, -1]),
      rangeM: Object.freeze([0, 0.24]),
      pivot: Object.freeze([toLocalX(78), toLocalY(48), toLocalZ(14)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_customer_pawn_front',
      actionId: 'pawn_item_at_counter',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.64 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.1 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_appraiser_desk_rear',
      actionId: 'appraise_pledged_item',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -0.62 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -1.1 }) }),
      yawRad: 0.0,
    }),
    Object.freeze({
      id: 'sock_desk_lid_compartment',
      actionId: 'open_desk_compartment',
      part: 'lid_desk_compartment',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(37), y: 0.0, z: -0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(37), y: 0.0, z: -0.62 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(37), y: 0.0, z: -1.1 }) }),
      yawRad: 0.0,
    }),
    Object.freeze({
      id: 'sock_pledge_safe_door',
      actionId: 'open_pledge_safe',
      part: 'door_pledge_safe',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: 0.0, z: -0.98 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: 0.0, z: -0.66 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: 0.0, z: -1.12 }) }),
      yawRad: 0.0,
    }),
    Object.freeze({
      id: 'sock_ticket_drawer_rear',
      actionId: 'open_pawn_ticket_drawer',
      part: 'drawer_pawn_tickets',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(78), y: 0.0, z: -0.98 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(78), y: 0.0, z: -0.66 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(78), y: 0.0, z: -1.12 }) }),
      yawRad: 0.0,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'counter_pawn_exchange',
      kind: 'counter',
      socket: 'sock_customer_pawn_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, toLocalZ(44)]),
    }),
    Object.freeze({
      id: 'station_pawn_appraisal',
      kind: 'station',
      socket: 'sock_appraiser_desk_rear',
      at: Object.freeze([0.0, SURFACE_TOP_Y, toLocalZ(28)]),
      domain: 'appraisal',
    }),
    Object.freeze({
      id: 'text_pawn_rate_ledger',
      kind: 'text',
      socket: 'sock_customer_pawn_front',
      at: Object.freeze([0.0, toLocalY(82), toLocalZ(47)]),
    }),
    Object.freeze({
      id: 'surface_appraisal_pad',
      kind: 'surface',
      socket: 'sock_appraiser_desk_rear',
      at: Object.freeze([toLocalX(78), SURFACE_TOP_Y, toLocalZ(28)]),
      clearanceM: Object.freeze([0.54, 0.42, 0.44]),
      accepts: Object.freeze(['jewelry', 'antique', 'coin_pouch', 'magnifying_glass', 'ledger_book', 'pawn_ticket']),
    }),
    Object.freeze({
      id: 'display_wicket_pass_tray',
      kind: 'display',
      socket: 'sock_customer_pawn_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, toLocalZ(40)]),
      clearanceM: Object.freeze([0.48, 0.34, 0.28]),
      accepts: Object.freeze(['jewelry', 'antique', 'coin_pouch', 'weapon_small', 'curio']),
    }),
    Object.freeze({
      id: 'storage_desk_secret_compartment',
      kind: 'storage',
      socket: 'sock_desk_lid_compartment',
      node: 'lid_desk_compartment',
      at: Object.freeze([toLocalX(37), toLocalY(60), toLocalZ(25)]),
      slots: 4,
      accepts: Object.freeze(['pawn_ticket', 'ledger_book', 'coin_pouch', 'magnifying_glass', 'wax_seal']),
    }),
    Object.freeze({
      id: 'storage_pledge_safe',
      kind: 'storage',
      socket: 'sock_pledge_safe_door',
      node: 'door_pledge_safe',
      at: Object.freeze([toLocalX(34), toLocalY(33), toLocalZ(29)]),
      slots: 6,
      accepts: Object.freeze(['jewelry', 'antique', 'coin_pouch', 'gemstone', 'deed_scroll']),
    }),
    Object.freeze({
      id: 'storage_ticket_drawer',
      kind: 'storage',
      socket: 'sock_ticket_drawer_rear',
      node: 'drawer_pawn_tickets',
      at: Object.freeze([toLocalX(78), toLocalY(48), toLocalZ(29)]),
      slots: 2,
      accepts: Object.freeze(['pawn_ticket', 'quill_pen', 'ink_bottle', 'wax_seal']),
    }),
  ]),
});

function createPalette() {
  return {
    walnutDark: paint('timber', 0x382419),
    walnutMain: paint('timber', 0x5c3c28),
    walnutLight: paint('timber', 0x855a3d),
    plumVelvet: paint('timber', 0x5c2e46),
    wroughtIron: paint('metal', 0x282a30),
    brassBright: paint('metal', 0xd6a646),
    bronzeAged: paint('metal', 0x997332),
  };
}

function buildHighDeskCarcassAndSafe(g, P) {
  // 1. Four tall sturdy dark-walnut desk legs resting flush on Y = 0 (y = 0..57)
  for (const lx of [10, 96]) {
    for (const lz of [13, 42]) {
      g.box(lx, 0, lz, lx + 5, 57, lz + 5, P.walnutDark);
      // Forged-iron floor-protector ferrule (y = 0..2) & brass ankle band (y = 3)
      g.box(lx, 0, lz, lx + 5, 2, lz + 5, P.wroughtIron, MAT_METAL);
      g.box(lx, 3, lz, lx + 5, 3, lz + 5, P.brassBright, MAT_METAL);
    }
    // Side stretcher rails & raised side panel walls
    g.box(lx + 1, 13, 18, lx + 4, 16, 42, P.walnutDark);
    g.box(lx + 1, 16, 18, lx + 3, 56, 42, P.walnutMain);
  }

  // Brass-clad rear appraiser footrest crossbar spanning legroom alcove (z = 16..18, y = 13..15)
  g.box(15, 13, 16, 96, 15, 18, P.walnutDark);
  g.box(52, 15, 16, 95, 15, 18, P.brassBright, MAT_METAL);

  // Customer-facing solid front wall (+Z = 44..47, y = 8..57) with recessed panels & anti-climb studs
  g.box(15, 8, 44, 96, 57, 46, P.walnutMain);
  for (const px of [19, 44, 69]) {
    g.box(px, 14, 46, px + 21, 51, 47, P.walnutLight);
    g.box(px + 2, 16, 47, px + 19, 49, 47, P.walnutDark);
  }
  for (const ix of [15, 41, 66, 94]) {
    g.box(ix, 8, 46, ix + 2, 57, 47, P.wroughtIron, MAT_METAL);
    for (let sy = 14; sy <= 52; sy += 12) {
      g.box(ix + 1, sy, 48, ix + 1, sy + 1, 48, P.brassBright, MAT_METAL);
    }
  }

  // 2. Lower Left Iron-Bound Locked Pledge Safe (`door_pledge_safe`, x = 15..51, y = 12..56, z = 14..44)
  g.box(15, 12, 14, 51, 56, 44, P.walnutDark);
  g.clearBox(18, 15, 18, 48, 53, 41); // empty interior strongbox cavity
  // Rear-facing armored safe door (`z = 14..15`) with iron cross-straps, brass lockplate & handle
  g.box(17, 14, 14, 49, 54, 15, P.wroughtIron, MAT_METAL);
  g.box(20, 17, 14, 46, 51, 14, P.walnutMain);
  g.box(17, 24, 13, 49, 26, 14, P.wroughtIron, MAT_METAL);
  g.box(17, 42, 13, 49, 44, 14, P.wroughtIron, MAT_METAL);
  g.box(41, 31, 12, 46, 38, 14, P.brassBright, MAT_METAL); // brass keyhole escutcheon & lock handle

  // 3. Right Under-Desk Pawn-Ticket Drawer Bank (`drawer_pawn_tickets`, x = 60..95, y = 40..56, z = 14..44)
  g.box(60, 39, 14, 95, 40, 44, P.walnutDark);
  g.box(60, 40, 14, 62, 56, 44, P.walnutDark);
  // Two stacked walnut drawer fronts facing rear (-Z) with brass cup pulls
  for (const [dy0, dy1] of [[41, 47], [49, 55]]) {
    g.box(63, dy0, 14, 94, dy1, 16, P.walnutLight);
    g.box(75, dy0 + 2, 13, 82, dy0 + 4, 14, P.brassBright, MAT_METAL);
  }
}

function buildSlopedTopBrassGalleryAndIronGrate(g, P) {
  // 1. Thick Overhanging Walnut Counter Deck (x = 8..103, y = 57..61 -> surfaceTopY = 0.992m, z = 11..49)
  g.box(8, 57, 11, 103, 61, 49, P.walnutDark);
  g.box(10, 61, 13, 101, 61, 47, P.walnutLight);

  // Sloped Left Writing Lectern & Hinged Secret-Compartment Lid (`lid_desk_compartment`, x = 16..57, z = 15..36)
  // Strictly empty interior & bare sloped surface (ZERO baked ledger/tickets/magnifier!)
  for (let dz = 0; dz <= 20; dz += 1) {
    const gz = 15 + dz;
    const slopeH = Math.round((dz / 20) * 5);
    g.box(16, 62, gz, 57, 62 + slopeH, gz, P.walnutMain);
    if (dz >= 2 && dz <= 18) {
      g.box(19, 62 + slopeH, gz, 54, 62 + slopeH, gz, P.plumVelvet); // bare plum-baize writing blotter
    }
  }
  // Twin brass lid hinges along top ridge & front brass lift-tab
  g.box(22, 67, 34, 26, 67, 36, P.brassBright, MAT_METAL);
  g.box(47, 67, 34, 51, 67, 36, P.brassBright, MAT_METAL);
  g.box(34, 62, 14, 39, 63, 15, P.brassBright, MAT_METAL);

  // Right-Side Bare Appraisal Inspection Tray Pad (x = 62..95, z = 16..40, y = 62)
  g.box(62, 62, 16, 95, 62, 40, P.walnutDark);
  g.box(64, 62, 18, 93, 62, 38, P.plumVelvet); // clean bare inspection baize

  // 2. Three-Sided Low Forged-Brass Gallery Rail (y = 62..69) wrapping West, East & Front-Flanking edges
  const railY = 68;
  // West gallery rail (x = 10..11, z = 14..45)
  g.box(10, railY, 14, 11, railY + 1, 45, P.brassBright, MAT_METAL);
  for (let pz = 14; pz <= 44; pz += 6) {
    g.box(10, 62, pz, 11, railY, pz + 1, P.bronzeAged, MAT_METAL);
  }
  // East gallery rail (x = 100..101, z = 14..45)
  g.box(100, railY, 14, 101, railY + 1, 45, P.brassBright, MAT_METAL);
  for (let pz = 14; pz <= 44; pz += 6) {
    g.box(100, 62, pz, 101, railY, pz + 1, P.bronzeAged, MAT_METAL);
  }

  // 3. Front Anti-Theft Wrought-Iron Grate Low Screen (+Z = 45..47, y = 62..88) with Central Pass Wicket
  // Four sturdy corner & wicket posts
  for (const px of [10, 39, 71, 99]) {
    g.box(px, 62, 45, px + 2, 86, 47, P.walnutDark);
    g.box(px, 87, 45, px + 2, 89, 47, P.brassBright, MAT_METAL); // brass post finial
  }
  // Left & Right iron security picket grates (x = 13..38 and x = 74..98, y = 62..84)
  for (const [gx0, gx1] of [[13, 38], [74, 98]]) {
    g.box(gx0, 82, 45, gx1, 84, 47, P.wroughtIron, MAT_METAL);
    g.box(gx0, 72, 46, gx1, 73, 46, P.wroughtIron, MAT_METAL);
    for (let bx = gx0 + 2; bx <= gx1 - 2; bx += 5) {
      g.box(bx, 62, 46, bx, 82, 46, P.wroughtIron, MAT_METAL);
      g.box(bx, 85, 46, bx, 86, 46, P.brassBright, MAT_METAL);
    }
  }
  // Central pass-through wicket header architrave leaving y = 62..79 completely open for passing pledges
  g.box(42, 80, 45, 70, 85, 47, P.walnutMain);
  g.box(46, 81, 47, 66, 84, 48, P.brassBright, MAT_METAL); // engraved pawnbroker rate plaque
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
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();

  buildHighDeskCarcassAndSafe(g, P);
  buildSlopedTopBrassGalleryAndIronGrate(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;

  return handle;
}
