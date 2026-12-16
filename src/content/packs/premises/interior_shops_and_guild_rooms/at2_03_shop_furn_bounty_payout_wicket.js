/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/at2_03_shop_furn_bounty_payout_wicket.js
 * AT2-03 Seat 7 Standalone Atomic Furnishing Module:
 * `c8_shop_furn_bounty_payout_wicket` - 赏金兑付铁栅柜台 (Guild Bounty Payout Wicket Counter).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: heavy walnut & copper-trimmed guild bursar counter base, rear
 *     clerk kneehole with twin articulated locked strong-drawer banks, thick copper-bound walnut
 *     countertop with a recessed semicircular brass coin-pass scoop dish and bare call-bell pad,
 *     upper forged wrought-iron security grate window with semicircular hand-pass opening under a
 *     carved arched lintel header, and an empty left oak-framed bounty noticeboard bay.
 *  2. Zero baked loose items (no baked coin sacks, ledgers, quill pens, inkwells, wax-seal boxes,
 *     or pinned bounty posters); all transaction props and notices attach via `atomicSpec` ports
 *     (`counter`, `station`, `surface`, `display`, `storage`).
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 8`,
 *     exact `surfaceTopY = 1.003`, zero-error floor alignment (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and `kineticParts = []` with drawer/wicket metadata in `kineticMetadata`.
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_bounty_payout_wicket';

const VS = 0.017;
const DIM_X = 124;
const DIM_Y = 120;
const DIM_Z = 60;

const MAT_WOOD = 'wood';
const MAT_METAL = 'metal';

const SURFACE_TOP_Y = 1.003; // y = 59 * 0.017m (copper-bound walnut counter deck)

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'drawer_bounty_left_slide',
    kind: 'sliding_strongbox_drawer',
    pivotMeters: Object.freeze([-0.6, 0.65, -0.32]),
    axis: 'z',
    travelMeters: 0.3,
  }),
  Object.freeze({
    id: 'drawer_bounty_right_slide',
    kind: 'sliding_strongbox_drawer',
    pivotMeters: Object.freeze([0.6, 0.65, -0.32]),
    axis: 'z',
    travelMeters: 0.3,
  }),
  Object.freeze({
    id: 'wicket_grate_pass_latch',
    kind: 'brass_wicket_latch',
    pivotMeters: Object.freeze([0.0, 1.24, 0.24]),
    axis: 'x',
    amplitudeDeg: 35.0,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '赏金兑付铁栅柜台',
  nameEn: 'Guild Bounty Payout Wicket Counter',
  lore: '公会内堂半封闭锻铁栏栅赏金兑付柜台，厚胡桃木包铜台面嵌半圆形黄铜递钱槽与铜铃座，内侧配双排带锁赏金强柜抽屉与书记官工作台，左侧设空悬赏告示框，专供核验讨伐信物与拨付赏金。',
  category: 'furnishing',
  domain: 'premises',
  functionalSlotType: 'counter',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 1,
  heightM: 1.99,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'premises',
    'furnishing',
    'guild_room',
    'counter',
    'bounty_wicket',
    'atomic_host',
    'at2_03',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 8,
    capacityKg: 48,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'drawer_bounty_left',
      kind: 'slide',
      axis: Object.freeze([0, 0, -1]),
      rangeM: Object.freeze([0, 0.3]),
      pivot: Object.freeze([-0.6, 0.65, -0.32]),
    }),
    Object.freeze({
      node: 'drawer_bounty_right',
      kind: 'slide',
      axis: Object.freeze([0, 0, -1]),
      rangeM: Object.freeze([0, 0.3]),
      pivot: Object.freeze([0.6, 0.65, -0.32]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_wicket_customer_front',
      actionId: 'claim_bounty_reward',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.58 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.04 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_wicket_clerk_rear',
      actionId: 'process_bounty_ledger',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -1.04 }) }),
      yawRad: 0.0,
    }),
    Object.freeze({
      id: 'sock_bounty_drawer_left',
      actionId: 'access_bounty_strongbox',
      part: 'drawer_bounty_left',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 0.0, z: -0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 0.0, z: -0.6 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 0.0, z: -1.04 }) }),
      yawRad: 0.0,
    }),
    Object.freeze({
      id: 'sock_bounty_drawer_right',
      actionId: 'access_bounty_strongbox',
      part: 'drawer_bounty_right',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0.0, z: -0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0.0, z: -0.6 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.6, y: 0.0, z: -1.04 }) }),
      yawRad: 0.0,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'counter_bounty_payout',
      kind: 'counter',
      socket: 'sock_wicket_customer_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.24]),
    }),
    Object.freeze({
      id: 'station_bounty_ledger',
      kind: 'station',
      socket: 'sock_wicket_clerk_rear',
      at: Object.freeze([0.0, SURFACE_TOP_Y, -0.14]),
      domain: 'guild_accounting',
    }),
    Object.freeze({
      id: 'surface_payout_sill',
      kind: 'surface',
      socket: 'sock_wicket_customer_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.28]),
      clearanceM: Object.freeze([0.62, 0.22, 0.24]),
      accepts: Object.freeze(['coin_pouch', 'bounty_token', 'bounty_scroll', 'receipt', 'service_bell']),
    }),
    Object.freeze({
      id: 'surface_clerk_desk',
      kind: 'surface',
      socket: 'sock_wicket_clerk_rear',
      at: Object.freeze([0.0, SURFACE_TOP_Y, -0.16]),
      clearanceM: Object.freeze([0.84, 0.36, 0.34]),
      accepts: Object.freeze(['ledger_book', 'inkwell', 'quill_pen', 'wax_seal', 'coin_pouch']),
    }),
    Object.freeze({
      id: 'display_bounty_board',
      kind: 'display',
      socket: 'sock_wicket_customer_front',
      at: Object.freeze([-0.62, 1.4, 0.32]),
      clearanceM: Object.freeze([0.54, 0.62, 0.08]),
      accepts: Object.freeze(['bounty_notice', 'wanted_poster', 'guild_plaque']),
    }),
    Object.freeze({
      id: 'storage_bounty_drawer_left',
      kind: 'storage',
      socket: 'sock_bounty_drawer_left',
      node: 'drawer_bounty_left',
      at: Object.freeze([-0.6, 0.65, -0.22]),
      slots: 4,
      accepts: Object.freeze(['coin_pouch', 'bounty_token', 'bounty_scroll', 'wax_seal']),
    }),
    Object.freeze({
      id: 'storage_bounty_drawer_right',
      kind: 'storage',
      socket: 'sock_bounty_drawer_right',
      node: 'drawer_bounty_right',
      at: Object.freeze([0.6, 0.65, -0.22]),
      slots: 4,
      accepts: Object.freeze(['coin_pouch', 'ledger_book', 'bounty_token', 'key_ring']),
    }),
  ]),
});

function createPalette() {
  return {
    walnutDark: (_x, y) => ((y >> 4) & 1 ? 0x452f1e : 0x3b2718),
    walnutRich: (_x, y) => ((y >> 4) & 1 ? 0x6e4b31 : 0x61412a),
    oakDrawer: 0x855c3c,
    corkBoard: (x, y) => (((x >> 2) + (y >> 2)) & 1 ? 0x9c7b54 : 0x8f6f4a),
    marbleSill: 0xe6dfd0,
    ironGrate: 0x292c33,
    agedBronze: 0x9c7338,
    brightBrass: 0xd9a846,
    copperEdge: 0xb56d3c,
  };
}

function buildCounterBaseAndDrawers(g, P) {
  // Molded dark-walnut plinth base (y = 0..5, x = 6..118, z = 10..48)
  g.box(6, 0, 10, 118, 5, 48, P.walnutDark, MAT_WOOD);
  // Corner forged iron kick-plates at floor base
  g.box(5, 0, 44, 10, 5, 49, P.ironGrate, MAT_METAL);
  g.box(114, 0, 44, 119, 5, 49, P.ironGrate, MAT_METAL);

  // Main rich-walnut counter body (y = 6..54, x = 8..116, z = 12..46)
  g.box(8, 6, 12, 116, 54, 46, P.walnutRich, MAT_WOOD);

  // Front decorative beveled walnut panels framed with bronze trim
  for (const px of [13, 48, 83]) {
    g.box(px, 10, 46, px + 28, 48, 47, P.walnutDark, MAT_WOOD);
    g.box(px + 2, 12, 47, px + 26, 46, 47, P.agedBronze, MAT_METAL);
    g.box(px + 4, 14, 47, px + 24, 44, 47, P.walnutRich, MAT_WOOD);
  }

  // Rear clerk kneehole recess (x = 44..80, y = 6..48, z = 11..32)
  g.clearBox(44, 6, 11, 80, 48, 32);
  // Under-counter rear cross-apron beam
  g.box(44, 49, 12, 80, 54, 18, P.walnutDark, MAT_WOOD);

  // Twin rear locked strong-drawer banks (left x = 12..40, right x = 84..112)
  for (const dy of [10, 24, 38]) {
    // Left bank drawers + brass cup pulls & keyhole escutcheons
    g.box(12, dy, 11, 40, dy + 11, 24, P.oakDrawer, MAT_WOOD);
    g.box(23, dy + 4, 10, 29, dy + 6, 11, P.brightBrass, MAT_METAL);
    g.box(25, dy + 8, 10, 27, dy + 9, 11, P.ironGrate, MAT_METAL);

    // Right bank drawers + brass cup pulls & keyhole escutcheons
    g.box(84, dy, 11, 112, dy + 11, 24, P.oakDrawer, MAT_WOOD);
    g.box(95, dy + 4, 10, 101, dy + 6, 11, P.brightBrass, MAT_METAL);
    g.box(97, dy + 8, 10, 99, dy + 9, 11, P.ironGrate, MAT_METAL);
  }

  // Thick copper-bound walnut countertop slab (y = 55..58 -> top flush at 59 * 0.017 = 1.003m)
  g.box(5, 55, 8, 119, 58, 52, P.walnutDark, MAT_WOOD);
  // Burnished copper edge banding wrapping the counter lip
  g.box(4, 56, 52, 120, 58, 53, P.copperEdge, MAT_METAL);
  g.box(4, 56, 7, 120, 58, 8, P.copperEdge, MAT_METAL);
  g.box(4, 56, 8, 5, 58, 52, P.copperEdge, MAT_METAL);
  g.box(119, 56, 8, 120, 58, 52, P.copperEdge, MAT_METAL);

  // Cream-marble transaction sill inlay flush at y = 58
  g.box(42, 58, 34, 82, 58, 51, P.marbleSill);

  // Recessed semicircular brass coin-pass scoop dish right beneath the wicket pass opening
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const r = Math.hypot(dx / 7, dz / 5);
      if (r <= 1.0) {
        g.box(62 + dx, 57, 44 + dz, 62 + dx, 57, 44 + dz, P.brightBrass, MAT_METAL);
        if (r <= 0.72) {
          g.clearBox(62 + dx, 58, 44 + dz, 62 + dx, 58, 44 + dz);
        } else {
          g.box(62 + dx, 58, 44 + dz, 62 + dx, 58, 44 + dz, P.agedBronze, MAT_METAL);
        }
      }
    }
  }

  // Fixed small brass call-bell plinth pad on customer right sill (empty pad, no loose bell baked)
  g.box(79, 58, 46, 83, 58, 50, P.brightBrass, MAT_METAL);
}

function buildUpperWicketGrateAndBoard(g, P, coarse) {
  // Left closed noticeboard partition (x = 8..42, y = 59..108, z = 41..46)
  g.box(8, 59, 41, 42, 108, 46, P.walnutRich, MAT_WOOD);
  // Right privacy partition pier (x = 82..116, y = 59..108, z = 41..46)
  g.box(82, 59, 41, 116, 108, 46, P.walnutRich, MAT_WOOD);

  // Side privacy wing panels returning backward along Z (z = 18..42)
  g.box(8, 59, 18, 12, 106, 42, P.walnutRich, MAT_WOOD);
  g.box(112, 59, 18, 116, 106, 42, P.walnutRich, MAT_WOOD);

  // Empty recessed cork-and-oak bounty noticeboard frame on left front face (ZERO baked posters!)
  g.box(13, 64, 46, 37, 98, 47, P.walnutDark, MAT_WOOD);
  g.box(15, 66, 47, 35, 96, 47, P.corkBoard);
  // Brass pin-rail along top of noticeboard
  g.box(14, 96, 47, 36, 97, 48, P.brightBrass, MAT_METAL);

  // Right front decorative carved panel matching counter rhythm
  g.box(87, 64, 46, 111, 98, 47, P.walnutDark, MAT_WOOD);
  g.box(89, 66, 47, 109, 96, 47, P.agedBronze, MAT_METAL);
  g.box(91, 68, 47, 107, 94, 47, P.walnutRich, MAT_WOOD);

  // Fluted dark-walnut vertical pilasters & brass capitals flanking the wicket opening
  for (const px of [7, 40, 80, 113]) {
    g.box(px, 59, 40, px + 4, 109, 48, P.walnutDark, MAT_WOOD);
    g.box(px - 1, 100, 39, px + 5, 102, 49, P.brightBrass, MAT_METAL);
  }

  // Arched carved walnut & bronze lintel spandrel above the center wicket (x = 43..81)
  const archStep = coarse ? 2 : 1;
  for (let x = 43; x <= 81; x += archStep) {
    const dx = x - 62;
    const archY = 82 + Math.round(Math.sqrt(Math.max(0, 361 - dx * dx)) * 0.78);
    if (archY < 108) {
      g.box(x, archY, 41, Math.min(81, x + archStep - 1), 108, 46, P.walnutRich, MAT_WOOD);
      g.box(x, archY - 1, 40, Math.min(81, x + archStep - 1), archY + 1, 47, P.agedBronze, MAT_METAL);
    }
  }

  // Forged wrought-iron security grate inside the wicket arch (leaving semicircular coin-pass gap y=59..71!)
  // Horizontal brass & iron transom bar at y = 72..73
  g.box(43, 72, 43, 81, 73, 44, P.brightBrass, MAT_METAL);
  // Semicircular brass arch collar framing the hand-pass opening below the transom (x = 53..71)
  g.box(43, 59, 43, 52, 72, 44, P.ironGrate, MAT_METAL);
  g.box(72, 59, 43, 81, 72, 44, P.ironGrate, MAT_METAL);
  g.box(52, 59, 42, 53, 72, 45, P.brightBrass, MAT_METAL);
  g.box(71, 59, 42, 72, 72, 45, P.brightBrass, MAT_METAL);

  // Vertical forged wrought-iron security bars (y = 74..96)
  const barStep = coarse ? 6 : 4;
  for (let bx = 46; bx <= 78; bx += barStep) {
    const dx = bx - 62;
    const topBarY = 82 + Math.round(Math.sqrt(Math.max(0, 361 - dx * dx)) * 0.78) - 1;
    g.box(bx, 74, 43, bx + 1, Math.min(97, topBarY), 44, P.ironGrate, MAT_METAL);
  }
  // Mid-height decorative wrought-iron horizontal tie-bar with brass bosses
  g.box(43, 84, 43, 81, 85, 44, P.ironGrate, MAT_METAL);
  for (let bx = 48; bx <= 76; bx += 8) {
    g.box(bx, 84, 42, bx + 1, 85, 45, P.brightBrass, MAT_METAL);
  }

  // Heavy overhanging carved cornice header (y = 108..116)
  g.box(5, 108, 38, 119, 114, 50, P.walnutDark, MAT_WOOD);
  g.box(4, 114, 37, 120, 116, 51, P.agedBronze, MAT_METAL);
  // Central blank carved guild plaque above the wicket arch
  g.box(43, 101, 48, 81, 110, 51, P.walnutDark, MAT_WOOD);
  g.box(45, 103, 51, 79, 108, 51, P.brightBrass, MAT_METAL);
  g.box(47, 104, 51, 77, 107, 51, P.walnutRich, MAT_WOOD);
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
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const coarse = lodLevel >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();

  buildCounterBaseAndDrawers(g, P);
  buildUpperWicketGrateAndBoard(g, P, coarse);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel };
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
