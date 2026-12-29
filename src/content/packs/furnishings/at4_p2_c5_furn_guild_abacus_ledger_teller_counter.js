/**
 * @file src/content/packs/furnishings/at4_p2_c5_furn_guild_abacus_ledger_teller_counter.js
 * Phase 2 (S2_PHASE2) Wave P2A08 Seat 1 Standalone Atomic Furnishing Module:
 * `c5_furn_guild_abacus_ledger_teller_counter` - 公会算盘账簿出纳柜台 (Guild Iron-Grille Teller Counter).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: grand guildhall walnut-and-wrought-iron teller counter
 *     with anti-damp dressed-stone and walnut kickplate plinth resting flush on Y = 0, front
 *     coffered wainscot paneling with burnished brass guild crest relief and corner window
 *     plaque, vertical forged-iron security grille with a central arched brass-rimmed coin-pass
 *     aperture, broad empty walnut desktop (`surfaceTopY = 0.95m`), and rear brass-pull ledger
 *     drawers plus genuinely hollowed (`g.clearBox(...)`) two-tier dossier bays and knee recess.
 *  2. Strictly zero baked pickupable items (no baked abacus, ledgers, quills, inkwells, sealing
 *     wax, stamps, coin pouches, or contracts); all guild teller operations, coin handoffs,
 *     desktop staging, dossier storage, and plaque inspection bind dynamically via `atomicSpec`
 *     (`station`, `surface`, `display`, `storage`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'teller_counter_cabinet'`
 *     with `slots === 12`, single-mesh discipline (zero `articulations`, zero `socket.part`,
 *     zero `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y
 *     === 0`, `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_furn_guild_abacus_ledger_teller_counter';

const VS = 0.019; // 19mm walnut paneling, wrought-iron security grille & brass guild crest
const DIM_X = 114; // 2.166m width (3x1 guild teller counter)
const DIM_Y = 92; // 1.748m height including wrought-iron security grille & finials
const DIM_Z = 42; // 0.798m depth

const CX = 57;
const DESK_TOP_GY = 50;
const SURFACE_TOP_Y = +(DESK_TOP_GY * VS).toFixed(4); // 0.95m broad empty walnut teller desktop

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const ARTICULATION_METADATA = Object.freeze([
  Object.freeze({
    partKey: 'rear_ledger_drawers',
    motionKind: 'slide_z',
    note: 'Three rear under-counter walnut ledger drawers with brass cup pulls; static host mesh in Phase 2.',
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '公会算盘账簿出纳柜台',
  nameEn: 'Merchant Guild Iron-Grille Teller Counter',
  lore: '公会大厅专用的厚重胡桃木与熟铁防盗花窗格栅出纳柜台，防潮石木踢脚底座紧贴地面，前侧浮雕公会铜章护板配前角牌匾，台面宽大空置并开弧形铜边递币口，内侧设铜拉手账目抽屉与双层空置卷宗储藏格。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'counter',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 1,
  heightM: 1.729,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'counter',
    'guild_teller',
    'iron_grille',
    'trade',
    'atomic_host',
    'p2a08',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'teller_counter_cabinet',
    slots: 12,
    capacityKg: 65,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_client_front',
      role: 'teller_client_window',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(56) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(44) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(60) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_teller_rear',
      role: 'teller_desk_operator',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-14) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-2) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-18) }),
        facingRad: 0,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(32),
      z: toLocalZ(18),
      hx: +(18 * VS).toFixed(4),
      hz: +(10 * VS).toFixed(4),
    }),
    Object.freeze({
      x: toLocalX(82),
      z: toLocalZ(18),
      hx: +(18 * VS).toFixed(4),
      hz: +(10 * VS).toFixed(4),
    }),
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(32),
      hx: +(10 * VS).toFixed(4),
      hz: +(5 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_guild_teller',
      kind: 'station',
      domain: 'trade',
      socket: 'sock_teller_rear',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(18)]),
    }),
    Object.freeze({
      id: 'surface_teller_desk_west',
      kind: 'surface',
      socket: 'sock_teller_rear',
      at: Object.freeze([toLocalX(32), SURFACE_TOP_Y, toLocalZ(18)]),
      accepts: Object.freeze([
        'abacus',
        'ledger_book',
        'quill_inkwell',
        'wax_seal',
        'coin_tray',
        'contract_scroll',
      ]),
      clearanceM: Object.freeze([0.62, 0.45, 0.42]),
    }),
    Object.freeze({
      id: 'surface_teller_desk_east',
      kind: 'surface',
      socket: 'sock_teller_rear',
      at: Object.freeze([toLocalX(82), SURFACE_TOP_Y, toLocalZ(18)]),
      accepts: Object.freeze([
        'abacus',
        'ledger_book',
        'quill_inkwell',
        'wax_seal',
        'coin_tray',
        'contract_scroll',
      ]),
      clearanceM: Object.freeze([0.62, 0.45, 0.42]),
    }),
    Object.freeze({
      id: 'surface_client_coin_pass',
      kind: 'surface',
      socket: 'sock_client_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(32)]),
      accepts: Object.freeze([
        'coin_pouch',
        'coin_tray',
        'contract_scroll',
        'guild_token',
        'ledger_book',
      ]),
      clearanceM: Object.freeze([0.40, 0.30, 0.24]),
    }),
    Object.freeze({
      id: 'display_window_ledger_tray',
      kind: 'display',
      socket: 'sock_client_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(26)]),
      accepts: Object.freeze([
        'guild_seal',
        'coin_tray',
        'ledger_book',
        'contract_scroll',
        'abacus',
      ]),
      clearanceM: Object.freeze([0.42, 0.32, 0.26]),
    }),
    Object.freeze({
      id: 'storage_dossier_bays',
      kind: 'storage',
      socket: 'sock_teller_rear',
      at: Object.freeze([toLocalX(CX), toLocalY(24), toLocalZ(12)]),
      accepts: Object.freeze([
        'ledger_book',
        'contract_scroll',
        'coin_pouch',
        'wax_seal',
        'guild_dossier',
        'abacus',
      ]),
      slots: 12,
    }),
    Object.freeze({
      id: 'text_guild_window_plaque',
      kind: 'text',
      socket: 'sock_client_front',
      at: Object.freeze([toLocalX(92), toLocalY(38), toLocalZ(38)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    stoneDark: paint('ashlar', 0x3b4048),
    stoneMid: paint('ashlar', 0x545a64),
    walnutMain: paint('timber', 0x623b26),
    walnutLight: paint('timber', 0x7a4c32),
    walnutDark: paint('timber', 0x422618),
    walnutInner: paint('timber', 0x8a5b3e),
    ironDark: paint('metal', 0x22262e),
    ironMid: paint('metal', 0x3e4654),
    ironRivet: paint('metal', 0x657082),
    brassGold: paint('metal', 0xd8a944),
    brassDeep: paint('metal', 0x946b22),
    brassBright: paint('metal', 0xf0c96c),
    slateInlay: paint('ashlar', 0x2f353d),
  };

  // 1. Anti-damp dressed-stone & walnut kickplate plinth flush on Y = 0
  g.box(4, 0, 5, 110, 4, 37, pal.stoneDark, 'ashlar');
  g.box(5, 1, 6, 109, 4, 36, pal.stoneMid, 'ashlar');
  g.box(4, 4, 5, 110, 7, 37, pal.walnutDark, 'timber');
  // Brass front corner kick-plates
  g.box(4, 1, 36, 9, 4, 38, pal.brassDeep, 'brass');
  g.box(105, 1, 36, 110, 4, 38, pal.brassDeep, 'brass');

  // 2. Heavy walnut counter carcass (gy = 7..47)
  g.box(5, 7, 6, 109, 47, 36, pal.walnutMain, 'timber');
  // Recessed rear interior bays genuinely hollowed via clearBox (zero baked dossiers!)
  // West two-tier dossier bay (gx = 11..37)
  g.clearBox(11, 8, 6, 37, 34, 24);
  g.box(11, 8, 6, 37, 10, 24, pal.walnutInner, 'timber');
  g.box(11, 21, 7, 37, 23, 24, pal.walnutInner, 'timber');
  // East two-tier dossier bay (gx = 77..103)
  g.clearBox(77, 8, 6, 103, 34, 24);
  g.box(77, 8, 6, 103, 10, 24, pal.walnutInner, 'timber');
  g.box(77, 21, 7, 103, 23, 24, pal.walnutInner, 'timber');
  // Central teller knee-well recess (gx = 41..73)
  g.clearBox(41, 4, 5, 73, 34, 24);

  // Rear upper row of three flush-fitted walnut ledger drawers with brass cup pulls (gy = 36..45)
  for (const [dx0, dx1] of [[10, 38], [41, 73], [76, 104]]) {
    g.box(dx0, 36, 5, dx1, 45, 7, pal.walnutDark, 'timber');
    g.box(dx0 + 1, 37, 5, dx1 - 1, 44, 6, pal.walnutLight, 'timber');
    const midX = Math.round((dx0 + dx1) * 0.5);
    g.box(midX - 3, 40, 4, midX + 3, 42, 6, pal.brassDeep, 'brass');
    g.box(midX - 2, 40, 4, midX + 2, 41, 5, pal.brassGold, 'brass');
  }

  // 3. Front client-facing coffered walnut paneling, fluted pilasters & brass guild crest
  // Four vertical fluted walnut pilasters with brass capitals
  for (const px0 of [6, 36, 73, 103]) {
    g.box(px0, 7, 35, px0 + 5, 47, 38, pal.walnutDark, 'timber');
    g.box(px0 + 1, 9, 36, px0 + 4, 45, 38, pal.walnutLight, 'timber');
    g.box(px0, 43, 35, px0 + 5, 46, 38, pal.brassDeep, 'brass');
    g.box(px0 + 1, 44, 37, px0 + 4, 45, 38, pal.brassGold, 'brass');
  }
  // Three recessed coffered wainscot panels between pilasters
  for (const [x0, x1] of [[13, 34], [43, 71], [80, 101]]) {
    g.box(x0, 11, 35, x1, 41, 37, pal.walnutDark, 'timber');
    g.box(x0 + 2, 13, 36, x1 - 2, 39, 37, pal.walnutMain, 'timber');
  }

  // Center front burnished brass Guild Emblem Relief (scales-and-coin crest)
  for (let gy = 18; gy <= 34; gy += 1) {
    for (let gx = 49; gx <= 65; gx += 1) {
      const dx = Math.abs(gx - CX);
      const dy = Math.abs(gy - 26);
      if (dx <= 7 && dy <= 7 && dx + dy <= 10) {
        const isRim = dx === 7 || dy === 7 || dx + dy === 10;
        g.set(gx, gy, 36, isRim ? pal.brassDeep : pal.brassGold, 'brass');
        if (!isRim && (dx <= 1 || dy === 0 || (dy === -3 && dx <= 5))) {
          g.set(gx, gy, 37, pal.brassBright, 'brass');
        }
      }
    }
  }
  // Balance scale pans inside guild emblem
  g.box(51, 22, 37, 54, 24, 38, pal.brassBright, 'brass');
  g.box(60, 22, 37, 63, 24, 38, pal.brassBright, 'brass');

  // Front-East corner Guild Teller Window Plaque (`text_guild_window_plaque` target)
  g.box(83, 33, 36, 100, 43, 38, pal.ironDark, 'iron');
  g.box(84, 34, 37, 99, 42, 38, pal.brassDeep, 'brass');
  g.box(85, 35, 37, 98, 41, 38, pal.walnutDark, 'timber');
  g.box(87, 37, 37, 96, 39, 38, pal.brassBright, 'brass');

  // 4. Broad empty walnut teller desktop (`gy = 47..49`, top at `gy = 50` => 0.95m)
  g.box(3, 47, 4, 111, 50, 38, pal.walnutDark, 'timber');
  g.box(4, 48, 5, 110, 50, 37, pal.walnutLight, 'timber');
  g.box(5, 49, 6, 109, 50, 36, pal.walnutMain, 'timber');
  // Flush inlaid dark-slate & brass-rimmed coin-pass sliding tray centered at window
  g.box(46, 49, 24, 68, 50, 35, pal.brassDeep, 'brass');
  g.box(47, 49, 25, 67, 50, 34, pal.slateInlay, 'ashlar');

  // 5. Vertical wrought-iron security grille & central arched brass-rimmed coin-pass window
  const grilleZ = 30;
  // Four primary wrought-iron stanchion posts (gy = 50..88) with brass base collars & finials
  for (const sx0 of [6, 43, 68, 105]) {
    g.box(sx0, 50, grilleZ, sx0 + 3, 52, grilleZ + 3, pal.brassDeep, 'brass');
    g.box(sx0, 52, grilleZ, sx0 + 3, 88, grilleZ + 3, pal.ironDark, 'iron');
    g.box(sx0 + 1, 52, grilleZ + 1, sx0 + 2, 87, grilleZ + 3, pal.ironMid, 'iron');
    // Turned brass top finial
    g.box(sx0, 88, grilleZ, sx0 + 3, 90, grilleZ + 3, pal.brassGold, 'brass');
    g.set(sx0 + 1, 90, grilleZ + 1, pal.brassBright, 'brass');
    g.set(sx0 + 1, 91, grilleZ + 1, pal.brassBright, 'brass');
  }

  // Heavy wrought-iron top cornice header & brass decorative crest rail (gy = 85..88)
  g.box(6, 85, grilleZ, 108, 88, grilleZ + 3, pal.ironDark, 'iron');
  g.box(9, 86, grilleZ + 1, 105, 87, grilleZ + 3, pal.brassDeep, 'brass');

  // West & East wing vertical security grille bars + mid decorative cross-rail
  for (const [xStart, xEnd] of [[9, 43], [71, 105]]) {
    g.box(xStart, 50, grilleZ + 1, xEnd, 52, grilleZ + 2, pal.ironDark, 'iron');
    g.box(xStart, 67, grilleZ, xEnd, 70, grilleZ + 3, pal.ironDark, 'iron');
    g.box(xStart, 68, grilleZ + 1, xEnd, 69, grilleZ + 3, pal.ironMid, 'iron');
    for (let gx = xStart + 4; gx <= xEnd - 4; gx += 5) {
      g.box(gx, 52, grilleZ + 1, gx + 1, 85, grilleZ + 2, pal.ironMid, 'iron');
      // Small brass collar bead at mid-rail crossing
      g.set(gx, 68, grilleZ + 2, pal.brassGold, 'brass');
    }
  }

  // Central arched brass-rimmed coin-pass transaction window (open gx = 46..68, gy = 50..66)
  for (let gx = 46; gx < 68; gx += 1) {
    const u = (gx - CX + 0.5) / 11;
    const archY = Math.round(67 - u * u * 7);
    // Brass arch rim spanning across window top
    g.box(gx, archY, grilleZ, gx + 1, archY + 2, grilleZ + 3, pal.brassGold, 'brass');
    g.set(gx, archY, grilleZ + 2, pal.brassBright, 'brass');
    // Short vertical wrought-iron transom grille bars above arch up to header
    if ((gx - 46) % 4 === 2) {
      g.box(gx, archY + 2, grilleZ + 1, gx + 1, 85, grilleZ + 2, pal.ironMid, 'iron');
    }
  }
  // Centered brass guild medallion above the coin-pass arch
  g.box(54, 73, grilleZ, 60, 79, grilleZ + 3, pal.brassDeep, 'brass');
  g.box(55, 74, grilleZ + 1, 59, 78, grilleZ + 3, pal.brassBright, 'brass');

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.68,
    metalness: 0.26,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
