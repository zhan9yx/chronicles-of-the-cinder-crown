/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/p5f_bounty_payout_wicket.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c8_interior_shops_and_guild_rooms`:
 * `c8_shop_furn_bounty_payout_wicket` (悬赏结算窗 / Guild Bounty Payout Wicket Counter).
 *
 * Pure deterministic hard-voxel guild bursar counter (zero fluid, fabric, or flora channels;
 * coin stacks, wax-sealed parchment bounties, wooden abacus, heavy coin pouch, and iron security
 * bars are all sculpted in pure solid hard micro-voxels):
 * - Grounded dark-walnut and riveted iron-plate corner-armored guild counter base (`groundOffsetY = 0`)
 *   with rear clerk kneehole, twin lockable bursar drawer banks, and thick brass-banded countertop.
 * - Arched brass-and-iron security grate window with semicircular coin-pass opening, crowned by
 *   a carved walnut plaque bearing a raised gilded guild shield crest.
 * - Tabletop props: red-wax-sealed parchment bounty stack with wax seal stamp, walnut counting
 *   abacus, brass coin balance, heavy leather coin sack with gold coin stacks, and brass call bell.
 * - Twin outer-pilaster warm brass wall sconces plus a rear clerk lamp (`emissive_glow`) and
 *   4 beveled `glassPanes` for vivid front, rear, and side night illumination.
 * - Separable pivot-centered kinetic sub-mesh (`wicket_payout_shutter`, `mode: 'actuator'`,
 *   `travel: 'rotate'`, `axis: [1, 0, 0]`, `position: {x, y, z}`, zero double-offset).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_bounty_payout_wicket';

const VS = 0.02; // 50 voxels/m (~1.88m wide x 1.98m tall x 0.84m deep)
const W = 98; // 1.96m
const H = 100; // 2.00m
const D = 46; // 0.92m

// Nominal occupied center: x in [2, 95] -> 49.0; z in [2, 43] -> 23.0
const CX = 49;
const CZ = 23;
const COUNTER_TOP_Y = 50;

const SHUTTER_NODE = 'wicket_payout_shutter';
const SHUTTER_PIVOT = Object.freeze([48.5, 65, 30]);

const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_bounty_adventurer_front',
    role: 'station',
    label: '在悬赏结算窗半圆递币口前呈交讨伐凭证并领取赏金',
    approachLocal: Object.freeze({ position: staticPos(49, 0, 58) }),
    contactLocal: Object.freeze({ position: staticPos(49, COUNTER_TOP_Y, 40) }),
    exitLocal: Object.freeze({ position: staticPos(49, 0, 62) }),
  }),
  Object.freeze({
    id: 'sock_bounty_clerk_rear',
    role: 'surface',
    label: '在书记官内侧柜台核对红蜡封悬赏令并称量金币拨付',
    approachLocal: Object.freeze({ position: staticPos(49, 0, -14) }),
    contactLocal: Object.freeze({ position: staticPos(49, COUNTER_TOP_Y, 8) }),
    exitLocal: Object.freeze({ position: staticPos(49, 0, -18) }),
  }),
  Object.freeze({
    id: 'sock_wicket_shutter_control',
    role: 'control',
    label: '掀合黄铜递币口防盗小窗门开启或暂停赏金结算',
    approachLocal: Object.freeze({ position: staticPos(49, 0, 56) }),
    contactLocal: Object.freeze({ position: staticPos(49, 64, 34) }),
    exitLocal: Object.freeze({ position: staticPos(49, 0, 60) }),
  }),
  Object.freeze({
    id: 'sock_bursar_drawer_storage',
    role: 'storage',
    label: '打开柜台后侧带锁赏金强柜抽屉存取公会钱袋与悬赏卷宗',
    approachLocal: Object.freeze({ position: staticPos(22, 0, -12) }),
    contactLocal: Object.freeze({ position: staticPos(22, 30, 5) }),
    exitLocal: Object.freeze({ position: staticPos(22, 0, -16) }),
  }),
  Object.freeze({
    id: 'sock_wicket_wall_sconces',
    role: 'light',
    label: '点亮窗柱两侧黄铜暖光壁灯照亮悬赏结算窗口',
    approachLocal: Object.freeze({ position: staticPos(8, 0, 52) }),
    contactLocal: Object.freeze({ position: staticPos(7, 74, 32) }),
    exitLocal: Object.freeze({ position: staticPos(4, 0, 56) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'interior_shops_and_guild_rooms',
  variantId: 'p5f_bounty_payout_wicket',
  functionalSlotType: 'counter',
  surfaceTopY: r4(COUNTER_TOP_Y * VS),
  storageProfile: Object.freeze({
    slots: 8,
    kind: 'guild_bounty_payout_strongbox',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: SHUTTER_NODE,
    node: SHUTTER_NODE,
    label: '半圆递币口可掀合黄铜栅格窗门',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    angle: -0.95,
    speed: 1.2,
    phase: 0.0,
    pivot: staticVec3(SHUTTER_PIVOT[0], SHUTTER_PIVOT[1], SHUTTER_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_bounty_payout_station',
      kind: 'station',
      domain: 'commerce',
      socket: 'sock_bounty_adventurer_front',
      node: SHUTTER_NODE,
      at: staticVec3(49, COUNTER_TOP_Y, 34),
    }),
    Object.freeze({
      id: 'port_bounty_counter_surface',
      kind: 'surface',
      socket: 'sock_bounty_clerk_rear',
      at: staticVec3(49, COUNTER_TOP_Y, 20),
      clearanceM: Object.freeze([0.74, 0.34, 0.4]),
      accepts: Object.freeze(['bounty_scroll', 'coin_pouch', 'guild_ledger', 'wax_seal']),
    }),
    Object.freeze({
      id: 'port_guild_crest_display',
      kind: 'display',
      socket: 'sock_bounty_adventurer_front',
      clearanceM: Object.freeze([0.52, 0.2, 0.12]),
      accepts: Object.freeze(['provenance', 'signature_relic', 'collectible', 'portable']),
      at: staticVec3(49, 93, 31),
    }),
    Object.freeze({
      id: 'port_bursar_strongbox_storage',
      kind: 'storage',
      socket: 'sock_bursar_drawer_storage',
      slots: 8,
      accepts: Object.freeze(['coin_pouch', 'bounty_scroll', 'gold_coin', 'trophy_token']),
      at: staticVec3(22, 30, 8),
    }),
    Object.freeze({
      id: 'port_wicket_shutter_control',
      kind: 'control',
      socket: 'sock_wicket_shutter_control',
      node: SHUTTER_NODE,
      at: staticVec3(SHUTTER_PIVOT[0], SHUTTER_PIVOT[1], SHUTTER_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_wicket_sconces_light',
      kind: 'light',
      socket: 'sock_wicket_wall_sconces',
      at: staticVec3(7, 74, 32),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '悬赏结算窗',
  nameEn: 'Guild Bounty Payout Wicket Counter',
  category: 'furnishing',
  familyId: 'interior_shops_and_guild_rooms',
  variantId: 'p5f_bounty_payout_wicket',
  functionalSlotType: 'counter',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Evaluated surface paint palette (>= 6 distinct colors, strictly legal surface names)
const P = Object.freeze({
  walnutDark: paint('timber', 0x2e1d14),
  walnutMid: paint('timber', 0x4a2f20),
  walnutWarm: paint('timber', 0x69432d),
  mahogany: paint('timber', 0x6e2b20),
  ironDark: paint('metal', 0x252a32),
  ironMid: paint('metal', 0x424a56),
  brassDark: paint('metal', 0x8a6726),
  brassMid: paint('metal', 0xc4983c),
  brassBright: paint('metal', 0xebca6e),
  goldCoin: paint('metal', 0xf5cc49),
  goldHighlight: paint('metal', 0xffe88c),
  parchment: paint('plaster', 0xe6d9bc),
  parchmentEdge: paint('plaster', 0xcab892),
  crimsonWax: paint('glaze', 0xb8222a),
  leatherSack: paint('fur', 0x7d5332),
  leatherDark: paint('fur', 0x57371f),
  hempCord: paint('thatch', 0xc9b180),
  beadAmber: paint('glaze', 0xd4872c),
  lampWarm: paint('glaze', 0xffb645),
  lampCore: paint('glaze', 0xffeba8),
});

function evalColor(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  const cells = g.cells;
  const strideY = g._strideY ?? gx * gz;
  const strideZ = g._strideZ ?? gx;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let y = 0; y < gy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < gz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < gx; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (maxX < minX) {
    return { minX: 0, maxX: gx - 1, minY: 0, maxY: gy - 1, minZ: 0, maxZ: gz - 1, cx: gx / 2, cz: gz / 2 };
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'standard') {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y++) {
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function buildStaticBountyWicket(g, isLod1) {
  // 1. Dark Walnut & Riveted Iron-Plate Corner-Armored Counter Base (y = 0..46, x = 4..93, z = 4..41)
  // Grounded stepped plinth base (y = 0..4)
  fillBox(g, 3, 0, 3, 94, 3, 42, P.walnutDark, 'standard');
  fillBox(g, 4, 4, 4, 93, 46, 41, P.walnutMid, 'standard');
  // Four corner riveted iron-plate armor angles (y = 0..46)
  for (const [cx0, cx1] of [
    [3, 7],
    [90, 94],
  ]) {
    for (const [cz0, cz1] of [
      [3, 7],
      [38, 42],
    ]) {
      fillBox(g, cx0, 0, cz0, cx1, 46, cz1, P.ironDark, 'metal');
      if (!isLod1) {
        for (let ry = 6; ry <= 42; ry += 9) {
          fillBox(g, cx0 + 1, ry, cz1, cx0 + 1, ry, cz1, P.brassBright, 'metal');
          fillBox(g, cx0 + 1, ry, cz0, cx0 + 1, ry, cz0, P.brassBright, 'metal');
        }
      }
    }
  }

  // Front (+Z) Adventurer-Side Recessed Wainscoting Panels & Brass Foot-Rail
  for (const [bx0, bx1] of [
    [10, 31],
    [35, 62],
    [66, 87],
  ]) {
    fillBox(g, bx0, 8, 41, bx1, 42, 41, P.walnutDark, 'standard');
    fillBox(g, bx0 + 2, 10, 41, bx1 - 2, 40, 41, P.walnutWarm, 'standard');
    fillBox(g, bx0 + 4, 13, 41, bx1 - 4, 37, 41, P.walnutMid, 'standard');
  }
  // Vertical forged-iron divider straps between front bays
  fillBox(g, 32, 4, 40, 34, 46, 42, P.ironDark, 'metal');
  fillBox(g, 63, 4, 40, 65, 46, 42, P.ironDark, 'metal');
  // Front brass kick-rail along base (y = 4..5, z = 42..43)
  fillBox(g, 10, 4, 42, 87, 5, 43, P.brassMid, 'metal');

  // Rear (-Z) Clerk Kneehole & Twin Lockable Bursar Drawer Banks
  clearBox(g, 35, 4, 4, 62, 38, 15);
  fillBox(g, 35, 7, 12, 62, 8, 13, P.brassMid, 'metal'); // Clerk footrest rail
  for (const [dx0, dx1] of [
    [9, 32],
    [65, 88],
  ]) {
    for (const [dy0, dy1] of [
      [8, 17],
      [19, 28],
      [30, 39],
    ]) {
      fillBox(g, dx0, dy0, 4, dx1, dy1, 4, P.walnutWarm, 'standard');
      const my = Math.floor((dy0 + dy1) / 2);
      const mx = Math.floor((dx0 + dx1) / 2);
      fillBox(g, mx - 3, my, 3, mx + 3, my + 1, 3, P.brassBright, 'metal');
    }
  }

  // 2. Thick Brass-Banded Walnut Countertop & Semicircular Coin-Pass Scoop Tray (y = 47..50)
  fillBox(g, 2, 47, 2, 95, 49, 43, P.walnutDark, 'standard');
  fillBox(g, 4, 50, 4, 93, 50, 41, P.walnutWarm, 'standard');
  // Brass perimeter edging band around countertop
  fillBox(g, 2, 48, 2, 95, 50, 3, P.brassMid, 'metal');
  fillBox(g, 2, 48, 42, 95, 50, 43, P.brassMid, 'metal');
  fillBox(g, 2, 48, 2, 3, 50, 43, P.brassMid, 'metal');
  fillBox(g, 94, 48, 2, 95, 50, 43, P.brassMid, 'metal');
  // Recessed semicircular brass coin-pass scoop tray at center (x = 41..56, z = 28..38)
  fillBox(g, 41, 50, 28, 56, 50, 38, P.brassBright, 'metal');

  // 3. Arched Brass & Wrought-Iron Security Grate Payout Window (y = 51..98, z = 28..33)
  // Four heavy walnut-and-iron pilasters
  for (const [px0, px1] of [
    [8, 12],
    [29, 32],
    [65, 68],
    [85, 89],
  ]) {
    fillBox(g, px0, 51, 28, px1, 88, 33, P.walnutDark, 'standard');
    fillBox(g, px0, 51, 29, px1, 53, 33, P.brassMid, 'metal');
    fillBox(g, px0, 86, 29, px1, 88, 33, P.brassBright, 'metal');
  }
  // Upper cornice header beam (y = 88..91)
  fillBox(g, 6, 88, 27, 91, 90, 34, P.walnutMid, 'standard');
  fillBox(g, 7, 91, 28, 90, 92, 33, P.brassMid, 'metal');

  // Central Guild Gilded Shield-Crest Wooden Plaque crowning the arch (x = 34..63, y = 92..99)
  fillBox(g, 34, 92, 28, 63, 97, 33, P.walnutDark, 'standard');
  fillBox(g, 38, 98, 29, 59, 99, 32, P.brassBright, 'metal');
  // Raised gilded guild shield crest on both front (+Z) & rear (-Z) faces of plaque
  for (const pz of [27, 34]) {
    fillBox(g, 45, 92, pz, 52, 97, pz, P.goldCoin, 'metal');
    fillBox(g, 47, 93, pz, 50, 96, pz, P.crimsonWax, 'standard');
    fillBox(g, 48, 94, pz, 49, 95, pz, P.goldHighlight, 'metal');
  }

  // Left & Right Security Grate Bays (x = 13..28 and x = 69..84, y = 51..87)
  const barStep = isLod1 ? 5 : 4;
  for (let bx = 15; bx <= 27; bx += barStep) {
    fillBox(g, bx, 51, 30, bx, 87, 31, P.ironDark, 'metal');
    fillBox(g, bx, 69, 30, bx, 70, 31, P.brassBright, 'metal');
  }
  for (let bx = 71; bx <= 83; bx += barStep) {
    fillBox(g, bx, 51, 30, bx, 87, 31, P.ironDark, 'metal');
    fillBox(g, bx, 69, 30, bx, 70, 31, P.brassBright, 'metal');
  }
  fillBox(g, 13, 69, 30, 28, 70, 31, P.brassMid, 'metal');
  fillBox(g, 69, 69, 30, 84, 70, 31, P.brassMid, 'metal');

  // Center Payout Bay (x = 33..64): arched upper grate bars above semicircular pass opening (y = 51..64)
  for (let bx = 35; bx <= 62; bx += barStep) {
    const dx = Math.abs(bx - 48.5);
    // Semicircular cutout below y = 64 for dx < 10
    const yStart = dx < 10 ? Math.round(51 + Math.sqrt(Math.max(0, 100 - dx * dx)) * 1.35) : 51;
    fillBox(g, bx, yStart, 30, bx, 87, 31, P.ironDark, 'metal');
  }
  // Curved brass arch framing the semicircular pass-through opening (y = 51..65)
  for (let ang = 0; ang <= Math.PI; ang += 0.08) {
    const ax = Math.round(48.5 + Math.cos(ang) * 10.5);
    const ay = Math.round(51 + Math.sin(ang) * 14.0);
    fillBox(g, ax, ay, 29, ax + 1, ay + 1, 32, P.brassBright, 'metal');
  }
  // Upper transom bar & decorative arched top inside center bay
  fillBox(g, 33, 65, 30, 64, 66, 31, P.brassMid, 'metal');
  fillBox(g, 33, 84, 29, 37, 87, 32, P.brassDark, 'metal');
  fillBox(g, 60, 84, 29, 64, 87, 32, P.brassDark, 'metal');

  // 4. Countertop Guild Transaction Props (y = 51..64)
  // (a) Stacked Red-Wax-Sealed Parchment Bounty Scrolls & Wax Seal Stamp (clerk left: x = 13..26, z = 14..24)
  fillBox(g, 13, 51, 14, 24, 52, 23, P.parchmentEdge, 'standard');
  fillBox(g, 14, 53, 15, 25, 54, 24, P.parchment, 'standard');
  fillBox(g, 19, 55, 19, 21, 55, 21, P.crimsonWax, 'standard'); // Bright red wax seal on top bounty!
  // Turned mahogany-and-brass wax seal stamp standing beside stack
  fillBox(g, 26, 51, 16, 28, 52, 18, P.brassBright, 'metal');
  fillBox(g, 27, 53, 17, 27, 56, 17, P.mahogany, 'standard');

  // (b) Walnut & Brass Counting Abacus on front-left ledge (x = 13..26, y = 51..57, z = 34..40)
  fillBox(g, 13, 51, 35, 26, 52, 39, P.walnutDark, 'standard');
  fillBox(g, 13, 53, 35, 14, 57, 39, P.walnutWarm, 'standard');
  fillBox(g, 25, 53, 35, 26, 57, 39, P.walnutWarm, 'standard');
  fillBox(g, 13, 57, 35, 26, 57, 39, P.walnutDark, 'standard');
  for (const ry of [53, 55]) {
    fillBox(g, 15, ry, 37, 24, ry, 37, P.brassMid, 'metal');
    fillBox(g, 16, ry, 36, 18, ry, 38, P.beadAmber, 'standard');
    fillBox(g, 21, ry, 36, 23, ry, 38, P.beadAmber, 'standard');
  }

  // (c) Miniature Brass Coin-Weighing Balance (clerk right: x = 70..82, y = 51..64, z = 15..23)
  fillBox(g, 73, 51, 16, 79, 52, 22, P.brassDark, 'metal');
  fillBox(g, 75, 53, 18, 77, 62, 20, P.brassBright, 'metal');
  fillBox(g, 70, 62, 18, 82, 63, 20, P.brassBright, 'metal');
  fillBox(g, 71, 56, 19, 71, 61, 19, P.brassMid, 'metal');
  fillBox(g, 81, 56, 19, 81, 61, 19, P.brassMid, 'metal');
  fillBox(g, 69, 54, 17, 73, 55, 21, P.brassMid, 'metal');
  fillBox(g, 79, 54, 17, 83, 55, 21, P.brassMid, 'metal');
  fillBox(g, 70, 56, 18, 72, 57, 20, P.goldCoin, 'metal');

  // (d) Heavy Leather Coin Sack Overflowing with Gold Coins (front-right ledge: x = 70..83, z = 34..41)
  fillBox(g, 71, 51, 35, 78, 56, 40, P.leatherSack, 'standard');
  fillBox(g, 72, 57, 36, 77, 58, 39, P.hempCord, 'standard'); // Cinched neck cord
  fillBox(g, 72, 59, 36, 77, 60, 39, P.goldHighlight, 'metal'); // Overflowing gold coins!
  // Neat stacked gold sovereign piles beside sack
  fillBox(g, 80, 51, 35, 82, 55, 37, P.goldCoin, 'metal');
  fillBox(g, 80, 51, 38, 83, 53, 40, P.goldHighlight, 'metal');

  // (e) Brass Guild Call Bell on front center-right ledge (x = 59..63, y = 51..54, z = 36..40)
  fillBox(g, 59, 51, 36, 63, 51, 40, P.ironDark, 'metal');
  fillBox(g, 60, 52, 37, 62, 53, 39, P.brassBright, 'metal');
  fillBox(g, 61, 54, 38, 61, 54, 38, P.goldHighlight, 'metal');

  // 5. Twin Outer-Pilaster Warm Brass Wall Sconces (Left x = 3..9, Right x = 88..94, y = 68..83, z = 28..35)
  for (const [sx, bracketX0, bracketX1] of [
    [5, 6, 9],
    [91, 88, 91],
  ]) {
    fillBox(g, bracketX0, 71, 30, bracketX1, 73, 32, P.brassDark, 'metal'); // Wall mount arm
    fillBox(g, sx - 2, 69, 29, sx + 2, 71, 33, P.brassMid, 'metal'); // Lower sconce cup
    // Four corner brass cage bars
    for (const [dx, dz] of [
      [-2, -2],
      [2, -2],
      [-2, 2],
      [2, 2],
    ]) {
      fillBox(g, sx + dx, 72, 31 + dz, sx + dx, 79, 31 + dz, P.brassBright, 'metal');
    }
    // Bright warm-orange sconce flame core (3x5x3 emissive_glow) visible from front, back, and sides
    fillBox(g, sx - 1, 72, 30, sx + 1, 77, 32, P.lampWarm, 'emissive_glow');
    fillBox(g, sx, 73, 31, sx, 76, 31, P.lampCore, 'emissive_glow');
    // Stepped brass lantern crown
    fillBox(g, sx - 2, 79, 29, sx + 2, 81, 33, P.brassDark, 'metal');
    fillBox(g, sx - 1, 82, 30, sx + 1, 83, 32, P.brassBright, 'metal');
  }

  // Rear clerk desk warm lamp (x = 34..38, y = 51..61, z = 11..15) for extra rear night warmth
  fillBox(g, 34, 51, 11, 38, 53, 15, P.brassDark, 'metal');
  fillBox(g, 35, 54, 12, 37, 58, 14, P.lampWarm, 'emissive_glow');
  fillBox(g, 34, 59, 11, 38, 61, 15, P.brassMid, 'metal');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.44,
    metalness: 0.72,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  const dx = pivotObj.x - ox;
  const dy = pivotObj.y - oy;
  const dz = pivotObj.z - oz;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (!buf.materialKey) buf.materialKey = 'metal';
    buf.name = name;
  }
  const shutterBuf = buffers[0];
  const mirrorChild = {
    isObject3D: true,
    isMesh: true,
    type: 'Mesh',
    name,
    materialKey: shutterBuf?.materialKey || 'metal',
    sharedMaterialKey: shutterBuf?.materialKey || 'metal',
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    pivot: [pivotObj.x, pivotObj.y, pivotObj.z],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    geometry: {
      attributes: {
        position: { array: shutterBuf?.positions, itemSize: 3, count: (shutterBuf?.positions?.length || 0) / 3 },
        normal: { array: shutterBuf?.normals, itemSize: 3, count: (shutterBuf?.normals?.length || 0) / 3 },
        color: { array: shutterBuf?.colors, itemSize: 3, count: (shutterBuf?.colors?.length || 0) / 3 },
      },
      index: shutterBuf?.indices ? { array: shutterBuf.indices, count: shutterBuf.indices.length } : null,
      vertexCount: shutterBuf?.vertexCount ?? 0,
      quadCount: shutterBuf?.quadCount ?? 0,
      dispose() {},
    },
    castShadow: true,
    receiveShadow: true,
    updateMatrix() {},
  };
  return { buffers, mirrorChild, subHandle };
}

function buildWicketShutterGrid() {
  // Hinged semicircular brass-and-iron payout wicket shutter (18x12x3), top-center pivot
  const sg = new VoxelCraftGrid(18, 12, 3, { voxelSizeMeters: VS });
  // Top horizontal brass hinge bar
  fillBox(sg, 0, 10, 0, 17, 11, 2, P.brassBright, 'metal');
  // Semicircular brass-bordered iron grate shutter panel
  for (let y = 0; y <= 10; y++) {
    for (let x = 1; x <= 16; x++) {
      const dx = (x - 8.5) / 7.5;
      const dy = (10 - y) / 10;
      if (dx * dx + dy * dy <= 1.05) {
        const isEdge = dx * dx + dy * dy >= 0.72 || y === 10;
        const isBar = x % 3 === 0 || y === 5;
        if (isEdge) {
          fillBox(sg, x, y, 1, x, y, 1, P.brassMid, 'metal');
        } else if (isBar) {
          fillBox(sg, x, y, 1, x, y, 1, P.ironDark, 'metal');
        }
      }
    }
  }
  // Bottom center brass pull knob
  fillBox(sg, 8, 1, 2, 9, 2, 2, P.goldHighlight, 'metal');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(W, H, D, VS);
  buildStaticBountyWicket(g, isLod1);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 beveled glass panes: left & right security window bays + twin sconce front shields
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'wicket_bay_glass_left',
      position: Object.freeze([toX(20.5), toY(69), toZ(30.5)]),
      size: Object.freeze([0.32, 0.72]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd6eef2,
      opacity: 0.24,
    }),
    Object.freeze({
      id: 'wicket_bay_glass_right',
      position: Object.freeze([toX(76.5), toY(69), toZ(30.5)]),
      size: Object.freeze([0.32, 0.72]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xd6eef2,
      opacity: 0.24,
    }),
    Object.freeze({
      id: 'sconce_left_glass_front',
      position: Object.freeze([toX(5), toY(75), toZ(33.2)]),
      size: Object.freeze([0.08, 0.14]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'sconce_right_glass_front',
      position: Object.freeze([toX(91), toY(75), toZ(33.2)]),
      size: Object.freeze([0.08, 0.14]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffe8b0,
      opacity: 0.34,
    }),
  ]);

  const shutterPivotObj = { x: toX(SHUTTER_PIVOT[0]), y: toY(SHUTTER_PIVOT[1]), z: toZ(SHUTTER_PIVOT[2]) };
  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: Object.freeze([shutterPivotObj.x, shutterPivotObj.y, shutterPivotObj.z]) }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.56,
    metalness: 0.46,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const { buffers: shutterBuffers, mirrorChild: shutterNode, subHandle } = buildKineticSubNode(
    SHUTTER_NODE,
    buildWicketShutterGrid(),
    shutterPivotObj,
    lodLevel,
    { alignX: 'center', alignY: 'top', alignZ: 'center' }
  );

  handle.object3D.buffers = [
    ...(handle.object3D.buffers ?? []),
    ...shutterBuffers,
  ];
  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    shutterNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === SHUTTER_NODE) return shutterNode;
    return prevGetByName ? prevGetByName(targetName) : null;
  };
  const baseDispose = handle.dispose.bind(handle);
  handle.dispose = () => {
    subHandle?.dispose?.();
    baseDispose();
  };

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
