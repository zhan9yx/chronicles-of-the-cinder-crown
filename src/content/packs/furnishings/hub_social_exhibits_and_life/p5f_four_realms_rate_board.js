/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_four_realms_rate_board.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c9_hub_social_exhibits_and_life`:
 * `c9_exh_four_realms_rate_board` (汇率翻牌架 / Grand Exchange Four-Realms Mechanical Flip-Rate Board).
 *
 * Pure deterministic hard-voxel grand exchange rate board (four-realms enamel crests, mechanical
 * split-flap numeral tiles, circular brass exchange clock, and rear spare-tile chest are all
 * sculpted in pure solid hard micro-voxels):
 * - Grounded stepped granite-and-walnut anchor plinth (`groundOffsetY = 0`) supporting twin fluted
 *   dark-walnut pillars and a brass-trimmed arched canopy.
 * - Front board face: left vertical column of four colored metallic heraldic crests (crimson-gold
 *   lion, azure-silver anchor, emerald-gold wheat sheaf, amethyst-gold crescent star) paired with
 *   four horizontal rows of mechanical split-flap numeral tiles and brass trend indicators.
 * - Separable pivot-centered kinetic mechanical flip-card spindle (`rate_flip_row_spindle`,
 *   `mode: 'actuator'`, `travel: 'rotate'`, `axis: [1, 0, 0]`, `position: {x, y, z}`, zero
 *   double-offset) rotating five brass-hinged numeral cards along Row 2.
 * - Top-center circular brass exchange clock with four-direction hands and dual-sided dial, twin
 *   eave-hung brass glass wall sconces (`emissive_glow` 4x5x4 warm cores + 4 frosted glass panes),
 *   and rear coffered maintenance panels with brass service latches and a bolted spare-tile chest.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_four_realms_rate_board';

const VS = 0.02; // 50 voxels/m (~1.88m wide x 2.26m tall x 0.48m deep)
const W = 104; // 2.08m
const H = 118; // 2.36m
const D = 44; // 0.88m

// Nominal occupied center: x in [5, 99] -> 52.0; z in [11, 33] -> 22.0
const CX = 52;
const CZ = 22;
const LEDGE_Y = 22;

const FLIP_NODE = 'rate_flip_row_spindle';
const FLIP_PIVOT = Object.freeze([59.5, 63.5, 25.5]);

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
    id: 'sock_rate_board_front',
    role: 'display',
    label: '在四国纹章牌与机械翻牌格前查阅实时金银汇率并核对顶部交易钟',
    approachLocal: Object.freeze({ position: staticPos(52, 0, 44) }),
    contactLocal: Object.freeze({ position: staticPos(52, 60, 28) }),
    exitLocal: Object.freeze({ position: staticPos(52, 0, 48) }),
  }),
  Object.freeze({
    id: 'sock_flip_spindle_control',
    role: 'control',
    label: '拨动机械翻牌转轴刷新第二行四国汇价数字牌',
    approachLocal: Object.freeze({ position: staticPos(60, 0, 42) }),
    contactLocal: Object.freeze({ position: staticPos(60, 64, 27) }),
    exitLocal: Object.freeze({ position: staticPos(60, 0, 46) }),
  }),
  Object.freeze({
    id: 'sock_rear_spare_tile_chest',
    role: 'storage',
    label: '开启背面维修铜扣与备用数字牌箱存取替换翻牌与账簿',
    approachLocal: Object.freeze({ position: staticPos(52, 0, 2) }),
    contactLocal: Object.freeze({ position: staticPos(52, 24, 12) }),
    exitLocal: Object.freeze({ position: staticPos(52, 0, 0) }),
  }),
  Object.freeze({
    id: 'sock_eave_sconce_lights',
    role: 'light',
    label: '点亮拱檐两侧暖光黄铜玻璃壁灯照亮主城交易所牌面',
    approachLocal: Object.freeze({ position: staticPos(52, 0, 42) }),
    contactLocal: Object.freeze({ position: staticPos(52, 86, 26) }),
    exitLocal: Object.freeze({ position: staticPos(52, 0, 46) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'hub_social_exhibits_and_life',
  variantId: 'p5f_four_realms_rate_board',
  functionalSlotType: 'display_shelf',
  surfaceTopY: r4(LEDGE_Y * VS),
  storageProfile: Object.freeze({
    slots: 6,
    kind: 'spare_rate_tile_chest',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: FLIP_NODE,
    node: FLIP_NODE,
    label: '机械翻转汇率数字牌转轴排',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    range: Object.freeze([0, 1.5708]),
    speed: 2.2,
    pivot: staticVec3(FLIP_PIVOT[0], FLIP_PIVOT[1], FLIP_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_rate_board_display',
      kind: 'display',
      socket: 'sock_rate_board_front',
      clearanceM: Object.freeze([1.24, 1.32, 0.24]),
      accepts: Object.freeze(['rate_tile', 'exchange_notice', 'realm_crest', 'ledger']),
      at: staticVec3(52, 58, 26),
    }),
    Object.freeze({
      id: 'port_ledger_ledge_surface',
      kind: 'surface',
      socket: 'sock_rate_board_front',
      at: staticVec3(52, LEDGE_Y, 28),
      clearanceM: Object.freeze([1.2, 0.28, 0.24]),
      accepts: Object.freeze(['ledger', 'chalk', 'remittance_bill', 'coin_pouch']),
    }),
    Object.freeze({
      id: 'port_flip_spindle_control',
      kind: 'control',
      socket: 'sock_flip_spindle_control',
      node: FLIP_NODE,
      at: staticVec3(FLIP_PIVOT[0], FLIP_PIVOT[1], FLIP_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_spare_tile_storage',
      kind: 'storage',
      socket: 'sock_rear_spare_tile_chest',
      slots: 6,
      accepts: Object.freeze(['rate_tile', 'remittance_bill', 'ledger', 'seal_stamp', 'tool']),
      at: staticVec3(52, 23, 13),
    }),
    Object.freeze({
      id: 'port_eave_sconce_light',
      kind: 'light',
      socket: 'sock_eave_sconce_lights',
      at: staticVec3(52, 86, 22),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '汇率翻牌架',
  nameEn: 'Grand Exchange Four-Realms Mechanical Flip-Rate Board',
  category: 'furnishing',
  familyId: 'hub_social_exhibits_and_life',
  variantId: 'p5f_four_realms_rate_board',
  functionalSlotType: 'display_shelf',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Deterministic surface paint palette (evaluated at exact voxel coordinates)
const evalColor = (painter, x, y, z) => (typeof painter === 'function' ? painter(x, y, z) : painter);

const P = Object.freeze({
  stoneDark: paint('ashlar', 0x3e434d),
  stoneMid: paint('ashlar', 0x59606d),
  stoneLight: paint('ashlar', 0x767e8c),
  walnutDeep: paint('timber', 0x2c1b12),
  walnutMid: paint('timber', 0x472c1d),
  walnutWarm: paint('timber', 0x633e29),
  slateBoard: paint('ashlar', 0x20252d),
  slateSlot: paint('ashlar', 0x161a20),
  brassDark: paint('metal', 0x8f6b24),
  brassMid: paint('metal', 0xc99c3c),
  brassBright: paint('metal', 0xedd06a),
  bronzeRoof: paint('metal', 0x455c54),
  ironDark: paint('metal', 0x292d35),
  silverBright: paint('metal', 0xd6dde6),
  // Four-realms heraldic enamel colors
  realmCrimson: paint('glaze', 0xa81f2a),
  realmAzure: paint('glaze', 0x1e5394),
  realmEmerald: paint('glaze', 0x23754a),
  realmAmethyst: paint('glaze', 0x672d8c),
  // Split-flap numeral tiles & clock dial
  tileIvory: paint('plaster', 0xf0e7d0),
  tileCharcoal: paint('ashlar', 0x1f2228),
  clockDial: paint('plaster', 0xf6efe0),
  trendUp: paint('glaze', 0x38b86d),
  trendDown: paint('glaze', 0xd94141),
  // Warm glass sconce lamp glow
  lampAmber: paint('glaze', 0xffc65c),
  lampCore: paint('glaze', 0xfff3cc),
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

function drawStaticFlipTile(g, x0, y0, zFront, glyphIdx) {
  // 7w x 9h split-flap mechanical numeral card with horizontal brass split bar
  fillBox(g, x0, y0, zFront - 1, x0 + 6, y0 + 8, zFront, P.tileCharcoal, 'ashlar');
  fillBox(g, x0 + 1, y0 + 1, zFront, x0 + 5, y0 + 7, zFront, P.tileIvory, 'plaster');
  // Crisp miniature pixel numeral on ivory card
  const patterns = [
    // '8'
    [[1, 1, 1], [1, 0, 1], [1, 1, 1], [1, 0, 1], [1, 1, 1]],
    // '4'
    [[1, 0, 1], [1, 0, 1], [1, 1, 1], [0, 0, 1], [0, 0, 1]],
    // '5'
    [[1, 1, 1], [1, 0, 0], [1, 1, 1], [0, 0, 1], [1, 1, 1]],
    // '2'
    [[1, 1, 1], [0, 0, 1], [1, 1, 1], [1, 0, 0], [1, 1, 1]],
    // '9'
    [[1, 1, 1], [1, 0, 1], [1, 1, 1], [0, 0, 1], [1, 1, 1]],
    // '3'
    [[1, 1, 1], [0, 0, 1], [1, 1, 1], [0, 0, 1], [1, 1, 1]],
  ];
  const pat = patterns[glyphIdx % patterns.length];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 3; c++) {
      if (pat[r][c]) {
        setV(g, x0 + 2 + c, y0 + 6 - r, zFront, P.tileCharcoal, 'ashlar');
      }
    }
  }
  // Center split-flap brass hinge line
  fillBox(g, x0, y0 + 4, zFront + 1, x0 + 6, y0 + 4, zFront + 1, P.brassDark, 'metal');
}

function buildPlinthPillarsAndArch(g) {
  // 1) Stepped granite & walnut anchor plinth (y = 0..16)
  fillBox(g, 10, 0, 11, 94, 4, 33, P.stoneDark, 'ashlar');
  fillBox(g, 11, 5, 12, 93, 6, 32, P.stoneLight, 'ashlar');
  // Brass corner anchor shoes
  for (const ax of [10, 92]) {
    for (const az of [11, 31]) {
      fillBox(g, ax, 0, az, ax + 2, 5, az + 2, P.ironDark, 'metal');
      setV(g, ax + 1, 5, az + 1, P.brassBright, 'metal');
    }
  }

  // Lower dark-walnut base cabinet skirt (x: 13..91, y: 7..20, z: 15..29)
  fillBox(g, 13, 7, 15, 91, 20, 29, P.walnutMid, 'timber');
  fillBox(g, 13, 7, 15, 91, 8, 29, P.walnutDeep, 'timber');
  fillBox(g, 13, 19, 15, 91, 20, 29, P.walnutDeep, 'timber');
  // Front recessed decorative walnut panels with brass trim
  for (let px = 22; px <= 70; px += 16) {
    fillBox(g, px, 10, 29, px + 12, 17, 29, P.walnutDeep, 'timber');
    fillBox(g, px + 1, 11, 29, px + 11, 16, 29, P.walnutWarm, 'timber');
    setV(g, px + 6, 13, 30, P.brassBright, 'metal');
  }
  // Projecting front brass-rimmed ledger ledge (y = 20..22, z = 29..32)
  fillBox(g, 19, 20, 29, 85, 22, 32, P.walnutWarm, 'timber');
  fillBox(g, 19, 22, 32, 85, 22, 32, P.brassBright, 'metal');

  // 2) Twin Fluted Dark-Walnut Pillars (left x: 13..20, right x: 84..91, y: 7..93, z: 16..28)
  for (const px0 of [13, 84]) {
    fillBox(g, px0, 7, 16, px0 + 7, 92, 28, P.walnutMid, 'timber');
    // Vertical fluted grooves & brass corner strips
    fillBox(g, px0, 12, 28, px0, 88, 28, P.brassMid, 'metal');
    fillBox(g, px0 + 7, 12, 28, px0 + 7, 88, 28, P.brassMid, 'metal');
    fillBox(g, px0 + 2, 14, 28, px0 + 2, 86, 28, P.walnutDeep, 'timber');
    fillBox(g, px0 + 5, 14, 28, px0 + 5, 86, 28, P.walnutDeep, 'timber');
    // Rear flutes
    fillBox(g, px0 + 2, 14, 16, px0 + 2, 86, 16, P.walnutDeep, 'timber');
    fillBox(g, px0 + 5, 14, 16, px0 + 5, 86, 16, P.walnutDeep, 'timber');
    // Gilded brass pillar capitals & bases
    fillBox(g, px0 - 1, 7, 15, px0 + 8, 9, 29, P.brassDark, 'metal');
    fillBox(g, px0 - 1, 89, 15, px0 + 8, 93, 29, P.brassBright, 'metal');
  }

  // 3) Main Slate & Walnut Board Core (x: 21..83, y: 21..89, z: 18..26)
  fillBox(g, 21, 21, 18, 83, 89, 26, P.walnutDeep, 'timber');
  fillBox(g, 22, 23, 25, 82, 87, 26, P.slateBoard, 'ashlar');
  // Brass inner bezel around front board
  fillBox(g, 21, 88, 26, 83, 89, 27, P.brassBright, 'metal');
  fillBox(g, 21, 22, 26, 83, 23, 27, P.brassMid, 'metal');
  // Vertical brass divider separating Left Realm Crests (x: 23..35) from Right Flip Grid (x: 38..81)
  fillBox(g, 36, 23, 25, 37, 87, 27, P.brassBright, 'metal');

  // 4) Arched Crown Pediment & Canopy (y = 90..112)
  fillBox(g, 11, 90, 14, 93, 94, 30, P.walnutDeep, 'timber');
  fillBox(g, 11, 94, 14, 93, 95, 30, P.brassBright, 'metal');
  // Semicircular arched walnut & bronze roof pediment peaking at x = 52, y = 112
  for (let x = 16; x <= 88; x++) {
    const t = (x - CX) / 36;
    const archH = Math.round(95 + 16 * Math.sqrt(Math.max(0, 1 - t * t)));
    fillBox(g, x, 95, 16, x, archH, 28, P.walnutMid, 'timber');
    fillBox(g, x, archH, 15, x, archH + 1, 29, P.bronzeRoof, 'metal');
    setV(g, x, archH + 1, 29, P.brassBright, 'metal');
    setV(g, x, archH + 1, 15, P.brassBright, 'metal');
  }
  // Top crown brass finial spire at center peak (y = 112..116)
  fillBox(g, 51, 112, 21, 53, 114, 23, P.brassMid, 'metal');
  fillBox(g, 52, 115, 22, 52, 116, 22, P.brassBright, 'metal');
}

function buildTopExchangeClock(g) {
  // Circular Brass Exchange Clock centered at (CX=52, y=101) visible on front (+Z=29..30) and back (-Z=14..15)
  const cy = 101;
  const rOut = 7.4;
  const rIn = 5.6;
  for (let y = cy - 8; y <= cy + 8; y++) {
    for (let x = CX - 8; x <= CX + 8; x++) {
      const dx = x - CX;
      const dy = y - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 <= rOut * rOut) {
        const isRim = d2 >= rIn * rIn;
        fillBox(g, x, y, 14, x, y, 30, isRim ? P.brassBright : P.clockDial, isRim ? 'metal' : 'plaster');
      }
    }
  }
  // Four-direction brass pointers & Roman cardinal ticks on both Front (+Z=30) and Back (-Z=14)
  for (const fz of [14, 30]) {
    // 4-way hands radiating from center
    fillBox(g, CX, cy - 4, fz, CX, cy + 4, fz, P.ironDark, 'metal');
    fillBox(g, CX - 4, cy, fz, CX + 4, cy, fz, P.ironDark, 'metal');
    setV(g, CX, cy, fz, P.brassBright, 'metal');
    // Subtle glowing cardinal hour markers
    setV(g, CX, cy + 5, fz, P.lampAmber, 'emissive_glow');
    setV(g, CX, cy - 5, fz, P.lampAmber, 'emissive_glow');
    setV(g, CX + 5, cy, fz, P.lampAmber, 'emissive_glow');
    setV(g, CX - 5, cy, fz, P.lampAmber, 'emissive_glow');
  }
}

function buildFourRealmsCrestsAndFlipGrid(g) {
  // Row Y bands: Row 1 (74..84), Row 2 (58..68, kinetic!), Row 3 (42..52), Row 4 (26..36)
  const rows = [
    { y0: 74, bg: P.realmCrimson, motif: 'lion', up: true, digits: [1, 4, 8, 5, 2] },
    { y0: 58, bg: P.realmAzure, motif: 'anchor', up: true, digits: null }, // kinetic row
    { y0: 42, bg: P.realmEmerald, motif: 'wheat', up: false, digits: [3, 9, 2, 4, 8] },
    { y0: 26, bg: P.realmAmethyst, motif: 'moon', up: true, digits: [5, 2, 8, 9, 3] },
  ];

  // Horizontal brass divider rails between rows
  for (const ry of [71, 55, 39]) {
    fillBox(g, 22, ry, 25, 82, ry + 1, 27, P.brassMid, 'metal');
  }

  for (const row of rows) {
    const y0 = row.y0;
    // Left Colored Metallic Heraldic Crest Shield (x: 23..35, y: y0..y0+10, z: 26..27)
    fillBox(g, 23, y0, 26, 35, y0 + 10, 26, P.brassBright, 'metal'); // brass shield bezel
    fillBox(g, 24, y0 + 1, 26, 34, y0 + 9, 27, row.bg, 'glaze'); // rich enamel field
    // Sculpted raised metallic motif at z = 27..28
    if (row.motif === 'lion') {
      // Crimson-Gold Lion Crest (红金狮徽)
      fillBox(g, 27, y0 + 2, 27, 31, y0 + 7, 28, P.brassBright, 'metal');
      fillBox(g, 26, y0 + 6, 27, 32, y0 + 8, 28, P.brassBright, 'metal'); // mane
      setV(g, 28, y0 + 7, 28, P.realmCrimson, 'glaze');
      setV(g, 30, y0 + 7, 28, P.realmCrimson, 'glaze');
    } else if (row.motif === 'anchor') {
      // Azure-Silver Anchor Crest (蓝银锚徽)
      fillBox(g, 29, y0 + 2, 27, 29, y0 + 8, 28, P.silverBright, 'metal');
      fillBox(g, 27, y0 + 7, 27, 31, y0 + 7, 28, P.silverBright, 'metal');
      fillBox(g, 26, y0 + 2, 27, 32, y0 + 3, 28, P.silverBright, 'metal');
      setV(g, 26, y0 + 4, 28, P.silverBright, 'metal');
      setV(g, 32, y0 + 4, 28, P.silverBright, 'metal');
    } else if (row.motif === 'wheat') {
      // Emerald-Gold Wheat-Sheaf Crest (绿金麦穗)
      fillBox(g, 29, y0 + 2, 27, 29, y0 + 8, 28, P.brassBright, 'metal');
      for (const wy of [3, 5, 7]) {
        setV(g, 27, y0 + wy, 28, P.brassBright, 'metal');
        setV(g, 31, y0 + wy, 28, P.brassBright, 'metal');
        setV(g, 28, y0 + wy + 1, 28, P.brassMid, 'metal');
        setV(g, 30, y0 + wy + 1, 28, P.brassMid, 'metal');
      }
    } else {
      // Amethyst-Gold Star-Moon Crest (紫金星月)
      fillBox(g, 26, y0 + 3, 27, 27, y0 + 7, 28, P.brassBright, 'metal');
      fillBox(g, 27, y0 + 2, 27, 30, y0 + 2, 28, P.brassBright, 'metal');
      fillBox(g, 27, y0 + 8, 27, 30, y0 + 8, 28, P.brassBright, 'metal');
      fillBox(g, 31, y0 + 4, 27, 32, y0 + 6, 28, P.brassBright, 'metal'); // star
    }

    // Right Flip-Number Slots (x: 39..80)
    if (row.digits) {
      // Static recessed mechanical numeral cards (5 cards per row, x step = 8)
      for (let i = 0; i < 5; i++) {
        drawStaticFlipTile(g, 39 + i * 8, y0 + 1, 26, row.digits[i]);
      }
    } else {
      // Row 2 recessed mechanical bay housing the kinetic `rate_flip_row_spindle`
      clearBox(g, 39, y0 + 1, 24, 80, y0 + 9, 26);
      fillBox(g, 39, y0 + 1, 23, 80, y0 + 9, 23, P.slateSlot, 'ashlar');
      // Left & right brass spindle bearing blocks at x = 38 and x = 81
      fillBox(g, 38, y0 + 4, 24, 38, y0 + 6, 27, P.brassBright, 'metal');
      fillBox(g, 81, y0 + 4, 24, 81, y0 + 6, 27, P.brassBright, 'metal');
    }

    // Rightmost trend arrow indicator (emerald up / crimson down) at x = 80..81
    const trendCol = row.up ? P.trendUp : P.trendDown;
    fillBox(g, 81, y0 + 4, 27, 81, y0 + 6, 27, trendCol, 'glaze');
  }
}

function buildEaveWallSconces(g) {
  // Twin warm brass glass wall sconces hanging from left (x: 4..13) and right (x: 91..100) arch eaves
  for (const dir of [-1, 1]) {
    const wallX = dir < 0 ? 13 : 91;
    const lampX = dir < 0 ? 7 : 97;
    const minX = Math.min(wallX, lampX);
    const maxX = Math.max(wallX, lampX);

    // Curved forged brass hanger bracket at y = 90..93, z = 21..23
    fillBox(g, minX, 91, 21, maxX, 92, 23, P.brassDark, 'metal');
    for (let i = 0; i <= 4; i++) {
      setV(g, wallX + dir * i, 86 + i, 22, P.brassMid, 'metal');
    }
    // Lantern brass hood & hanging ring (y = 87..91)
    fillBox(g, lampX - 2, 88, 20, lampX + 2, 89, 24, P.brassMid, 'metal');
    fillBox(g, lampX - 1, 90, 21, lampX + 1, 90, 23, P.brassBright, 'metal');
    // Four corner brass lantern rods (y = 82..87)
    for (const lx of [lampX - 2, lampX + 2]) {
      for (const lz of [20, 24]) {
        fillBox(g, lx, 82, lz, lx, 87, lz, P.brassBright, 'metal');
      }
    }
    // Warm amber flame core (emissive_glow, 3x5x3 >= 2x2x2, visible front/back/sides)
    fillBox(g, lampX - 1, 83, 21, lampX + 1, 87, 23, P.lampAmber, 'emissive_glow');
    fillBox(g, lampX, 84, 22, lampX, 86, 22, P.lampCore, 'emissive_glow');
    // Brass lantern bottom cup & tapered finial
    fillBox(g, lampX - 2, 81, 20, lampX + 2, 81, 24, P.brassDark, 'metal');
    setV(g, lampX, 80, 22, P.brassBright, 'metal');
  }
}

function buildRearPanelsAndSpareTileChest(g) {
  // Rear coffered dark-walnut maintenance panels (-Z face, z = 16..18)
  fillBox(g, 21, 21, 17, 83, 89, 18, P.walnutMid, 'timber');
  // Vertical & horizontal coffer stiles
  for (const sx of [21, 41, 63, 83]) {
    fillBox(g, sx, 22, 16, sx + 1, 88, 17, P.walnutDeep, 'timber');
  }
  for (const sy of [32, 52, 72, 88]) {
    fillBox(g, 21, sy, 16, 83, sy + 1, 17, P.walnutDeep, 'timber');
  }
  // Six forged brass service turn-latches & hinges on rear access panels
  for (const lx of [31, 52, 73]) {
    for (const ly of [42, 62]) {
      fillBox(g, lx - 1, ly, 16, lx + 1, ly + 1, 16, P.brassBright, 'metal');
      setV(g, lx, ly, 15, P.brassDark, 'metal');
    }
  }

  // Grounded Rear Spare Numeral Tile Chest (备用数字牌箱) bolted to rear base (x: 30..74, y: 7..27, z: 11..17)
  fillBox(g, 30, 7, 11, 74, 26, 17, P.walnutDeep, 'timber');
  fillBox(g, 31, 8, 11, 73, 24, 11, P.walnutWarm, 'timber');
  // Brass corner straps, carry handles & twin clasp locks
  for (const cx of [30, 74]) {
    fillBox(g, cx, 7, 11, cx, 26, 17, P.brassDark, 'metal');
  }
  fillBox(g, 30, 25, 11, 74, 27, 17, P.walnutMid, 'timber'); // hinged chest lid
  fillBox(g, 30, 25, 11, 74, 25, 11, P.brassBright, 'metal');
  fillBox(g, 42, 23, 10, 44, 26, 11, P.brassBright, 'metal'); // left clasp
  fillBox(g, 60, 23, 10, 62, 26, 11, P.brassBright, 'metal'); // right clasp
  // Stacked spare ivory & charcoal numeral tiles resting neatly on top tray of rear chest
  for (let tx = 36; tx <= 66; tx += 6) {
    fillBox(g, tx, 28, 12, tx + 4, 29, 15, P.tileIvory, 'plaster');
    fillBox(g, tx + 1, 29, 13, tx + 3, 29, 14, P.tileCharcoal, 'ashlar');
  }
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.44,
    metalness: 0.56,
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

function buildFlipRowSpindleGrid() {
  // Horizontal brass spindle rod carrying 5 hinged mechanical numeral flip cards (42w x 10h x 4d)
  const sg = new VoxelCraftGrid(42, 10, 4, { voxelSizeMeters: VS });
  // Continuous central brass axle shaft along X
  fillBox(sg, 0, 4, 1, 41, 5, 2, P.brassBright, 'metal');
  // Five crisp ivory-and-charcoal flip cards mounted along the spindle
  for (let i = 0; i < 5; i++) {
    const x0 = 1 + i * 8;
    fillBox(sg, x0, 1, 1, x0 + 6, 8, 2, P.tileCharcoal, 'ashlar');
    fillBox(sg, x0 + 1, 2, 2, x0 + 5, 7, 2, P.tileIvory, 'plaster');
    fillBox(sg, x0 + 1, 2, 1, x0 + 5, 7, 1, P.tileIvory, 'plaster');
    // Bold numeral stroke on front & back of flip tile
    fillBox(sg, x0 + 2, 3, 2, x0 + 4, 6, 2, P.tileCharcoal, 'ashlar');
    setV(sg, x0 + 3, 4, 2, P.tileIvory, 'plaster');
    setV(sg, x0 + 3, 5, 2, P.tileIvory, 'plaster');
    // Brass split hinge clamp at middle
    fillBox(sg, x0, 4, 2, x0 + 6, 5, 3, P.brassMid, 'metal');
  }
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);
  buildPlinthPillarsAndArch(g);
  buildTopExchangeClock(g);
  buildFourRealmsCrestsAndFlipGrid(g);
  buildEaveWallSconces(g);
  buildRearPanelsAndSpareTileChest(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 frosted glass panes shielding front & back of both eave-hung brass wall sconces
  const sconceY = toY(85);
  const paneW = r4(4.6 * VS);
  const paneH = r4(6.2 * VS);
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'sconce_left_glass_front',
      position: Object.freeze([toX(7), sconceY, toZ(24.4)]),
      size: Object.freeze([paneW, paneH]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff1cc,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'sconce_left_glass_back',
      position: Object.freeze([toX(7), sconceY, toZ(19.6)]),
      size: Object.freeze([paneW, paneH]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xfff1cc,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'sconce_right_glass_front',
      position: Object.freeze([toX(97), sconceY, toZ(24.4)]),
      size: Object.freeze([paneW, paneH]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff1cc,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'sconce_right_glass_back',
      position: Object.freeze([toX(97), sconceY, toZ(19.6)]),
      size: Object.freeze([paneW, paneH]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xfff1cc,
      opacity: 0.34,
    }),
  ]);

  const flipPivotObj = {
    x: toX(FLIP_PIVOT[0]),
    y: toY(FLIP_PIVOT[1]),
    z: toZ(FLIP_PIVOT[2]),
  };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: Object.freeze([flipPivotObj.x, flipPivotObj.y, flipPivotObj.z]),
    }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.48,
    metalness: 0.44,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const flipNode = buildKineticSubNode(FLIP_NODE, buildFlipRowSpindleGrid(), flipPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'center',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    flipNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === FLIP_NODE) return flipNode;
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
