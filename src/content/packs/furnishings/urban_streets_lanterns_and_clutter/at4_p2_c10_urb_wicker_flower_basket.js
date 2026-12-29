/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_wicker_flower_basket.js
 * Phase 2 Atomic Voxel Mastercraft Host — Flower-Peddler Wicker Basket Stand (`c10_urb_wicker_flower_basket`).
 *
 * Pure empty architectural host (Skill 16 + 18):
 *   - Crossed low wooden X-frame stand grounded flush on Y = 0 with brass pivot bolts, slatted cradle deck,
 *     and a compact empty side utility shelf.
 *   - Deep flared oval woven peeled-willow basket with horizontal weave bands, vertical rattan ribs, and a
 *     100% hollow empty interior carved via `g.clear(...)`.
 *   - Thickened hemp-rope bound rim collar, twin arched woven side carrying handles, and a front suspended
 *     small wooden flower-tag signboard.
 *   - Zero baked flowers, roses, lavender, sunflowers, shears, watering cans, or silk ribbon bows.
 */

import {
  grid,
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_wicker_flower_basket';

const VS = 0.015;
const SX = 64;
const SY = 68;
const SZ = 56;
const CX = SX / 2;
const CZ = SZ / 2;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

const P = Object.freeze({
  standDark: paint('timber', 0x5c3e24),
  standMain: paint('timber', 0x7d5734),
  standLight: paint('timber', 0x9c7248),
  willowMain: paint('timber', 0xb88b4d),
  willowLight: paint('timber', 0xd1a869),
  wickerDark: paint('timber', 0x8a6130),
  hempRope: paint('silk', 0xc7a770),
  hempDark: paint('silk', 0x9c7e4c),
  signDark: paint('timber', 0x3d2a1d),
  chalkGlyph: paint('timber', 0xe5dcc8),
  forgedIron: paint('metal', 0x332d29),
  brass: paint('metal', 0xd4a442),
});

function makePose(x, y, z, yawRad = 0) {
  return Object.freeze({
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    yawRad,
  });
}

function makeSocket({
  id,
  actionId,
  role,
  actorAnchor = 'feet',
  contact,
  approach,
  exit,
  yawRad = 0,
}) {
  return Object.freeze({
    id,
    actionId,
    role,
    actorAnchor,
    contactLocal: makePose(contact[0], contact[1], contact[2], yawRad),
    approachLocal: makePose(approach[0], approach[1], approach[2], yawRad),
    exitLocal: makePose(exit[0], exit[1], exit[2], yawRad),
  });
}

export const spec = Object.freeze({
  id: entryId,
  name: '藤编花篮陈列架',
  nameEn: 'Flower-Peddler Wicker Basket Stand',
  packId: 'pack_c10_urban_streets_lanterns_and_clutter',
  familyId: 'c10_family_market_stalls_crates_carts',
  variantId: 'wicker_flower_basket',
  category: 'furnishing',
  functionalSlotType: 'display_shelf',
  defaultPolityId: 'concord_emerald_bough',
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: SX, sy: SY, sz: SZ }),
  footprintW: 1,
  footprintD: 1,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(4), y: 0, z: wz(9) }),
    max: Object.freeze({ x: wx(58), y: wy(58), z: wz(47) }),
  }),
  lore: '市井花铺常用的交叉木脚架圆润藤编宽口花篮，深口斜扩交错编织篮身配加粗麻绳收口与双侧拱形编织提手，前悬小木花签牌，左侧带镂空小托板，专供插放陈列鲜切花束。',
  tags: Object.freeze([
    'furnishing',
    'urban',
    'flower_basket',
    'wicker',
    'peddler',
    'atomic_host',
    'empty_host',
  ]),
});

const FRONT_Z = round4(wz(47) + 0.24);
const FRONT_APP_Z = round4(wz(47) + 0.58);
const LEFT_X = round4(wx(4) - 0.24);
const LEFT_APP_X = round4(wx(4) - 0.56);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_basket_front',
    actionId: 'purchase_cut_flower_bouquet',
    role: 'display',
    contact: [0, 0, FRONT_Z],
    approach: [0, 0, FRONT_APP_Z],
    exit: [0, 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_stand_side',
    actionId: 'place_florist_tool',
    role: 'surface',
    contact: [LEFT_X, 0, 0],
    approach: [LEFT_APP_X, 0, 0],
    exit: [LEFT_APP_X, 0, 0],
    yawRad: Math.PI / 2,
  }),
  makeSocket({
    id: 'socket_sign_read',
    actionId: 'read_flower_tag_sign',
    role: 'text',
    contact: [0, 0, round4(FRONT_Z + 0.08)],
    approach: [0, 0, round4(FRONT_APP_Z + 0.08)],
    exit: [0, 0, round4(FRONT_APP_Z + 0.08)],
    yawRad: Math.PI,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'furnishing',
  functionalSlotType: 'display_shelf',
  supportsClutter: true,
  surfaceTopY: wy(19),
  groundOffsetY: 0,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'stand_side_shelf_rect',
      x: wx(9),
      y: wy(19),
      z: wz(28),
      hx: round4(5 * VS),
      hz: round4(9 * VS),
    }),
  ]),
  storageProfile: Object.freeze({
    kind: 'flower_basket',
    slots: 6,
    capacityKg: 18,
    ventilated: true,
    acceptsTags: Object.freeze([
      'flower_bouquet',
      'cut_flowers',
      'herb_bundle',
      'dried_flowers',
      'moss_pack',
    ]),
  }),
  interactionSockets: INTERACTION_SOCKETS,
  articulationMetadata: Object.freeze([
    Object.freeze({
      id: 'folding_x_stand_pivot',
      label: '交叉木脚架黄铜合页轴',
      kind: 'pivot_reference',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([0, wy(9), 0]),
      note: '静态单网格宿主，交叉木脚架折叠轴参数供后续多部件拆分参考。',
    }),
  ]),
  kineticMetadata: Object.freeze({
    staticSingleMesh: true,
    convertibleParts: Object.freeze(['folding_x_stand_pivot']),
  }),
  contributionSpec: Object.freeze({
    comfortScoreDelta: 5,
    displaySlotCapacity: 3,
    storageSlotCapacity: 6,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'basket_bouquet_left',
      kind: 'display',
      socket: 'socket_basket_front',
      at: Object.freeze([wx(24), wy(23), wz(28)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'flower_bouquet',
        'cut_flowers',
        'herb_bundle',
        'dried_flowers',
      ]),
      clearanceM: Object.freeze([0.24, 0.56, 0.24]),
    }),
    Object.freeze({
      id: 'basket_bouquet_center',
      kind: 'display',
      socket: 'socket_basket_front',
      at: Object.freeze([wx(32), wy(23), wz(28)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'flower_bouquet',
        'cut_flowers',
        'herb_bundle',
        'dried_flowers',
      ]),
      clearanceM: Object.freeze([0.26, 0.6, 0.26]),
    }),
    Object.freeze({
      id: 'basket_bouquet_right',
      kind: 'display',
      socket: 'socket_basket_front',
      at: Object.freeze([wx(40), wy(23), wz(28)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'flower_bouquet',
        'cut_flowers',
        'herb_bundle',
        'dried_flowers',
      ]),
      clearanceM: Object.freeze([0.24, 0.56, 0.24]),
    }),
    Object.freeze({
      id: 'basket_floral_storage',
      kind: 'storage',
      socket: 'socket_basket_front',
      at: Object.freeze([0, wy(32), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 6,
      accepts: Object.freeze([
        'flower_bouquet',
        'cut_flowers',
        'herb_bundle',
        'dried_flowers',
        'moss_pack',
      ]),
    }),
    Object.freeze({
      id: 'stand_side_tool_surface',
      kind: 'surface',
      socket: 'socket_stand_side',
      at: Object.freeze([wx(9), wy(19), wz(28)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'florist_shears',
        'watering_can',
        'twine_spool',
        'ribbon_roll',
        'small_pot',
      ]),
      clearanceM: Object.freeze([0.18, 0.3, 0.3]),
    }),
    Object.freeze({
      id: 'flower_tag_sign_text',
      kind: 'text',
      socket: 'socket_sign_read',
      at: Object.freeze([0, wy(30), wz(46)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

/**
 * Aligns all buffer vertex Y coordinates and bounding boxes so the bottom sits flush on Y = 0.
 */
function alignFloorToZero(handle) {
  const buffers = handle?.object3D?.buffers;
  if (!Array.isArray(buffers) || buffers.length === 0) return handle;

  let minY = Infinity;
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos || !pos.length) continue;
    for (let k = 1; k < pos.length; k += 3) {
      if (pos[k] < minY) minY = pos[k];
    }
  }
  if (!Number.isFinite(minY)) return handle;

  const shift = -minY;
  if (Math.abs(shift) > 1e-6) {
    for (const buf of buffers) {
      const pos = buf?.positions;
      if (pos && pos.length) {
        for (let k = 1; k < pos.length; k += 3) {
          pos[k] += shift;
        }
      }
      if (buf?.bounds?.min && buf?.bounds?.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (
      handle.object3D?.bounds?.min &&
      handle.object3D?.bounds?.max &&
      handle.object3D.bounds !== handle.bounds
    ) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
  return handle;
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(SX, SY, SZ, VS);

  // 1. Crossed low wooden X-frame stand grounded flush on Y = 0 (y=0..19)
  // Front & rear ground skids flush on Y = 0
  g.box(14, 0, 12, 50, 3, 16, P.standDark, 'timber');
  g.box(14, 0, 40, 50, 3, 44, P.standDark, 'timber');
  // Diagonal X-crossed wooden legs on front and rear planes
  for (let y = 2; y <= 17; y++) {
    const t = (y - 2) / 15;
    const xA = Math.round(16 + t * 30);
    const xB = Math.round(46 - t * 30);
    g.box(xA, y, 13, xA + 3, y + 1, 16, P.standMain, 'timber');
    g.box(xB, y, 13, xB + 3, y + 1, 16, P.standDark, 'timber');
    g.box(xA, y, 40, xA + 3, y + 1, 43, P.standMain, 'timber');
    g.box(xB, y, 40, xB + 3, y + 1, 43, P.standDark, 'timber');
  }
  // Brass pivot bolts at the X-frame crossings & longitudinal tie stretchers
  g.box(31, 9, 12, 33, 11, 17, P.brass, 'brass');
  g.box(31, 9, 39, 33, 11, 44, P.brass, 'brass');
  g.box(21, 5, 14, 24, 7, 42, P.standLight, 'timber');
  g.box(40, 5, 14, 43, 7, 42, P.standLight, 'timber');

  // Upper slatted cradle frame supporting the basket (y=16..19)
  g.box(13, 16, 12, 51, 19, 15, P.standDark, 'timber');
  g.box(13, 16, 41, 51, 19, 44, P.standDark, 'timber');
  for (let sx = 15; sx <= 48; sx += 5) {
    g.box(sx, 17, 14, sx + 3, 19, 42, P.standLight, 'endgrain');
  }

  // Compact empty side utility shelf cantilevered off the left stand rail (x=4..14, z=18..38, y=17..19)
  g.box(4, 17, 18, 14, 19, 38, P.standLight, 'endgrain');
  g.box(4, 17, 18, 6, 20, 38, P.standDark, 'timber');
  for (const bz of [20, 34]) {
    for (let k = 0; k < 8; k++) {
      g.box(6 + k, 10 + k, bz, 8 + k, 12 + k, bz + 2, P.standMain, 'timber');
    }
  }

  // 2. Deep flared oval woven peeled-willow basket body (y=19..46)
  for (let y = 19; y <= 45; y++) {
    const t = (y - 19) / 26;
    const rx = 13.5 + t * 8.0;
    const rz = 11.5 + t * 6.0;
    const rWall = 2.6;
    const rxIn = Math.max(0, rx - rWall);
    const rzIn = Math.max(0, rz - rWall);

    const mx = Math.ceil(rx) + 1;
    const mz = Math.ceil(rz) + 1;
    for (let dz = -mz; dz <= mz; dz++) {
      for (let dx = -mx; dx <= mx; dx++) {
        const dOut = Math.hypot(dx / rx, dz / rz);
        if (dOut > 1.02) continue;
        if (y >= 22) {
          const dIn = Math.hypot(dx / rxIn, dz / rzIn);
          if (dIn < 1.0) continue;
        }
        // Horizontal woven willow bands + 8 vertical rattan ribs (greedy-mesh friendly)
        const ang = Math.atan2(dz, dx);
        const ribPhase = Math.abs(((ang + Math.PI) / (Math.PI / 4)) % 1 - 0.5);
        const isRib = ribPhase < 0.09 && y >= 22;
        const band = Math.floor((y - 19) / 3) % 3;
        let mat = band === 0 ? P.willowMain : band === 1 ? P.willowLight : P.wickerDark;
        if (isRib) mat = P.wickerDark;
        g.set(CX + dx, y, CZ + dz, mat, 'thatch');
      }
    }
  }

  // Explicitly clear interior basket cavity with g.clear(...) to guarantee a 100% hollow empty interior
  for (let y = 22; y <= 46; y++) {
    const t = (y - 19) / 26;
    const rxHollow = 13.5 + t * 8.0 - 2.9;
    const rzHollow = 11.5 + t * 6.0 - 2.9;
    const mx = Math.floor(rxHollow);
    const mz = Math.floor(rzHollow);
    for (let dz = -mz; dz <= mz; dz++) {
      for (let dx = -mx; dx <= mx; dx++) {
        if (Math.hypot(dx / rxHollow, dz / rzHollow) < 1.0) {
          g.clear(CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // 3. Thickened twisted hemp-rope bound basket rim collar (y=45..48)
  for (let y = 45; y <= 48; y++) {
    const rxRim = 22.0;
    const rzRim = 18.0;
    const rxIn = 18.2;
    const rzIn = 14.4;
    for (let dz = -19; dz <= 19; dz++) {
      for (let dx = -23; dx <= 23; dx++) {
        const dOut = Math.hypot(dx / rxRim, dz / rzRim);
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);
        if (dOut <= 1.02 && dIn >= 0.98) {
          const isWrap = Math.abs(dx) % 8 <= 1 || Math.abs(dz) % 8 <= 1;
          const mat = y === 48 || isWrap ? P.hempDark : P.hempRope;
          g.set(CX + dx, y, CZ + dz, mat, 'fabric');
        }
      }
    }
  }

  // 4. Twin arched woven-wicker side carrying handles on -X and +X rims (y=46..58)
  for (const side of [-1, 1]) {
    const baseX = CX + side * 21;
    for (let step = 0; step <= 24; step++) {
      const ang = (step / 24) * Math.PI;
      const hz = CZ + Math.round(Math.cos(ang) * 7.5);
      const hy = 47 + Math.round(Math.sin(ang) * 10.5);
      const hx = baseX + side * Math.round(Math.sin(ang) * 2.8);
      const isRope = Math.floor(step / 3) % 2 === 0;
      const mat = isRope ? P.hempRope : P.wickerDark;
      g.box(hx - 1, hy - 1, hz - 1, hx + 2, hy + 1, hz + 2, mat, isRope ? 'fabric' : 'thatch');
    }
  }

  // 5. Front small wooden flower-tag signboard suspended below the front rim (+Z, y=26..37)
  // Two tiny forged-iron hanging rings linking plaque to the front rim
  for (const rx of [CX - 6, CX + 6]) {
    g.box(rx, 36, CZ + 17, rx + 1, 45, CZ + 18, P.forgedIron, 'forged_metal');
  }
  // Beveled dark timber plaque with pale chalk faux-glyph rows
  g.box(CX - 9, 26, CZ + 17, CX + 10, 36, CZ + 19, P.signDark, 'timber');
  g.box(CX - 10, 25, CZ + 17, CX + 11, 27, CZ + 19, P.standMain, 'timber');
  g.box(CX - 10, 35, CZ + 17, CX + 11, 37, CZ + 19, P.standMain, 'timber');
  g.box(CX - 10, 25, CZ + 17, CX - 8, 37, CZ + 19, P.standMain, 'timber');
  g.box(CX + 9, 25, CZ + 17, CX + 11, 37, CZ + 19, P.standMain, 'timber');
  for (const gx of [CX - 6, CX - 2, CX + 2, CX + 6]) {
    g.box(gx, 32, CZ + 18, gx + 2, 34, CZ + 19, P.chalkGlyph, 'plaster');
    g.box(gx, 28, CZ + 18, gx + 2, 30, CZ + 19, P.hempRope, 'fabric');
  }

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.glassPanes = [];
  handle.clothParts = [];
  handle.kineticParts = [];
  return handle;
}
