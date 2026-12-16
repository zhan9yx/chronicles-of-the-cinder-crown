/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/at2_03_shop_furn_bullion_grate_counter.js
 * AT2-03 Seat 9 Standalone Atomic Furnishing Module:
 * `c8_shop_furn_bullion_grate_counter` - 金库铁栅兑汇柜台 (Bullion Vault Wrought-Iron Grate Counter).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: granite-plinthed dark-mahogany armored exchange counter with
 *     inlaid veined-marble countertop, recessed sliding brass coin-pass deal tray, tall forged-iron
 *     anti-theft security grate with brass spearhead finials and symmetrical arched deal wickets,
 *     and teller-side dual-tier lockable accounting drawers.
 *  2. Zero baked harvestable/pickupable goods (no baked gold bars, strongboxes, banknotes, scales,
 *     or ledgers); all trading, assay work, coin-pass placement, and vault drawer storage attach
 *     dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 10`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_bullion_grate_counter';

const VS = 0.016;
const DIM_X = 148;
const DIM_Y = 132;
const DIM_Z = 56;

const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;

const SURFACE_TOP_Y = 1.056; // y = 66 * 0.016m (inlaid veined-marble countertop)

function wx(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function wy(vy) {
  return +(vy * VS).toFixed(4);
}

function wz(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'deal_tray_brass_slide_track',
    kind: 'sliding_coin_pass_tray',
    node: 'deal_tray_brass_slide',
    axis: 'z',
    pivotMeters: Object.freeze([wx(74), wy(66), wz(32)]),
    travelMeters: 0.24,
  }),
  Object.freeze({
    id: 'drawer_teller_left_slide',
    kind: 'lockable_accounting_drawer',
    node: 'drawer_teller_left',
    axis: 'z',
    pivotMeters: Object.freeze([wx(32), wy(46), wz(12)]),
    travelMeters: -0.32,
  }),
  Object.freeze({
    id: 'drawer_teller_right_slide',
    kind: 'lockable_accounting_drawer',
    node: 'drawer_teller_right',
    axis: 'z',
    pivotMeters: Object.freeze([wx(116), wy(46), wz(12)]),
    travelMeters: -0.32,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '金库铁栅兑汇柜台',
  nameEn: 'Bullion Vault Wrought-Iron Grate Counter',
  lore: '暗红木镶板与花岗岩踢脚筑成的厚重兑汇高柜，覆雪纹大理石台面与嵌入式铜质滑推传币盘，上方立带黄铜尖饰与对称拱窗的锻铁防盗高格栅，内侧设双层带锁账房抽屉。',
  category: 'furnishing',
  domain: 'premises',
  functionalSlotType: 'counter',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 1,
  heightM: +(DIM_Y * VS).toFixed(3),
  requiresFrontAccessClearance: true,
  palette: Object.freeze({
    mahoganyDark: 0x381e17,
    mahoganyPrimary: 0x4f2c22,
    mahoganyHighlight: 0x693d30,
    marbleLight: 0xe3ded3,
    marbleVein: 0xcbc5b8,
    marbleDarkVein: 0x999386,
    granitePlinth: 0x42474f,
    graniteTrim: 0x69707a,
    wroughtIron: 0x23272e,
    brassPrimary: 0xdeb247,
    brassBright: 0xf2ca52,
    copperTray: 0xb87333,
  }),
  tags: Object.freeze([
    'premises',
    'furnishing',
    'exchange',
    'counter',
    'iron_grate',
    'atomic_host',
    'at2_03',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 10,
    capacityKg: 120,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'deal_tray_brass_slide',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([-0.12, 0.12]),
      pivot: Object.freeze([wx(74), wy(66), wz(32)]),
    }),
    Object.freeze({
      node: 'drawer_teller_left',
      kind: 'slide',
      axis: Object.freeze([0, 0, -1]),
      rangeM: Object.freeze([0, 0.32]),
      pivot: Object.freeze([wx(32), wy(46), wz(12)]),
    }),
    Object.freeze({
      node: 'drawer_teller_right',
      kind: 'slide',
      axis: Object.freeze([0, 0, -1]),
      rangeM: Object.freeze([0, 0.32]),
      pivot: Object.freeze([wx(116), wy(46), wz(12)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_bullion_customer_front',
      actionId: 'exchange_coin_and_notes',
      actorAnchor: 'feet',
      yawRad: Math.PI,
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 1.04 }) }),
    }),
    Object.freeze({
      id: 'sock_bullion_teller_back',
      actionId: 'operate_bullion_exchange_counter',
      actorAnchor: 'feet',
      yawRad: 0,
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: -0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: -0.54 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: -1.02 }) }),
    }),
    Object.freeze({
      id: 'sock_bullion_teller_left',
      actionId: 'open_left_vault_drawer',
      actorAnchor: 'feet',
      yawRad: 0,
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: -0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: -0.54 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: -1.02 }) }),
    }),
    Object.freeze({
      id: 'sock_bullion_teller_right',
      actionId: 'open_right_vault_drawer',
      actorAnchor: 'feet',
      yawRad: 0,
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: -0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: -0.54 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: -1.02 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_exchange_trade_counter',
      kind: 'counter',
      socket: 'sock_bullion_customer_front',
      node: 'deal_tray_brass_slide',
      at: Object.freeze([wx(74), SURFACE_TOP_Y, wz(34)]),
    }),
    Object.freeze({
      id: 'port_bullion_assay_station',
      kind: 'station',
      domain: 'banking',
      socket: 'sock_bullion_teller_back',
      at: Object.freeze([wx(74), SURFACE_TOP_Y, wz(22)]),
    }),
    Object.freeze({
      id: 'port_deal_tray_surface',
      kind: 'surface',
      socket: 'sock_bullion_customer_front',
      node: 'deal_tray_brass_slide',
      at: Object.freeze([wx(74), SURFACE_TOP_Y, wz(34)]),
      accepts: Object.freeze(['coin_pouch', 'banknote', 'gold_ingot', 'silver_ingot', 'promissory_scroll']),
      clearanceM: Object.freeze([0.46, 0.36, 0.36]),
    }),
    Object.freeze({
      id: 'port_marble_assay_display',
      kind: 'display',
      socket: 'sock_bullion_teller_back',
      at: Object.freeze([wx(36), SURFACE_TOP_Y, wz(22)]),
      accepts: Object.freeze(['brass_scale', 'wax_seal_stamp', 'ledger_book', 'gold_ingot', 'inkwell']),
      clearanceM: Object.freeze([0.64, 0.48, 0.42]),
    }),
    Object.freeze({
      id: 'port_teller_drawer_left_storage',
      kind: 'storage',
      socket: 'sock_bullion_teller_left',
      node: 'drawer_teller_left',
      at: Object.freeze([wx(32), wy(46), wz(18)]),
      accepts: Object.freeze(['coin_pouch', 'gold_ingot', 'silver_ingot', 'banknote', 'ledger_book']),
      slots: 5,
    }),
    Object.freeze({
      id: 'port_teller_drawer_right_storage',
      kind: 'storage',
      socket: 'sock_bullion_teller_right',
      node: 'drawer_teller_right',
      at: Object.freeze([wx(116), wy(46), wz(18)]),
      accepts: Object.freeze(['coin_pouch', 'gold_ingot', 'silver_ingot', 'banknote', 'strongbox_key']),
      slots: 5,
    }),
  ]),
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function setBox(g, x0, y0, z0, x1, y1, z1, hex, mat) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, hex, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ax = clamp(Math.floor(x0), 0, g.dimX - 1);
  const bx = clamp(Math.floor(x1), 0, g.dimX - 1);
  const ay = clamp(Math.floor(y0), 0, g.dimY - 1);
  const by = clamp(Math.floor(y1), 0, g.dimY - 1);
  const az = clamp(Math.floor(z0), 0, g.dimZ - 1);
  const bz = clamp(Math.floor(z1), 0, g.dimZ - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function pickMarble(x, z, coarse) {
  if (coarse) return 0xe3ded3;
  const v = (x * 3 + z * 5) % 19;
  if (v === 0 || v === 11) return 0x999386;
  if (v === 5 || v === 14) return 0xcbc5b8;
  return 0xe3ded3;
}

function buildBullionCounterVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // 1. Granite Floor Plinth & Forged-Iron Kickplate (flush at Y = 0..6)
  setBox(g, 6, 0, 8, 142, 5, 46, 0x42474f, undefined);
  setBox(g, 5, 5, 7, 143, 6, 47, 0x69707a, undefined);
  setBox(g, 6, 1, 46, 142, 4, 47, 0x23272e, 'metal');

  // 2. Armored Dark-Mahogany Counter Cabinet Body (X = 7..141, Z = 10..45, Y = 7..62)
  setBox(g, 7, 7, 10, 141, 62, 45, 0x4f2c22, 'wood');
  // Open teller legroom bay on rear (-Z) center (X = 52..96, Z = 10..34, Y = 6..60)
  clearBox(g, 52, 6, 9, 96, 60, 34);

  // Recessed Mahogany Raised-Moulding Panels & Pilasters on Customer Front (+Z = 45)
  for (const [px0, px1] of [[14, 46], [56, 92], [102, 134]]) {
    setBox(g, px0, 14, 45, px1, 54, 46, 0x381e17, 'wood');
    setBox(g, px0 + 3, 17, 46, px1 - 3, 51, 47, 0x693d30, 'wood');
    // Brass corner escutcheon studs on front panels
    if (!coarse) {
      for (const [bx, by] of [[px0 + 4, 18], [px1 - 4, 18], [px0 + 4, 50], [px1 - 4, 50]]) {
        g.set(bx, by, 47, 0xdeb247, 'metal');
      }
    }
  }
  // Vertical forged-iron & brass armored pilasters framing the 3 bays
  for (const pilX of [8, 50, 96, 138]) {
    setBox(g, pilX, 7, 45, pilX + 3, 62, 47, 0x23272e, 'metal');
    if (!coarse) {
      setBox(g, pilX + 1, 12, 47, pilX + 2, 58, 47, 0xdeb247, 'metal');
    }
  }

  // 3. Teller-Side Dual-Tier Lockable Accounting Drawers (Left: X = 12..48, Right: X = 100..136, -Z face)
  for (const [dx0, dx1] of [[12, 48], [100, 136]]) {
    for (const [dy0, dy1] of [[36, 47], [49, 60]]) {
      setBox(g, dx0, dy0, 9, dx1, dy1, 10, 0x693d30, 'wood');
      const dcx = Math.floor((dx0 + dx1) * 0.5);
      const dcy = Math.floor((dy0 + dy1) * 0.5);
      // Brass keyhole plate & bail pull handle
      setBox(g, dcx - 4, dcy - 1, 8, dcx + 4, dcy + 1, 9, 0xdeb247, 'metal');
      setBox(g, dcx - 1, dcy + 2, 8, dcx + 1, dcy + 3, 9, 0x23272e, 'metal');
    }
    // Lower vault cupboard doors below drawers (Y = 10..33)
    setBox(g, dx0, 10, 9, dx1, 33, 10, 0x381e17, 'wood');
    setBox(g, Math.floor((dx0 + dx1) * 0.5) - 1, 20, 8, Math.floor((dx0 + dx1) * 0.5) + 1, 24, 9, 0xdeb247, 'metal');
  }

  // 4. Inlaid Veined-Marble Countertop Slab (Y = 63..66, surfaceTopY = 1.056m)
  for (let y = 63; y <= 66; y++) {
    for (let z = 7; z <= 49; z++) {
      for (let x = 4; x <= 144; x++) {
        const isEdge = x <= 5 || x >= 143 || z <= 8 || z >= 48;
        g.set(x, y, z, isEdge ? 0xcbc5b8 : pickMarble(x, z, coarse), undefined);
      }
    }
  }
  // Recessed Sliding Copper-and-Brass Coin-Pass Deal Tray centered under central wicket (X = 62..86, Z = 26..44)
  setBox(g, 61, 65, 25, 87, 67, 45, 0xdeb247, 'metal');
  setBox(g, 63, 65, 27, 85, 66, 43, 0xb87333, 'metal');
  clearBox(g, 64, 66, 28, 84, 68, 42);

  // 5. Tall Forged-Iron Anti-Theft Security Grate with Symmetrical Arched Wickets & Brass Finials (Y = 67..130)
  const GRATE_Z = 34;
  // Base and top horizontal wrought-iron transom beams
  setBox(g, 7, 67, GRATE_Z - 1, 141, 69, GRATE_Z + 1, 0x23272e, 'metal');
  setBox(g, 7, 118, GRATE_Z - 1, 141, 121, GRATE_Z + 1, 0x23272e, 'metal');
  setBox(g, 7, 122, GRATE_Z, 141, 123, GRATE_Z, 0xdeb247, 'metal');

  // Four Heavy Square Iron Structural Posts with Brass Finial Spikes
  for (const px of [7, 50, 96, 139]) {
    setBox(g, px, 67, GRATE_Z - 2, px + 2, 123, GRATE_Z + 2, 0x23272e, 'metal');
    // Brass finial spearhead rising above post
    setBox(g, px, 124, GRATE_Z - 1, px + 2, 127, GRATE_Z + 1, 0xdeb247, 'metal');
    setBox(g, px + 1, 128, GRATE_Z, px + 1, 131, GRATE_Z, 0xf2ca52, 'metal');
  }

  // Vertical Security Bars across entire grate + Top Brass Spearhead Spikes
  const barStep = coarse ? 6 : 4;
  for (let bx = 12; bx <= 136; bx += barStep) {
    setBox(g, bx, 69, GRATE_Z, bx, 118, GRATE_Z, 0x23272e, 'metal');
    if (!coarse) {
      setBox(g, bx, 124, GRATE_Z, bx, 128, GRATE_Z, 0xdeb247, 'metal');
    }
  }
  // Mid horizontal security tie-bar (Y = 104)
  setBox(g, 9, 104, GRATE_Z, 139, 105, GRATE_Z, 0x23272e, 'metal');

  // Carve Symmetrical Arched Deal-Wicket Openings through the Grate & Frame with Brass Arch Trim
  const wickets = [
    { cx: 29, r: 9, springY: 88 },
    { cx: 74, r: 11, springY: 90 },
    { cx: 119, r: 9, springY: 88 },
  ];
  for (const wk of wickets) {
    clearBox(g, wk.cx - wk.r, 69, GRATE_Z - 1, wk.cx + wk.r, wk.springY, GRATE_Z + 1);
    for (let dy = 0; dy <= wk.r; dy++) {
      const halfSpan = Math.floor(Math.sqrt(Math.max(0, wk.r * wk.r - dy * dy)));
      clearBox(g, wk.cx - halfSpan, wk.springY + dy, GRATE_Z - 1, wk.cx + halfSpan, wk.springY + dy, GRATE_Z + 1);
      // Brass arch rim along wicket curve
      g.set(wk.cx - halfSpan - 1, wk.springY + dy, GRATE_Z, 0xdeb247, 'metal');
      g.set(wk.cx + halfSpan + 1, wk.springY + dy, GRATE_Z, 0xdeb247, 'metal');
    }
    // Brass vertical jambs framing each arched wicket
    setBox(g, wk.cx - wk.r - 1, 69, GRATE_Z, wk.cx - wk.r - 1, wk.springY, GRATE_Z, 0xdeb247, 'metal');
    setBox(g, wk.cx + wk.r + 1, 69, GRATE_Z, wk.cx + wk.r + 1, wk.springY, GRATE_Z, 0xdeb247, 'metal');
  }

  return g;
}

function normalizeFloorGrounding(handle) {
  const obj = handle && handle.object3D;
  if (!obj || !Array.isArray(obj.buffers)) return;
  let minY = Infinity;
  for (const buf of obj.buffers) {
    const pos = buf && buf.positions;
    if (!pos || !pos.length) continue;
    for (let k = 0; k < pos.length; k += 3) {
      if (pos[k + 1] < minY) minY = pos[k + 1];
    }
  }
  const shiftY = Number.isFinite(minY) && Math.abs(minY) > 1e-6 ? -minY : 0;

  let minX = Infinity;
  let newMinY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const buf of obj.buffers) {
    const pos = buf && buf.positions;
    if (!pos || !pos.length) continue;
    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;
    for (let k = 0; k < pos.length; k += 3) {
      if (shiftY !== 0) pos[k + 1] += shiftY;
      const x = pos[k];
      const y = pos[k + 1];
      const z = pos[k + 2];
      if (x < bMinX) bMinX = x;
      if (y < bMinY) bMinY = y;
      if (z < bMinZ) bMinZ = z;
      if (x > bMaxX) bMaxX = x;
      if (y > bMaxY) bMaxY = y;
      if (z > bMaxZ) bMaxZ = z;
    }
    if (bMinX < minX) minX = bMinX;
    if (bMinY < newMinY) newMinY = bMinY;
    if (bMinZ < minZ) minZ = bMinZ;
    if (bMaxX > maxX) maxX = bMaxX;
    if (bMaxY > maxY) maxY = bMaxY;
    if (bMaxZ > maxZ) maxZ = bMaxZ;
    buf.bounds = {
      min: { x: bMinX, y: bMinY, z: bMinZ },
      max: { x: bMaxX, y: bMaxY, z: bMaxZ },
    };
  }

  if (Number.isFinite(newMinY)) {
    const syncedBounds = {
      min: { x: minX, y: newMinY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    };
    obj.bounds = syncedBounds;
    handle.bounds = syncedBounds;
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const g = buildBullionCounterVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  normalizeFloorGrounding(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.glassPanes = [];
  handle.clothParts = [];
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}

export default build;
