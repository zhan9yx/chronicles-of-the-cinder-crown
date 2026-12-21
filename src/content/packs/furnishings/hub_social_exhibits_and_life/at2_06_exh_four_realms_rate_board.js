/**
 * c9_exh_four_realms_rate_board - 四国汇率行情公示牌 (Four-Realms Brass-Trimmed Exchange Noticeboard)
 * AT2-06 Seat 4 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host exchange noticeboard: zero baked chalk sticks, abacus, coin pouches, scales, or
 *   loose paper rate sheets; all postings, tools, and bills dock through atomicSpec ports
 * - Grounded stepped ashlar stone and dark-walnut anchor plinth (Y = 0.0m flush) supporting
 *   twin brass-strapped timber posts and an overhanging slate-tiled gable eaves roof
 * - Four recessed slate exchange-rate columns topped with four-realms enamel-and-brass heraldic
 *   crests (Morningstar Gold, Emerald Branch, Copper Anvil, Ironthorn Blue) and horizontal
 *   brass flip-number hook rails (rate_flip_rail)
 * - Projecting walnut ledge with an empty recessed chalk/notice-slip trough (surface port) and
 *   an under-ledge lockable remittance bill drop-box (bill_dropbox_lid) with brass mail slot
 * - Full v1 atomicSpec validated by readAtomicSpec: exchange rate text readout, flip-rail plaque
 *   display, chalk trough surface, and 6-slot drop-box storage matching storageProfile.slots
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.017;
const W = 128;
const H = 128;
const D = 54;

const CX = 64;
const CZ = 27;

const LEDGE_TOP_Y = 44;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c9_exh_four_realms_rate_board';

export const spec = Object.freeze({
  id: entryId,
  name: '四国汇率行情公示牌',
  nameEn: 'Four-Realms Brass-Trimmed Exchange Noticeboard',
  category: 'furnishing',
  functionalSlotType: 'display_shelf',
  lore: '石木锚固底座托起双柱挑檐瓦顶深木包铜行情公示牌，牌面分列四国黄铜纹章顶饰与石板行情底框，嵌可翻转铜质数字挂钩滑轨，下方配空置粉笔公告木托槽与带锁汇票单据投递盒。',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: toWorldY(123),
  palette: Object.freeze({
    stonePlinth: 0x4b505a,
    stoneTrim: 0x6c727e,
    walnutDark: 0x382217,
    walnutRich: 0x5f3a27,
    slateDark: 0x2a3038,
    roofTile: 0x34495e,
    ironDark: 0x252830,
    brassGold: 0xe4b648,
    crestGold: 0xdca42e,
    crestEmerald: 0x2f7d53,
    crestCopper: 0xb65a30,
    crestSapphire: 0x285680,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(LEDGE_TOP_Y),
  storageProfile: Object.freeze({
    slots: 6,
    kind: 'remittance_bill_dropbox',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'rate_flip_rail',
      kind: 'hinge_flip',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(64), toWorldY(68), toWorldZ(28)]),
      minRad: 0,
      maxRad: 3.1416,
    }),
    Object.freeze({
      node: 'bill_dropbox_lid',
      kind: 'hinge_lid',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(98), toWorldY(39), toWorldZ(30)]),
      minRad: 0,
      maxRad: 1.3963,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_rate_board_front',
      actionId: 'check_regional_trade_rates',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -0.1, y: 0.0, z: 0.96 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -0.1, y: 0.0, z: 0.62 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -0.1, y: 0.0, z: 1.12 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_rate_flip_rail',
      actionId: 'update_exchange_rate_slats',
      part: 'rate_flip_rail',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.92 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.58 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.08 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_bill_dropbox',
      actionId: 'deposit_remittance_bill',
      part: 'bill_dropbox_lid',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.58, y: 0.0, z: 0.96 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.58, y: 0.0, z: 0.62 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.58, y: 0.0, z: 1.12 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'four_realms_rates_text',
      kind: 'text',
      socket: 'sock_rate_board_front',
      at: [toWorldX(64), toWorldY(74), toWorldZ(28)],
    },
    {
      id: 'rate_plaque_rail_display',
      kind: 'display',
      socket: 'sock_rate_flip_rail',
      node: 'rate_flip_rail',
      at: [toWorldX(64), toWorldY(68), toWorldZ(29)],
      accepts: ['rate_plaque', 'notice_sheet', 'guild_seal_tag', 'tariff_card'],
      clearanceM: [1.5, 0.62, 0.1],
    },
    {
      id: 'chalk_trough_ledge_surface',
      kind: 'surface',
      socket: 'sock_rate_board_front',
      at: [toWorldX(51), toWorldY(LEDGE_TOP_Y), toWorldZ(35)],
      accepts: ['chalk_stick', 'abacus', 'coin_pouch', 'rate_sheet', 'ink_bottle'],
      clearanceM: [1.05, 0.34, 0.22],
    },
    {
      id: 'remittance_dropbox_storage',
      kind: 'storage',
      socket: 'sock_bill_dropbox',
      node: 'bill_dropbox_lid',
      at: [toWorldX(98), toWorldY(32), toWorldZ(34)],
      accepts: ['remittance_bill', 'rate_sheet', 'guild_voucher', 'sealed_letter'],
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

  const g = _w7CraftPaint(grid(W, H, D, VS));
  const P = spec.palette;

  // 1. Grounded stepped stone-and-timber anchor plinth (Y = 0..10)
  g.box(6, 0, 8, 121, 5, 46, P.stonePlinth, 'stone');
  g.box(9, 5, 11, 118, 7, 43, P.stoneTrim, 'stone');
  g.box(10, 7, 13, 117, 10, 41, P.walnutDark, 'wood');

  // 2. Twin brass-bound walnut structural posts & iron anchor shoes (y = 10..104)
  for (const px of [14, 113]) {
    // Iron post anchor bracket
    g.box(px - 3, 10, 16, px + 3, 17, 34, P.ironDark, 'metal');
    // Main timber pillar
    g.box(px - 2, 17, 21, px + 2, 104, 27, P.walnutDark, 'wood');
    if (detailed) {
      // Brass collar bands along the pillar
      for (const by of [28, 46, 86, 101]) {
        g.box(px - 3, by, 20, px + 3, by + 1, 28, P.brassGold, 'metal');
      }
    }
  }

  // 3. Main board backing frame & four-section recessed slate panels (x = 17..110, y = 44..103, z = 22..27)
  g.box(17, 44, 22, 110, 103, 26, P.walnutRich, 'wood');
  // Top header cornice beam & bottom rail
  g.box(16, 100, 21, 111, 104, 28, P.walnutDark, 'wood');
  g.box(16, 44, 21, 111, 47, 28, P.walnutDark, 'wood');

  // Four-realms columns: Morningstar Gold, Emerald Branch, Copper Anvil, Ironthorn Blue
  const realms = [
    [20, P.crestGold],
    [43, P.crestEmerald],
    [66, P.crestCopper],
    [89, P.crestSapphire],
  ];
  for (const [rx, crestColor] of realms) {
    // Column vertical walnut divider molding
    g.box(rx - 2, 47, 26, rx - 1, 100, 28, P.walnutDark, 'wood');
    // Recessed dark-slate rate board panel (y = 48..88)
    g.box(rx, 48, 25, rx + 19, 88, 27, P.slateDark, 'stone');

    // Four-realms heraldic crest medallion at top of column (y = 90..99)
    g.box(rx + 2, 90, 26, rx + 17, 99, 28, crestColor, 'metal');
    g.box(rx + 1, 90, 27, rx + 18, 91, 28, P.brassGold, 'metal');
    g.box(rx + 1, 98, 27, rx + 18, 99, 28, P.brassGold, 'metal');
    if (detailed) {
      g.box(rx + 1, 91, 27, rx + 2, 98, 28, P.brassGold, 'metal');
      g.box(rx + 17, 91, 27, rx + 18, 98, 28, P.brassGold, 'metal');
      // Center raised emblem motif inside crest
      g.box(rx + 8, 93, 29, rx + 11, 96, 29, P.brassGold, 'metal');
    }

    // Horizontal brass flip-number hook rails (5 rows per column; bare hardware, zero baked paper)
    const rowStep = detailed ? 8 : 16;
    for (let ry = 52; ry <= 84; ry += rowStep) {
      g.box(rx + 1, ry, 28, rx + 18, ry + 1, 28, P.brassGold, 'metal');
      if (detailed) {
        // Flip-hook pegs spaced along the rail
        for (let hx = rx + 3; hx <= rx + 16; hx += 4) {
          g.box(hx, ry, 29, hx, ry + 1, 29, P.ironDark, 'metal');
        }
      }
    }
  }
  // Rightmost column closing molding
  g.box(109, 47, 26, 110, 100, 28, P.walnutDark, 'wood');

  // 4. Projecting front ledge with empty recessed chalk/notice-slip trough (x = 14..113, y = 40..44, z = 27..41)
  g.box(14, 40, 27, 113, 43, 41, P.walnutDark, 'wood');
  // Raised walnut lip forming an empty recessed trough on the left/center (x = 18..84, z = 30..39)
  g.box(14, 44, 27, 113, 44, 29, P.walnutRich, 'wood');
  g.box(14, 44, 39, 113, 44, 41, P.walnutRich, 'wood');
  g.box(14, 44, 29, 18, 44, 39, P.walnutRich, 'wood');
  g.box(84, 44, 29, 113, 44, 39, P.walnutRich, 'wood');
  if (detailed) {
    g.box(14, 43, 41, 113, 44, 41, P.brassGold, 'metal'); // brass front edge trim
  }
  // Four carved under-ledge knee brackets
  for (const bx of [20, 50, 80, 108]) {
    g.box(bx - 1, 30, 27, bx + 1, 40, 30, P.walnutDark, 'wood');
    g.box(bx - 1, 35, 30, bx + 1, 40, 35, P.walnutDark, 'wood');
    g.box(bx - 1, 38, 35, bx + 1, 40, 39, P.walnutDark, 'wood');
  }

  // 5. Lockable remittance bill drop-box mounted under right side of ledge (x = 88..108, y = 18..39, z = 27..39)
  g.box(88, 18, 27, 108, 37, 39, P.walnutDark, 'wood');
  g.box(90, 20, 38, 106, 35, 39, P.walnutRich, 'wood');
  // Slanted hinged drop-box lid (y = 37..39) with brass mail slot rim & padlock hasp
  g.box(87, 37, 27, 109, 39, 40, P.walnutRich, 'wood');
  g.box(93, 39, 34, 103, 39, 36, P.brassGold, 'metal'); // brass mail slot frame
  g.clearBox(95, 39, 35, 101, 39, 35); // recessed drop slot
  g.box(97, 31, 40, 99, 36, 40, P.ironDark, 'metal'); // lock hasp
  if (detailed) {
    g.box(97, 29, 40, 99, 31, 41, P.brassGold, 'metal'); // brass padlock body
    // Corner iron straps on drop-box
    for (const cx of [88, 107]) {
      g.box(cx, 18, 38, cx + 1, 21, 40, P.ironDark, 'metal');
      g.box(cx, 35, 38, cx + 1, 37, 40, P.ironDark, 'metal');
    }
  }

  // 6. Overhanging slate-tiled gable eaves roof hood (x = 4..123, y = 104..122, z = 10..42)
  const roofSteps = 14;
  for (let i = 0; i <= roofSteps; i += 1) {
    const ry = 104 + i;
    const zFront = 42 - i;
    const zBack = 10 + i;
    if (zBack <= zFront) {
      // Eaves rafters & gable end fascia
      g.box(6, ry, zBack, 121, ry, zFront, P.walnutDark, 'wood');
      // Outer slate roof tiles (ridge to eaves)
      g.box(4, ry, zBack, 123, ry + 1, zBack + 2, P.roofTile, 'stone');
      g.box(4, ry, zFront - 2, 123, ry + 1, zFront, P.roofTile, 'stone');
    }
  }
  // Ridge cap beam & twin brass ridge finials
  g.box(4, 118, 24, 123, 120, 28, P.walnutDark, 'wood');
  g.box(4, 120, 25, 123, 121, 27, P.brassGold, 'metal');
  if (detailed) {
    g.box(6, 121, 25, 8, 124, 27, P.brassGold, 'metal');
    g.box(119, 121, 25, 121, 124, 27, P.brassGold, 'metal');
    // Scalloped eaves trim tabs along front overhang
    for (let tx = 8; tx <= 118; tx += 8) {
      g.box(tx, 103, 41, tx + 3, 103, 42, P.brassGold, 'metal');
    }
  }

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'rate_flip_rail_swing',
      targetNode: 'rate_flip_rail',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(64), toWorldY(68), toWorldZ(28)]),
      minRad: 0,
      maxRad: 3.1416,
    }),
    Object.freeze({
      id: 'bill_dropbox_lid_open',
      targetNode: 'bill_dropbox_lid',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(98), toWorldY(39), toWorldZ(30)]),
      minRad: 0,
      maxRad: 1.3963,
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

function _w7CraftPaint(g, defaultPreset = 'scale') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
