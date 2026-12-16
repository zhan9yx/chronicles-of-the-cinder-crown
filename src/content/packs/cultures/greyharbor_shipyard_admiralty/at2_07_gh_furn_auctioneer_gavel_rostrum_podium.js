/**
 * c4_gh_furn_auctioneer_gavel_rostrum_podium - 灰港海事拍卖宣讲台 (Greyharbor Prow-Shaped Teak Maritime Auction Rostrum)
 * AT2-07 Seat 8 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host maritime auction rostrum: zero baked auction gavels, nautical charts, ledgers,
 *   ship bells, or bid paddles; all auction gear and lots dock through atomicSpec ports
 * - Grounded riveted brass-hooped marine teak plinth (Y = 0.0m flush) with a single rear
 *   auctioneer boarding step trimmed in crimson runner cloth and brass stair nosing
 * - Ship-prow faceted dark marine-teak rostrum hull featuring a deep-navy admiralty shield
 *   inlaid with a high-relief forged brass anchor and rolling sea-wave chevron emblem
 * - Slanted teak lectern deck with lower retention lip, bare circular brass gavel sounding-block,
 *   left emerald-leather auction-lot display pad, and rear lockable charter drawer
 * - Full v1 atomicSpec validated by readAtomicSpec: auction station, lectern surface, lot display,
 *   admiralty crest text readout, and 6-slot charter drawer storage matching storageProfile.slots
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.015;
const W = 92;
const H = 84;
const D = 64;

const CX = 46;
const CZ = 32;

const PODIUM_TOP_Y = 72;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c4_gh_furn_auctioneer_gavel_rostrum_podium';

export const spec = Object.freeze({
  id: entryId,
  name: '灰港海事拍卖宣讲台',
  nameEn: 'Greyharbor Prow-Shaped Teak Maritime Auction Rostrum',
  category: 'furnishing',
  functionalSlotType: 'counter',
  lore: '灰港造船海军署拍卖堂专用深色船用柚木船艏造型宣讲台，铆钉黄铜箍加固底座与后侧一级登台踏步，正面镶嵌深海蓝盾底船锚海波黄铜浮雕徽记，台面配倾斜挡条讲台、空置圆铜击槌座与后侧带锁海事契约抽屉。',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: toWorldY(80),
  palette: Object.freeze({
    teakDark: 0x3b1f14,
    teakRich: 0x5f3222,
    oakWarm: 0x7c4830,
    navyShield: 0x183252,
    leatherEmerald: 0x225a48,
    runnerCrimson: 0x9b262a,
    brassGold: 0xe0ae45,
    ironDark: 0x2b2e36,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(PODIUM_TOP_Y),
  storageProfile: Object.freeze({
    slots: 6,
    kind: 'maritime_auction_charter_drawer',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'charter_contract_drawer',
      kind: 'slide_drawer',
      axis: Object.freeze([0, 0, -1]),
      pivot: Object.freeze([toWorldX(46), toWorldY(45), toWorldZ(25)]),
      minM: 0,
      maxM: 0.28,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_auctioneer_rear',
      actionId: 'conduct_maritime_prize_auction',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -0.84 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -0.48 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -0.98 }),
      }),
      yawRad: 0,
    }),
    Object.freeze({
      id: 'sock_charter_drawer',
      actionId: 'open_maritime_charter_drawer',
      part: 'charter_contract_drawer',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -0.9 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -0.54 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -1.04 }),
      }),
      yawRad: 0,
    }),
    Object.freeze({
      id: 'sock_bidder_front',
      actionId: 'inspect_maritime_auction_lot',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -0.18, y: 0.0, z: 0.92 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -0.18, y: 0.0, z: 0.6 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -0.18, y: 0.0, z: 1.06 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'maritime_auction_station',
      kind: 'station',
      domain: 'auction',
      socket: 'sock_auctioneer_rear',
      at: [toWorldX(60), toWorldY(PODIUM_TOP_Y), toWorldZ(42)],
    },
    {
      id: 'lectern_gavel_surface',
      kind: 'surface',
      socket: 'sock_auctioneer_rear',
      at: [toWorldX(60), toWorldY(PODIUM_TOP_Y), toWorldZ(42)],
      accepts: ['auction_gavel', 'nautical_chart', 'auction_ledger', 'ship_bell', 'bid_paddle'],
      clearanceM: [0.5, 0.35, 0.42],
    },
    {
      id: 'auction_lot_display',
      kind: 'display',
      socket: 'sock_bidder_front',
      at: [toWorldX(28), toWorldY(PODIUM_TOP_Y), toWorldZ(41)],
      accepts: ['maritime_relic', 'charter_deed', 'ship_bell', 'prize_artifact', 'bid_paddle'],
      clearanceM: [0.42, 0.48, 0.38],
    },
    {
      id: 'admiralty_crest_text',
      kind: 'text',
      socket: 'sock_bidder_front',
      at: [toWorldX(46), toWorldY(42), toWorldZ(57)],
    },
    {
      id: 'charter_drawer_storage',
      kind: 'storage',
      socket: 'sock_charter_drawer',
      node: 'charter_contract_drawer',
      at: [toWorldX(46), toWorldY(45), toWorldZ(30)],
      accepts: ['charter_deed', 'auction_ledger', 'nautical_chart', 'bid_paddle', 'auction_gavel'],
      slots: 6,
    },
  ],
};

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi += 1) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi += 1) {
      const buf = handle.object3D.buffers[bi];
      const pos = buf.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += deltaY;
        }
      }
      if (buf.bounds) {
        buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
      }
    }
    if (handle.bounds) {
      handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const detailed = lod === 0;

  const g = grid(W, H, D, VS);
  const P = spec.palette;

  // 1. Grounded riveted brass-hooped marine-teak plinth & rear single boarding step (Y = 0..10)
  // Main podium base plinth
  g.box(12, 0, 24, 79, 6, 56, P.teakDark, 'wood');
  // Prow-beveled front extension of plinth
  g.box(22, 0, 56, 69, 6, 58, P.teakDark, 'wood');
  // Riveted brass base reinforcement strake around the plinth
  g.box(12, 2, 24, 79, 3, 56, P.brassGold, 'metal');
  if (detailed) {
    for (let rx = 14; rx <= 76; rx += 8) {
      g.set(rx, 2, 56, P.ironDark, 'metal');
      g.set(rx, 3, 56, P.ironDark, 'metal');
    }
  }
  // Rear auctioneer single boarding step (z = 6..24, y = 0..9)
  g.box(16, 0, 6, 75, 8, 24, P.teakDark, 'wood');
  g.box(20, 8, 8, 71, 9, 23, P.runnerCrimson, 'cloth');
  g.box(16, 8, 6, 75, 9, 7, P.brassGold, 'metal'); // brass stair nosing bar

  // 2. Ship-prow faceted marine-teak rostrum body (x = 15..76, y = 6..67, z = 25..56)
  g.box(15, 6, 25, 76, 67, 52, P.teakRich, 'wood');
  // Prow-faceted front hull bulge stepping forward toward centerline (z = 53..57)
  g.box(21, 6, 52, 70, 67, 54, P.teakRich, 'wood');
  g.box(31, 6, 54, 60, 67, 56, P.teakRich, 'wood');
  // Vertical marine-oak framing ribs & corner posts
  for (const px of [15, 22, 69, 75]) {
    g.box(px, 6, 25, px + 1, 67, 53, P.teakDark, 'wood');
  }
  // Horizontal brass hull-strake moldings across the rostrum body
  g.box(15, 14, 25, 76, 15, 55, P.brassGold, 'metal');
  g.box(15, 63, 25, 76, 64, 55, P.brassGold, 'metal');
  if (detailed) {
    // Riveted brass vertical corner guards & plank grooves
    for (const ry of [24, 38, 52]) {
      g.box(15, ry, 52, 17, ry + 1, 53, P.brassGold, 'metal');
      g.box(74, ry, 52, 76, ry + 1, 53, P.brassGold, 'metal');
    }
  }

  // 3. Front navy-blue admiralty shield with forged brass anchor & sea-wave relief (y = 22..56, z = 55..59)
  g.box(35, 24, 55, 56, 54, 57, P.navyShield, 'wood');
  // Brass shield border frame
  g.box(34, 23, 56, 57, 24, 57, P.brassGold, 'metal');
  g.box(34, 54, 56, 57, 55, 57, P.brassGold, 'metal');
  g.box(34, 24, 56, 35, 54, 57, P.brassGold, 'metal');
  g.box(56, 24, 56, 57, 54, 57, P.brassGold, 'metal');
  // High-relief forged brass anchor (shank, stock, ring, curved flukes)
  g.box(CX - 1, 31, 57, CX + 1, 49, 59, P.brassGold, 'metal'); // shank
  g.box(CX - 6, 44, 57, CX + 6, 46, 59, P.brassGold, 'metal'); // stock crossbar
  g.box(CX - 2, 50, 57, CX + 2, 52, 58, P.brassGold, 'metal'); // anchor ring
  // Curved anchor arms & flukes
  g.box(CX - 7, 34, 57, CX - 5, 38, 59, P.brassGold, 'metal');
  g.box(CX + 5, 34, 57, CX + 7, 38, 59, P.brassGold, 'metal');
  g.box(CX - 5, 31, 57, CX + 5, 33, 59, P.brassGold, 'metal');
  if (detailed) {
    // Stylized rolling brass sea-wave chevrons beneath the anchor (y = 26..28)
    for (let wx = 37; wx <= 54; wx += 4) {
      g.box(wx, 26, 58, wx + 1, 27, 58, P.brassGold, 'metal');
      g.box(wx + 2, 27, 58, wx + 3, 28, 58, P.brassGold, 'metal');
    }
  }

  // 4. Rear recessed knee-well & lockable maritime charter drawer (z = 24..37, y = 10..62)
  g.clearBox(24, 10, 25, 67, 62, 37);
  // Charter drawer box suspended inside upper rear bay (y = 39..52, z = 25..37)
  g.box(24, 39, 25, 67, 52, 37, P.teakDark, 'wood');
  g.box(26, 41, 24, 65, 50, 25, P.oakWarm, 'wood'); // drawer front facing auctioneer (-Z)
  // Brass lock escutcheon & twin bail pull handles
  g.box(44, 46, 23, 47, 48, 24, P.brassGold, 'metal');
  g.box(32, 44, 23, 37, 45, 24, P.brassGold, 'metal');
  g.box(54, 44, 23, 59, 45, 24, P.brassGold, 'metal');
  if (detailed) {
    g.set(45, 47, 23, P.ironDark, 'metal'); // keyhole
    g.box(27, 41, 24, 64, 41, 24, P.brassGold, 'metal');
    g.box(27, 50, 24, 64, 50, 24, P.brassGold, 'metal');
  }

  // 5. Left flat emerald-leather lot display wing & right slanted teak lectern deck (y = 66..76)
  // Left level auction-lot display wing (x = 13..43, y = 67..71, z = 26..55)
  g.box(13, 67, 26, 43, 71, 55, P.teakDark, 'wood');
  g.box(16, 71, 29, 41, 71, 52, P.leatherEmerald, 'cloth');
  g.box(13, 71, 54, 43, 73, 56, P.brassGold, 'metal'); // front lot guard rail

  // Right slanted marine-teak lectern deck (x = 44..78, y = 67..75, z = 26..56)
  for (let z = 26; z <= 56; z += 1) {
    const lift = Math.round(((z - 26) / 30) * 6);
    const yTop = 69 + lift;
    g.box(44, 67, z, 78, yTop, z, P.oakWarm, 'wood');
    if (z >= 29 && z <= 53) {
      g.box(46, yTop, z, 75, yTop, z, P.teakRich, 'wood');
    }
  }
  // Raised lower manuscript retention lip along auctioneer edge (z = 26..27)
  g.box(44, 70, 26, 78, 72, 27, P.teakDark, 'wood');
  g.box(44, 72, 26, 78, 72, 26, P.brassGold, 'metal');
  // Front prow cornice crest rail along top of slanted deck (z = 55..57)
  g.box(44, 75, 55, 78, 77, 57, P.teakDark, 'wood');
  g.box(44, 77, 56, 78, 77, 57, P.brassGold, 'metal');

  // 6. Bare inlaid circular brass gavel sounding-block on front-right of lectern (zero baked gavel!)
  const sx = 68;
  const sz = 44;
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= 4.2) {
        const yBase = 69 + Math.round(((sz + dz - 26) / 30) * 6);
        g.box(sx + dx, yBase, sz + dz, sx + dx, yBase + 2, sz + dz, P.brassGold, 'metal');
        if (detailed && dist <= 2.2) {
          g.set(sx + dx, yBase + 2, sz + dz, P.teakDark, 'wood'); // recessed hardwood striking core
        }
      }
    }
  }

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'charter_contract_drawer_slide',
      targetNode: 'charter_contract_drawer',
      mode: 'translate',
      axis: Object.freeze([0, 0, -1]),
      pivot: Object.freeze([toWorldX(46), toWorldY(45), toWorldZ(25)]),
      minM: 0,
      maxM: 0.28,
    }),
  ]);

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
  handle.kineticParts = Object.freeze([]);
  handle.kineticMetadata = kineticMetadata;

  return handle;
}
