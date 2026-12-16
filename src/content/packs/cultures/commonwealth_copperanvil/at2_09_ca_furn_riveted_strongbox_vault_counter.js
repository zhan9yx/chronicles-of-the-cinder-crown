/**
 * c3_ca_furn_riveted_strongbox_vault_counter - 铆钉铁箱金库柜台 (Copperanvil Riveted Strongbox Vault Counter)
 * AT2-09 Seat 2 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host vault counter: zero baked gold bullion bars, coin pouches, ledgers, assay scales,
 *   or contract scrolls; all valuables and banking tools dock through atomicSpec interaction ports
 * - Grounded stepped basalt-and-ironwood plinth (Y = 0.0m flush) supporting a riveted wrought-iron
 *   and hammered-bronze vault counter hull with heavy structural ribs
 * - Recessed gear-dial combination strongbox vault door (vault_strongbox_door) with forged hinges
 *   and 4-spoke bronze handwheel, paired with a Commonwealth minting anvil-and-gear emblem plaque
 * - Wide empty ironwood counting countertop banded in red copper, topped by a front wrought-iron
 *   security grille screen with an operable central pass-through deal shutter (teller_deal_shutter)
 * - Full v1 atomicSpec validated by readAtomicSpec: banking station, counting slab surface, deal
 *   wicket display, mint emblem text readout, and 12-slot strongbox storage matching storageProfile.slots
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.016;
const W = 132;
const H = 92;
const D = 58;

const CX = 66;
const CZ = 29;

const COUNTER_TOP_Y = 60;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c3_ca_furn_riveted_strongbox_vault_counter';

export const spec = Object.freeze({
  id: entryId,
  name: '铆钉铁箱金库柜台',
  nameEn: 'Copperanvil Riveted Strongbox Vault Counter',
  category: 'furnishing',
  functionalSlotType: 'counter',
  lore: '铜砧联邦行会金库专用厚重锻铁铆钉青铜包边柜台，玄武岩石木底座稳固贴地，正面内嵌齿轮密码锁重型金库铁门与联邦铸币铭牌，红铜包边空置清点台面上方立防盗铁栅窗框与可开合递物小槽。',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 1,
  heightM: toWorldY(89),
  palette: Object.freeze({
    basaltDark: 0x353940,
    basaltMid: 0x4f555e,
    ironwoodDark: 0x3a261c,
    ironwoodRich: 0x593a2a,
    ironPlate: 0x2c313a,
    ironRivet: 0x626b78,
    bronzeAged: 0x9c7238,
    copperRed: 0xc26538,
    brassGold: 0xe0b24a,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(COUNTER_TOP_Y),
  storageProfile: Object.freeze({
    slots: 12,
    kind: 'copperanvil_strongbox_vault',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'vault_strongbox_door',
      kind: 'hinge_door',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(20), toWorldY(31), toWorldZ(48)]),
      minRad: 0,
      maxRad: 1.7453,
    }),
    Object.freeze({
      node: 'teller_deal_shutter',
      kind: 'slide_gate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(66), toWorldY(66), toWorldZ(48)]),
      minM: 0,
      maxM: 0.2,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_teller_rear',
      actionId: 'operate_dwarven_vault_counter',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -0.92 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -0.58 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -1.08 }),
      }),
      yawRad: 0,
    }),
    Object.freeze({
      id: 'sock_customer_front',
      actionId: 'inspect_vault_counter_front',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.42, y: 0.0, z: 0.96 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.42, y: 0.0, z: 0.62 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.42, y: 0.0, z: 1.12 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_deal_wicket',
      actionId: 'pass_items_through_wicket',
      part: 'teller_deal_shutter',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.94 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.6 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.1 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_vault_door',
      actionId: 'open_strongbox_vault_door',
      part: 'vault_strongbox_door',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -0.42, y: 0.0, z: 0.98 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -0.42, y: 0.0, z: 0.64 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -0.42, y: 0.0, z: 1.14 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'vault_banking_station',
      kind: 'station',
      domain: 'banking',
      socket: 'sock_teller_rear',
      at: [toWorldX(66), toWorldY(COUNTER_TOP_Y), toWorldZ(28)],
    },
    {
      id: 'counting_slab_surface',
      kind: 'surface',
      socket: 'sock_teller_rear',
      at: [toWorldX(66), toWorldY(COUNTER_TOP_Y), toWorldZ(28)],
      accepts: ['bullion_bar', 'coin_pouch', 'assay_scale', 'vault_ledger', 'contract_scroll'],
      clearanceM: [1.72, 0.44, 0.56],
    },
    {
      id: 'deal_wicket_display',
      kind: 'display',
      socket: 'sock_deal_wicket',
      node: 'teller_deal_shutter',
      at: [toWorldX(66), toWorldY(COUNTER_TOP_Y), toWorldZ(48)],
      accepts: ['bullion_bar', 'coin_pouch', 'contract_scroll', 'gem_case', 'guild_token'],
      clearanceM: [0.54, 0.24, 0.24],
    },
    {
      id: 'mint_emblem_plaque_text',
      kind: 'text',
      socket: 'sock_customer_front',
      at: [toWorldX(94), toWorldY(34), toWorldZ(50)],
    },
    {
      id: 'strongbox_vault_storage',
      kind: 'storage',
      socket: 'sock_vault_door',
      node: 'vault_strongbox_door',
      at: [toWorldX(40), toWorldY(31), toWorldZ(36)],
      accepts: ['bullion_bar', 'coin_pouch', 'vault_ledger', 'contract_scroll', 'gem_case', 'relic_box'],
      slots: 12,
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

  // 1. Grounded stepped basalt-and-ironwood reinforced plinth (Y = 0..8)
  g.box(6, 0, 6, 125, 4, 51, P.basaltDark, 'stone');
  g.box(8, 5, 8, 123, 6, 49, P.basaltMid, 'stone');
  g.box(9, 7, 9, 122, 8, 48, P.ironwoodDark, 'wood');
  // Riveted bronze corner plinth guards
  for (const bx of [6, 122]) {
    for (const bz of [6, 48]) {
      g.box(bx, 0, bz, bx + 3, 6, bz + 3, P.bronzeAged, 'metal');
    }
  }

  // 2. Heavy riveted wrought-iron & bronze-bound vault counter body (x = 10..121, y = 9..55, z = 10..48)
  g.box(10, 9, 10, 121, 55, 47, P.ironPlate, 'metal');
  // Rear teller knee-well recess (-Z side, z = 10..24, y = 9..52)
  g.clearBox(18, 9, 10, 113, 52, 24);
  // Heavy bronze framing pilasters & horizontal armor bands on front face (z = 47..48)
  for (const px of [10, 65, 118]) {
    g.box(px, 9, 46, px + 3, 55, 48, P.bronzeAged, 'metal');
  }
  g.box(10, 9, 46, 121, 11, 48, P.bronzeAged, 'metal');
  g.box(10, 53, 46, 121, 55, 48, P.bronzeAged, 'metal');
  if (detailed) {
    // Raised iron rivets along bronze pilasters
    for (const px of [11, 66, 119]) {
      for (let ry = 14; ry <= 50; ry += 6) {
        g.set(px, ry, 49, P.ironRivet, 'metal');
      }
    }
  }

  // 3. Recessed heavy gear-dial combination strongbox vault door (front-left: x = 18..60, y = 14..50, z = 47..51)
  g.box(18, 14, 47, 60, 50, 49, P.basaltDark, 'metal');
  g.box(20, 16, 48, 58, 48, 50, P.ironPlate, 'metal');
  // Bronze bevel door frame & twin forged barrel hinges on left edge (x = 19..21)
  g.box(19, 15, 49, 59, 16, 50, P.bronzeAged, 'metal');
  g.box(19, 48, 49, 59, 49, 50, P.bronzeAged, 'metal');
  g.box(19, 20, 49, 22, 26, 51, P.bronzeAged, 'metal');
  g.box(19, 38, 49, 22, 44, 51, P.bronzeAged, 'metal');
  // Heavy 4-spoke bronze locking handwheel & gear combination dial (center x = 40, y = 32)
  const wx = 40;
  const wy = 32;
  for (let dx = -7; dx <= 7; dx += 1) {
    for (let dy = -7; dy <= 7; dy += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist <= 7.2 && dist >= 4.8) {
        g.set(wx + dx, wy + dy, 51, P.brassGold, 'metal');
      }
    }
  }
  g.box(wx - 6, wy, 51, wx + 6, wy, 51, P.brassGold, 'metal');
  g.box(wx, wy - 6, 51, wx, wy + 6, 51, P.brassGold, 'metal');
  g.box(wx - 2, wy - 2, 51, wx + 2, wy + 2, 52, P.copperRed, 'metal'); // combination gear dial center
  if (detailed) {
    // Rivet ring around strongbox door perimeter
    for (let rx = 22; rx <= 56; rx += 6) {
      g.set(rx, 18, 51, P.ironRivet, 'metal');
      g.set(rx, 46, 51, P.ironRivet, 'metal');
    }
  }

  // 4. Commonwealth Copperanvil minting emblem plaque (front-right: x = 74..112, y = 23..43, z = 47..50)
  g.box(74, 23, 47, 112, 43, 49, P.bronzeAged, 'metal');
  g.box(76, 25, 48, 110, 41, 49, P.basaltDark, 'stone');
  // Cast-brass anvil silhouette emblem centered inside plaque (x = 85..101, y = 28..38)
  g.box(87, 28, 49, 99, 30, 50, P.brassGold, 'metal'); // anvil base
  g.box(90, 30, 49, 96, 33, 50, P.brassGold, 'metal'); // anvil waist
  g.box(84, 34, 49, 102, 37, 50, P.brassGold, 'metal'); // anvil face & horn
  if (detailed) {
    g.box(82, 35, 49, 84, 36, 50, P.brassGold, 'metal'); // tapered horn tip
    g.box(76, 25, 50, 77, 26, 50, P.copperRed, 'metal');
    g.box(109, 25, 50, 110, 26, 50, P.copperRed, 'metal');
    g.box(76, 40, 50, 77, 41, 50, P.copperRed, 'metal');
    g.box(109, 40, 50, 110, 41, 50, P.copperRed, 'metal');
  }

  // 5. Wide copper-trimmed empty ironwood counting countertop (x = 5..126, y = 56..59, z = 6..51)
  g.box(5, 56, 6, 126, 59, 51, P.ironwoodDark, 'wood');
  g.box(8, 59, 9, 123, 59, 48, P.ironwoodRich, 'wood');
  // Hammered red-copper perimeter edge molding around countertop
  g.box(5, 57, 6, 126, 59, 7, P.copperRed, 'metal');
  g.box(5, 57, 50, 126, 59, 51, P.copperRed, 'metal');
  g.box(5, 57, 6, 6, 59, 51, P.copperRed, 'metal');
  g.box(125, 57, 6, 126, 59, 51, P.copperRed, 'metal');
  if (detailed) {
    // Recessed dark basalt-slate coin-counting assay strip inlaid flush in countertop (zero baked coins!)
    g.box(24, 59, 24, 107, 59, 36, P.basaltDark, 'stone');
    g.box(23, 59, 23, 108, 59, 23, P.brassGold, 'metal');
    g.box(23, 59, 37, 108, 59, 37, P.brassGold, 'metal');
  }

  // 6. Front wrought-iron security grille screen & operable pass-through deal shutter (y = 60..88, z = 47..50)
  // Left, center-left, center-right, and right bronze-capped ironwood frame posts
  for (const gx of [10, 46, 84, 120]) {
    g.box(gx, 60, 47, gx + 2, 86, 50, P.ironwoodDark, 'wood');
    g.box(gx, 85, 47, gx + 2, 88, 50, P.brassGold, 'metal');
  }
  // Top security cornice header rail spanning full width (y = 84..87)
  g.box(9, 84, 46, 123, 87, 50, P.ironwoodDark, 'wood');
  g.box(9, 87, 46, 123, 88, 50, P.copperRed, 'metal');

  // Vertical wrought-iron security grille bars on left & right wings (x = 14..44 and x = 88..118)
  const barStep = detailed ? 4 : 8;
  for (let bx = 15; bx <= 43; bx += barStep) {
    g.box(bx, 60, 48, bx, 84, 49, P.ironPlate, 'metal');
  }
  for (let bx = 89; bx <= 117; bx += barStep) {
    g.box(bx, 60, 48, bx, 84, 49, P.ironPlate, 'metal');
  }
  // Horizontal iron transom tie-bars across left and right grilles
  g.box(12, 72, 48, 46, 73, 49, P.bronzeAged, 'metal');
  g.box(86, 72, 48, 120, 73, 49, P.bronzeAged, 'metal');

  // Center pass-through deal wicket (x = 49..83): open bottom pass-through (y = 60..71) + sliding brass shutter (y = 72..83)
  g.box(49, 60, 46, 83, 60, 50, P.copperRed, 'metal'); // copper deal-tray sill flush at counter height
  g.box(49, 72, 47, 83, 74, 50, P.bronzeAged, 'metal'); // shutter bottom bar
  for (let sx = 52; sx <= 80; sx += barStep) {
    g.box(sx, 74, 48, sx, 84, 49, P.brassGold, 'metal'); // sliding brass shutter grille
  }
  if (detailed) {
    g.box(63, 72, 46, 69, 73, 47, P.brassGold, 'metal'); // rear shutter lift handle
  }

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'vault_strongbox_door_swing',
      targetNode: 'vault_strongbox_door',
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(20), toWorldY(31), toWorldZ(48)]),
      minRad: 0,
      maxRad: 1.7453,
    }),
    Object.freeze({
      id: 'vault_combination_dial_spin',
      targetNode: 'vault_combination_dial',
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(40), toWorldY(32), toWorldZ(51)]),
      minRad: 0,
      maxRad: 6.2832,
    }),
    Object.freeze({
      id: 'teller_deal_shutter_slide',
      targetNode: 'teller_deal_shutter',
      mode: 'translate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(66), toWorldY(66), toWorldZ(48)]),
      minM: 0,
      maxM: 0.2,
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
