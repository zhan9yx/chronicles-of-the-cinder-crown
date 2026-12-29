/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_auction_gavel_rostrum.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c9_hub_social_exhibits_and_life`:
 * `c9_exh_auction_gavel_rostrum` (拍卖铜槌台 / Grand Hall Obsidian and Rosewood Auction Gavel Rostrum).
 *
 * Pure deterministic hard-voxel civic auctioneer rostrum (crimson velvet tapestry, gold-thread
 * trim, auction house balance-scales emblem, lot catalogue ledger, and bidding paddles are all
 * sculpted in pure solid hard micro-voxels):
 * - Stepped octagonal polished obsidian plinth (`groundOffsetY = 0`) with brass step nosing and
 *   rear two-tier crimson-carpeted auctioneer footsteps.
 * - Semi-octagonal carved rosewood rostrum body with fluted obsidian corner pilasters, rear
 *   recessed auction-registry drawer, and front crimson-velvet brocade tapestry bearing a raised
 *   gilded balance-scales crest.
 * - Overhanging brass-molded rosewood deck fitted with a heavy turned sounding block, slanted
 *   lectern holding an open lot catalogue ledger, gilded slot rack with three bidding paddles,
 *   and twin shoulder double-arm brass crystal candelabras (`emissive_glow` flames + 4 crystal
 *   hurricane glass panes visible from all angles at night).
 * - Separable pivot-centered kinetic sub-meshes (`auction_gavel_arm` and `rostrum_brass_bell`,
 *   both `mode: 'oscillate'`, `axis: [1, 0, 0]`, `position: {x, y, z}`, zero double-offset).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_auction_gavel_rostrum';

const VS = 0.02; // 50 voxels/m (~1.38m wide x 1.60m tall x 0.90m deep)
const W = 84; // 1.68m
const H = 88; // 1.76m
const D = 64; // 1.28m

// Nominal occupied center: x in [8, 76] -> 42.0; z in [10, 54] -> 32.0
const CX = 42;
const CZ = 32;
const DECK_Y = 54;

const GAVEL_NODE = 'auction_gavel_arm';
const GAVEL_PIVOT = Object.freeze([49, 59, 31]);

const BELL_NODE = 'rostrum_brass_bell';
const BELL_PIVOT = Object.freeze([66, 63, 26]);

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
    id: 'sock_auctioneer_stand',
    role: 'station',
    label: '登上后侧绯红地毯台阶立于拍卖铜槌台主持竞价',
    approachLocal: Object.freeze({ position: staticPos(42, 0, 62) }),
    contactLocal: Object.freeze({ position: staticPos(42, 10, 44) }),
    exitLocal: Object.freeze({ position: staticPos(42, 0, 66) }),
  }),
  Object.freeze({
    id: 'sock_gavel_strike_control',
    role: 'control',
    label: '挥落重型黄铜拍卖槌敲响红木敲槌墩并摇响侧挂振铃定锤成交',
    approachLocal: Object.freeze({ position: staticPos(49, 0, 58) }),
    contactLocal: Object.freeze({ position: staticPos(49, 56, 36) }),
    exitLocal: Object.freeze({ position: staticPos(49, 0, 62) }),
  }),
  Object.freeze({
    id: 'sock_catalogue_display',
    role: 'display',
    label: '翻阅拍卖台斜置拍品目录册并取用鎏金竞价号牌',
    approachLocal: Object.freeze({ position: staticPos(32, 0, 6) }),
    contactLocal: Object.freeze({ position: staticPos(32, 56, 16) }),
    exitLocal: Object.freeze({ position: staticPos(32, 0, 2) }),
  }),
  Object.freeze({
    id: 'sock_registry_drawer_storage',
    role: 'storage',
    label: '拉开拍卖台后侧带锁登记抽屉存取成交契据与备用号牌',
    approachLocal: Object.freeze({ position: staticPos(42, 0, 60) }),
    contactLocal: Object.freeze({ position: staticPos(42, 42, 38) }),
    exitLocal: Object.freeze({ position: staticPos(42, 0, 64) }),
  }),
  Object.freeze({
    id: 'sock_candelabra_lights',
    role: 'light',
    label: '点亮台肩两侧黄铜双臂水晶暖光烛台照亮大厅主讲位',
    approachLocal: Object.freeze({ position: staticPos(42, 0, 60) }),
    contactLocal: Object.freeze({ position: staticPos(42, 70, 20) }),
    exitLocal: Object.freeze({ position: staticPos(42, 0, 64) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'hub_social_exhibits_and_life',
  variantId: 'p5f_auction_gavel_rostrum',
  functionalSlotType: 'counter',
  surfaceTopY: r4(DECK_Y * VS),
  storageProfile: Object.freeze({
    slots: 4,
    kind: 'auction_registry_drawer',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GAVEL_NODE,
    node: GAVEL_NODE,
    label: '台面黄铜拍卖槌机械敲击臂',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.26,
    speed: 2.1,
    phase: 0.0,
    pivot: staticVec3(GAVEL_PIVOT[0], GAVEL_PIVOT[1], GAVEL_PIVOT[2]),
  }),
  Object.freeze({
    id: BELL_NODE,
    node: BELL_NODE,
    label: '台侧悬挂鎏金黄铜振铃',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.22,
    speed: 2.6,
    phase: 0.7,
    pivot: staticVec3(BELL_PIVOT[0], BELL_PIVOT[1], BELL_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_auctioneer_station',
      kind: 'station',
      domain: 'auction',
      socket: 'sock_auctioneer_stand',
      at: staticVec3(42, 10, 44),
    }),
    Object.freeze({
      id: 'port_rostrum_counter_surface',
      kind: 'surface',
      socket: 'sock_catalogue_display',
      at: staticVec3(42, DECK_Y, 26),
      clearanceM: Object.freeze([1.04, 0.44, 0.48]),
      accepts: Object.freeze(['auction_lot', 'ledger', 'bid_paddle', 'gavel', 'curio_relic']),
    }),
    Object.freeze({
      id: 'port_catalogue_display',
      kind: 'display',
      socket: 'sock_catalogue_display',
      at: staticVec3(33, 58, 25),
      clearanceM: Object.freeze([0.36, 0.28, 0.3]),
      accepts: Object.freeze(['ledger', 'scroll', 'bid_paddle', 'certificate']),
    }),
    Object.freeze({
      id: 'port_registry_drawer_storage',
      kind: 'storage',
      socket: 'sock_registry_drawer_storage',
      slots: 4,
      accepts: Object.freeze(['deed', 'ledger', 'bid_paddle', 'seal_stamp', 'coin_pouch']),
      at: staticVec3(42, 42, 36),
    }),
    Object.freeze({
      id: 'port_gavel_strike_control',
      kind: 'control',
      socket: 'sock_gavel_strike_control',
      node: GAVEL_NODE,
      at: staticVec3(GAVEL_PIVOT[0], GAVEL_PIVOT[1], GAVEL_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_candelabra_light',
      kind: 'light',
      socket: 'sock_candelabra_lights',
      at: staticVec3(42, 72, 19),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '拍卖铜槌台',
  nameEn: 'Grand Hall Obsidian and Rosewood Auction Gavel Rostrum',
  category: 'furnishing',
  familyId: 'hub_social_exhibits_and_life',
  variantId: 'p5f_auction_gavel_rostrum',
  functionalSlotType: 'counter',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Deterministic surface paint palette (evaluated at exact voxel coordinates)
const evalColor = (painter, x, y, z) => (typeof painter === 'function' ? painter(x, y, z) : painter);

const P = Object.freeze({
  obsidianDark: paint('ashlar', 0x1b1d24),
  obsidianMid: paint('ashlar', 0x282c36),
  obsidianEdge: paint('ashlar', 0x3b404e),
  rosewoodDeep: paint('timber', 0x3a1814),
  rosewoodMid: paint('timber', 0x5c261f),
  rosewoodWarm: paint('timber', 0x7a342a),
  rosewoodPolished: paint('timber', 0x914235),
  velvetDeep: paint('silk', 0x6b111d),
  velvetCrimson: paint('silk', 0x961c2c),
  velvetBright: paint('silk', 0xb8293b),
  goldThread: paint('silk', 0xdfba58),
  brassDark: paint('metal', 0x8f6b24),
  brassMid: paint('metal', 0xc89b3c),
  brassBright: paint('metal', 0xedd068),
  bronzeTrim: paint('metal', 0x735224),
  ironLock: paint('metal', 0x2c3038),
  parchment: paint('silk', 0xebe0c6),
  parchmentEdge: paint('silk', 0xd1c2a0),
  inkDark: paint('silk', 0x352c26),
  waxRed: paint('glaze', 0xb3202a),
  candleWax: paint('glaze', 0xf4ecd8),
  crystalRim: paint('glaze', 0xd8f0f7),
  flameAmber: paint('glaze', 0xffbe4f),
  flameCore: paint('glaze', 0xfff3c8),
  runeGold: paint('glaze', 0xffd266),
});

function setV(g, x, y, z, painter, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const c = evalColor(painter, ix, iy, iz);
  if (mat) {
    g.set(ix, iy, iz, c, mat);
  } else {
    g.set(ix, iy, iz, c);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, painter, mat) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        setV(g, x, y, z, painter, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function fillOctagonY(g, cx, cz, y0, y1, rx, rz, chamfer, painter, mat) {
  for (let y = y0; y <= y1; y++) {
    for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx <= rx && dz <= rz && dx + dz <= rx + rz - chamfer) {
          setV(g, x, y, z, painter, mat);
        }
      }
    }
  }
}

function fillCylY(g, cx, cz, y0, y1, r, painter, mat) {
  const r2 = r * r;
  for (let y = y0; y <= y1; y++) {
    for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dx * dx + dz * dz <= r2) {
          setV(g, x, y, z, painter, mat);
        }
      }
    }
  }
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y++) {
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        if (g.get(x, y, z) !== 0) {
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
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return { minX, maxX, minY, maxY, minZ, maxZ, cx, cz };
}

function buildSteppedOctagonalBase(g) {
  // Tier 1: Grounded octagonal obsidian plinth (y = 0..4)
  fillOctagonY(g, 42, 30, 0, 3, 34, 22, 10, P.obsidianDark, 'ashlar');
  fillOctagonY(g, 42, 30, 4, 4, 34, 22, 10, P.obsidianEdge, 'ashlar');
  // Gilded brass inlay strip along tier-1 top edge
  for (let x = 18; x <= 66; x++) {
    setV(g, x, 4, 8, P.brassMid, 'metal');
    setV(g, x, 4, 52, P.brassMid, 'metal');
  }

  // Tier 2: Recessed octagonal obsidian & rosewood dais step (y = 5..9)
  fillOctagonY(g, 42, 29, 5, 8, 30, 19, 9, P.obsidianMid, 'ashlar');
  fillOctagonY(g, 42, 29, 9, 9, 30, 19, 9, P.rosewoodDeep, 'timber');
  for (let x = 21; x <= 63; x++) {
    setV(g, x, 9, 10, P.brassBright, 'metal');
  }

  // Rear two-tier crimson-carpeted auctioneer footsteps (z = 42..54, y = 0..10)
  fillBox(g, 24, 0, 48, 60, 4, 54, P.obsidianDark, 'ashlar');
  fillBox(g, 26, 5, 48, 58, 5, 53, P.velvetCrimson, 'silk');
  fillBox(g, 26, 5, 54, 58, 5, 54, P.brassBright, 'metal'); // stair brass nosing
  fillBox(g, 26, 5, 42, 58, 9, 48, P.obsidianMid, 'ashlar');
  fillBox(g, 28, 10, 42, 56, 10, 47, P.velvetBright, 'silk');
  fillBox(g, 28, 10, 48, 56, 10, 48, P.brassBright, 'metal');
  // Gold carpet runner side borders
  for (const bx of [28, 56]) {
    fillBox(g, bx, 10, 42, bx, 10, 47, P.goldThread, 'silk');
    fillBox(g, bx - 2, 5, 48, bx - 2, 5, 53, P.goldThread, 'silk');
  }
}

function buildRostrumBodyAndCrest(g) {
  // Semi-octagonal carved rosewood rostrum body (y = 10..49, centered at x=42, z=27)
  fillOctagonY(g, 42, 27, 10, 49, 26, 14, 7, P.rosewoodMid, 'timber');
  // Carve rear auctioneer knee & standing niche (x = 24..60, y = 11..48, z = 34..42)
  clearBox(g, 24, 11, 35, 60, 48, 42);
  // Rear standing floor platform continues cleanly under niche
  fillBox(g, 24, 10, 35, 60, 10, 42, P.velvetDeep, 'silk');

  // Rear locked auction-registry drawer inside niche (x = 28..56, y = 38..46, z = 33..35)
  fillBox(g, 28, 38, 33, 56, 46, 35, P.rosewoodDeep, 'timber');
  fillBox(g, 30, 39, 35, 54, 45, 35, P.rosewoodWarm, 'timber');
  fillBox(g, 40, 41, 36, 44, 43, 36, P.brassBright, 'metal'); // brass keyhole escutcheon
  setV(g, 42, 42, 36, P.ironLock, 'metal');
  fillBox(g, 32, 42, 36, 34, 42, 36, P.brassMid, 'metal'); // left pull
  fillBox(g, 50, 42, 36, 52, 42, 36, P.brassMid, 'metal'); // right pull

  // Fluted obsidian corner pilasters with gilded brass bases & capitals
  const pilasters = [
    [22, 13],
    [62, 13],
    [16, 20],
    [68, 20],
    [16, 34],
    [68, 34],
  ];
  for (const [px, pz] of pilasters) {
    fillBox(g, px - 1, 10, pz - 1, px + 1, 12, pz + 1, P.brassDark, 'metal');
    fillBox(g, px - 1, 13, pz - 1, px + 1, 46, pz + 1, P.obsidianMid, 'ashlar');
    setV(g, px, 20, pz - 1, P.obsidianEdge, 'ashlar');
    setV(g, px, 30, pz - 1, P.obsidianEdge, 'ashlar');
    setV(g, px, 40, pz - 1, P.obsidianEdge, 'ashlar');
    fillBox(g, px - 1, 47, pz - 1, px + 1, 49, pz + 1, P.brassBright, 'metal');
  }

  // Horizontal rosewood & brass waist moldings around body
  fillOctagonY(g, 42, 27, 13, 14, 27, 15, 7, P.rosewoodDeep, 'timber');
  fillOctagonY(g, 42, 27, 46, 47, 27, 15, 7, P.rosewoodDeep, 'timber');
  clearBox(g, 24, 11, 35, 60, 48, 43);

  // Front Chest Crimson Velvet Brocade Tapestry & Gold-Thread Fringe (z = 12..13, x = 25..59, y = 16..46)
  fillBox(g, 25, 17, 12, 59, 46, 13, P.velvetCrimson, 'silk');
  // Subtle vertical pleated folds in pure hard micro-voxels
  for (let x = 27; x <= 57; x += 4) {
    fillBox(g, x, 18, 12, x, 45, 12, P.velvetDeep, 'silk');
    fillBox(g, x + 2, 18, 12, x + 2, 45, 12, P.velvetBright, 'silk');
  }
  // Gold-thread embroidered tapestry border frame
  fillBox(g, 25, 45, 12, 59, 46, 12, P.goldThread, 'silk');
  fillBox(g, 25, 17, 12, 59, 18, 12, P.goldThread, 'silk');
  fillBox(g, 25, 17, 12, 26, 46, 12, P.goldThread, 'silk');
  fillBox(g, 58, 17, 12, 59, 46, 12, P.goldThread, 'silk');
  // Scalloped gold fringe tassels hanging along bottom hem (y = 15..16)
  for (let x = 26; x <= 58; x += 2) {
    setV(g, x, 16, 12, P.brassBright, 'metal');
    if (x % 4 === 0) setV(g, x, 15, 12, P.goldThread, 'silk');
  }

  // Raised 3D Gilded Auction House Balance-Scales Emblem (拍卖行天平徽章) at z = 11..12
  // Central shield medallion backdrop
  fillBox(g, 33, 23, 12, 51, 41, 12, P.obsidianDark, 'ashlar');
  fillBox(g, 34, 24, 12, 50, 40, 12, P.velvetDeep, 'silk');
  // Gilded octagon crest rim
  fillBox(g, 34, 41, 11, 50, 41, 11, P.brassBright, 'metal');
  fillBox(g, 34, 23, 11, 50, 23, 11, P.brassBright, 'metal');
  fillBox(g, 33, 24, 11, 33, 40, 11, P.brassMid, 'metal');
  fillBox(g, 51, 24, 11, 51, 40, 11, P.brassMid, 'metal');
  // Balance-scales central pillar, base & crown finial
  fillBox(g, 41, 25, 11, 43, 39, 11, P.brassBright, 'metal');
  fillBox(g, 38, 25, 11, 46, 26, 11, P.brassMid, 'metal');
  fillBox(g, 40, 39, 11, 44, 40, 11, P.runeGold, 'emissive_glow'); // warm gilded crest gem
  // Horizontal balance beam
  fillBox(g, 35, 36, 11, 49, 37, 11, P.brassBright, 'metal');
  // Left & right suspended scale chains and pans
  for (const sx of [36, 48]) {
    fillBox(g, sx, 31, 11, sx, 35, 11, P.goldThread, 'silk');
    fillBox(g, sx - 2, 29, 11, sx + 2, 30, 11, P.brassBright, 'metal');
    fillBox(g, sx - 1, 28, 11, sx + 1, 28, 11, P.brassMid, 'metal');
  }
}

function buildCounterDeckPropsAndCandelabras(g) {
  // Overhanging stepped rosewood & brass-molded rostrum counter (y = 50..54)
  fillOctagonY(g, 42, 26, 50, 51, 28, 15, 7, P.rosewoodDeep, 'timber');
  fillOctagonY(g, 42, 26, 52, 54, 30, 16, 7, P.rosewoodPolished, 'timber');
  // Brass perimeter rail around counter edge
  for (let x = 19; x <= 65; x++) {
    setV(g, x, 53, 10, P.brassBright, 'metal');
    setV(g, x, 54, 10, P.brassMid, 'metal');
    setV(g, x, 53, 42, P.brassMid, 'metal');
  }
  for (let z = 17; z <= 35; z++) {
    setV(g, 12, 53, z, P.brassBright, 'metal');
    setV(g, 72, 53, z, P.brassBright, 'metal');
  }
  // Inlaid crimson velvet counter blotter pad (y = 54)
  fillBox(g, 24, 54, 17, 60, 54, 36, P.velvetCrimson, 'silk');
  fillBox(g, 24, 54, 17, 60, 54, 17, P.goldThread, 'silk');
  fillBox(g, 24, 54, 36, 60, 54, 36, P.goldThread, 'silk');

  // 1) Heavy Turned Rosewood Sounding Block (重型红木敲槌墩) at x: 44..54, y: 55..58, z: 21..31
  fillCylY(g, 49, 26, 55, 56, 4.6, P.brassDark, 'metal');
  fillCylY(g, 49, 26, 57, 58, 4.0, P.rosewoodDeep, 'timber');
  fillCylY(g, 49, 26, 58, 58, 2.8, P.rosewoodWarm, 'timber');
  // Rear brass mechanical pivot yoke supporting kinetic `auction_gavel_arm` at [49, 59, 31]
  fillBox(g, 46, 55, 30, 52, 56, 33, P.brassDark, 'metal');
  fillBox(g, 46, 57, 30, 47, 60, 32, P.brassBright, 'metal');
  fillBox(g, 51, 57, 30, 52, 60, 32, P.brassBright, 'metal');

  // 2) Right-side Curved Brass Bell Bracket supporting kinetic `rostrum_brass_bell` at [66, 63, 26]
  fillBox(g, 62, 55, 25, 65, 56, 27, P.brassDark, 'metal');
  fillBox(g, 63, 57, 25, 64, 67, 27, P.brassMid, 'metal');
  fillBox(g, 63, 66, 25, 68, 67, 27, P.brassBright, 'metal');
  fillBox(g, 66, 63, 25, 67, 66, 27, P.brassBright, 'metal');

  // 3) Slanted Lectern & Open Auction Lot Catalogue Ledger (拍品目录册) at x: 26..40, y: 55..61, z: 20..32
  for (let dz = 0; dz <= 10; dz++) {
    const ly = 55 + Math.floor((10 - dz) * 0.35);
    fillBox(g, 26, 55, 21 + dz, 40, ly, 21 + dz, P.rosewoodDeep, 'timber');
    // Open crimson leather cover & cream parchment pages
    fillBox(g, 27, ly + 1, 22 + dz, 39, ly + 1, 22 + dz, P.velvetDeep, 'silk');
    fillBox(g, 28, ly + 2, 22 + dz, 32, ly + 2, 22 + dz, P.parchment, 'fabric');
    fillBox(g, 34, ly + 2, 22 + dz, 38, ly + 2, 22 + dz, P.parchment, 'fabric');
    setV(g, 33, ly + 1, 22 + dz, P.parchmentEdge, 'fabric'); // book spine gutter
    if (dz % 2 === 1 && dz >= 2 && dz <= 8) {
      fillBox(g, 29, ly + 2, 22 + dz, 31, ly + 2, 22 + dz, P.inkDark, 'fabric');
      fillBox(g, 35, ly + 2, 22 + dz, 37, ly + 2, 22 + dz, P.inkDark, 'fabric');
    }
  }
  // Brass book-stop ledge & red wax seal on catalogue page
  fillBox(g, 26, 56, 32, 40, 57, 32, P.brassBright, 'metal');
  setV(g, 37, 58, 29, P.waxRed, 'glaze');
  setV(g, 33, 58, 30, P.goldThread, 'silk');

  // 4) Gilded Bidding Paddle Rack (鎏金竞价号牌架) on left counter wing (x: 15..23, y: 55..66, z: 25..34)
  fillBox(g, 15, 55, 25, 23, 57, 34, P.brassDark, 'metal');
  fillBox(g, 15, 58, 25, 23, 58, 26, P.brassBright, 'metal');
  fillBox(g, 15, 58, 33, 23, 58, 34, P.brassBright, 'metal');
  // Three upright carved rosewood & gold-numbered bidding paddles
  for (let i = 0; i < 3; i++) {
    const pz = 27 + i * 2;
    fillBox(g, 18, 57, pz, 20, 61, pz, P.rosewoodWarm, 'timber'); // paddle handle
    fillBox(g, 16, 61, pz, 22, 66, pz, P.rosewoodPolished, 'timber'); // paddle face
    fillBox(g, 17, 62, pz, 21, 65, pz, P.parchment, 'fabric'); // ivory number plate
    setV(g, 19, 63, pz, P.brassBright, 'metal'); // gilded lot number
    setV(g, 19, 64, pz, P.brassBright, 'metal');
  }

  // 5) Twin Shoulder Brass Double-Arm Crystal Warm Candelabras (左右台肩黄铜双臂水晶暖光烛台)
  const buildCandelabra = (cx, cz) => {
    // Turned brass base & fluted column (y = 55..66)
    fillCylY(g, cx, cz, 55, 56, 2.8, P.brassDark, 'metal');
    fillCylY(g, cx, cz, 57, 58, 2.0, P.brassBright, 'metal');
    fillBox(g, cx, 59, cz, cx + 1, 66, cz + 1, P.brassMid, 'metal');
    // S-curved twin brass arms extending -X and +X (y = 65..68)
    fillBox(g, cx - 4, 65, cz, cx + 5, 66, cz + 1, P.brassBright, 'metal');
    for (const ax of [cx - 4, cx + 4]) {
      // Bobeche wax saucer & crystal collar
      fillBox(g, ax - 1, 67, cz - 1, ax + 1, 68, cz + 2, P.brassBright, 'metal');
      fillBox(g, ax - 1, 69, cz, ax + 1, 70, cz + 1, P.candleWax, 'glaze');
      // Warm glowing crystal-shielded candle flame core (3x4x3 >= 2x2x2, visible 360 degrees)
      fillBox(g, ax - 1, 71, cz - 1, ax + 1, 74, cz + 1, P.flameAmber, 'emissive_glow');
      fillBox(g, ax, 72, cz, ax, 73, cz, P.flameCore, 'emissive_glow');
      // Brass top crystal crown ring above flame
      setV(g, ax - 1, 75, cz - 1, P.brassMid, 'metal');
      setV(g, ax + 1, 75, cz - 1, P.brassMid, 'metal');
      setV(g, ax - 1, 75, cz + 1, P.brassMid, 'metal');
      setV(g, ax + 1, 75, cz + 1, P.brassMid, 'metal');
    }
    // Central decorative brass finial spire between twin arms
    fillBox(g, cx, 67, cz, cx + 1, 72, cz + 1, P.brassBright, 'metal');
    setV(g, cx, 73, cz, P.crystalRim, 'glaze');
  };

  buildCandelabra(19, 17); // Left shoulder candelabra
  buildCandelabra(64, 17); // Right shoulder candelabra
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.36,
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
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] = r4(pos[i] - ox);
      pos[i + 1] = r4(pos[i + 1] - oy);
      pos[i + 2] = r4(pos[i + 2] - oz);
    }
    if (!buf.materialKey) buf.materialKey = 'standard';
    buf.name = buf.materialKey;
  }
  return {
    name,
    isBone: true,
    position: { x: pivotObj.x, y: pivotObj.y, z: pivotObj.z },
    pivot: [pivotObj.x, pivotObj.y, pivotObj.z],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function buildAuctionGavelGrid() {
  // Heavy rosewood & bright-brass auctioneer gavel extending forward (-Z) from rear pivot
  const sg = new VoxelCraftGrid(12, 10, 14, { voxelSizeMeters: VS });
  // Brass pivot axle collar at back (+Z = 11..12)
  fillBox(sg, 4, 2, 11, 7, 4, 12, P.brassBright, 'metal');
  // Turned rosewood gavel handle extending forward to z = 3
  fillBox(sg, 5, 3, 3, 6, 4, 11, P.rosewoodPolished, 'timber');
  fillBox(sg, 5, 3, 7, 6, 4, 8, P.brassMid, 'metal'); // brass grip ferrule
  // Heavy cylindrical brass-banded gavel head along X (x: 1..10, y: 2..6, z: 1..5)
  fillBox(sg, 2, 2, 2, 9, 6, 5, P.brassMid, 'metal');
  fillBox(sg, 1, 3, 2, 10, 5, 5, P.brassBright, 'metal'); // polished striking faces
  fillBox(sg, 4, 2, 2, 7, 6, 5, P.rosewoodDeep, 'timber'); // central rosewood core band
  fillBox(sg, 3, 2, 2, 3, 6, 5, P.brassBright, 'metal');
  fillBox(sg, 8, 2, 2, 8, 6, 5, P.brassBright, 'metal');
  return sg;
}

function buildBrassBellGrid() {
  // Suspended gilded auctioneer bell hanging down from top pivot
  const sg = new VoxelCraftGrid(8, 10, 8, { voxelSizeMeters: VS });
  // Top suspension eye
  fillBox(sg, 3, 8, 3, 4, 9, 4, P.brassDark, 'metal');
  // Bell crown
  fillBox(sg, 2, 6, 2, 5, 7, 5, P.brassMid, 'metal');
  // Flared bell skirt
  fillBox(sg, 1, 2, 1, 6, 5, 6, P.brassBright, 'metal');
  clearBox(sg, 2, 2, 2, 5, 4, 5);
  // Clapper tongue inside bell
  fillBox(sg, 3, 1, 3, 4, 4, 4, P.brassDark, 'metal');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);
  buildSteppedOctagonalBase(g);
  buildRostrumBodyAndCrest(g);
  buildCounterDeckPropsAndCandelabras(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 cut-crystal hurricane glass panes shielding the left & right candelabra flames
  const glassY = toY(72.5);
  const glassW = r4(11.0 * VS);
  const glassH = r4(7.2 * VS);
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'candelabra_left_crystal_front',
      position: Object.freeze([toX(19.5), glassY, toZ(15.2)]),
      size: Object.freeze([glassW, glassH]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff2d6,
      opacity: 0.28,
    }),
    Object.freeze({
      id: 'candelabra_left_crystal_back',
      position: Object.freeze([toX(19.5), glassY, toZ(19.2)]),
      size: Object.freeze([glassW, glassH]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xfff2d6,
      opacity: 0.28,
    }),
    Object.freeze({
      id: 'candelabra_right_crystal_front',
      position: Object.freeze([toX(64.5), glassY, toZ(15.2)]),
      size: Object.freeze([glassW, glassH]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff2d6,
      opacity: 0.28,
    }),
    Object.freeze({
      id: 'candelabra_right_crystal_back',
      position: Object.freeze([toX(64.5), glassY, toZ(19.2)]),
      size: Object.freeze([glassW, glassH]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xfff2d6,
      opacity: 0.28,
    }),
  ]);

  const gavelPivotObj = {
    x: toX(GAVEL_PIVOT[0]),
    y: toY(GAVEL_PIVOT[1]),
    z: toZ(GAVEL_PIVOT[2]),
  };
  const bellPivotObj = {
    x: toX(BELL_PIVOT[0]),
    y: toY(BELL_PIVOT[1]),
    z: toZ(BELL_PIVOT[2]),
  };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: Object.freeze([gavelPivotObj.x, gavelPivotObj.y, gavelPivotObj.z]),
    }),
    Object.freeze({
      ...kineticParts[1],
      pivot: Object.freeze([bellPivotObj.x, bellPivotObj.y, bellPivotObj.z]),
    }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.44,
    metalness: 0.48,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const gavelNode = buildKineticSubNode(GAVEL_NODE, buildAuctionGavelGrid(), gavelPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'center',
    alignZ: 'front',
  });
  const bellNode = buildKineticSubNode(BELL_NODE, buildBrassBellGrid(), bellPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'top',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    gavelNode,
    bellNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === GAVEL_NODE) return gavelNode;
    if (targetName === BELL_NODE) return bellNode;
    return prevGetByName ? prevGetByName(targetName) : null;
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
