/**
 * @file src/content/packs/furnishings/at4_p2_c1_furn_mithril_clasped_camphor_chest.js
 * Phase 2 (S2_PHASE2) Wave P2A06 Seat neon01 Standalone Atomic Furnishing Module:
 * `c1_furn_mithril_clasped_camphor_chest` - 秘银搭扣樟木大箱 (Veinsilver-Clasped Camphorwood Chest).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: interior-fixture crimson camphorwood heirloom chest resting
 *     flush on Y = 0 via four cast-bronze claw-and-carved-wood corner feet, dovetailed camphor
 *     body reinforced with bright silvery-white veinsilver corner guards and embossed filigree
 *     hoop straps, front carved dual clasps and keyhole escutcheon, twin side veinsilver bail
 *     handles, gently arched lid with a level flat top shoulder (`surfaceTopY = 0.78m`), and a
 *     genuinely hollowed aromatic interior cavity carved with `g.clearBox(...)`.
 *  2. Strictly zero baked pickupable goods or clutter (no baked garments, jewelry, coins, scrolls,
 *     vials, or candles inside the cavity or atop the lid); all heirloom storage, lid-top staging,
 *     and crest-plate inspection bind dynamically via `atomicSpec` (`storage`, `surface`, `text`)
 *     ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'camphor_chest'` with
 *     `slots === 18`, single-mesh discipline (zero `articulations`, zero `socket.part`, zero
 *     `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_furn_mithril_clasped_camphor_chest';

const VS = 0.015; // 15mm fine interior joinery, veinsilver filigree & bronze claw feet
const DIM_X = 96; // 1.440m width
const DIM_Y = 54; // 0.810m grid height (lid top at gy = 52 => 0.780m)
const DIM_Z = 52; // 0.780m depth

const CX = 48;
const CZ = 26;
const LID_TOP_GY = 52;
const SURFACE_TOP_Y = +(LID_TOP_GY * VS).toFixed(4); // 0.78m flat top shoulder of arched lid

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
    partKey: 'arched_camphor_lid',
    motionKind: 'hinge_x',
    pivotLocal: Object.freeze([0, 0.585, -0.285]),
    note: 'Rear-hinged arched camphorwood chest lid with twin veinsilver strap hinges; static single-mesh host in Phase 2.',
  }),
  Object.freeze({
    partKey: 'side_veinsilver_bail_handles',
    motionKind: 'hinge_z',
    note: 'Twin drop-bail carrying rings on West and East flanks; archived for future articulated rig.',
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '秘银搭扣樟木大箱',
  nameEn: 'Veinsilver-Clasped Aromatic Camphorwood Chest',
  lore: '四角兽爪青铜雕木足稳贴地面，深红陈年樟木燕尾榫箱体包覆错落银白秘银包角与暗纹浮雕箍带，正面嵌雕花双搭扣与锁眼铭牌，微拱平肩箱盖下为空置防虫樟木内腔。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: SURFACE_TOP_Y,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'storage_chest',
    'camphorwood',
    'veinsilver',
    'heirloom',
    'atomic_host',
    'p2a06',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'camphor_chest',
    slots: 18,
    capacityKg: 75,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_chest_front',
      role: 'camphor_chest_front',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(64) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(52) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(68) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(CZ),
      hx: +(36 * VS).toFixed(4),
      hz: +(12 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage_camphor_interior',
      kind: 'storage',
      socket: 'sock_chest_front',
      at: Object.freeze([toLocalX(CX), toLocalY(26), toLocalZ(CZ)]),
      accepts: Object.freeze([
        'garment',
        'linen_sheet',
        'heirloom',
        'jewelry_box',
        'scroll_case',
        'provisions',
        'valuables',
      ]),
      slots: 18,
    }),
    Object.freeze({
      id: 'surface_lid_west',
      kind: 'surface',
      socket: 'sock_chest_front',
      at: Object.freeze([toLocalX(32), SURFACE_TOP_Y, toLocalZ(CZ)]),
      accepts: Object.freeze([
        'folded_linen',
        'candlestick',
        'jewelry_box',
        'tea_tray',
        'book',
        'small_parcel',
      ]),
      clearanceM: Object.freeze([0.46, 0.44, 0.38]),
    }),
    Object.freeze({
      id: 'surface_lid_east',
      kind: 'surface',
      socket: 'sock_chest_front',
      at: Object.freeze([toLocalX(64), SURFACE_TOP_Y, toLocalZ(CZ)]),
      accepts: Object.freeze([
        'folded_linen',
        'candlestick',
        'jewelry_box',
        'tea_tray',
        'book',
        'small_parcel',
      ]),
      clearanceM: Object.freeze([0.46, 0.44, 0.38]),
    }),
    Object.freeze({
      id: 'text_lock_escutcheon_seal',
      kind: 'text',
      socket: 'sock_chest_front',
      at: Object.freeze([toLocalX(CX), toLocalY(34), toLocalZ(46)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    camphorMain: paint('timber', 0x7b3326),
    camphorRich: paint('timber', 0x8f3f2f),
    camphorDark: paint('timber', 0x562017),
    camphorInner: paint('timber', 0xa86b45),
    silverBright: paint('metal', 0xdde9f5),
    silverMid: paint('metal', 0xa6bed4),
    silverDeep: paint('metal', 0x6b8299),
    bronzeFoot: paint('metal', 0x7e5a30),
    bronzeHighlight: paint('metal', 0xb3884d),
    bronzeDark: paint('metal', 0x4c351b),
    ironDark: paint('metal', 0x262c34),
  };

  // 1. Four cast-bronze claw-and-carved-wood corner feet flush on Y = 0
  const footCorners = [
    [8, 9],
    [80, 9],
    [8, 36],
    [80, 36],
  ];
  for (const [fx0, fz0] of footCorners) {
    // Splayed bronze claw toes grounded flush at Y = 0..2
    g.box(fx0, 0, fz0, fx0 + 8, 2, fz0 + 7, pal.bronzeDark, 'brass');
    g.box(fx0 + 1, 0, fz0 + 1, fx0 + 7, 3, fz0 + 6, pal.bronzeFoot, 'brass');
    // Raised claw ridges facing outward
    for (const dx of [1, 4, 6]) {
      g.set(fx0 + dx, 1, fz0, pal.bronzeHighlight, 'brass');
      g.set(fx0 + dx, 1, fz0 + 6, pal.bronzeHighlight, 'brass');
    }
    // Bronze ankle collar & carved dark-camphor plinth block (gy = 3..6)
    g.box(fx0 + 1, 3, fz0 + 1, fx0 + 7, 4, fz0 + 6, pal.bronzeHighlight, 'brass');
    g.box(fx0 + 1, 4, fz0 + 1, fx0 + 7, 7, fz0 + 6, pal.camphorDark, 'timber');
  }

  // Beveled lower base plinth molding (gy = 6..8)
  g.box(6, 6, 7, 90, 8, 45, pal.camphorDark, 'timber');
  g.box(7, 7, 8, 89, 9, 44, pal.camphorMain, 'timber');

  // 2. Deep crimson camphorwood chest body (gy = 9..39) with beveled horizontal planks
  for (let gy = 9; gy < 39; gy += 1) {
    const isSeam = gy === 15 || gy === 22 || gy === 29 || gy === 36;
    const isUpperLip = gy === 38;
    const col = isUpperLip
      ? pal.camphorDark
      : (isSeam ? pal.camphorDark : (((gy >> 2) & 1) === 0 ? pal.camphorMain : pal.camphorRich));
    g.box(7, gy, 8, 89, gy + 1, 44, col, 'timber');
  }
  // Subtle dovetail corner tenon accents on left & right flanks
  for (let gy = 10; gy < 38; gy += 4) {
    g.box(7, gy, 8, 9, gy + 2, 10, pal.camphorDark, 'timber');
    g.box(87, gy, 8, 89, gy + 2, 10, pal.camphorDark, 'timber');
    g.box(7, gy, 42, 9, gy + 2, 44, pal.camphorDark, 'timber');
    g.box(87, gy, 42, 89, gy + 2, 44, pal.camphorDark, 'timber');
  }

  // True hollowed moth-proofing aromatic camphor interior cavity (using clearBox, never 0)
  g.box(10, 9, 11, 86, 11, 41, pal.camphorInner, 'timber');
  g.clearBox(11, 11, 12, 85, 39, 40);

  // 3. Gently arched lid with level flat top shoulder (gy = 40..52, top = 0.780m)
  for (let gy = 40; gy < LID_TOP_GY; gy += 1) {
    let insetZ = 0;
    if (gy >= 44 && gy <= 46) insetZ = 1;
    else if (gy >= 47 && gy <= 48) insetZ = 2;
    else if (gy === 49) insetZ = 3;
    else if (gy === 50) insetZ = 4;
    else if (gy === 51) insetZ = 5;

    const z0 = 7 + insetZ;
    const z1 = 45 - insetZ;
    const isRim = gy === 40 || gy === 41;
    const isFlatTop = gy === 51;
    const col = isRim ? pal.camphorDark : (isFlatTop ? pal.camphorRich : pal.camphorMain);
    g.box(6, gy, z0, 90, gy + 1, z1, col, 'timber');
  }
  // Hollow the underside of the arched lid as well so interior chamber is authentically roomy
  g.clearBox(12, 40, 13, 84, 47, 39);

  // 4. Silvery-white veinsilver corner guards & twin vertical embossed filigree hoop straps
  // Four vertical L-corner brackets on chest body + stepped lid corners
  for (const [cx0, isWest] of [[6, true], [87, false]]) {
    for (const [cz0, isRear] of [[7, true], [42, false]]) {
      g.box(cx0, 8, cz0, cx0 + 3, 40, cz0 + 3, pal.silverMid, 'metal');
      // Bright bevel & rivet studs along outer corner edge
      const rx = isWest ? cx0 : cx0 + 2;
      const rz = isRear ? cz0 : cz0 + 2;
      for (let gy = 10; gy <= 38; gy += 4) {
        g.set(rx, gy, rz, pal.silverBright, 'metal');
      }
      // Corner flare tabs extending onto front/rear and side aprons
      for (const ty of [9, 36]) {
        const tx0 = isWest ? cx0 : cx0 - 4;
        const tx1 = isWest ? cx0 + 7 : cx0 + 3;
        g.box(tx0, ty, cz0, tx1, ty + 3, cz0 + 3, pal.silverMid, 'metal');
        g.set(isWest ? cx0 + 5 : cx0 - 3, ty + 1, rz, pal.silverBright, 'metal');
      }
    }
  }

  // Twin continuous embossed veinsilver hoop bands (gx = 24..28 and gx = 68..72)
  for (const bx0 of [24, 68]) {
    // Front & rear vertical straps on chest body
    g.box(bx0, 8, 43, bx0 + 5, 40, 45, pal.silverMid, 'metal');
    g.box(bx0 + 1, 9, 44, bx0 + 4, 39, 45, pal.silverBright, 'metal');
    g.box(bx0, 8, 7, bx0 + 5, 40, 9, pal.silverMid, 'metal');
    g.box(bx0 + 1, 9, 7, bx0 + 4, 39, 8, pal.silverDeep, 'metal');

    // Filigree diamond relief dots down front strap centerline
    for (let gy = 12; gy <= 36; gy += 4) {
      g.set(bx0 + 2, gy, 44, pal.silverDeep, 'metal');
    }

    // Continuous arch straps across the lid and level top shoulder
    for (let gy = 40; gy < LID_TOP_GY; gy += 1) {
      let insetZ = 0;
      if (gy >= 44 && gy <= 46) insetZ = 1;
      else if (gy >= 47 && gy <= 48) insetZ = 2;
      else if (gy === 49) insetZ = 3;
      else if (gy === 50) insetZ = 4;
      else if (gy === 51) insetZ = 5;
      const z0 = 7 + insetZ;
      const z1 = 45 - insetZ;
      g.box(bx0, gy, z0 - 1, bx0 + 5, gy + 1, z0 + 1, pal.silverMid, 'metal');
      g.box(bx0, gy, z1 - 1, bx0 + 5, gy + 1, z1 + 1, pal.silverMid, 'metal');
      g.box(bx0 + 1, gy, z1, bx0 + 4, gy + 1, z1 + 1, pal.silverBright, 'metal');
      if (gy === 51) {
        g.box(bx0, 51, z0, bx0 + 5, 52, z1, pal.silverMid, 'metal');
        g.box(bx0 + 1, 51, z0 + 1, bx0 + 4, 52, z1 - 1, pal.silverBright, 'metal');
      }
    }

    // Rear cylindrical hinge knuckle at lid parting line
    g.box(bx0, 38, 5, bx0 + 5, 42, 8, pal.silverDeep, 'metal');
    g.box(bx0 + 1, 39, 5, bx0 + 4, 41, 7, pal.silverBright, 'metal');

    // Front carved veinsilver drop-hasp clasps spanning lid-to-body seam (gy = 31..44)
    g.box(bx0, 33, 44, bx0 + 5, 44, 46, pal.silverBright, 'metal');
    g.box(bx0 + 1, 31, 45, bx0 + 4, 43, 47, pal.silverMid, 'metal');
    g.box(bx0 + 2, 34, 46, bx0 + 3, 41, 47, pal.silverBright, 'metal');
    // Clasp staple loop at base
    g.box(bx0 + 1, 32, 46, bx0 + 4, 34, 47, pal.bronzeHighlight, 'brass');
  }

  // 5. Central ornate veinsilver keyhole escutcheon & inscribed crest plate (front face)
  g.box(42, 29, 44, 54, 41, 46, pal.silverMid, 'metal');
  g.box(43, 30, 45, 53, 40, 46, pal.silverBright, 'metal');
  // Decorative chamfered crest corners
  g.clear(42, 29, 45);
  g.clear(53, 29, 45);
  g.clear(42, 40, 45);
  g.clear(53, 40, 45);
  // Upper crown finial overlapping lid seam
  g.box(45, 40, 44, 51, 43, 46, pal.silverBright, 'metal');
  g.box(47, 42, 45, 49, 44, 46, pal.bronzeHighlight, 'brass');
  // Recessed dark keyhole slot in center of escutcheon
  g.box(47, 33, 45, 49, 37, 46, pal.ironDark, 'iron');
  g.set(47, 36, 45, pal.ironDark, 'iron');
  g.set(48, 36, 45, pal.ironDark, 'iron');
  // Inscribed lower crest bar (`text` port target)
  g.box(44, 30, 45, 52, 32, 46, pal.silverDeep, 'metal');
  g.box(45, 31, 45, 51, 32, 46, pal.bronzeHighlight, 'brass');

  // 6. Twin side veinsilver bail carrying handles (West & East flanks)
  for (const [sideX, outDir] of [[6, -1], [89, 1]]) {
    // Wall backplate with rivets
    g.box(sideX, 24, 19, sideX + 1, 32, 33, pal.silverMid, 'metal');
    g.set(sideX, 25, 20, pal.silverBright, 'metal');
    g.set(sideX, 25, 31, pal.silverBright, 'metal');
    g.set(sideX, 30, 20, pal.silverBright, 'metal');
    g.set(sideX, 30, 31, pal.silverBright, 'metal');
    // Pivoting bail ring brackets
    const bx = sideX + outDir;
    const rx = sideX + outDir * 2;
    g.box(bx, 28, 21, bx + 1, 30, 23, pal.silverDeep, 'metal');
    g.box(bx, 28, 29, bx + 1, 30, 31, pal.silverDeep, 'metal');
    // Hanging U-shaped veinsilver bail handle (hollowed via clearBox)
    const minRx = Math.min(bx, rx);
    const maxRx = Math.max(bx, rx) + 1;
    g.box(minRx, 21, 21, maxRx, 29, 31, pal.silverBright, 'metal');
    g.clearBox(minRx, 23, 23, maxRx, 29, 29);
  }

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.62,
    metalness: 0.32,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
