/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/at2_07_veh_inland_flatbottom_grainbarge.js
 * AT2-07 Seat 4 Standalone Atomic Vehicle/Vessel Module:
 * `c11_veh_inland_flatbottom_grainbarge` - 内河平底运粮驳船 (Inland Flat-Bottom Grain Barge).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host vessel structure only: wide flat-bottomed cedar and canal-pine river barge hull
 *     resting strictly flush on Y = 0 with pitch-sealed keel strakes, deep recessed 3-bay divided
 *     empty bulk-grain cargo hold with raised oak hatch coaming and stowed wooden hatch cover
 *     panel (`hatch_cover_panel`), bow foredeck with twin forged-iron mooring bollards, gunwale
 *     empty iron oar crutches and hemp-rope anti-collision fenders, low arched-roof wooden stern
 *     cabin shell, helmsman bench, and stern transom rudder with pivoting long oak tiller bar
 *     (`rudder_tiller_arm`).
 *  2. Strictly zero baked pickupable goods (no baked grain sacks, flour barrels, fishing nets,
 *     lanterns, or oars) and strictly zero baked water voxels; all bulk grain cargo, crew stores,
 *     oars, seating, and rudder steering bind dynamically via `atomicSpec`.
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

export const entryId = 'c11_veh_inland_flatbottom_grainbarge';

const VS = 0.032; // 32mm sturdy river-barge cedar & canal-pine planking
const DIM_X = 68; // 2.176m beam
const DIM_Y = 54; // 1.728m height
const DIM_Z = 152; // 4.864m hull length
const CX = 34;

const MAT_METAL = 'forged_metal';

const DECK_Y = 18;
const SURFACE_TOP_Y = +((DECK_Y + 1) * VS).toFixed(4); // 0.608m fore/aft deck height
const SEAT_TOP_Y = +((26 + 1) * VS).toFixed(4); // 0.864m stern helmsman bench top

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
    id: 'barge_rudder_tiller_pivot',
    kind: 'steering_tiller_rudder',
    node: 'rudder_tiller_arm',
    pivotMeters: [0.0, toLocalY(28), toLocalZ(10)],
    axis: 'y',
    swingDeg: 42,
  }),
  Object.freeze({
    id: 'barge_hatch_cover_hinge',
    kind: 'cargo_hatch_panel',
    node: 'hatch_cover_panel',
    pivotMeters: [0.0, toLocalY(21), toLocalZ(118)],
    axis: 'x',
    swingDeg: 95,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '内河平底运粮驳船',
  nameEn: 'Inland Flat-Bottom Grain Barge',
  category: 'vessel',
  subCategory: 'barge_and_pleasureboat',
  functionalSlotType: 'cargo_vessel',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 5,
  heightM: +(46 * VS).toFixed(3),
  hullLengthM: 4.48,
  beamWidthM: 1.79,
  cruiseSpeedMps: 3.8,
  propulsionRigType: 'oar_skiff',
  actionId: 'pilot_grain_barge',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 2,
    displaySlotCapacity: 3,
    storageSlotCapacity: 12,
    customerSeatCapacity: 1,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 1,
    provenanceEligible: false,
    familyId: 'fam_c11_inland_rivercraft',
    variantId: 'var_flatbottom_grainbarge_atomic',
    appearanceSignature: 'flatbottom_cedar_grain_barge_divided_empty_hold_stern_cabin_tiller',
    biomeTags: Object.freeze(['inland_canal', 'river_gorge']),
    cultureTags: Object.freeze(['kingdom_morningstar', 'kingdom_greyharbor_south']),
    interactionPurpose: 'river_bulk_grain_transport',
  }),
  palette: Object.freeze({
    keelDark: 0x3b261a,
    hullLower: 0x4f3220,
    hullMain: 0x6e4830,
    hullAlt: 0x82583c,
    deckPlank: 0xa16b47,
    cabinWood: 0x5c3a21,
    ropeHemp: 0xc9963b,
    metalDark: 0x333a45,
    brass: 0xd99b26,
  }),
  tags: Object.freeze(['c11', 'vehicle', 'rivercraft', 'grain_barge', 'logistics', 'atomic_v2']),
});

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function makeTransform(socketId, x, y, z, yawRad = 0) {
  const half = yawRad * 0.5;
  const sinH = round4(Math.sin(half));
  const cosH = round4(Math.cos(half));
  const cosY = round4(Math.cos(yawRad));
  const sinY = round4(Math.sin(yawRad));
  const px = round4(x);
  const py = round4(y);
  const pz = round4(z);
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: Math.abs(yawRad) < 1e-6
      ? IDENTITY_QUAT
      : Object.freeze({ x: 0, y: sinH, z: 0, w: cosH }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosY, 0, -sinY, 0,
      0, 1, 0, 0,
      sinY, 0, cosY, 0,
      px, py, pz, 1,
    ]),
  });
}

function makeSocket(id, role, actionId, approachPos, contactPos, exitPos, yawRad, isSeat = false, part = null) {
  const base = {
    id,
    socketRole: role,
    entityId: entryId,
    floorId: 0,
    actionId,
    approachLocal: makeTransform(`${id}_approach`, approachPos[0], approachPos[1], approachPos[2], yawRad),
    contactLocal: makeTransform(`${id}_contact`, contactPos[0], contactPos[1], contactPos[2], yawRad),
    exitLocal: makeTransform(`${id}_exit`, exitPos[0], exitPos[1], exitPos[2], yawRad),
    actorAnchor: isSeat ? 'pelvis' : 'feet',
    approachRadius: 0.78,
    facingTolerance: 0.4,
    alignDuration: 0.24,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  };
  if (part) base.part = part;
  return Object.freeze(base);
}

const SOCK_HELM = `sock_${entryId}_helm`;
const SOCK_SEAT = `sock_${entryId}_seat`;
const SOCK_CARGO_PORT = `sock_${entryId}_cargo_port`;
const SOCK_CARGO_STBD = `sock_${entryId}_cargo_stbd`;
const SOCK_CABIN = `sock_${entryId}_cabin`;
const SOCK_BOW = `sock_${entryId}_bow`;

export const furnishingMeta = Object.freeze({
  id: entryId,
  functionalSlotType: 'cargo_vessel',
  surfaceTopY: SURFACE_TOP_Y,
  seatY: SEAT_TOP_Y,
  supportRects: Object.freeze([
    Object.freeze({ x: 0, z: toLocalZ(59), hx: 0.58, hz: 0.34 }),
    Object.freeze({ x: 0, z: toLocalZ(82), hx: 0.58, hz: 0.34 }),
    Object.freeze({ x: 0, z: toLocalZ(105), hx: 0.58, hz: 0.34 }),
    Object.freeze({ x: 0, z: toLocalZ(134), hx: 0.38, hz: 0.20 }),
  ]),
  storageProfile: Object.freeze({
    slots: 12,
    capacityKg: 600,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'rudder_tiller_arm',
      kind: 'rotary',
      axis: 'y',
      rangeDeg: Object.freeze([-42, 42]),
      defaultDeg: 0,
    }),
    Object.freeze({
      node: 'hatch_cover_panel',
      kind: 'hinge',
      axis: 'x',
      rangeDeg: Object.freeze([0, 95]),
      defaultDeg: 0,
    }),
  ]),
  interactionSockets: Object.freeze([
    makeSocket(
      SOCK_HELM,
      'vessel_helm',
      'steer_grain_barge',
      [0, SURFACE_TOP_Y, toLocalZ(19)],
      [0, SURFACE_TOP_Y, toLocalZ(16)],
      [toLocalX(CX - 32), 0, toLocalZ(18)],
      0,
      false,
      'rudder_tiller_arm'
    ),
    makeSocket(
      SOCK_SEAT,
      'helmsman_seat',
      'sit_barge_helmsman',
      [0, SURFACE_TOP_Y, toLocalZ(20)],
      [0, SEAT_TOP_Y, toLocalZ(18)],
      [toLocalX(CX - 32), 0, toLocalZ(20)],
      0,
      true
    ),
    makeSocket(
      SOCK_CARGO_PORT,
      'cargo_load_port',
      'load_barge_cargo_port',
      [toLocalX(CX - 32) - 0.45, 0, toLocalZ(78)],
      [toLocalX(CX - 28) - 0.22, 0, toLocalZ(78)],
      [toLocalX(CX - 32) - 0.55, 0, toLocalZ(78)],
      Math.PI * 0.5
    ),
    makeSocket(
      SOCK_CARGO_STBD,
      'cargo_load_stbd',
      'load_barge_cargo_stbd',
      [toLocalX(CX + 32) + 0.45, 0, toLocalZ(104)],
      [toLocalX(CX + 28) + 0.22, 0, toLocalZ(104)],
      [toLocalX(CX + 32) + 0.55, 0, toLocalZ(104)],
      -Math.PI * 0.5
    ),
    makeSocket(
      SOCK_CABIN,
      'stern_cabin_locker',
      'open_barge_cabin_locker',
      [0, SURFACE_TOP_Y, toLocalZ(20)],
      [0, SURFACE_TOP_Y, toLocalZ(23)],
      [toLocalX(CX - 32), 0, toLocalZ(24)],
      0
    ),
    makeSocket(
      SOCK_BOW,
      'bow_hatch_locker',
      'toggle_barge_hatch_cover',
      [0, SURFACE_TOP_Y, toLocalZ(132)],
      [0, SURFACE_TOP_Y, toLocalZ(126)],
      [toLocalX(CX + 32), 0, toLocalZ(130)],
      Math.PI,
      false,
      'hatch_cover_panel'
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cargo_hold_aft',
      kind: 'cargo',
      socket: SOCK_CARGO_PORT,
      at: Object.freeze([0, toLocalY(6), toLocalZ(59)]),
      accepts: Object.freeze(['grain_sack', 'crate', 'barrel', 'bale', 'timber_bundle', 'cargo_pack']),
      clearanceM: Object.freeze([1.18, 0.96, 0.68]),
    }),
    Object.freeze({
      id: 'cargo_hold_mid',
      kind: 'cargo',
      socket: SOCK_CARGO_PORT,
      at: Object.freeze([0, toLocalY(6), toLocalZ(82)]),
      accepts: Object.freeze(['grain_sack', 'crate', 'barrel', 'bale', 'timber_bundle', 'cargo_pack']),
      clearanceM: Object.freeze([1.18, 0.96, 0.68]),
    }),
    Object.freeze({
      id: 'cargo_hold_fore',
      kind: 'cargo',
      socket: SOCK_CARGO_STBD,
      at: Object.freeze([0, toLocalY(6), toLocalZ(105)]),
      accepts: Object.freeze(['grain_sack', 'crate', 'barrel', 'bale', 'timber_bundle', 'cargo_pack']),
      clearanceM: Object.freeze([1.18, 0.96, 0.68]),
    }),
    Object.freeze({
      id: 'storage_stern_cabin_locker',
      kind: 'storage',
      socket: SOCK_CABIN,
      at: Object.freeze([0, toLocalY(24), toLocalZ(33)]),
      accepts: Object.freeze(['grain_sack', 'provision_box', 'rope_coil', 'lantern', 'tool', 'ledger']),
      slots: 6,
    }),
    Object.freeze({
      id: 'storage_bow_hatch_locker',
      kind: 'storage',
      socket: SOCK_BOW,
      node: 'hatch_cover_panel',
      at: Object.freeze([0, toLocalY(20), toLocalZ(123)]),
      accepts: Object.freeze(['rope_coil', 'anchor', 'oar', 'fishing_net', 'lantern', 'tarp_roll']),
      slots: 6,
    }),
    Object.freeze({
      id: 'seat_helmsman_bench',
      kind: 'seat',
      socket: SOCK_SEAT,
      at: Object.freeze([0, SEAT_TOP_Y, toLocalZ(18)]),
    }),
    Object.freeze({
      id: 'control_rudder_tiller',
      kind: 'control',
      socket: SOCK_HELM,
      node: 'rudder_tiller_arm',
      at: Object.freeze([0, toLocalY(28), toLocalZ(16)]),
    }),
    Object.freeze({
      id: 'surface_foredeck_workpad',
      kind: 'surface',
      socket: SOCK_CARGO_STBD,
      at: Object.freeze([0, SURFACE_TOP_Y, toLocalZ(134)]),
      accepts: Object.freeze(['lantern', 'rope_coil', 'bucket', 'crate', 'manifest', 'small_prop']),
      clearanceM: Object.freeze([0.76, 0.48, 0.42]),
    }),
    Object.freeze({
      id: 'surface_gunwale_oar_rack',
      kind: 'surface',
      socket: SOCK_CARGO_PORT,
      at: Object.freeze([toLocalX(CX - 23), toLocalY(24), toLocalZ(82)]),
      accepts: Object.freeze(['oar', 'boat_hook', 'punting_pole', 'fishing_rod']),
      clearanceM: Object.freeze([0.22, 0.24, 1.80]),
    }),
  ]),
});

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
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

function hullHalfBeamAtZ(z) {
  if (z < 10 || z > 144) return 0;
  if (z < 28) {
    const t = (z - 10) / 18;
    return Math.round(18 + 8 * Math.sin(t * Math.PI * 0.5));
  }
  if (z > 122) {
    const t = (144 - z) / 22;
    return Math.round(16 + 10 * Math.sin(t * Math.PI * 0.5));
  }
  return 26;
}

function buildGrainBargeGeometry(g, lodLevel) {
  const keelDark = paint('timber', 0x3b261a);
  const hullLower = paint('timber', 0x4f3220);
  const hullMain = paint('timber', 0x6e4830);
  const hullAlt = paint('timber', 0x82583c);
  const deckPlank = paint('timber', 0xa16b47);
  const cabinWood = paint('timber', 0x5c3a21);
  const ropeHemp = paint('thatch', 0xc9963b);
  const ironDark = paint('metal', 0x333a45);
  const brass = paint('metal', 0xd99b26);

  // 1. Flat-bottomed cedar & canal-pine barge hull resting strictly flush on Y = 0 (z = 10..144)
  const zStep = lodLevel === 0 ? 1 : 2;
  for (let z = 10; z <= 144; z += zStep) {
    const zEnd = Math.min(144, z + zStep - 1);
    const hb = hullHalfBeamAtZ(z);
    if (hb <= 0) continue;
    const isHoldZ = z >= 48 && z <= 116;

    // Flat pitch-sealed bottom hull floor (y = 0..4, flush at Y = 0)
    const botHb = Math.max(8, hb - 2);
    g.box(CX - botHb, 0, z, CX + botHb, 2, zEnd, keelDark);
    g.box(CX - hb + 1, 3, z, CX + hb - 1, 4, zEnd, hullLower);

    // Lower hull sides & upper clinker strakes (y = 5..21)
    if (isHoldZ) {
      // Hollowed deep cargo hold: thick side hulls (3 voxels wide) + recessed hold floor planking at y = 5
      g.box(CX - hb + 3, 5, z, CX + hb - 3, 5, zEnd, deckPlank);
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? CX - hb : CX + hb - 3;
        const x1 = side < 0 ? CX - hb + 3 : CX + hb;
        g.box(x0, 5, z, x1, 11, zEnd, hullLower);
        g.box(x0, 12, z, x1, 18, zEnd, (z & 4) ? hullMain : hullAlt);
        // Gunwale cap & iron rub-rail strip
        g.box(x0, 19, z, x1, 21, zEnd, keelDark);
      }
      // Side walk gangways along outer hold perimeter (y = 18)
      g.box(CX - hb + 1, 18, z, CX - hb + 5, 18, zEnd, deckPlank);
      g.box(CX + hb - 5, 18, z, CX + hb - 1, 18, zEnd, deckPlank);
    } else {
      // Solid decked stern (z = 10..47) and bow (z = 117..144) buoyancy compartments
      g.box(CX - hb, 5, z, CX + hb, 11, zEnd, hullLower);
      g.box(CX - hb, 12, z, CX + hb, 17, zEnd, (z & 4) ? hullMain : hullAlt);
      g.box(CX - hb + 1, 18, z, CX + hb - 1, 18, zEnd, deckPlank);
      // Raised perimeter bulwark gunwale (y = 19..22)
      g.box(CX - hb, 19, z, CX - hb + 2, 22, zEnd, keelDark);
      g.box(CX + hb - 2, 19, z, CX + hb, 22, zEnd, keelDark);
    }
  }

  // Stern & bow transverse bulwark transoms
  g.box(CX - 18, 19, 10, CX + 18, 22, 12, keelDark);
  g.box(CX - 16, 19, 142, CX + 16, 23, 144, keelDark);

  // Outer waterline iron strake & gunwale rub-rail detail (LOD0)
  if (lodLevel === 0) {
    for (const side of [-1, 1]) {
      const rx = side < 0 ? CX - 27 : CX + 27;
      g.box(rx, 11, 32, rx, 12, 120, ironDark, MAT_METAL);
      g.box(rx, 20, 32, rx, 20, 120, keelDark);
    }
  }

  // 2. Deep recessed empty 3-bay grain hold coaming, floor ribs & stowed hatch cover panel
  // Strictly ZERO baked grain sacks, barrels, or tarps!
  // Raised oak hatch coaming walls around hold perimeter (z = 46..118, x = CX - 21..CX + 21, y = 19..25)
  g.box(CX - 21, 19, 46, CX + 21, 25, 48, cabinWood);
  g.box(CX - 21, 19, 116, CX + 21, 25, 118, cabinWood);
  g.box(CX - 21, 19, 46, CX - 19, 25, 118, cabinWood);
  g.box(CX + 19, 19, 46, CX + 21, 25, 118, cabinWood);
  // Iron corner binding straps on hatch coaming
  for (const cxB of [CX - 21, CX + 19]) {
    for (const czB of [46, 116]) {
      g.box(cxB, 20, czB, cxB + 2, 25, czB + 2, ironDark, MAT_METAL);
    }
  }
  // Two low transverse grain-hold divider bulkheads splitting the empty hold into 3 clean cargo bays
  for (const bz of [70, 94]) {
    g.box(CX - 19, 6, bz, CX + 19, 13, bz + 1, hullLower);
    g.box(CX - 19, 14, bz, CX + 19, 14, bz + 1, deckPlank);
  }
  // Transverse oak bilge ribs along empty hold floor (LOD0)
  if (lodLevel === 0) {
    for (let rz = 52; rz <= 112; rz += 6) {
      if (rz === 70 || rz === 94) continue;
      g.box(CX - 18, 6, rz, CX + 18, 6, rz, hullLower);
    }
  }
  // Stowed empty removable wooden hatch cover panel (`hatch_cover_panel`) resting on forward lip (z = 119..126)
  g.box(CX - 18, 19, 119, CX + 18, 21, 126, hullMain);
  g.box(CX - 18, 21, 119, CX + 18, 21, 120, ironDark, MAT_METAL);
  g.box(CX - 18, 21, 125, CX + 18, 21, 126, ironDark, MAT_METAL);
  if (lodLevel === 0) {
    g.box(CX - 2, 22, 122, CX + 2, 22, 123, brass, MAT_METAL); // recessed hatch lifting ring
  }

  // 3. Bow twin forged-iron mooring bollards, hemp-rope fenders & empty gunwale oar crutches
  for (const bx of [CX - 11, CX + 11]) {
    g.box(bx - 2, 19, 132, bx + 2, 25, 136, ironDark, MAT_METAL);
    g.box(bx - 3, 24, 131, bx + 3, 25, 137, ironDark, MAT_METAL);
  }
  // Woven hemp-rope anti-collision fenders on port/starboard gunwales & bow bumper
  for (const fz of [42, 68, 96, 120]) {
    const fhb = hullHalfBeamAtZ(fz);
    g.box(CX - fhb - 2, 14, fz - 1, CX - fhb - 1, 20, fz + 2, ropeHemp);
    g.box(CX + fhb + 1, 14, fz - 1, CX + fhb + 2, 20, fz + 2, ropeHemp);
  }
  g.box(CX - 12, 15, 145, CX + 12, 20, 146, ropeHemp); // blunt bow hemp bumper

  // Empty forged-iron U-shaped oarlock crutches & gunwale oar rests (ZERO baked oars!)
  for (const side of [-1, 1]) {
    const ox = side < 0 ? CX - 25 : CX + 24;
    for (const oz of [64, 98]) {
      g.box(ox, 22, oz, ox + 1, 25, oz + 2, ironDark, MAT_METAL);
      g.clearBox(ox, 24, oz + 1, ox + 1, 25, oz + 1);
    }
  }

  // 4. Low arched-roof wooden stern cabin shell (z = 22..44, x = CX - 16..CX + 16, y = 19..45)
  g.box(CX - 16, 19, 22, CX + 16, 35, 44, cabinWood);
  // Hollow empty cabin interior + open stern doorway facing helmsman (-Z)
  g.clearBox(CX - 13, 19, 24, CX + 13, 34, 41);
  g.clearBox(CX - 5, 19, 21, CX + 5, 32, 25);
  // Doorway oak frame & brass threshold
  g.box(CX - 6, 19, 21, CX - 6, 33, 23, keelDark);
  g.box(CX + 6, 19, 21, CX + 6, 33, 23, keelDark);
  g.box(CX - 6, 33, 21, CX + 6, 34, 23, keelDark);
  g.box(CX - 5, 19, 22, CX + 5, 19, 22, brass, MAT_METAL);

  // Small shuttered side porthole frames on port & starboard cabin walls (LOD0)
  if (lodLevel === 0) {
    for (const side of [-1, 1]) {
      const wx = side < 0 ? CX - 17 : CX + 16;
      g.box(wx, 25, 30, wx + 1, 31, 36, keelDark);
      g.clearBox(wx, 26, 31, wx + 1, 30, 35);
      g.box(wx, 28, 31, wx + 1, 28, 35, brass, MAT_METAL);
    }
  }

  // Arched planked cedar stern cabin roof with transverse ribs (y = 35..45)
  for (let dx = -17; dx <= 17; dx++) {
    const u = dx / 17;
    const archY = 35 + Math.round(Math.cos(u * Math.PI * 0.5) * 9);
    g.box(CX + dx, archY, 21, CX + dx, archY + 1, 45, (Math.abs(dx) % 5 === 0) ? keelDark : hullAlt);
    // Front & back gable infill under arch
    if (archY > 35) {
      g.box(CX + dx, 35, 22, CX + dx, archY - 1, 23, cabinWood);
      g.box(CX + dx, 35, 43, CX + dx, archY - 1, 44, cabinWood);
    }
  }
  if (lodLevel === 0) {
    for (const rz of [22, 28, 34, 40, 44]) {
      g.box(CX - 15, 43, rz, CX + 15, 44, rz, keelDark);
    }
  }

  // 5. Stern helmsman bench (`y = 19..26`, top = 0.864m) & stern rudder with pivoting long oak tiller (`rudder_tiller_arm`)
  g.box(CX - 9, 19, 14, CX - 7, 25, 20, keelDark);
  g.box(CX + 7, 19, 14, CX + 9, 25, 20, keelDark);
  g.box(CX - 10, 25, 14, CX + 10, 26, 20, deckPlank);

  // Transom rudder blade, iron pintle straps & rudder post (z = 4..10, y = 2..29)
  g.box(CX - 1, 2, 4, CX + 1, 21, 9, keelDark);
  g.box(CX - 1, 6, 8, CX + 1, 8, 10, ironDark, MAT_METAL);
  g.box(CX - 1, 15, 8, CX + 1, 17, 10, ironDark, MAT_METAL);
  g.box(CX - 2, 21, 8, CX + 2, 29, 11, cabinWood);
  g.box(CX - 2, 27, 8, CX + 2, 29, 11, brass, MAT_METAL);
  // Long carved-oak pivoting horizontal tiller arm extending forward over helmsman cockpit (z = 10..21, y = 27..29)
  g.box(CX - 1, 27, 10, CX + 1, 29, 20, hullMain);
  g.box(CX - 2, 27, 19, CX + 2, 29, 21, brass, MAT_METAL); // brass grip pommel
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildGrainBargeGeometry(g, lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel }, {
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
