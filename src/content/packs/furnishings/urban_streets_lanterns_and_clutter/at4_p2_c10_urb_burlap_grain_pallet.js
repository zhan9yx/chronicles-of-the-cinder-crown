/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_burlap_grain_pallet.js
 * Phase 2 (S2_PHASE2) Wave P2A01 Seat neon02 — Atomic Host Remaster:
 * `c10_urb_burlap_grain_pallet` (麻袋粮垛木托盘 / Urban Oak Timber Cargo Pallet)
 *
 * Pure empty heavy-duty urban dock moisture-proof oak cargo pallet host:
 * - Three thickened bottom skids flush at Y = 0 with tarred moisture-proof sole feet
 * - Transverse mortise-and-tenon cross-stringers with forged wrought-iron corner L-brackets
 * - Iron-nailed alternating wide/narrow ventilated oak & beech deck planks
 * - Four removable corner retaining stakes seated in iron sleeves with wrought-iron tie-down rings
 * - Rear low rat-guard curb rail with iron gnaw-proof top trim and stiffening battens
 * - Front-center iron-framed wooden freight serial-number plaque
 * - Strictly ZERO baked grain sacks, wheat piles, wooden scoops, or rope-tied parcels
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_burlap_grain_pallet';

const VOXEL_SIZE_METERS = 0.016;
const GRID_SX = 104;
const GRID_SY = 56;
const GRID_SZ = 88;
const DECK_TOP_Y = 0.192;

const P = Object.freeze({
  tarredOak: paint('timber', 0x3b2819),
  darkOak: paint('timber', 0x5c3c22),
  agedOak: paint('timber', 0x7b5330),
  beechPlank: paint('timber', 0x9b6e42),
  ashPlank: paint('timber', 0xb38654),
  plaqueFace: paint('endgrain', 0xd5b788),
  ironDark: paint('metal', 0x2d2c2e),
  ironMid: paint('metal', 0x4b4c50),
  ironRivet: paint('metal', 0x676a70),
  brassWasher: paint('metal', 0xb68b38),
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
  packId: 'pack_c10_urban_streets_lanterns_and_clutter',
  name: '麻袋粮垛木托盘',
  nameEn: 'Urban Oak Timber Cargo Pallet',
  lore: '城镇粮栈与码头通用的重型防潮橡木货运托盘，三条加厚垫脚方木与宽窄交错透气铺板以锻铁钉铆固，配四角可拆护桩、系绳铁环、单侧防鼠低护栏及货运编号木牌。',
  familyId: 'c10_family_market_stalls_crates_carts',
  variantId: 'burlap_grain_pallet',
  appearanceSignature: 'empty_oak_cargo_pallet_skids_slats_corner_stakes_rat_guard',
  rarityTier: 0,
  sculptArchetype: 'burlap_grain_pallet',
  functionalSlotType: 'storage_chest',
  footprintW: 2,
  footprintD: 2,
  purchaseCostGp: 20,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  grid: Object.freeze({ sx: GRID_SX, sy: GRID_SY, sz: GRID_SZ }),
  defaultPolityId: 'kingdom_morningstar',
  interactionActionId: 'load_cargo_pallet',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 1,
    displaySlotCapacity: 2,
    storageSlotCapacity: 16,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  tags: Object.freeze(['furnishing', 'urban', 'cargo_pallet', 'pallet', 'storage', 'atomic_host']),
});

const articulationMetadata = Object.freeze([
  Object.freeze({
    id: 'stake_nw_removable',
    label: 'Northwest Corner Retaining Stake',
    motion: 'slide',
    axis: Object.freeze([0, 1, 0]),
    distanceM: 0.48,
    removable: true,
  }),
  Object.freeze({
    id: 'stake_ne_removable',
    label: 'Northeast Corner Retaining Stake',
    motion: 'slide',
    axis: Object.freeze([0, 1, 0]),
    distanceM: 0.48,
    removable: true,
  }),
  Object.freeze({
    id: 'stake_sw_removable',
    label: 'Southwest Corner Retaining Stake',
    motion: 'slide',
    axis: Object.freeze([0, 1, 0]),
    distanceM: 0.48,
    removable: true,
  }),
  Object.freeze({
    id: 'stake_se_removable',
    label: 'Southeast Corner Retaining Stake',
    motion: 'slide',
    axis: Object.freeze([0, 1, 0]),
    distanceM: 0.48,
    removable: true,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'urban_cargo_pallet',
  functionalSlotType: 'storage_chest',
  footprintW: 2,
  footprintD: 2,
  surfaceTopY: DECK_TOP_Y,
  storageProfile: Object.freeze({
    slots: 16,
    kind: 'cargo_pallet',
  }),
  articulationMetadata,
  interactionSockets: Object.freeze([
    makeSocket('load_front', 'cargo_load', [0, 0, 1.05], [0, 0, 0.78], [0, 0, 1.12], Math.PI),
    makeSocket('load_left', 'cargo_load', [-1.12, 0, 0], [-0.88, 0, 0], [-1.18, 0, 0], Math.PI / 2),
    makeSocket('load_right', 'cargo_load', [1.12, 0, 0], [0.88, 0, 0], [1.18, 0, 0], -Math.PI / 2),
    makeSocket('freight_plaque_face', 'read_text', [0, 0, 0.96], [0, 0, 0.76], [0, 0, 1.06], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cargo_bay_nw',
      kind: 'cargo',
      socket: 'load_left',
      at: Object.freeze([-0.32, DECK_TOP_Y, -0.22]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['grain_sack', 'burlap_sack', 'cargo_crate', 'flour_barrel', 'tied_parcel']),
      clearanceM: Object.freeze([0.56, 0.72, 0.44]),
    }),
    Object.freeze({
      id: 'cargo_bay_ne',
      kind: 'cargo',
      socket: 'load_right',
      at: Object.freeze([0.32, DECK_TOP_Y, -0.22]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['grain_sack', 'burlap_sack', 'cargo_crate', 'flour_barrel', 'tied_parcel']),
      clearanceM: Object.freeze([0.56, 0.72, 0.44]),
    }),
    Object.freeze({
      id: 'cargo_bay_sw',
      kind: 'cargo',
      socket: 'load_front',
      at: Object.freeze([-0.32, DECK_TOP_Y, 0.24]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['grain_sack', 'burlap_sack', 'cargo_crate', 'flour_barrel', 'tied_parcel']),
      clearanceM: Object.freeze([0.56, 0.72, 0.44]),
    }),
    Object.freeze({
      id: 'cargo_bay_se',
      kind: 'cargo',
      socket: 'load_front',
      at: Object.freeze([0.32, DECK_TOP_Y, 0.24]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['grain_sack', 'burlap_sack', 'cargo_crate', 'flour_barrel', 'tied_parcel']),
      clearanceM: Object.freeze([0.56, 0.72, 0.44]),
    }),
    Object.freeze({
      id: 'surface_front_measure',
      kind: 'surface',
      socket: 'load_front',
      at: Object.freeze([-0.46, DECK_TOP_Y, 0.42]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['wooden_scoop', 'grain_measure', 'scale_weight', 'lantern_small']),
      clearanceM: Object.freeze([0.28, 0.34, 0.26]),
    }),
    Object.freeze({
      id: 'surface_front_tally',
      kind: 'surface',
      socket: 'load_front',
      at: Object.freeze([0.46, DECK_TOP_Y, 0.42]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['tally_board', 'cargo_ledger', 'wax_seal_kit', 'rope_coil']),
      clearanceM: Object.freeze([0.28, 0.34, 0.26]),
    }),
    Object.freeze({
      id: 'storage_stack_rear',
      kind: 'storage',
      socket: 'load_left',
      at: Object.freeze([0, 0.2, -0.22]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['grain_sack', 'burlap_sack', 'dried_goods', 'cargo_crate']),
      slots: 8,
    }),
    Object.freeze({
      id: 'storage_stack_front',
      kind: 'storage',
      socket: 'load_front',
      at: Object.freeze([0, 0.2, 0.24]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['grain_sack', 'burlap_sack', 'dried_goods', 'cargo_crate']),
      slots: 8,
    }),
    Object.freeze({
      id: 'text_freight_plaque',
      kind: 'text',
      socket: 'freight_plaque_face',
      at: Object.freeze([0, 0.136, 0.616]),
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

function buildCornerStake(g, x0, z0, ringDirX, isHighDetail) {
  // Cast-iron bolted socket sleeve on deck corner (y = 12..17)
  g.box(x0, 12, z0, x0 + 7, 17, z0 + 7, P.ironDark, 'iron');
  if (isHighDetail) {
    // Corner flange rivets
    g.set(x0, 13, z0 + 1, P.ironRivet, 'iron');
    g.set(x0 + 7, 13, z0 + 1, P.ironRivet, 'iron');
    g.set(x0, 13, z0 + 6, P.ironRivet, 'iron');
    g.set(x0 + 7, 13, z0 + 6, P.ironRivet, 'iron');
    g.set(x0 + 1, 16, z0, P.brassWasher, 'brass');
    g.set(x0 + 6, 16, z0 + 7, P.brassWasher, 'brass');
  }

  // Removable hardwood retaining stake shaft (y = 17..46)
  g.box(x0 + 1, 17, z0 + 1, x0 + 6, 46, z0 + 6, P.agedOak, 'timber');
  if (isHighDetail) {
    // Chamfered vertical corner flutes on stake
    g.clearBox(x0 + 1, 20, z0 + 1, x0 + 1, 43, z0 + 1);
    g.clearBox(x0 + 6, 20, z0 + 1, x0 + 6, 43, z0 + 1);
    g.clearBox(x0 + 1, 20, z0 + 6, x0 + 1, 43, z0 + 6);
    g.clearBox(x0 + 6, 20, z0 + 6, x0 + 6, 43, z0 + 6);
  }

  // Stepped pyramid cap (y = 46..49)
  g.box(x0 + 1, 46, z0 + 1, x0 + 6, 47, z0 + 6, P.darkOak, 'timber');
  g.box(x0 + 2, 48, z0 + 2, x0 + 5, 49, z0 + 5, P.beechPlank, 'timber');

  // Mid-height wrought-iron collar band (y = 28..30)
  g.box(x0 + 1, 28, z0 + 1, x0 + 6, 30, z0 + 6, P.ironDark, 'iron');
  if (isHighDetail) {
    g.box(x0, 29, z0 + 2, x0 + 7, 29, z0 + 5, P.ironMid, 'iron');
    g.box(x0 + 2, 29, z0, x0 + 5, 29, z0 + 7, P.ironMid, 'iron');
  }

  // Outward-facing wrought-iron tie-down ring for cargo lashing
  const rx = ringDirX < 0 ? x0 - 1 : x0 + 8;
  const rxOuter = ringDirX < 0 ? x0 - 3 : x0 + 10;
  const xMin = Math.min(rx, rxOuter);
  const xMax = Math.max(rx, rxOuter);
  // Ring staple bracket attached to collar
  g.box(ringDirX < 0 ? x0 - 1 : x0 + 7, 28, z0 + 3, ringDirX < 0 ? x0 : x0 + 8, 30, z0 + 4, P.ironDark, 'iron');
  // Vertical D-ring loop hanging down from staple (y = 23..29)
  g.box(xMin, 23, z0 + 2, xMax, 29, z0 + 5, P.ironMid, 'iron');
  g.clearBox(xMin, 24, z0 + 3, xMax, 27, z0 + 4);
  if (isHighDetail) {
    g.set(ringDirX < 0 ? x0 - 2 : x0 + 9, 23, z0 + 3, P.ironRivet, 'iron');
    g.set(ringDirX < 0 ? x0 - 2 : x0 + 9, 23, z0 + 4, P.ironRivet, 'iron');
  }
}

export function build(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const isHighDetail = lod === 0;
  const g = grid(GRID_SX, GRID_SY, GRID_SZ, VOXEL_SIZE_METERS);

  // 1. Three thickened moisture-proof bottom skids flush at Y = 0 (y = 0..7)
  const skidXs = [8, 48, 88];
  for (const sx of skidXs) {
    // Tarred moisture-proof sole blocks flush at y = 0..2
    g.box(sx, 0, 8, sx + 8, 2, 80, P.tarredOak, 'timber');
    // Heavy oak runner beam above sole (y = 3..7)
    g.box(sx, 3, 8, sx + 8, 7, 80, P.darkOak, 'timber');
    if (isHighDetail) {
      // Chamfered lead-in bevels at front & back skid tips for barrow/pry-bar clearance
      g.clearBox(sx, 0, 8, sx + 8, 1, 9);
      g.clearBox(sx, 0, 79, sx + 8, 1, 80);
      // Center drainage notch cutouts on underside of skids
      g.clearBox(sx, 0, 32, sx + 8, 2, 36);
      g.clearBox(sx, 0, 52, sx + 8, 2, 56);
    }
  }

  // 2. Transverse mortise-and-tenon cross-stringers binding all three skids (y = 3..7)
  for (const cz of [12, 71]) {
    g.box(16, 3, cz, 88, 7, cz + 5, P.agedOak, 'timber');
    if (isHighDetail) {
      // Wrought-iron corner L-brackets & bolts at skid-stringer joints
      for (const jx of [16, 46, 56, 86]) {
        g.box(jx, 4, cz - 1, jx + 2, 6, cz + 6, P.ironDark, 'iron');
        g.set(jx + 1, 5, cz - 1, P.ironRivet, 'iron');
        g.set(jx + 1, 5, cz + 6, P.ironRivet, 'iron');
      }
    }
  }

  // 3. Iron-nailed alternating wide/narrow ventilated deck planks (y = 8..11)
  const deckPlanks = [
    { z0: 8, z1: 16, mat: P.beechPlank },
    { z0: 19, z1: 24, mat: P.ashPlank },
    { z0: 28, z1: 36, mat: P.beechPlank },
    { z0: 40, z1: 45, mat: P.agedOak },
    { z0: 49, z1: 57, mat: P.beechPlank },
    { z0: 61, z1: 66, mat: P.ashPlank },
    { z0: 70, z1: 79, mat: P.beechPlank },
  ];

  for (const plank of deckPlanks) {
    g.box(6, 8, plank.z0, 98, 11, plank.z1, plank.mat, 'timber');
    if (isHighDetail) {
      // Subtle top edge bevels on wide planks
      if (plank.z1 - plank.z0 >= 8) {
        g.box(7, 11, plank.z0, 97, 11, plank.z0, P.agedOak, 'timber');
        g.box(7, 11, plank.z1, 97, 11, plank.z1, P.agedOak, 'timber');
      }
      // Forged iron nail heads over each of the three skids
      const zMidA = plank.z0 + 2;
      const zMidB = plank.z1 - 2;
      for (const nx of [11, 51, 91]) {
        g.box(nx, 11, zMidA, nx + 1, 11, zMidA, P.ironDark, 'iron');
        g.box(nx, 11, zMidB, nx + 1, 11, zMidB, P.ironDark, 'iron');
      }
    }
  }

  // Side wrought-iron reinforcement strapping along left & right deck edges (y = 8..11)
  g.box(5, 9, 9, 5, 10, 78, P.ironDark, 'iron');
  g.box(99, 9, 9, 99, 10, 78, P.ironDark, 'iron');
  if (isHighDetail) {
    for (const rz of [12, 22, 32, 43, 53, 64, 74]) {
      g.set(5, 10, rz, P.ironRivet, 'iron');
      g.set(99, 10, rz, P.ironRivet, 'iron');
    }
  }

  // 4. Four removable corner retaining stakes with wrought-iron tie-down rings
  buildCornerStake(g, 8, 8, -1, isHighDetail);
  buildCornerStake(g, 89, 8, 1, isHighDetail);
  buildCornerStake(g, 8, 73, -1, isHighDetail);
  buildCornerStake(g, 89, 73, 1, isHighDetail);

  // 5. Rear low rat-guard curb rail (z = 8..12, y = 12..22) between rear corner stakes
  g.box(16, 12, 9, 88, 20, 12, P.darkOak, 'timber');
  // Gnaw-proof wrought-iron cap strip on top of rat-guard rail
  g.box(16, 21, 9, 88, 22, 12, P.ironMid, 'iron');
  // Two vertical oak stiffening battens anchoring rat-guard to deck
  for (const bx of [36, 65]) {
    g.box(bx, 12, 8, bx + 3, 21, 13, P.agedOak, 'timber');
    if (isHighDetail) {
      g.box(bx, 14, 13, bx + 3, 15, 13, P.ironDark, 'iron');
      g.box(bx, 18, 13, bx + 3, 19, 13, P.ironDark, 'iron');
      g.set(bx + 1, 14, 13, P.brassWasher, 'brass');
      g.set(bx + 2, 18, 13, P.brassWasher, 'brass');
    }
  }
  if (isHighDetail) {
    // Low drainage weep slots along bottom of rat-guard rail (too narrow for rodents)
    for (const wx of [24, 51, 78]) {
      g.clearBox(wx, 12, 9, wx + 1, 13, 12);
    }
  }

  // 6. Front-center freight serial-number wooden plaque (x = 38..66, y = 4..13, z = 79..82)
  // Dark wrought-iron backing frame mounted across front end-plank & center skid
  g.box(38, 4, 79, 66, 13, 81, P.ironDark, 'iron');
  // Pale stenciled ash-wood nameplate face (z = 81..82)
  g.box(40, 5, 81, 64, 12, 82, P.plaqueFace, 'endgrain');
  if (isHighDetail) {
    // Corner brass mounting rivets on plaque frame
    g.set(39, 5, 81, P.brassWasher, 'brass');
    g.set(65, 5, 81, P.brassWasher, 'brass');
    g.set(39, 12, 81, P.brassWasher, 'brass');
    g.set(65, 12, 81, P.brassWasher, 'brass');
    // Subtle dark wood trim border inset on top/bottom of plaque
    g.box(41, 6, 82, 63, 6, 82, P.ashPlank, 'timber');
    g.box(41, 11, 82, 63, 11, 82, P.ashPlank, 'timber');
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
