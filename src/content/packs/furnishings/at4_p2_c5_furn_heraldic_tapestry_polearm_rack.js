/**
 * @file src/content/packs/furnishings/at4_p2_c5_furn_heraldic_tapestry_polearm_rack.js
 * Phase 2 (S2_PHASE2) Wave P2A08 Seat 2 — Atomic Host Remaster:
 * `c5_furn_heraldic_tapestry_polearm_rack` (纹章挂毯长柄武器陈列架 / Heraldic Tapestry Polearm Rack)
 *
 * Pure empty castle-hall oak & forged-iron heraldic polearm display rack host:
 * - Stepped moisture-proof stone & oak plinth base with four carved iron-rimmed butt-socket wells flush at Y = 0
 * - Twin fluted oak side pillars crowned with tall forged-iron gothic finial spires
 * - Carved oak backboard with gilded hanging rod, static crimson brocade tapestry backing & compliant clothParts drape
 * - Mid-upper notched oak & iron polearm shaft locking crossbeam with four empty semicircular U-notches
 * - Front base engraved brass heraldic motto plaque
 * - Strictly ZERO baked halberds, spears, battleaxes, warhammers, shields, or helmets
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_furn_heraldic_tapestry_polearm_rack';

const VOXEL_SIZE_METERS = 0.016;
const GRID_SX = 90;
const GRID_SY = 128;
const GRID_SZ = 42;
const SOCKET_FLOOR_Y = 0.16;

const P = Object.freeze({
  plinthStone: paint('ashlar', 0x5c6068),
  stoneTrim: paint('ashlar', 0x7a7f88),
  oakDark: paint('timber', 0x452d1c),
  oakMain: paint('timber', 0x694529),
  oakWarm: paint('timber', 0x875c38),
  crimsonBrocade: paint('silk', 0x872630),
  cobaltCrest: paint('silk', 0x243e6e),
  ironDark: paint('metal', 0x242830),
  ironMid: paint('metal', 0x4b5360),
  brassGold: paint('metal', 0xd6a542),
  brassDeep: paint('metal', 0x997024),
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
  name: '纹章挂毯长柄武器陈列架',
  nameEn: 'Heraldic Brocade Tapestry and Standing Polearm Rack',
  lore: '城堡大厅靠墙陈设的橡木与锻铁纹章长柄武器架，阶梯石木底座凿有四口空置铁箍柄底槽，双侧雕花立柱顶缀锻铁尖饰，背板悬深红纹章织锦背衬，中上层设四槽圆弧缺口锁杆以承托长兵。',
  familyId: 'c5_family_hall_armory_displays',
  variantId: 'heraldic_tapestry_polearm_rack',
  appearanceSignature: 'empty_heraldic_tapestry_oak_iron_four_slot_polearm_rack',
  rarityTier: 2,
  sculptArchetype: 'heraldic_tapestry_polearm_rack',
  functionalSlotType: 'decor',
  footprintW: 2,
  footprintD: 1,
  purchaseCostGp: 112,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  grid: Object.freeze({ sx: GRID_SX, sy: GRID_SY, sz: GRID_SZ }),
  defaultPolityId: 'marches_ironthorn',
  interactionActionId: 'inspect_polearm_tapestry_rack',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 6,
    displaySlotCapacity: 4,
    storageSlotCapacity: 6,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  tags: Object.freeze(['furnishing', 'decor', 'tapestry', 'weapon_rack', 'heraldic', 'marches_ironthorn', 'atomic_host']),
});

const articulationMetadata = Object.freeze([
  Object.freeze({
    id: 'iron_locking_bar_hinge',
    label: 'Hinged Forged-Iron Polearm Locking Bar',
    motion: 'hinge',
    axis: Object.freeze([0, 1, 0]),
    angleRad: -1.65,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'hall_polearm_rack',
  functionalSlotType: 'decor',
  footprintW: 2,
  footprintD: 1,
  surfaceTopY: SOCKET_FLOOR_Y,
  storageProfile: Object.freeze({
    slots: 6,
    kind: 'polearm_rack',
  }),
  articulationMetadata,
  interactionSockets: Object.freeze([
    makeSocket('rack_front', 'inspect_polearm_tapestry_rack', [0, 0, 0.88], [0, 0, 0.58], [0, 0, 0.98], Math.PI),
    makeSocket('heraldic_plaque_face', 'read_text', [0, 0, 0.84], [0, 0, 0.56], [0, 0, 0.92], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_polearm_slot_1',
      kind: 'display',
      socket: 'rack_front',
      at: Object.freeze([-0.368, SOCKET_FLOOR_Y, 0.096]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['polearm', 'halberd', 'spear', 'lance', 'warhammer', 'battleaxe', 'banner_staff']),
      clearanceM: Object.freeze([0.36, 1.86, 0.24]),
    }),
    Object.freeze({
      id: 'display_polearm_slot_2',
      kind: 'display',
      socket: 'rack_front',
      at: Object.freeze([-0.128, SOCKET_FLOOR_Y, 0.096]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['polearm', 'halberd', 'spear', 'lance', 'warhammer', 'battleaxe', 'banner_staff']),
      clearanceM: Object.freeze([0.36, 1.86, 0.24]),
    }),
    Object.freeze({
      id: 'display_polearm_slot_3',
      kind: 'display',
      socket: 'rack_front',
      at: Object.freeze([0.128, SOCKET_FLOOR_Y, 0.096]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['polearm', 'halberd', 'spear', 'lance', 'warhammer', 'battleaxe', 'banner_staff']),
      clearanceM: Object.freeze([0.36, 1.86, 0.24]),
    }),
    Object.freeze({
      id: 'display_polearm_slot_4',
      kind: 'display',
      socket: 'rack_front',
      at: Object.freeze([0.368, SOCKET_FLOOR_Y, 0.096]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['polearm', 'halberd', 'spear', 'lance', 'warhammer', 'battleaxe', 'banner_staff']),
      clearanceM: Object.freeze([0.36, 1.86, 0.24]),
    }),
    Object.freeze({
      id: 'storage_armory_rack',
      kind: 'storage',
      socket: 'rack_front',
      at: Object.freeze([0, 0.96, 0.096]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['polearm', 'halberd', 'spear', 'lance', 'warhammer', 'battleaxe', 'shield']),
      slots: 6,
    }),
    Object.freeze({
      id: 'text_heraldic_plaque',
      kind: 'text',
      socket: 'heraldic_plaque_face',
      at: Object.freeze([0, 0.152, 0.24]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    name: 'heraldic_tapestry_drape_left',
    position: Object.freeze([-0.252, 1.10, -0.032]),
    size: Object.freeze([0.20, 1.24]),
    rotation: Object.freeze([-0.014, 0, 0]),
    tint: 0x942430,
    pin: 'top',
    amplitude: 0.032,
    phase: 0.15,
  }),
  Object.freeze({
    name: 'heraldic_tapestry_drape_right',
    position: Object.freeze([0.252, 1.10, -0.032]),
    size: Object.freeze([0.20, 1.24]),
    rotation: Object.freeze([-0.014, 0, 0]),
    tint: 0x942430,
    pin: 'top',
    amplitude: 0.032,
    phase: 1.25,
  }),
]);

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

  const slotXs = [22, 37, 53, 68];

  // 1. Stepped moisture-proof stone & oak plinth base flush at Y = 0 (y = 0..13)
  g.box(5, 0, 6, 85, 4, 36, P.plinthStone, 'ashlar');
  g.box(6, 5, 7, 84, 7, 35, P.stoneTrim, 'ashlar');
  // Heavy dark oak weapon-butt base deck (y = 8..13)
  g.box(7, 8, 8, 83, 13, 34, P.oakDark, 'timber');
  // Four truly carved iron-rimmed empty polearm butt-socket wells on base deck
  for (const sx of slotXs) {
    g.box(sx - 3, 12, 24, sx + 3, 13, 30, P.ironDark, 'forged_metal');
    g.clearBox(sx - 2, 10, 25, sx + 2, 13, 29);
    g.box(sx - 2, 9, 25, sx + 2, 9, 29, P.ironMid, 'forged_metal');
  }

  // Front base engraved brass heraldic motto plaque (x = 30..60, y = 8..12, z = 34..36)
  g.box(30, 8, 34, 60, 12, 35, P.ironDark, 'forged_metal');
  g.box(32, 9, 35, 58, 11, 36, P.brassGold, 'brass');
  if (isHighDetail) {
    g.set(31, 9, 35, P.brassDeep(31, 9, 35), 'brass');
    g.set(59, 9, 35, P.brassDeep(59, 9, 35), 'brass');
    g.set(31, 11, 35, P.brassDeep(31, 11, 35), 'brass');
    g.set(59, 11, 35, P.brassDeep(59, 11, 35), 'brass');
  }

  // 2. Twin carved fluted oak side pillars (x = 8..15 & x = 75..82, y = 12..114, z = 12..20)
  for (const px of [8, 75]) {
    g.box(px, 12, 12, px + 7, 113, 20, P.oakMain, 'timber');
    // Stepped plinth collar & top capital moldings
    g.box(px - 1, 12, 11, px + 8, 16, 21, P.oakDark, 'timber');
    g.box(px - 1, 111, 11, px + 8, 115, 21, P.oakDark, 'timber');
    if (isHighDetail) {
      // Decorative vertical flutes on front of pillars
      g.clearBox(px + 2, 20, 20, px + 2, 106, 20);
      g.clearBox(px + 5, 20, 20, px + 5, 106, 20);
      // Forged iron reinforcing bands with brass rivets
      for (const cy of [36, 65, 92]) {
        g.box(px - 1, cy, 11, px + 8, cy + 2, 21, P.ironDark, 'forged_metal');
        g.set(px + 3, cy + 1, 21, P.brassGold(px + 3, cy + 1, 21), 'brass');
      }
    }
    // Tall forged-iron gothic finial spire crowning each pillar (y = 116..126)
    const cx = px + 3;
    g.box(cx - 2, 116, 14, cx + 3, 118, 18, P.ironDark, 'forged_metal');
    g.box(cx - 1, 119, 15, cx + 2, 122, 17, P.ironMid, 'forged_metal');
    g.box(cx, 123, 16, cx + 1, 126, 16, P.brassGold, 'brass');
    if (isHighDetail) {
      // Side fleur-de-lis iron barbs on finial
      g.box(cx - 3, 120, 16, cx + 4, 121, 16, P.ironDark, 'forged_metal');
    }
  }

  // 3. Carved oak backboard frame, gilded hanging rod & static crimson heraldic tapestry backing
  g.box(15, 13, 12, 75, 112, 15, P.oakDark, 'timber');
  // Carved inner frame border around tapestry recess
  g.box(17, 16, 15, 73, 108, 16, P.oakWarm, 'timber');
  g.clearBox(20, 20, 15, 70, 105, 16);
  // Static crimson brocade tapestry backing inset cleanly on backboard (x = 20..70, y = 26..105)
  g.box(20, 26, 15, 70, 105, 15, P.crimsonBrocade, 'silk');
  // Gold-embroidered tapestry side & bottom borders + fringe
  g.box(20, 26, 15, 22, 105, 15, P.brassGold, 'brass');
  g.box(68, 26, 15, 70, 105, 15, P.brassGold, 'brass');
  g.box(20, 26, 15, 70, 28, 15, P.brassGold, 'brass');
  // Static woven cobalt & gold heraldic crest motif in center of tapestry backing (kept across LODs)
  g.box(37, 74, 15, 53, 92, 16, P.brassGold, 'brass');
  g.box(39, 76, 16, 51, 90, 16, P.cobaltCrest, 'silk');
  g.box(43, 80, 16, 47, 86, 16, P.brassGold, 'brass');
  if (isHighDetail) {
    // Scalloped gold bottom tassel fringe along tapestry hem
    for (let tx = 21; tx <= 69; tx += 3) {
      g.box(tx, 23, 15, tx + 1, 25, 15, P.brassGold, 'brass');
    }
  }
  // Top gilded brass tapestry hanging rod & finial end-caps (y = 108..110, z = 16..18)
  g.box(13, 108, 16, 77, 110, 18, P.brassGold, 'brass');
  g.box(11, 107, 15, 13, 111, 19, P.brassDeep, 'brass');
  g.box(77, 107, 15, 79, 111, 19, P.brassDeep, 'brass');

  // 4. Mid-upper notched empty polearm shaft locking crossbeam (y = 64..69, z = 24..31)
  // Forged-iron side projecting arms & decorative scroll brackets connecting pillars to crossbeam
  for (const bx of [10, 76]) {
    g.box(bx, 64, 19, bx + 4, 69, 31, P.oakDark, 'timber');
    g.box(bx + 1, 56, 20, bx + 3, 64, 24, P.ironDark, 'forged_metal');
    if (isHighDetail) {
      for (let i = 0; i < 6; i += 1) {
        g.box(bx + 1, 57 + i, 21 + i, bx + 3, 59 + i, 23 + i, P.ironMid, 'forged_metal');
      }
    }
  }
  // Heavy oak notched locking rail spanning between projecting arms
  g.box(14, 64, 24, 76, 69, 31, P.oakWarm, 'timber');
  // Forged iron top & bottom edge reinforcement bands along locking rail
  g.box(14, 64, 24, 76, 64, 31, P.ironDark, 'forged_metal');
  g.box(14, 69, 24, 76, 69, 31, P.ironDark, 'forged_metal');
  // Carve four clean empty semicircular U-notches for polearm shafts (x = 22, 37, 53, 68)
  for (const sx of slotXs) {
    g.clearBox(sx - 2, 64, 27, sx + 2, 69, 31);
    g.clearBox(sx - 1, 64, 26, sx + 1, 69, 27);
    if (isHighDetail) {
      // Brass retaining clasp studs flanking each empty shaft notch
      g.set(sx - 3, 67, 31, P.brassGold(sx - 3, 67, 31), 'brass');
      g.set(sx + 3, 67, 31, P.brassGold(sx + 3, 67, 31), 'brass');
    }
  }

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel: lod }, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: CLOTH_PARTS,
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
