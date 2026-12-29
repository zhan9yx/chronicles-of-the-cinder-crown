/**
 * @file src/content/packs/quests_factions/quest_bespoke_props/at4_p2_qst_white_falcon_dry_hold.js
 * Phase 2 (S2_PHASE2) Wave P2A05 Seat neon02 — Atomic Host Remaster:
 * `qst_white_falcon_dry_hold` (白隼号干燥货舱柜 / White Falcon Maritime Dry-Hold Locker)
 *
 * Pure empty bespoke nautical quest pitch-caulked oak dry-hold storage locker host:
 * - Thickened marine keel plinth skids & deck tie-down cleats flush at Y = 0
 * - Pitch-caulked moisture-proof oak carcass with riveted brass corner armor & side brass louver grilles
 * - Double-leaf brass-bolted locker doors with forged strap hinges & front White Falcon ship-crest brass plaque
 * - Top empty inspection deck framed by three-sided anti-slip brass fiddle guard rail
 * - Strictly ZERO baked secret letters, wax-sealed dispatches, crates, desiccant packs, bottles, or quest evidence
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'qst_white_falcon_dry_hold';

const VOXEL_SIZE_METERS = 0.016;
const GRID_SX = 112;
const GRID_SY = 78;
const GRID_SZ = 72;
const DECK_TOP_Y = 1.072;

const P = Object.freeze({
  pitchCaulk: paint('timber', 0x221b16),
  tarredKeel: paint('timber', 0x35251a),
  marineOakDark: paint('timber', 0x563923),
  marineOakMain: paint('timber', 0x7a5232),
  marineOakLight: paint('timber', 0x996d44),
  brassDeep: paint('metal', 0x9a7328),
  brassBright: paint('metal', 0xd8ad45),
  ironDark: paint('metal', 0x262a32),
  ironMid: paint('metal', 0x48505c),
  falconSilver: paint('metal', 0xdce2e8),
  plaqueBrass: paint('metal', 0xc99c38),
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
  packId: 'pack_c12_quest_bespoke_props',
  name: '白隼号干燥货舱柜',
  nameEn: 'White Falcon Maritime Dry-Hold Locker',
  lore: '灰礁海关码头白隼号专用的防潮沥青封边橡木干燥货舱储藏柜，加厚船用龙骨垫座承托黄铜包角铆钉密封舱体，两侧设透气铜百叶窗格，正面双开铜栓舱门上嵌白隼船徽铜铭牌，顶设防滑铜栏杆查验台面。',
  familyId: 'fam_c12_quest_bespoke',
  variantId: 'var_white_falcon_dry_hold',
  appearanceSignature: 'empty_white_falcon_dry_hold_locker_brass_louvers_fiddle_rail',
  rarityTier: 3,
  sculptArchetype: 'white_falcon_dry_hold',
  functionalSlotType: 'storage_chest',
  footprintW: 2,
  footprintD: 2,
  purchaseCostGp: 85,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  grid: Object.freeze({ sx: GRID_SX, sy: GRID_SY, sz: GRID_SZ }),
  defaultPolityId: 'kingdom_greyharbor_south',
  interactionActionId: 'inspect_white_falcon_dry_hold',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 2,
    storageSlotCapacity: 16,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  tags: Object.freeze(['furnishing', 'storage_chest', 'quest_bespoke', 'quay', 'grey_reef_manifest', 'atomic_host']),
});

const articulationMetadata = Object.freeze([
  Object.freeze({
    id: 'dry_hold_door_left',
    label: 'Left Brass-Bolted Dry-Hold Locker Door',
    motion: 'hinge',
    axis: Object.freeze([0, 1, 0]),
    angleRad: -1.75,
  }),
  Object.freeze({
    id: 'dry_hold_door_right',
    label: 'Right Brass-Bolted Dry-Hold Locker Door',
    motion: 'hinge',
    axis: Object.freeze([0, 1, 0]),
    angleRad: 1.75,
  }),
  Object.freeze({
    id: 'brass_slide_bolt',
    label: 'Vertical Brass Sealing Slide-Bolt',
    motion: 'slide',
    axis: Object.freeze([0, 1, 0]),
    distanceM: 0.08,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'quest_maritime_dry_hold',
  functionalSlotType: 'storage_chest',
  footprintW: 2,
  footprintD: 2,
  surfaceTopY: DECK_TOP_Y,
  storageProfile: Object.freeze({
    slots: 16,
    kind: 'dry_hold_locker',
  }),
  articulationMetadata,
  interactionSockets: Object.freeze([
    makeSocket('locker_front', 'open_dry_hold_locker', [0, 0, 1.06], [0, 0, 0.8], [0, 0, 1.14], Math.PI),
    makeSocket('falcon_plaque_face', 'read_text', [0, 0, 0.96], [0, 0, 0.74], [0, 0, 1.04], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage_dry_hold_left',
      kind: 'storage',
      socket: 'locker_front',
      at: Object.freeze([-0.32, 0.56, 0.1]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['sealed_letter', 'quest_evidence', 'dry_cargo', 'spice_parcel', 'ship_manifest', 'desiccant_pack']),
      slots: 8,
    }),
    Object.freeze({
      id: 'storage_dry_hold_right',
      kind: 'storage',
      socket: 'locker_front',
      at: Object.freeze([0.32, 0.56, 0.1]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['sealed_letter', 'quest_evidence', 'dry_cargo', 'spice_parcel', 'ship_manifest', 'desiccant_pack']),
      slots: 8,
    }),
    Object.freeze({
      id: 'cargo_deck_left',
      kind: 'cargo',
      socket: 'locker_front',
      at: Object.freeze([-0.36, DECK_TOP_Y, -0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['cargo_crate', 'dry_cargo', 'spice_parcel', 'strongbox']),
      clearanceM: Object.freeze([0.62, 0.52, 0.68]),
    }),
    Object.freeze({
      id: 'cargo_deck_right',
      kind: 'cargo',
      socket: 'locker_front',
      at: Object.freeze([0.36, DECK_TOP_Y, -0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['cargo_crate', 'dry_cargo', 'spice_parcel', 'strongbox']),
      clearanceM: Object.freeze([0.62, 0.52, 0.68]),
    }),
    Object.freeze({
      id: 'surface_inspect_left',
      kind: 'surface',
      socket: 'locker_front',
      at: Object.freeze([-0.34, DECK_TOP_Y, 0.16]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['sealed_letter', 'ship_manifest', 'quest_evidence', 'lantern_small', 'wine_bottle']),
      clearanceM: Object.freeze([0.56, 0.36, 0.38]),
    }),
    Object.freeze({
      id: 'surface_inspect_right',
      kind: 'surface',
      socket: 'locker_front',
      at: Object.freeze([0.34, DECK_TOP_Y, 0.16]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['sealed_letter', 'ship_manifest', 'quest_evidence', 'wax_seal_kit', 'desiccant_pack']),
      clearanceM: Object.freeze([0.56, 0.36, 0.38]),
    }),
    Object.freeze({
      id: 'text_white_falcon_plaque',
      kind: 'text',
      socket: 'falcon_plaque_face',
      at: Object.freeze([0, 0.984, 0.432]),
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

  // 1. Thickened marine keel plinth skids flush at Y = 0 (y = 0..5)
  for (const sx of [10, 51, 92]) {
    g.box(sx, 0, 8, sx + 10, 2, 64, P.pitchCaulk, 'timber');
    g.box(sx, 3, 8, sx + 10, 5, 64, P.tarredKeel, 'timber');
    if (isHighDetail) {
      // Bilge drainage notches along underside of keel skids
      g.clearBox(sx, 0, 26, sx + 10, 2, 30);
      g.clearBox(sx, 0, 42, sx + 10, 2, 46);
    }
  }
  // Heavy pitch-caulked perimeter coaming plinth skirt (y = 5..10)
  g.box(8, 5, 8, 104, 10, 64, P.tarredKeel, 'timber');
  g.box(9, 10, 9, 103, 11, 63, P.pitchCaulk, 'timber');
  if (isHighDetail) {
    // Forged-iron deck tie-down cleats on left & right plinth flanks
    for (const cz of [18, 52]) {
      g.box(6, 6, cz, 8, 9, cz + 4, P.ironDark, 'forged_metal');
      g.box(104, 6, cz, 106, 9, cz + 4, P.ironDark, 'forged_metal');
      g.set(6, 7, cz + 2, P.brassBright, 'brass');
      g.set(106, 7, cz + 2, P.brassBright, 'brass');
    }
  }

  // 2. Pitch-caulked moisture-proof oak dry-hold carcass (x = 10..102, y = 11..62, z = 10..60)
  g.box(10, 11, 10, 102, 62, 60, P.marineOakMain, 'timber');
  // Horizontal pitch-caulked waterproofing seams around all four walls
  for (let sy = 18; sy <= 56; sy += 8) {
    g.box(10, sy, 10, 102, sy, 60, P.pitchCaulk, 'timber');
  }
  // Heavy brass-bound corner armor plates & vertical edge straps
  for (const [cx, cz] of [
    [9, 9],
    [99, 9],
    [9, 57],
    [99, 57],
  ]) {
    g.box(cx, 11, cz, cx + 4, 62, cz + 4, P.brassDeep, 'brass');
    // Reinforced brass corner caps at base, waist, and crown
    for (const by of [11, 34, 57]) {
      g.box(cx - 1, by, cz - 1, cx + 5, by + 4, cz + 5, P.brassBright, 'brass');
    }
    if (isHighDetail) {
      for (let ry = 13; ry <= 60; ry += 6) {
        g.set(cx === 9 ? 9 : 103, ry, cz + 2, P.ironDark, 'forged_metal');
      }
    }
  }

  // Side ventilated brass louver grilles (left x = 9..12, right x = 100..103, y = 36..54, z = 22..48)
  for (const sideX of [9, 100]) {
    const outerX = sideX === 9 ? 9 : 103;
    const innerX = sideX === 9 ? 11 : 101;
    // Outer bronze louver frame
    g.box(sideX, 36, 22, sideX + 3, 54, 48, P.brassDeep, 'brass');
    // Carve interior louver well
    g.clearBox(Math.min(outerX, innerX), 38, 24, Math.max(outerX, innerX), 52, 46);
    // Slatted horizontal brass louver blades inside well
    for (let ly = 39; ly <= 51; ly += 3) {
      g.box(outerX, ly, 24, innerX, ly + 1, 46, P.brassBright, 'brass');
    }
    if (isHighDetail) {
      // Corner rivets on louver frame
      g.set(outerX, 37, 23, P.ironDark, 'forged_metal');
      g.set(outerX, 37, 47, P.ironDark, 'forged_metal');
      g.set(outerX, 53, 23, P.ironDark, 'forged_metal');
      g.set(outerX, 53, 47, P.ironDark, 'forged_metal');
    }
  }

  // 3. Front double-leaf brass-bolted dry-hold locker doors (x = 16..96, y = 13..56, z = 59..62)
  // Dark pitch-caulked recessed door frame surround
  g.box(15, 13, 59, 97, 56, 61, P.marineOakDark, 'timber');
  // Left & right raised oak door panels with recessed coffers
  for (const [dx0, dx1] of [
    [18, 53],
    [59, 94],
  ]) {
    g.box(dx0, 15, 60, dx1, 54, 61, P.marineOakLight, 'timber');
    if (isHighDetail) {
      // Upper & lower recessed coffered door panels
      g.clearBox(dx0 + 3, 18, 61, dx1 - 3, 32, 61);
      g.clearBox(dx0 + 3, 37, 61, dx1 - 3, 51, 61);
      g.box(dx0 + 3, 18, 60, dx1 - 3, 32, 60, P.marineOakDark, 'timber');
      g.box(dx0 + 3, 37, 60, dx1 - 3, 51, 60, P.marineOakDark, 'timber');
    }
  }
  // Central pitch-sealed astragal stile & vertical brass sealing slide-bolt
  g.box(54, 14, 60, 58, 55, 62, P.pitchCaulk, 'timber');
  g.box(55, 18, 62, 57, 51, 63, P.brassBright, 'brass');
  // Twin brass bolt keeper guides & central latch hasp handle
  for (const ky of [21, 47]) {
    g.box(53, ky, 62, 59, ky + 2, 63, P.ironDark, 'forged_metal');
  }
  g.box(51, 32, 62, 61, 38, 63, P.brassDeep, 'brass');
  g.box(53, 34, 63, 59, 36, 64, P.brassBright, 'brass');

  // Forged brass strap hinges on left & right door outer edges
  for (const hy of [21, 45]) {
    g.box(15, hy, 61, 27, hy + 2, 62, P.brassBright, 'brass');
    g.box(85, hy, 61, 97, hy + 2, 62, P.brassBright, 'brass');
    if (isHighDetail) {
      g.set(17, hy + 1, 62, P.ironDark, 'forged_metal');
      g.set(25, hy + 1, 62, P.ironDark, 'forged_metal');
      g.set(87, hy + 1, 62, P.ironDark, 'forged_metal');
      g.set(95, hy + 1, 62, P.ironDark, 'forged_metal');
    }
  }

  // 4. Front White Falcon ship-crest brass nameplate plaque (x = 34..78, y = 57..64, z = 60..63)
  g.box(34, 57, 60, 78, 64, 62, P.ironDark, 'forged_metal');
  g.box(36, 58, 62, 76, 63, 63, P.plaqueBrass, 'brass');
  if (isHighDetail) {
    // Stylized silver-white falcon wing emblem reliefs flanking the brass plaque
    g.box(37, 59, 63, 41, 62, 63, P.falconSilver, 'metal');
    g.box(71, 59, 63, 75, 62, 63, P.falconSilver, 'metal');
    g.set(35, 58, 62, P.brassBright, 'brass');
    g.set(77, 58, 62, P.brassBright, 'brass');
    g.set(35, 63, 62, P.brassBright, 'brass');
    g.set(77, 63, 62, P.brassBright, 'brass');
  }

  // 5. Top empty maritime oak inspection deck (y = 63..66, top = 1.072m) + anti-slip brass fiddle guard rail
  g.box(8, 63, 8, 104, 66, 62, P.marineOakMain, 'timber');
  // Dark oak perimeter molding lip
  g.box(8, 63, 8, 104, 64, 9, P.marineOakDark, 'timber');
  g.box(8, 63, 61, 104, 64, 62, P.marineOakDark, 'timber');
  if (isHighDetail) {
    // Pitch-caulked deck seam stripes across top inspection surface
    for (let dz = 18; dz <= 52; dz += 11) {
      g.box(10, 66, dz, 102, 66, dz, P.pitchCaulk, 'timber');
    }
  }

  // Three-sided anti-slip brass fiddle guard rail (left, rear, right; front open for inspection)
  const stanchions = [
    [11, 11],
    [39, 11],
    [73, 11],
    [101, 11],
    [11, 35],
    [101, 35],
    [11, 57],
    [101, 57],
  ];
  for (const [stx, stz] of stanchions) {
    // Turned brass stanchion post (y = 67..74)
    g.box(stx - 1, 67, stz - 1, stx + 1, 68, stz + 1, P.brassDeep, 'brass');
    g.box(stx, 69, stz, stx, 74, stz, P.brassBright, 'brass');
  }
  // Upper & lower horizontal brass fiddle guard rails along rear, left, and right edges
  g.box(11, 73, 11, 101, 74, 11, P.brassBright, 'brass');
  g.box(11, 73, 11, 11, 74, 57, P.brassBright, 'brass');
  g.box(101, 73, 11, 101, 74, 57, P.brassBright, 'brass');
  if (isHighDetail) {
    g.box(11, 70, 11, 101, 70, 11, P.brassDeep, 'brass');
    g.box(11, 70, 11, 11, 70, 57, P.brassDeep, 'brass');
    g.box(101, 70, 11, 101, 70, 57, P.brassDeep, 'brass');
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
