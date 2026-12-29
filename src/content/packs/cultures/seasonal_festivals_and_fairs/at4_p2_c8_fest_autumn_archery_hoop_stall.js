/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/at4_p2_c8_fest_autumn_archery_hoop_stall.js
 * Phase 2 (S2_PHASE2) Wave P2A13 Seat 1 Standalone Atomic Furnishing Module:
 * `c8_fest_autumn_archery_hoop_stall` - 秋收庆典射箭套圈游艺摊宿主 (Autumn Harvest Archery & Hoop-Toss Stall).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: autumn-harvest festival timber game booth resting strictly flush
 *     on Y = 0 on moisture-proof cedar floor sills, featuring a wide bare front throwing/bow-draw
 *     counter with hollowed rear under-counter gear storage (`g.clearBox`), four corner timber
 *     posts supporting an autumn crimson-and-gold striped pitched roof canopy with maple-bunting
 *     valance, two pure empty rear prize display shelves, an overhead forged-iron target & hoop
 *     hook crossbar with 5 empty hooks, and a projecting front-left wooden festival signboard.
 *  2. Strictly zero baked pickupable props (no baked bows, arrows, quivers, rattan hoops, prize
 *     plush dolls, honey jars, apples, or coin pouches); all festival game interaction, prize
 *     display, target hanging, gear storage, and sign reading bind dynamically via `atomicSpec`.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     lazy evaluation (no top-level `build()`), valid `storageProfile.kind = 'festival_game_stall_counter'`
 *     and `storageProfile.slots === sum(storage port slots) = 12`, static single-mesh hygiene
 *     (no `articulations`, `socket.part`, or `port.node`), flush floor grounding (`bufMinY === 0`,
 *     `groundOffsetY = 0`), and clean `kineticParts = []`.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_autumn_archery_hoop_stall';

const VS = 0.017; // 17mm autumn harvest timber booth carpentry & striped awning craftsmanship
const DIM_X = 128; // 2.176m stall width
const DIM_Y = 124; // 2.108m canopy ridge height
const DIM_Z = 92; // 1.564m total stall depth

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +((55 + 1) * VS).toFixed(4); // 0.952m bare front throwing & archery counter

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
  name: '秋收庆典射箭套圈游艺摊宿主',
  nameEn: 'Autumn Harvest Archery and Hoop-Toss Stall',
  category: 'furnishing',
  subCategory: 'autumn_archery_hoop_stall',
  functionalSlotType: 'counter',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 3,
  heightM: +(120 * VS).toFixed(3),
  purchaseCostGp: 28,
  actionId: 'act_play_bullseye_and_rattan_toss',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 2,
    storageSlotCapacity: 12,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  discovery: Object.freeze({
    rarityTier: 1,
    provenanceEligible: false,
    familyId: 'c8_family_autumn_harvest_fair_stalls',
    variantId: 'autumn_archery_hoop_stall_atomic',
    appearanceSignature: 'autumn_striped_canopy_timber_game_booth_bare_counter_empty_prize_shelves_target_hook_bar',
    biomeTags: Object.freeze(['festival_square', 'autumn_fair']),
    cultureTags: Object.freeze(['marches_ironthorn', 'concord_emerald_bough']),
    interactionPurpose: 'festival_archery_hoop_game_and_prize_display',
  }),
  palette: Object.freeze({
    cedarDeep: 0x4d311d,
    cedarMain: 0x7a4f2f,
    cedarWarm: 0x99683e,
    cedarPolish: 0xb28152,
    autumnCrimson: 0xb83e2a,
    harvestGold: 0xd99b38,
    creamTrim: 0xe6d7b8,
    ironDark: 0x262b33,
    ironMid: 0x454e5a,
    brassStud: 0xd4a448,
  }),
  tags: Object.freeze(['culture', 'festival', 'autumn_harvest', 'game_stall', 'counter', 'atomic_p2']),
});

const SOCK_PLAYER_FRONT = Object.freeze({
  id: 'stall_player_front',
  role: 'station',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(82) + 0.54).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(82) + 0.30).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(82) + 0.68).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_FRONT_WEST = Object.freeze({
  id: 'stall_front_west',
  role: 'counter',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(26), y: 0, z: +(toLocalZ(82) + 0.54).toFixed(4) }),
    yaw: Math.PI,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(26), y: 0, z: +(toLocalZ(82) + 0.30).toFixed(4) }),
    yaw: Math.PI,
  }),
  exitLocal: Object.freeze({
    position: Object.freeze({ x: toLocalX(26), y: 0, z: +(toLocalZ(82) + 0.68).toFixed(4) }),
    yaw: Math.PI,
  }),
});

const SOCK_KEEPER_REAR = Object.freeze({
  id: 'stall_keeper_rear',
  role: 'storage',
  approachLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(10) - 0.50).toFixed(4) }),
    yaw: 0,
  }),
  contactLocal: Object.freeze({
    position: Object.freeze({ x: 0, y: 0, z: +(toLocalZ(10) - 0.28).toFixed(4) }),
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
    kind: 'festival_game_stall_counter',
    slots: 12,
    capacityKg: 150,
  }),
  interactionSockets: Object.freeze([
    SOCK_PLAYER_FRONT,
    SOCK_FRONT_WEST,
    SOCK_KEEPER_REAR,
  ]),
  articulationMetadata: ARTICULATION_METADATA,
  kineticMetadata: ARTICULATION_METADATA,
  supportedActivities: Object.freeze([
    'act_play_bullseye_and_rattan_toss',
    'stage_festival_archery_gear',
    'display_harvest_prizes',
    'read_festival_stall_sign',
  ]),
});

const COUNTER_GEAR_ACCEPTS = Object.freeze([
  'bow',
  'quiver',
  'arrow',
  'toss_hoop',
  'coin_pouch',
  'prize_token',
  'small_item',
  'pouch',
  'parlor_game',
  'lantern_small',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_autumn_archery_game',
      kind: 'station',
      domain: 'festival',
      socket: 'stall_player_front',
      at: Object.freeze([0, SURFACE_TOP_Y, toLocalZ(72)]),
    }),
    Object.freeze({
      id: 'surface_front_counter_west',
      kind: 'surface',
      socket: 'stall_front_west',
      at: Object.freeze([toLocalX(36), SURFACE_TOP_Y, toLocalZ(72)]),
      accepts: COUNTER_GEAR_ACCEPTS,
      clearanceM: Object.freeze([0.76, 0.38, 0.30]),
    }),
    Object.freeze({
      id: 'surface_front_counter_east',
      kind: 'surface',
      socket: 'stall_player_front',
      at: Object.freeze([toLocalX(92), SURFACE_TOP_Y, toLocalZ(72)]),
      accepts: COUNTER_GEAR_ACCEPTS,
      clearanceM: Object.freeze([0.76, 0.38, 0.30]),
    }),
    Object.freeze({
      id: 'display_prize_shelves',
      kind: 'display',
      socket: 'stall_keeper_rear',
      at: Object.freeze([0, toLocalY(65), toLocalZ(19)]),
      accepts: Object.freeze([
        'plush_doll',
        'honey_jar',
        'apple_basket',
        'trophy',
        'ribbon',
        'small_item',
        'pouch',
        'parlor_game',
        'lantern_small',
      ]),
      clearanceM: Object.freeze([1.56, 0.34, 0.22]),
    }),
    Object.freeze({
      id: 'display_target_hook_bar',
      kind: 'display',
      socket: 'stall_keeper_rear',
      at: Object.freeze([0, toLocalY(83), toLocalZ(23)]),
      accepts: Object.freeze([
        'archery_target',
        'hoop_peg_board',
        'festival_banner',
        'lantern',
        'prize_garland',
        'lantern_small',
        'collectible',
        'ribbon',
      ]),
      clearanceM: Object.freeze([1.44, 0.48, 0.26]),
    }),
    Object.freeze({
      id: 'storage_counter_gear_chest',
      kind: 'storage',
      socket: 'stall_keeper_rear',
      at: Object.freeze([0, toLocalY(28), toLocalZ(70)]),
      accepts: Object.freeze([
        'bow',
        'quiver',
        'arrow',
        'toss_hoop',
        'plush_doll',
        'prize_token',
        'supply_box',
      ]),
      slots: 12,
    }),
    Object.freeze({
      id: 'text_festival_stall_sign',
      kind: 'text',
      socket: 'stall_front_west',
      at: Object.freeze([toLocalX(11), toLocalY(83), toLocalZ(79)]),
    }),
  ]),
});

function createPainters() {
  return {
    cedarDeep: paint('timber', 0x4d311d),
    cedarMain: paint('timber', 0x7a4f2f),
    cedarWarm: paint('timber', 0x99683e),
    cedarPolish: paint('timber', 0xb28152),
    autumnCrimson: paint('silk', 0xb83e2a),
    harvestGold: paint('silk', 0xd99b38),
    creamTrim: paint('plaster', 0xe6d7b8),
    ironDark: paint('metal', 0x262b33),
    ironMid: paint('metal', 0x454e5a),
    brassStud: paint('metal', 0xd4a448),
  };
}

function buildFloorSillsAndFrontCounter(g, P, isHighDetail) {
  // Moisture-proof cedar perimeter floor sills resting strictly flush on Y = 0 (y = 0..4)
  g.box(8, 0, 10, 120, 4, 15, P.cedarDeep, 'timber');
  g.box(8, 0, 64, 120, 4, 80, P.cedarDeep, 'timber');
  g.box(8, 0, 15, 14, 4, 64, P.cedarDeep, 'timber');
  g.box(114, 0, 15, 120, 4, 64, P.cedarDeep, 'timber');

  // Front throwing & bow-draw counter carcass (x = 8..120, z = 64..80, y = 5..52)
  g.box(8, 5, 64, 120, 52, 80, P.cedarMain, 'timber');

  // Genuinely hollowed rear under-counter gear storage compartment via g.clearBox
  g.clearBox(13, 6, 64, 115, 51, 76);
  // Internal horizontal storage shelf inside front counter
  g.box(13, 26, 65, 115, 28, 76, P.cedarDeep, 'timber');
  g.box(63, 6, 65, 65, 51, 76, P.cedarDeep, 'timber');

  // Festive front counter wainscot trim & autumn banner fascia (z = 80..81)
  g.box(8, 5, 80, 120, 9, 81, P.cedarDeep, 'timber');
  g.box(8, 46, 80, 120, 52, 81, P.cedarDeep, 'timber');
  for (const px of [8, 44, 82, 118]) {
    g.box(px, 5, 80, px + 2, 52, 81, P.cedarDeep, 'timber');
  }
  if (isHighDetail) {
    // Alternating autumn-crimson & harvest-gold painted scalloped frieze trim on front counter
    for (let sx = 12; sx <= 114; sx += 8) {
      const col = ((sx - 12) / 8) % 2 === 0 ? P.autumnCrimson : P.harvestGold;
      g.box(sx, 47, 81, sx + 6, 50, 81, col, 'silk');
    }
    // Forged-iron counter corner brackets & brass rivets
    g.box(8, 5, 77, 10, 52, 81, P.ironDark, MAT_METAL);
    g.box(118, 5, 77, 120, 52, 81, P.ironDark, MAT_METAL);
    for (const ry of [12, 28, 44]) {
      g.set(9, ry, 81, P.brassStud, MAT_METAL);
      g.set(119, ry, 81, P.brassStud, MAT_METAL);
    }
  }

  // Wide polished bare cedar throwing/archery counter top (y = 53..55 -> SURFACE_TOP_Y = 0.952m)
  g.box(6, 53, 62, 122, 54, 82, P.cedarWarm, 'timber');
  g.box(7, 55, 63, 121, 55, 81, P.cedarPolish, 'timber');
}

function buildRearFrameShelvesAndTargetBar(g, P, isHighDetail) {
  // Four corner timber canopy posts rising from floor sills to eaves (y = 4..108)
  for (const px of [9, 115]) {
    g.box(px, 4, 11, px + 4, 106, 15, P.cedarDeep, 'timber');
    g.box(px, 4, 75, px + 4, 114, 79, P.cedarDeep, 'timber');
  }

  // Slatted rear timber back-screen framing the target & prize zone (z = 10..12, y = 5..104)
  g.box(13, 5, 10, 115, 104, 12, P.cedarMain, 'timber');
  if (isHighDetail) {
    for (let vx = 20; vx <= 108; vx += 8) {
      g.box(vx, 6, 12, vx, 102, 12, P.cedarDeep, 'timber');
    }
  }

  // Two pure empty horizontal prize display shelves along rear wall (y = 36..38 and y = 62..64)
  for (const sy of [36, 62]) {
    g.box(13, sy, 13, 115, sy + 2, 26, P.cedarWarm, 'timber');
    if (isHighDetail) {
      g.box(13, sy + 2, 25, 115, sy + 2, 26, P.brassStud, MAT_METAL);
      for (const kx of [15, 48, 80, 111]) {
        g.box(kx, sy - 3, 13, kx + 2, sy - 1, 24, P.cedarDeep, 'timber');
      }
    }
  }

  // Overhead forged-iron target & hoop-rack hanging crossbar (y = 88..90, z = 22..24)
  g.box(13, 88, 22, 115, 90, 24, P.ironDark, MAT_METAL);
  for (const sx of [14, 64, 114]) {
    g.box(sx - 1, 88, 12, sx + 1, 90, 24, P.ironMid, MAT_METAL);
  }

  // Pure empty forged-iron target suspension hooks (ZERO baked targets or hoops!)
  const hookXs = isHighDetail ? [28, 46, 64, 82, 100] : [34, 64, 94];
  for (const hx of hookXs) {
    g.box(hx, 84, 23, hx + 1, 88, 24, P.ironDark, MAT_METAL);
    g.box(hx, 83, 24, hx + 1, 84, 26, P.ironMid, MAT_METAL);
    g.set(hx, 85, 26, P.brassStud, MAT_METAL);
  }
}

function buildCanopyBuntingAndSignboard(g, P, isHighDetail) {
  // Side & front upper eave timber lintel beams tying all 4 posts together
  g.box(9, 104, 11, 119, 107, 15, P.cedarDeep, 'timber');
  g.box(9, 111, 75, 119, 114, 79, P.cedarDeep, 'timber');
  for (let z = 15; z <= 75; z += 1) {
    const t = (z - 8) / (84 - 8);
    const ry = Math.round(108 + t * 11);
    g.box(9, ry - 5, z, 13, ry - 2, z, P.cedarDeep, 'timber');
    g.box(115, ry - 5, z, 119, ry - 2, z, P.cedarDeep, 'timber');
  }

  // Sloped autumn-harvest striped roof awning (z = 8..84, sloping gently from y = 119 front to y = 108 rear)
  for (let z = 8; z <= 84; z += 1) {
    const t = (z - 8) / (84 - 8);
    const ry = Math.round(108 + t * 11);
    for (let x = 6; x <= 122; x += 8) {
      const stripe = Math.floor((x - 6) / 8) % 2 === 0 ? P.autumnCrimson : P.harvestGold;
      g.box(x, ry, z, Math.min(122, x + 7), ry + 1, z, stripe, 'silk');
    }
  }

  // Front scalloped autumn maple bunting pennants hanging cleanly under front eave (z = 82..83)
  const pennantStep = isHighDetail ? 10 : 16;
  for (let px = 10; px <= 112; px += pennantStep) {
    const col = ((px - 10) / pennantStep) % 2 === 0 ? P.autumnCrimson : P.harvestGold;
    g.box(px, 114, 83, px + 7, 117, 83, col, 'silk');
    g.box(px + 1, 112, 83, px + 6, 113, 83, col, 'silk');
    g.box(px + 2, 110, 83, px + 5, 111, 83, P.creamTrim, 'silk');
  }

  // Projecting front-left autumn festival wooden signboard mounted on front-left post (x = 2..18, y = 74..92, z = 77..79)
  g.box(2, 91, 77, 11, 93, 78, P.ironDark, MAT_METAL);
  g.box(2, 75, 77, 18, 90, 78, P.cedarDeep, 'timber');
  g.box(4, 77, 79, 16, 88, 79, P.creamTrim, 'plaster');
  if (isHighDetail) {
    // Autumn crimson border accents & target emblem lines on wooden signboard
    g.box(4, 87, 79, 16, 88, 79, P.autumnCrimson, 'silk');
    g.box(6, 83, 79, 14, 83, 79, P.cedarDeep, 'timber');
    g.box(7, 80, 79, 13, 80, 79, P.cedarDeep, 'timber');
    g.set(4, 77, 79, P.brassStud, MAT_METAL);
    g.set(16, 77, 79, P.brassStud, MAT_METAL);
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

  // 1. Moisture-proof floor sills & bare front throwing/archery counter with hollowed rear storage
  buildFloorSillsAndFrontCounter(g, P, isHighDetail);

  // 2. Four corner posts, rear slatted back-screen, pure empty prize shelves & target hook bar
  buildRearFrameShelvesAndTargetBar(g, P, isHighDetail);

  // 3. Autumn striped canopy roof, maple pennant bunting & front-left wooden festival signboard
  buildCanopyBuntingAndSignboard(g, P, isHighDetail);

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
