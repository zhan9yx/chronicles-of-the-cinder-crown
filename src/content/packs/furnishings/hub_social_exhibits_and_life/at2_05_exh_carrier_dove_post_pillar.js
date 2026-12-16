/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/at2_05_exh_carrier_dove_post_pillar.js
 * AT2-05 Seat 9 Standalone Atomic Furnishing Module:
 * `c9_exh_carrier_dove_post_pillar` - 信鸽驿站立柱 (Carrier-Dove Postbox Pillar).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: stepped octagonal dressed-bluestone masonry pedestal resting
 *     flush on Y = 0, chamfered deep-oak copper-banded central postal pillar, mid-height locked
 *     timber-and-verdigris postbox (`door_postbox_front`) with twin brass rain-shielded letter
 *     slots and embossed postal-horn emblem, East-side empty fold-down letter writing shelf
 *     (`leaf_writing_shelf`), West-side engraved brass postal route plaque, and an upper pitched
 *     patinated-bronze dovecote loft featuring 4 hollow nesting cubbies, louvered ventilation
 *     windows, and bare projecting landing perch rods.
 *  2. Strictly zero baked pickupable goods or live birds (no baked letters, scrolls, wax seals,
 *     quill pens, or sculpted carrier doves); all dispatches, writing gear, and perches bind
 *     dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 10`,
 *     flush floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_carrier_dove_post_pillar';

const VS = 0.016; // 16mm street-furniture joinery grain
const DIM_X = 72; // 1.152m width
const DIM_Y = 142; // 2.272m height
const DIM_Z = 72; // 1.152m depth

const MAT_METAL = 'forged_metal';

const CX = 36;
const CZ = 34;
const SURFACE_TOP_Y = +(61 * VS).toFixed(4); // 0.976m fold-down letter writing shelf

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
    id: 'door_postbox_front_hinge',
    kind: 'locked_postbox_retrieval_door',
    node: 'door_postbox_front',
    pivotMeters: [toLocalX(CX - 11), toLocalY(62), toLocalZ(CZ + 17)],
    axis: 'y',
    swingDeg: 100,
  }),
  Object.freeze({
    id: 'leaf_writing_shelf_hinge',
    kind: 'fold_down_writing_board',
    node: 'leaf_writing_shelf',
    pivotMeters: [toLocalX(CX + 7), SURFACE_TOP_Y, toLocalZ(CZ)],
    axis: 'z',
    swingDeg: 90,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '信鸽驿站立柱',
  nameEn: 'Carrier-Dove Postbox Pillar',
  lore: '八角青石砌基座托起深木包铜信驿立柱，顶设多格尖顶木质鸽舍配空置栖木杆与百叶通风窗，中段装带锁投信木箱、东侧空置书信书写折板与西侧黄铜驿站路线铭牌，静待投递跨城信函与蓝图。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 1,
  footprintD: 1,
  heightM: 2.256,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishings',
    'hub_social',
    'postbox',
    'storage_chest',
    'carrier_dove',
    'atomic_host',
    'at2_05',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 10,
    capacityKg: 18,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'door_postbox_front',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 100]),
      pivot: Object.freeze([toLocalX(CX - 11), toLocalY(62), toLocalZ(CZ + 17)]),
    }),
    Object.freeze({
      node: 'leaf_writing_shelf',
      kind: 'hinge',
      axis: Object.freeze([0, 0, 1]),
      rangeDeg: Object.freeze([0, 90]),
      pivot: Object.freeze([toLocalX(CX + 7), SURFACE_TOP_Y, toLocalZ(CZ)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_postbox_front',
      actionId: 'dispatch_carrier_letter',
      part: 'door_postbox_front',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.66 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.1 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_dovecote_front',
      actionId: 'inspect_dovecote_perch',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.66 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.1 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_writing_shelf_east',
      actionId: 'compose_postal_letter',
      part: 'leaf_writing_shelf',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.88, y: 0.0, z: -0.032 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0.0, z: -0.032 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.02, y: 0.0, z: -0.032 }) }),
      yawRad: -Math.PI * 0.5,
    }),
    Object.freeze({
      id: 'sock_route_plaque_west',
      actionId: 'read_postal_routes',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.88, y: 0.0, z: -0.032 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.58, y: 0.0, z: -0.032 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -1.02, y: 0.0, z: -0.032 }) }),
      yawRad: Math.PI * 0.5,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage_outgoing_postbox',
      kind: 'storage',
      socket: 'sock_postbox_front',
      node: 'door_postbox_front',
      at: Object.freeze([0.0, toLocalY(66), toLocalZ(CZ + 12)]),
      slots: 6,
      accepts: Object.freeze(['sealed_letter', 'blueprint_scroll', 'parcel_packet', 'contract_folio']),
    }),
    Object.freeze({
      id: 'storage_incoming_parcel_cubby',
      kind: 'storage',
      socket: 'sock_postbox_front',
      node: 'door_postbox_front',
      at: Object.freeze([0.0, toLocalY(54), toLocalZ(CZ + 12)]),
      slots: 4,
      accepts: Object.freeze(['sealed_letter', 'blueprint_scroll', 'parcel_packet', 'wax_seal']),
    }),
    Object.freeze({
      id: 'surface_fold_writing_shelf',
      kind: 'surface',
      socket: 'sock_writing_shelf_east',
      node: 'leaf_writing_shelf',
      at: Object.freeze([toLocalX(CX + 15), SURFACE_TOP_Y, toLocalZ(CZ)]),
      clearanceM: Object.freeze([0.28, 0.34, 0.36]),
      accepts: Object.freeze(['sealed_letter', 'parchment_sheet', 'quill_pen', 'ink_bottle', 'wax_seal']),
    }),
    Object.freeze({
      id: 'display_dovecote_perch',
      kind: 'display',
      socket: 'sock_dovecote_front',
      at: Object.freeze([0.0, toLocalY(98), toLocalZ(CZ + 17)]),
      clearanceM: Object.freeze([0.36, 0.28, 0.22]),
      accepts: Object.freeze(['carrier_dove', 'message_capsule', 'small_prop']),
    }),
    Object.freeze({
      id: 'text_postal_route_plaque',
      kind: 'text',
      socket: 'sock_route_plaque_west',
      at: Object.freeze([toLocalX(CX - 9), toLocalY(66), toLocalZ(CZ)]),
    }),
  ]),
});

function createPalette() {
  return {
    stoneDark: paint('ashlar', 0x454954),
    stoneLight: paint('ashlar', 0x727885),
    oakDark: paint('timber', 0x4a3120),
    oakMain: paint('timber', 0x70492e),
    oakLight: paint('timber', 0x9c6c46),
    postGreen: paint('timber', 0x265c52),
    verdigrisRoof: paint('tile', 0x3d7368),
    copperBand: paint('metal', 0xb86e3b),
    brassBright: paint('metal', 0xe3b54b),
    bronzeAged: paint('metal', 0x996d33),
  };
}

function stampOctagonLayer(g, y0, y1, rad, col, mat) {
  const cut = Math.floor(rad * 1.42);
  for (let dz = -rad; dz <= rad; dz += 1) {
    for (let dx = -rad; dx <= rad; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) > cut) continue;
      g.box(CX + dx, y0, CZ + dz, CX + dx, y1, CZ + dz, col, mat);
    }
  }
}

function buildOctagonalBaseAndPostPillar(g, P) {
  // 1. Two-Tier Octagonal Dressed-Bluestone Masonry Pedestal resting flush on Y = 0 (y = 0..16)
  stampOctagonLayer(g, 0, 6, 26, P.stoneDark);
  stampOctagonLayer(g, 7, 13, 22, P.stoneLight);
  stampOctagonLayer(g, 14, 15, 18, P.stoneDark);
  // Forged-bronze pillar shoe collar anchored atop stone plinth (y = 16..18)
  g.box(CX - 8, 16, CZ - 8, CX + 8, 18, CZ + 8, P.bronzeAged, MAT_METAL);

  // 2. Heavy Deep-Oak Copper-Banded Central Pillar (y = 18..94)
  g.box(CX - 6, 18, CZ - 6, CX + 6, 94, CZ + 6, P.oakDark);
  // Chamfered lighter oak vertical ribs & riveted copper collar bands
  g.box(CX - 5, 19, CZ - 7, CX + 5, 93, CZ + 7, P.oakMain);
  g.box(CX - 7, 19, CZ - 5, CX + 7, 93, CZ + 5, P.oakMain);
  for (const by of [28, 44, 86]) {
    g.box(CX - 8, by, CZ - 8, CX + 8, by + 2, CZ + 8, P.copperBand, MAT_METAL);
    g.box(CX - 8, by + 1, CZ + 8, CX + 8, by + 1, CZ + 8, P.brassBright, MAT_METAL);
  }

  // 3. Mid-Height Locked Timber & Verdigris Postbox (`door_postbox_front`, y = 47..79, z = CZ+6..CZ+19)
  g.box(CX - 11, 47, CZ + 6, CX + 11, 76, CZ + 18, P.postGreen);
  // Sloped copper rain-hood cap atop postbox (y = 77..80)
  g.box(CX - 13, 77, CZ + 5, CX + 13, 78, CZ + 20, P.copperBand, MAT_METAL);
  g.box(CX - 12, 79, CZ + 5, CX + 12, 80, CZ + 18, P.bronzeAged, MAT_METAL);
  // Twin brass rain-shielded letter drop slots (y = 72..74)
  g.box(CX - 9, 72, CZ + 18, CX - 2, 74, CZ + 19, P.brassBright, MAT_METAL);
  g.box(CX + 2, 72, CZ + 18, CX + 9, 74, CZ + 19, P.brassBright, MAT_METAL);
  g.clearBox(CX - 8, 73, CZ + 18, CX - 3, 73, CZ + 19);
  g.clearBox(CX + 3, 73, CZ + 18, CX + 8, 73, CZ + 19);
  // Front hinged retrieval door trim, keyhole lockplate & embossed postal-horn emblem
  g.box(CX - 9, 50, CZ + 18, CX + 9, 68, CZ + 18, P.oakDark);
  g.box(CX - 8, 51, CZ + 18, CX + 8, 67, CZ + 18, P.postGreen);
  g.box(CX - 4, 57, CZ + 19, CX + 4, 61, CZ + 19, P.brassBright, MAT_METAL); // postal-horn badge
  g.box(CX + 6, 56, CZ + 19, CX + 8, 62, CZ + 20, P.brassBright, MAT_METAL); // keyhole lockplate

  // 4. East-Side Empty Fold-Down Writing Shelf (`leaf_writing_shelf`, x = CX+7..CX+22, y = 58..60 -> top 0.976m)
  // Strictly bare oak writing surface (ZERO baked letters, seals, or quills!)
  g.box(CX + 7, 58, CZ - 10, CX + 22, 60, CZ + 10, P.oakLight);
  g.box(CX + 21, 58, CZ - 10, CX + 22, 60, CZ + 10, P.brassBright, MAT_METAL); // front brass edge rail
  // Diagonal folding brass support brackets beneath writing leaf
  for (const bz of [CZ - 7, CZ + 7]) {
    for (let i = 0; i <= 9; i += 1) {
      g.box(CX + 8 + i, 48 + i, bz, CX + 9 + i, 49 + i, bz, P.bronzeAged, MAT_METAL);
    }
  }

  // 5. West-Side Engraved Brass Postal Route & Dispatch Schedule Plaque (x = CX-9..CX-7, y = 56..74)
  g.box(CX - 9, 56, CZ - 8, CX - 7, 74, CZ + 8, P.bronzeAged, MAT_METAL);
  g.box(CX - 10, 58, CZ - 6, CX - 9, 72, CZ + 6, P.brassBright, MAT_METAL);
}

function buildDovecoteLoftAndSpire(g, P) {
  // 1. Overhanging Timber Corbel Platform (y = 92..95)
  g.box(CX - 16, 92, CZ - 16, CX + 16, 95, CZ + 16, P.oakDark);
  g.box(CX - 14, 90, CZ - 14, CX + 14, 91, CZ + 14, P.oakMain);

  // 2. Multi-Compartment Wooden Dovecote Loft (y = 96..115) — STRICTLY ZERO BAKED DOVES!
  g.box(CX - 14, 96, CZ - 14, CX + 14, 115, CZ + 14, P.oakLight);
  // Corner dark-oak timber framing posts & eave molding
  for (const dx of [-14, 12]) {
    for (const dz of [-14, 12]) {
      g.box(CX + dx, 96, CZ + dz, CX + dx + 2, 115, CZ + dz + 2, P.oakDark);
    }
  }
  // 4 Recessed Arched Pigeon Nesting Cubbies (North, South, East, West) + Empty Landing Perch Rods
  g.clearBox(CX - 5, 97, CZ + 9, CX + 5, 107, CZ + 15); // South cubby
  g.clearBox(CX - 5, 97, CZ - 15, CX + 5, 107, CZ - 9); // North cubby
  g.clearBox(CX + 9, 97, CZ - 5, CX + 15, 107, CZ + 5); // East cubby
  g.clearBox(CX - 15, 97, CZ - 5, CX - 9, 107, CZ + 5); // West cubby

  // Projecting bare timber landing sills & empty round perch rods on all 4 sides
  g.box(CX - 9, 95, CZ + 14, CX + 9, 96, CZ + 20, P.oakMain);
  g.box(CX - 9, 95, CZ - 20, CX + 9, 96, CZ - 14, P.oakMain);
  g.box(CX + 14, 95, CZ - 9, CX + 20, 96, CZ + 9, P.oakMain);
  g.box(CX - 20, 95, CZ - 9, CX - 14, 96, CZ + 9, P.oakMain);
  // Upper slatted louver ventilation bands (y = 110..113)
  for (const ly of [110, 112]) {
    g.box(CX - 10, ly, CZ + 14, CX + 10, ly, CZ + 14, P.oakDark);
    g.box(CX - 10, ly, CZ - 14, CX + 10, ly, CZ - 14, P.oakDark);
    g.box(CX + 14, ly, CZ - 10, CX + 14, ly, CZ + 10, P.oakDark);
    g.box(CX - 14, ly, CZ - 10, CX - 14, ly, CZ + 10, P.oakDark);
  }

  // 3. Steep Pyramidal Patinated-Bronze Spire Roof & Gilded Brass Finial (y = 116..140)
  for (let dy = 0; dy <= 18; dy += 1) {
    const r = Math.max(2, 18 - Math.floor(dy * 0.88));
    const col = dy <= 1 ? P.oakDark : P.verdigrisRoof;
    g.box(CX - r, 116 + dy, CZ - r, CX + r, 116 + dy, CZ + r, col);
    // Copper corner hip ribs
    if (dy > 1 && r >= 3) {
      g.box(CX - r, 116 + dy, CZ - r, CX - r + 1, 116 + dy, CZ - r + 1, P.copperBand, MAT_METAL);
      g.box(CX + r - 1, 116 + dy, CZ - r, CX + r, 116 + dy, CZ - r + 1, P.copperBand, MAT_METAL);
      g.box(CX - r, 116 + dy, CZ + r - 1, CX - r + 1, 116 + dy, CZ + r, P.copperBand, MAT_METAL);
      g.box(CX + r - 1, 116 + dy, CZ + r - 1, CX + r, 116 + dy, CZ + r, P.copperBand, MAT_METAL);
    }
  }
  // Gilded brass finial & miniature postal compass vane (y = 135..140)
  g.box(CX - 1, 135, CZ - 1, CX + 1, 140, CZ + 1, P.brassBright, MAT_METAL);
  g.box(CX - 5, 138, CZ, CX + 5, 138, CZ, P.brassBright, MAT_METAL);
  g.box(CX, 138, CZ - 5, CX, 138, CZ + 5, P.brassBright, MAT_METAL);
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

  buildOctagonalBaseAndPostPillar(g, P);
  buildDovecoteLoftAndSpire(g, P);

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
