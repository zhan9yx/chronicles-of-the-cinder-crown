/**
 * @file src/content/packs/furnishings/at4_p2_c5_furn_tavern_double_cask_tankard_rack.js
 * Phase 2 (S2_PHASE2) Wave P2A09 Seat 3 Standalone Atomic Furnishing Module:
 * `c5_furn_tavern_double_cask_tankard_rack` - 酒馆双桶酒杯架 (Tavern Double-Cask Tankard Rack).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: tavern back-bar heavy oak double horizontal cask cradle &
 *     upper hanging tankard rack resting strictly flush on Y = 0 on moisture-proof oak skids
 *     and forged-iron base brackets, featuring twin side-by-side concave U-shaped empty cask
 *     cradles with front hammered-copper drip catch trays, a bare mid-height oak pouring ledge,
 *     a slatted upper tankard drying grate (`g.clearBox` drainage slots), an overhead rail with
 *     6 empty curved brass mug hooks, and a top bronze tavern dedication plaque.
 *  2. Strictly zero baked pickupable goods (no baked ale casks, pewter tankards, wooden mugs,
 *     copper ladles, bar rags, or liquor bottles); all horizontal kegs, hanging tankards,
 *     pouring staging, reserve stock, and plaque inspection bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     lazy evaluation (no top-level `build()`), valid `storageProfile.kind = 'tavern_cask_tankard_rack'`
 *     and `storageProfile.slots === sum(storage port slots) = 20`, static single-mesh hygiene
 *     (no `articulations`, `socket.part`, or `port.node`), flush floor grounding (`bufMinY === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_furn_tavern_double_cask_tankard_rack';

const VS = 0.016; // 16mm tavern oak framing & hammered copper/iron hardware
const DIM_X = 96; // 1.536m rack width
const DIM_Y = 122; // 1.952m total rack height
const DIM_Z = 48; // 0.768m total depth including front copper drip trays

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +((61 + 1) * VS).toFixed(4); // 0.992m bare mid-height pouring ledge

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
  name: '酒馆双桶酒杯架',
  nameEn: 'Tavern Double-Cask Tankard Rack',
  category: 'furnishing',
  subCategory: 'tavern_double_cask_tankard_rack',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: +(120 * VS).toFixed(3),
  purchaseCostGp: 116,
  actionId: 'tap_tavern_cask_rack',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 2,
    storageSlotCapacity: 20,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 1,
    provenanceEligible: false,
    familyId: 'c5_family_tavern_cask_and_tankard_racks',
    variantId: 'tavern_double_cask_tankard_rack_atomic',
    appearanceSignature: 'oak_double_curved_cask_cradle_copper_drip_trays_slatted_tankard_rack_brass_hooks_plaque',
    biomeTags: Object.freeze(['tavern_interior', 'alehouse_cellar']),
    cultureTags: Object.freeze(['commonwealth_copperanvil']),
    interactionPurpose: 'tavern_double_cask_mounting_and_tankard_storage',
  }),
  palette: Object.freeze({
    oakDeep: 0x472e1d,
    oakMain: 0x7a5132,
    oakWarm: 0x91643f,
    oakPolish: 0xa87951,
    ironDark: 0x262b33,
    ironMid: 0x47505c,
    copperTray: 0xc26c3a,
    brassHook: 0xd4a448,
    bronzePlaque: 0x9e7738,
  }),
  tags: Object.freeze(['furnishing', 'storage_chest', 'tavern', 'cask_rack', 'tankard_rack', 'atomic_p2']),
});

const SOCK_FRONT_LEFT = Object.freeze({
  id: 'rack_front_left',
  role: 'storage',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(28), y: 0, z: +(toLocalZ(44) + 0.52).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(28), y: 0, z: +(toLocalZ(44) + 0.28).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(28), y: 0, z: +(toLocalZ(44) + 0.66).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_FRONT_CENTER = Object.freeze({
  id: 'rack_front_center',
  role: 'storage',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(48), y: 0, z: +(toLocalZ(44) + 0.52).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(48), y: 0, z: +(toLocalZ(44) + 0.28).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(48), y: 0, z: +(toLocalZ(44) + 0.66).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_FRONT_RIGHT = Object.freeze({
  id: 'rack_front_right',
  role: 'storage',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(68), y: 0, z: +(toLocalZ(44) + 0.52).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(68), y: 0, z: +(toLocalZ(44) + 0.28).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(68), y: 0, z: +(toLocalZ(44) + 0.66).toFixed(4) }),
    yaw: Math.PI,
  }),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'tavern_cask_tankard_rack',
    slots: 20,
    capacityKg: 360,
  }),
  interactionSockets: Object.freeze([
    SOCK_FRONT_LEFT,
    SOCK_FRONT_CENTER,
    SOCK_FRONT_RIGHT,
  ]),
  articulationMetadata: ARTICULATION_METADATA,
  kineticMetadata: ARTICULATION_METADATA,
  supportedActivities: Object.freeze([
    'tap_tavern_cask_rack',
    'mount_ale_cask_in_cradle',
    'hang_tankards_on_hooks',
    'read_tavern_cask_plaque',
  ]),
});

const CASK_ACCEPTS = Object.freeze([
  'cask',
  'barrel',
  'keg',
  'ale_cask',
  'wine_barrel',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cargo_cask_cradle_west',
      kind: 'cargo',
      socket: 'rack_front_left',
      at: Object.freeze([toLocalX(28), toLocalY(18), toLocalZ(23)]),
      accepts: CASK_ACCEPTS,
      clearanceM: Object.freeze([0.48, 0.58, 0.50]),
    }),
    Object.freeze({
      id: 'cargo_cask_cradle_east',
      kind: 'cargo',
      socket: 'rack_front_right',
      at: Object.freeze([toLocalX(68), toLocalY(18), toLocalZ(23)]),
      accepts: CASK_ACCEPTS,
      clearanceM: Object.freeze([0.48, 0.58, 0.50]),
    }),
    Object.freeze({
      id: 'surface_mid_pour_ledge',
      kind: 'surface',
      socket: 'rack_front_center',
      at: Object.freeze([toLocalX(48), SURFACE_TOP_Y, toLocalZ(24)]),
      accepts: Object.freeze([
        'tankard',
        'mug',
        'pitcher',
        'bottle',
        'rag',
        'cup',
        'small_item',
      ]),
      clearanceM: Object.freeze([1.26, 0.36, 0.42]),
    }),
    Object.freeze({
      id: 'display_drying_grate_shelf',
      kind: 'display',
      socket: 'rack_front_center',
      at: Object.freeze([toLocalX(48), toLocalY(89), toLocalZ(19)]),
      accepts: Object.freeze([
        'tankard',
        'mug',
        'cup',
        'plate',
        'bottle',
        'pitcher',
        'small_item',
      ]),
      clearanceM: Object.freeze([1.14, 0.24, 0.28]),
    }),
    Object.freeze({
      id: 'display_hanging_mug_hooks',
      kind: 'display',
      socket: 'rack_front_center',
      at: Object.freeze([toLocalX(48), toLocalY(100), toLocalZ(25)]),
      accepts: Object.freeze([
        'tankard',
        'mug',
        'ladle',
        'cup',
        'bar_tool',
      ]),
      clearanceM: Object.freeze([1.10, 0.22, 0.16]),
    }),
    Object.freeze({
      id: 'storage_cask_cellar_stock',
      kind: 'storage',
      socket: 'rack_front_center',
      at: Object.freeze([toLocalX(48), toLocalY(28), toLocalZ(23)]),
      accepts: Object.freeze([
        'cask',
        'keg',
        'bottle',
        'flagon',
        'tap_spigot',
        'bar_tool',
      ]),
      slots: 12,
    }),
    Object.freeze({
      id: 'storage_tankard_dry_rack',
      kind: 'storage',
      socket: 'rack_front_center',
      at: Object.freeze([toLocalX(48), toLocalY(90), toLocalZ(19)]),
      accepts: Object.freeze([
        'tankard',
        'mug',
        'cup',
        'plate',
        'rag',
        'bar_tool',
      ]),
      slots: 8,
    }),
    Object.freeze({
      id: 'text_tavern_cask_plaque',
      kind: 'text',
      socket: 'rack_front_center',
      at: Object.freeze([toLocalX(48), toLocalY(115), toLocalZ(34)]),
    }),
  ]),
});

function createPainters() {
  return {
    oakDeep: paint('timber', 0x472e1d),
    oakMain: paint('timber', 0x7a5132),
    oakWarm: paint('timber', 0x91643f),
    oakPolish: paint('timber', 0xa87951),
    ironDark: paint('metal', 0x262b33),
    ironMid: paint('metal', 0x47505c),
    copperTray: paint('metal', 0xc26c3a),
    brassHook: paint('metal', 0xd4a448),
    bronzePlaque: paint('metal', 0x9e7738),
  };
}

function buildCurvedCaskCradleBay(g, P, x0, x1, isHighDetail) {
  const midX = Math.round((x0 + x1) * 0.5);
  const halfW = (x1 - x0) * 0.5;

  // Heavy lower cross-beams supporting the front & rear cradle saddles (y = 9..13)
  g.box(x0, 9, 11, x1, 13, 15, P.oakDeep, 'timber');
  g.box(x0, 9, 31, x1, 13, 35, P.oakDeep, 'timber');

  // Twin curved concave U-shaped oak cradle saddles (front & rear) — 100% EMPTY of casks!
  for (let gx = x0; gx <= x1; gx += 1) {
    const norm = (gx - midX) / Math.max(1, halfW);
    const saddleTopY = Math.round(15 + norm * norm * 10); // dips to y=15 at center, rises to y=25 at edges
    g.box(gx, 14, 11, gx, saddleTopY, 15, P.oakMain, 'timber');
    g.box(gx, 14, 31, gx, saddleTopY, 35, P.oakMain, 'timber');
    if (isHighDetail && (gx === x0 + 2 || gx === x1 - 2 || gx === midX)) {
      // Forged-iron protective cradle wear-strips & bolt studs
      g.box(gx, saddleTopY, 11, gx, saddleTopY, 15, P.ironDark, MAT_METAL);
      g.box(gx, saddleTopY, 31, gx, saddleTopY, 35, P.ironDark, MAT_METAL);
    }
  }

  // Front hammered-copper ale-drip catch tray mounted in front of each cask bay (z = 36..44, y = 6..11)
  g.box(x0 + 3, 6, 36, x1 - 3, 10, 44, P.copperTray, MAT_METAL);
  g.clearBox(x0 + 5, 8, 38, x1 - 5, 10, 42);
  g.box(x0 + 5, 7, 38, x1 - 5, 7, 42, P.ironDark, MAT_METAL);
  if (isHighDetail) {
    // Slatted brass drip grate bars inside the copper basin
    for (let sx = x0 + 6; sx <= x1 - 6; sx += 3) {
      g.box(sx, 9, 38, sx, 9, 42, P.brassHook, MAT_METAL);
    }
    // Forged-iron support brackets under copper drip tray
    g.box(x0 + 5, 4, 35, x0 + 6, 6, 42, P.ironDark, MAT_METAL);
    g.box(x1 - 6, 4, 35, x1 - 5, 6, 42, P.ironDark, MAT_METAL);
  }
}

function buildBaseAndCaskFrame(g, P, isHighDetail) {
  // Three moisture-proof heavy oak floor skids resting strictly flush on Y = 0 (y = 0..5, z = 6..40)
  for (const sx of [6, 45, 84]) {
    g.box(sx, 0, 6, sx + 6, 5, 40, P.oakDeep, 'timber');
    if (isHighDetail) {
      // Forged-iron floor shoe straps at front & rear of each skid
      g.box(sx, 0, 38, sx + 6, 4, 40, P.ironDark, MAT_METAL);
      g.box(sx, 0, 6, sx + 6, 4, 8, P.ironDark, MAT_METAL);
    }
  }
  // Longitudinal floor tie-rails binding the three skids together (y = 2..5)
  g.box(12, 2, 10, 84, 5, 14, P.oakDeep, 'timber');
  g.box(12, 2, 32, 84, 5, 36, P.oakDeep, 'timber');

  // Heavy lower vertical frame posts (left, center divider, right) rising from skids to mid ledge (y = 6..57)
  for (const px of [7, 46, 85]) {
    g.box(px, 6, 8, px + 4, 57, 13, P.oakMain, 'timber');
    g.box(px, 6, 32, px + 4, 57, 37, P.oakMain, 'timber');
    // Side horizontal & middle cross-ties between front and rear posts
    g.box(px + 1, 28, 13, px + 3, 32, 32, P.oakDeep, 'timber');
    g.box(px + 1, 52, 13, px + 3, 57, 32, P.oakDeep, 'timber');
  }

  // Lower rear vertical oak backboard slats behind the cask bays (z = 7..8, y = 6..57)
  g.box(11, 6, 7, 85, 57, 8, P.oakDeep, 'timber');
  if (isHighDetail) {
    for (let bx = 17; bx <= 79; bx += 6) {
      g.box(bx, 8, 8, bx, 55, 8, P.oakMain, 'timber');
    }
  }

  // Twin side-by-side empty curved horizontal cask cradles + copper drip trays
  buildCurvedCaskCradleBay(g, P, 12, 44, isHighDetail);
  buildCurvedCaskCradleBay(g, P, 52, 84, isHighDetail);

  // Mid bare oak pouring & service ledge spanning across the top of the cask bays (y = 58..61)
  // Top flat bare surface at y = 61 -> SURFACE_TOP_Y = 0.992m
  g.box(5, 58, 6, 91, 60, 39, P.oakWarm, 'timber');
  g.box(6, 61, 7, 90, 61, 38, P.oakPolish, 'timber');
  if (isHighDetail) {
    // Forged-iron riveted front edge corner brackets on mid ledge
    g.box(5, 58, 36, 9, 61, 39, P.ironDark, MAT_METAL);
    g.box(87, 58, 36, 91, 61, 39, P.ironDark, MAT_METAL);
    g.set(7, 60, 39, P.brassHook, MAT_METAL);
    g.set(89, 60, 39, P.brassHook, MAT_METAL);
  }
}

function buildUpperTankardRackAndPlaque(g, P, isHighDetail) {
  // Four upper corner oak posts rising from mid ledge to crown header (y = 62..112)
  for (const px of [7, 85]) {
    g.box(px, 62, 7, px + 4, 112, 11, P.oakMain, 'timber');
    g.box(px, 62, 28, px + 4, 112, 32, P.oakMain, 'timber');
    // Side upper cross-ties
    g.box(px + 1, 85, 11, px + 3, 88, 28, P.oakDeep, 'timber');
    g.box(px + 1, 107, 11, px + 3, 111, 28, P.oakDeep, 'timber');
  }

  // Upper vertical planked backboard (z = 7..8, y = 62..110, x = 11..85)
  g.box(11, 62, 7, 85, 110, 8, P.oakWarm, 'timber');
  if (isHighDetail) {
    for (let bx = 17; bx <= 79; bx += 6) {
      g.box(bx, 63, 8, bx, 108, 8, P.oakMain, 'timber');
    }
  }

  // Upper slatted tankard drying grate shelf (y = 86..88, x = 12..84, z = 10..28) — 100% EMPTY!
  g.box(12, 86, 10, 84, 88, 28, P.oakMain, 'timber');
  // Carve genuine drainage slots between the drying slats via g.clearBox
  const slotStep = isHighDetail ? 6 : 10;
  for (let sx = 16; sx <= 78; sx += slotStep) {
    g.clearBox(sx, 86, 13, sx + 2, 88, 25);
  }
  if (isHighDetail) {
    // Low front brass gallery rail along drying shelf so dried mugs stay tidy
    g.box(12, 90, 27, 84, 90, 27, P.brassHook, MAT_METAL);
    for (const gx of [14, 48, 82]) {
      g.box(gx, 88, 27, gx, 90, 27, P.brassHook, MAT_METAL);
    }
  }

  // Overhead forged-iron & brass tankard hanging rail (y = 104..105, x = 12..84, z = 24..25)
  g.box(12, 104, 24, 84, 105, 25, P.ironDark, MAT_METAL);
  for (const bx of [16, 48, 80]) {
    g.box(bx - 1, 105, 24, bx + 1, 109, 25, P.ironMid, MAT_METAL);
  }

  // Pure empty curved brass mug hooks hanging down cleanly from the rail (ZERO baked mugs!)
  const hookXs = isHighDetail ? [18, 30, 42, 54, 66, 78] : [24, 48, 72];
  for (const hx of hookXs) {
    g.box(hx, 100, 24, hx + 1, 104, 25, P.brassHook, MAT_METAL);
    g.box(hx, 99, 25, hx + 1, 100, 27, P.brassHook, MAT_METAL);
    g.set(hx, 101, 27, P.brassHook, MAT_METAL);
  }

  // Stepped oak crown cornice header (y = 109..114, x = 4..92, z = 6..34)
  g.box(6, 109, 6, 90, 111, 33, P.oakDeep, 'timber');
  g.box(4, 112, 5, 92, 114, 34, P.oakMain, 'timber');

  // Top center bronze tavern house-brew dedication plaque (x = 30..66, y = 111..120, z = 32..34)
  g.box(29, 111, 32, 67, 120, 33, P.ironDark, MAT_METAL);
  g.box(31, 112, 34, 65, 119, 34, P.bronzePlaque, MAT_METAL);
  if (isHighDetail) {
    // 4 brass corner studs & engraved tavern barrel-crest lines
    g.set(31, 112, 34, P.brassHook, MAT_METAL);
    g.set(65, 112, 34, P.brassHook, MAT_METAL);
    g.set(31, 119, 34, P.brassHook, MAT_METAL);
    g.set(65, 119, 34, P.brassHook, MAT_METAL);
    g.box(36, 117, 34, 60, 117, 34, P.ironDark, MAT_METAL);
    g.box(39, 114, 34, 57, 114, 34, P.ironDark, MAT_METAL);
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

  // 1. Moisture-proof oak skids, heavy timber frame, twin empty curved cask cradles & copper drip trays
  buildBaseAndCaskFrame(g, P, isHighDetail);

  // 2. Upper slatted drying grate shelf, empty brass tankard hooks & top bronze tavern plaque
  buildUpperTankardRackAndPlaque(g, P, isHighDetail);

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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c5_furn_tavern_double_cask_tankard_rack_vessel",
    "kind": "ale_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 240,
    "floorY": 0.348,
    "rimY": 1.646,
    "innerBoundsM": {
      "min": [
        -0.513,
        0.348,
        -0.23
      ],
      "max": [
        0.513,
        1.646,
        0.23
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        1.646,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.196
    },
    "pourPort": {
      "localPos": [
        0.462,
        1.646,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.081
    }
  }),
]);
