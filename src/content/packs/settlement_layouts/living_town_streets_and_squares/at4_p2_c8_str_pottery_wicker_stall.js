/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/at4_p2_c8_str_pottery_wicker_stall.js
 * Phase 2 (S2_PHASE2) Wave P2A12 Seat 2 — Atomic Host Remaster:
 * `c8_str_pottery_wicker_stall` (市镇陶艺柳编货摊宿主 / Urban Terracotta & Wickerwork Market Stall)
 *
 * Pure empty dawn-market two-tier stepped timber & wicker-eave pottery stall host:
 * - Four moisture-proof tarred-oak foot plinths & lower slatted storage deck flush at Y = 0
 * - Wide flat mid-tier empty burlap-lined display countertop (Y = 0.828m)
 * - Rear stepped two-tier elevated empty pottery display shelves with safety retaining lips
 * - Overhead slanted wicker-weave timber shade awning frame & compliant clothParts valance
 * - Front-left iron-framed wooden price-list plaque
 * - Strictly ZERO baked terracotta jars, vases, wicker baskets, teapots, porcelain bowls, or cash boxes
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_pottery_wicker_stall';

const VOXEL_SIZE_METERS = 0.018;
const GRID_SX = 112;
const GRID_SY = 112;
const GRID_SZ = 64;
const LOWER_DECK_TOP_Y = 0.234;
const COUNTER_TOP_Y = 0.828;

const P = Object.freeze({
  tarredOak: paint('timber', 0x3b2819),
  oakDark: paint('timber', 0x5c3c22),
  cedarMain: paint('timber', 0x8a5f38),
  cedarLight: paint('timber', 0xa87c4f),
  burlapMat: paint('thatch', 0xbca06d),
  wickerDark: paint('thatch', 0x8f6635),
  wickerLight: paint('thatch', 0xc29858),
  plaqueFace: paint('endgrain', 0xdac294),
  ironDark: paint('metal', 0x262930),
  brassStud: paint('metal', 0xc99c3c),
  terracottaMain: paint('plaster', 0xb85e3c),
  terracottaDark: paint('plaster', 0x8a3f24),
  terracottaLight: paint('plaster', 0xd17e58),
  cobaltGlaze: paint('glaze', 0x2f5380),
  cobaltLight: paint('glaze', 0x4c79ad),
  celadonGlaze: paint('glaze', 0x6f9982),
  celadonLight: paint('glaze', 0x98bfa8),
  creamGlaze: paint('glaze', 0xe6dac3),
  amberGlaze: paint('glaze', 0xc28132),
  inkDark: paint('metal', 0x3b2b1e),
});

function makeSocket(id, action, approach, contact, exit, yawRad = 0) {
  return Object.freeze({
    id,
    action,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
      yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
      yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
      yawRad,
    }),
  });
}

export const spec = Object.freeze({
  id: entryId,
  packId: 'pack_c8_living_town_streets_and_squares',
  name: '市镇陶艺柳编货摊',
  nameEn: 'Urban Terracotta and Wickerwork Market Stall',
  lore: '市镇早市常见的木构双层阶梯陶艺柳编货摊，防潮厚木柱脚承托下层满置大号陶瓮与柳编提篮的搁物底架，中层铺麻布台面陈列双耳陶罐、釉彩水壶、叠碗与茶壶，后侧双层错架摆满各色釉瓶与藤编小罐，前侧嵌绘有陶罐纹样的木制价目铭牌。',
  familyId: 'c8_family_plaza_market_stalls',
  variantId: 'pottery_wicker_stall',
  appearanceSignature: 'stocked_stepped_timber_pottery_wicker_stall_amphorae_baskets',
  rarityTier: 1,
  sculptArchetype: 'pottery_wicker_stall',
  functionalSlotType: 'display_shelf',
  footprintW: 3,
  footprintD: 2,
  purchaseCostGp: 46,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  grid: Object.freeze({ sx: GRID_SX, sy: GRID_SY, sz: GRID_SZ }),
  defaultPolityId: 'kingdom_morningstar',
  interactionActionId: 'browse_pottery_wicker_stall',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 3,
    displaySlotCapacity: 4,
    storageSlotCapacity: 12,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  tags: Object.freeze(['town_street', 'dawn_market', 'pottery_stall', 'wicker_stall', 'terracotta', 'display', 'atomic_host']),
});

const articulationMetadata = Object.freeze([
  Object.freeze({
    id: 'side_folding_counter_leaf',
    label: 'Hinged Cedar Counter Extension Leaf',
    motion: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    angleRad: -1.4,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'urban_pottery_wicker_stall',
  functionalSlotType: 'display_shelf',
  footprintW: 3,
  footprintD: 2,
  surfaceTopY: COUNTER_TOP_Y,
  storageProfile: Object.freeze({
    slots: 12,
    kind: 'pottery_wicker_stall',
  }),
  articulationMetadata,
  interactionSockets: Object.freeze([
    makeSocket('browse_front', 'browse_pottery_wicker_stall', [0, 0, 1.02], [0, 0, 0.74], [0, 0, 1.12], Math.PI),
    makeSocket('vendor_rear', 'vend_pottery_wicker_stall', [0, 0, -0.96], [0, 0, -0.68], [0, 0, -1.06], 0),
    makeSocket('price_plaque_face', 'read_text', [-0.414, 0, 0.96], [-0.414, 0, 0.7], [-0.414, 0, 1.04], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_pottery_vendor',
      kind: 'station',
      domain: 'market',
      socket: 'vendor_rear',
      at: Object.freeze([0, 0, -0.68]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'display_counter_left',
      kind: 'display',
      socket: 'browse_front',
      at: Object.freeze([-0.42, COUNTER_TOP_Y, 0.14]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['terracotta_jar', 'ceramic_vase', 'porcelain_bowl', 'teapot', 'wicker_basket']),
      clearanceM: Object.freeze([0.76, 0.48, 0.44]),
    }),
    Object.freeze({
      id: 'display_counter_right',
      kind: 'display',
      socket: 'browse_front',
      at: Object.freeze([0.42, COUNTER_TOP_Y, 0.14]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['terracotta_jar', 'ceramic_vase', 'porcelain_bowl', 'teapot', 'wicker_basket']),
      clearanceM: Object.freeze([0.76, 0.48, 0.44]),
    }),
    Object.freeze({
      id: 'display_stepped_shelf_mid',
      kind: 'display',
      socket: 'browse_front',
      at: Object.freeze([0, 1.098, -0.26]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['terracotta_jar', 'ceramic_vase', 'porcelain_bowl', 'teapot', 'wicker_basket']),
      clearanceM: Object.freeze([1.4, 0.24, 0.22]),
    }),
    Object.freeze({
      id: 'display_stepped_shelf_top',
      kind: 'display',
      socket: 'browse_front',
      at: Object.freeze([0, 1.386, -0.3]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['terracotta_jar', 'ceramic_vase', 'porcelain_bowl', 'teapot', 'straw_hat']),
      clearanceM: Object.freeze([1.4, 0.28, 0.18]),
    }),
    Object.freeze({
      id: 'surface_counter_mat',
      kind: 'surface',
      socket: 'browse_front',
      at: Object.freeze([0, COUNTER_TOP_Y, 0.26]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['coin_box', 'tally_slate', 'wicker_basket', 'terracotta_jar', 'lantern_small']),
      clearanceM: Object.freeze([0.64, 0.36, 0.28]),
    }),
    Object.freeze({
      id: 'surface_lower_deck',
      kind: 'surface',
      socket: 'browse_front',
      at: Object.freeze([0, LOWER_DECK_TOP_Y, 0.04]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['wicker_basket', 'terracotta_jar', 'cargo_crate', 'straw_bundle']),
      clearanceM: Object.freeze([1.48, 0.48, 0.6]),
    }),
    Object.freeze({
      id: 'storage_under_left',
      kind: 'storage',
      socket: 'browse_front',
      at: Object.freeze([-0.4, LOWER_DECK_TOP_Y, 0.04]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['terracotta_jar', 'wicker_basket', 'ceramic_vase', 'porcelain_bowl', 'straw_bundle']),
      slots: 6,
    }),
    Object.freeze({
      id: 'storage_under_right',
      kind: 'storage',
      socket: 'browse_front',
      at: Object.freeze([0.4, LOWER_DECK_TOP_Y, 0.04]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['terracotta_jar', 'wicker_basket', 'ceramic_vase', 'porcelain_bowl', 'straw_bundle']),
      slots: 6,
    }),
    Object.freeze({
      id: 'text_price_plaque',
      kind: 'text',
      socket: 'price_plaque_face',
      at: Object.freeze([-0.414, 0.567, 0.468]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    name: 'market_sun_valance',
    position: Object.freeze([0, 1.508, 0.432]),
    size: Object.freeze([1.72, 0.21]),
    rotation: Object.freeze([-0.06, 0, 0]),
    tint: 0xb86b3a,
    pin: 'top',
    amplitude: 0.044,
    phase: 0.45,
  }),
]);

function walkNodes(root, fn) {
  if (!root) return;
  fn(root);
  if (Array.isArray(root.children)) {
    for (const child of root.children) walkNodes(child, fn);
  }
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D) return;
  let minY = Infinity;
  let maxY = -Infinity;
  walkNodes(handle.object3D, (node) => {
    const pos = node.geometry?.attributes?.position;
    const arr = pos?.array;
    if (!arr || !arr.length) return;
    for (let i = 1; i < arr.length; i += 3) {
      const y = arr[i];
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  });
  if (!Number.isFinite(minY)) return;
  if (Math.abs(minY) > 1e-6) {
    walkNodes(handle.object3D, (node) => {
      const pos = node.geometry?.attributes?.position;
      const arr = pos?.array;
      if (!arr || !arr.length) return;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= minY;
      }
      pos.needsUpdate = true;
      node.geometry.computeBoundingBox?.();
      node.geometry.computeBoundingSphere?.();
    });
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y = 0;
      handle.bounds.max.y = Number((maxY - minY).toFixed(4));
    }
  } else if (handle.bounds?.min) {
    handle.bounds.min.y = 0;
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const isHighDetail = lod === 0;
  const g = grid(GRID_SX, GRID_SY, GRID_SZ, VOXEL_SIZE_METERS);

  // 1. Four moisture-proof heavy tarred-oak corner foot plinths & tall posts flush at Y = 0
  const postSpecs = [
    { x: 9, z: 10, topY: 106 }, // rear-left
    { x: 97, z: 10, topY: 106 }, // rear-right
    { x: 9, z: 48, topY: 94 }, // front-left
    { x: 97, z: 48, topY: 94 }, // front-right
  ];
  for (const ps of postSpecs) {
    // Tarred-oak moisture foot shoe flush at y = 0..4
    g.box(ps.x - 1, 0, ps.z - 1, ps.x + 6, 4, ps.z + 6, P.tarredOak, 'timber');
    // Main cedar upright post rising to awning frame
    g.box(ps.x, 5, ps.z, ps.x + 5, ps.topY, ps.z + 5, P.oakDark, 'timber');
    if (isHighDetail) {
      // Forged-iron base shoe strap & counter-level joint collar
      g.box(ps.x - 1, 5, ps.z - 1, ps.x + 6, 6, ps.z + 6, P.ironDark, 'forged_metal');
      g.box(ps.x - 1, 39, ps.z - 1, ps.x + 6, 41, ps.z + 6, P.ironDark, 'forged_metal');
      g.set(ps.x + 2, 40, ps.z + 6, P.brassStud(ps.x + 2, 40, ps.z + 6), 'brass');
    }
  }

  // Lower perimeter bearer rails & open-slat storage deck (y = 10..12, top = 0.234m)
  g.box(14, 9, 11, 97, 12, 14, P.oakDark, 'timber');
  g.box(14, 9, 49, 97, 12, 52, P.oakDark, 'timber');
  g.box(10, 9, 15, 13, 12, 48, P.oakDark, 'timber');
  g.box(98, 9, 15, 101, 12, 48, P.oakDark, 'timber');
  for (let sz = 15; sz <= 46; sz += 4) {
    g.box(14, 11, sz, 97, 12, sz + 2, sz % 8 === 3 ? P.cedarLight : P.cedarMain, 'timber');
  }
  // Center underside joist under lower storage deck
  g.box(54, 9, 14, 57, 10, 49, P.oakDark, 'timber');

  // 2. Wide flat mid-tier empty burlap-lined display countertop (y = 42..45, top = 0.828m)
  g.box(6, 42, 11, 106, 45, 56, P.cedarMain, 'timber');
  // Front & side timber apron skirt beneath counter
  g.box(10, 36, 52, 102, 41, 55, P.oakDark, 'timber');
  g.box(10, 36, 14, 13, 41, 52, P.oakDark, 'timber');
  g.box(99, 36, 14, 102, 41, 52, P.oakDark, 'timber');
  // Flush woven burlap cushioning mat inlay across display countertop (strictly empty!)
  g.box(10, 45, 16, 102, 45, 52, P.burlapMat, 'fabric');
  if (isHighDetail) {
    // Decorative wicker-weave apron border along front counter edge
    for (let wx = 12; wx <= 98; wx += 4) {
      g.box(wx, 38, 55, wx + 2, 40, 55, P.wickerLight, 'thatch');
    }
    // Diagonal timber knee braces under counter corners
    for (let i = 0; i < 8; i += 1) {
      g.box(15 + i, 29 + i, 50, 17 + i, 31 + i, 52, P.oakDark, 'timber');
      g.box(96 - i, 29 + i, 50, 94 - i, 31 + i, 52, P.oakDark, 'timber');
    }
  }

  // 3. Rear stepped two-tier elevated empty pottery display shelves (z = 11..25)
  // Rear woven wicker lattice backrest panel between rear posts (z = 11..12, y = 46..84)
  g.box(14, 46, 11, 97, 84, 12, P.wickerDark, 'thatch');
  if (isHighDetail) {
    // Carve breathable diamond/grid wicker weave openings in backrest
    for (let wy = 50; wy <= 80; wy += 4) {
      for (let wx = 18; wx <= 93; wx += 4) {
        g.clearBox(wx, wy, 11, wx + 1, wy + 1, 12);
      }
    }
  }
  // Center vertical oak shelf divider post
  g.box(54, 46, 12, 57, 84, 16, P.oakDark, 'timber');

  // Mid stepped pottery shelf (y = 58..60, top = 1.098m, z = 12..25) with front safety lip
  g.box(14, 58, 12, 97, 60, 25, P.cedarLight, 'timber');
  g.box(14, 61, 24, 97, 61, 25, P.oakDark, 'timber');
  // Upper stepped pottery shelf (y = 74..76, top = 1.386m, z = 12..21) with front safety lip
  g.box(14, 74, 12, 97, 76, 21, P.cedarLight, 'timber');
  g.box(14, 77, 20, 97, 77, 21, P.oakDark, 'timber');
  // Side wooden shelf support brackets
  for (const bx of [14, 54, 94]) {
    g.box(bx, 54, 13, bx + 2, 57, 22, P.oakDark, 'timber');
    g.box(bx, 70, 13, bx + 2, 73, 19, P.oakDark, 'timber');
  }

  // 4. Overhead slanted wicker-weave timber shade awning frame (z = 7..60, pitching y = 108 -> y = 93)
  g.box(7, 103, 10, 105, 107, 15, P.oakDark, 'timber');
  g.box(7, 91, 48, 105, 95, 53, P.oakDark, 'timber');
  // Six slanted timber roof rafters
  for (const rx of [10, 28, 46, 65, 83, 100]) {
    for (let z = 7; z <= 60; z += 1) {
      const t = (z - 7) / 53;
      const ry = Math.round(108 - t * 15);
      g.box(rx, ry, z, rx + 2, ry + 1, z, P.oakDark, 'timber');
    }
  }
  // Alternating woven wicker-reed shade laths spanning across the rafters
  for (let z = 9; z <= 58; z += 3) {
    const t = (z - 7) / 53;
    const ry = Math.round(108 - t * 15) + 2;
    g.box(8, ry, z, 104, ry, z + 1, z % 6 === 3 ? P.wickerLight : P.wickerDark, 'thatch');
  }
  // Front scalloped wicker-trimmed eave fascia board (z = 59..60)
  g.box(7, 90, 59, 105, 93, 60, P.oakDark, 'timber');
  if (isHighDetail) {
    for (let sx = 9; sx <= 101; sx += 6) {
      g.box(sx, 88, 59, sx + 3, 89, 60, P.wickerLight, 'thatch');
    }
  }

  // 5. Front-left iron-framed wooden price-list plaque (x = 18..48, y = 26..37, z = 55..58)
  g.box(18, 26, 55, 48, 37, 56, P.ironDark, 'forged_metal');
  g.box(20, 27, 56, 46, 36, 58, P.plaqueFace, 'endgrain');
  if (isHighDetail) {
    g.set(19, 27, 56, P.brassStud(19, 27, 56), 'brass');
    g.set(47, 27, 56, P.brassStud(47, 27, 56), 'brass');
    g.set(19, 36, 56, P.brassStud(19, 36, 56), 'brass');
    g.set(47, 36, 56, P.brassStud(47, 36, 56), 'brass');
    g.box(21, 28, 58, 45, 28, 58, P.cedarLight, 'timber');
    g.box(21, 35, 58, 45, 35, 58, P.cedarLight, 'timber');
    // Tiny terracotta amphora emblem & dark-ink price lines on front plaque
    g.box(23, 30, 58, 25, 33, 58, P.terracottaMain, 'tile');
    g.box(24, 34, 58, 24, 34, 58, P.terracottaDark, 'tile');
    g.box(28, 33, 58, 42, 33, 58, P.inkDark, 'timber');
    g.box(28, 31, 58, 39, 31, 58, P.inkDark, 'timber');
    g.box(28, 29, 58, 41, 29, 58, P.terracottaDark, 'tile');
  }

  // 6. Rich Pottery & Wickerwork Stock (grounded flush on deck/counter/shelves)
  const placeAmphora = (cx, yBase, cz, maxR, height, bodyFn, trimFn, handles = true, bodyMat = 'tile', trimMat = bodyMat) => {
    for (let dy = 0; dy < height; dy++) {
      const t = dy / Math.max(1, height - 1);
      // Tapered amphora silhouette: foot -> swelling belly -> narrow neck -> flared lip
      let r;
      if (t < 0.14) r = maxR * 0.56;
      else if (t < 0.58) r = maxR * (0.62 + 0.38 * Math.sin(((t - 0.14) / 0.44) * Math.PI * 0.85));
      else if (t < 0.84) r = maxR * (0.48 - 0.16 * ((t - 0.58) / 0.26));
      else r = maxR * 0.5;
      const ri = Math.max(1, Math.round(r));
      const isTrim = dy === height - 1 || dy === Math.round(height * 0.48);
      const colFn = isTrim && trimFn ? trimFn : bodyFn;
      const colMat = isTrim && trimFn ? trimMat : bodyMat;
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const dist = Math.hypot(dx, dz);
          if (dist <= r + 0.25) {
            // Hollow out the top mouth
            if (dy >= height - 2 && dist < Math.max(0.8, r - 1.2)) continue;
            g.set(cx + dx, yBase + dy, cz + dz, colFn(cx + dx, yBase + dy, cz + dz), colMat);
          }
        }
      }
    }
    if (handles && maxR >= 3) {
      const hy0 = yBase + Math.round(height * 0.52);
      const hy1 = yBase + Math.round(height * 0.82);
      const hx = Math.round(maxR) + 1;
      for (const side of [-1, 1]) {
        const hFn = trimFn || bodyFn;
        const hMat = trimFn ? trimMat : bodyMat;
        g.box(cx + side * (hx - 1), hy0, cz, cx + side * hx, hy1, cz, hFn, hMat);
        g.set(cx + side * (hx - 1), hy1, cz, hFn(cx + side * (hx - 1), hy1, cz), hMat);
        g.set(cx + side * (hx - 1), hy0, cz, hFn(cx + side * (hx - 1), hy0, cz), hMat);
      }
    }
  };

  const placeBowlStack = (cx, yBase, cz, maxR, matList) => {
    for (let i = 0; i < matList.length; i++) {
      const by = yBase + i * 3;
      const r = Math.max(2, maxR - (i % 2));
      const [mat, matKey] = matList[i];
      for (let dy = 0; dy <= 2; dy++) {
        const cr = dy === 0 ? Math.max(1, r - 1) : r;
        for (let dz = -cr; dz <= cr; dz++) {
          for (let dx = -cr; dx <= cr; dx++) {
            const dist = Math.hypot(dx, dz);
            if (dist <= cr + 0.2 && (dy < 2 || dist >= cr - 1.2)) {
              g.set(cx + dx, by + dy, cz + dz, mat(cx + dx, by + dy, cz + dz), matKey);
            }
          }
        }
      }
    }
  };

  const placeWickerBasket = (x0, yBase, z0, x1, z1, h, withArch = false) => {
    // Solid basket floor grounded on yBase
    g.box(x0, yBase, z0, x1, yBase + 1, z1, P.wickerDark, 'thatch');
    for (let y = yBase + 1; y < yBase + h; y++) {
      const isRim = y === yBase + h - 1;
      const mat = isRim ? P.wickerLight : (y % 2 === 0 ? P.wickerDark : P.wickerLight);
      g.box(x0, y, z0, x1, y, z0, mat, 'thatch');
      g.box(x0, y, z1, x1, y, z1, mat, 'thatch');
      g.box(x0, y, z0, x0, y, z1, mat, 'thatch');
      g.box(x1, y, z0, x1, y, z1, mat, 'thatch');
    }
    // Hollow interior cleanly
    g.clearBox(x0 + 1, yBase + 2, z0 + 1, x1 - 1, yBase + h, z1 - 1);
    if (withArch) {
      const cz = Math.round((z0 + z1) / 2);
      const archH = Math.max(4, Math.round((x1 - x0) * 0.45));
      g.box(x0, yBase + h, cz, x0 + 1, yBase + h + archH, cz, P.wickerDark, 'thatch');
      g.box(x1 - 1, yBase + h, cz, x1, yBase + h + archH, cz, P.wickerDark, 'thatch');
      g.box(x0, yBase + h + archH, cz, x1, yBase + h + archH + 1, cz, P.wickerLight, 'thatch');
    }
  };

  // 6a. Lower slatted storage deck (top at y=12 -> props at y=13)
  placeAmphora(26, 13, 28, 6, 19, P.terracottaMain, P.terracottaDark, true, 'tile', 'tile');
  placeAmphora(43, 13, 33, 5, 16, P.terracottaLight, P.terracottaDark, true, 'tile', 'tile');
  placeWickerBasket(58, 13, 20, 74, 38, 11, false);
  placeWickerBasket(77, 13, 22, 93, 42, 13, true);

  // 6b. Main burlap countertop (top at y=45 -> props at y=46)
  // Left pottery group
  placeAmphora(22, 46, 29, 5, 16, P.terracottaMain, P.terracottaDark, true, 'tile', 'tile');
  placeAmphora(34, 46, 36, 4, 12, P.amberGlaze, P.terracottaDark, true, 'glaze', 'tile');
  placeAmphora(26, 46, 42, 3, 11, P.cobaltGlaze, P.creamGlaze, false, 'glaze', 'glaze');
  // Center bowls & teapot
  placeBowlStack(48, 46, 35, 4, [[P.creamGlaze, 'glaze'], [P.celadonGlaze, 'glaze'], [P.terracottaMain, 'tile']]);
  placeAmphora(58, 46, 38, 4, 8, P.terracottaDark, P.brassStud, false, 'tile', 'brass');
  g.box(57, 54, 37, 59, 55, 39, P.terracottaLight, 'tile');
  g.box(62, 49, 38, 64, 51, 38, P.terracottaDark, 'tile');
  // Right wicker baskets & celadon vase
  placeWickerBasket(68, 46, 27, 83, 42, 8, false);
  placeWickerBasket(86, 46, 28, 98, 43, 10, true);
  placeAmphora(77, 46, 47, 3, 11, P.celadonGlaze, P.creamGlaze, false, 'glaze', 'glaze');

  // 6c. Mid stepped pottery shelf (top at y=60 -> props at y=61, z=13..23)
  placeAmphora(21, 61, 18, 3, 11, P.cobaltGlaze, P.cobaltLight, false, 'glaze', 'glaze');
  placeAmphora(31, 61, 18, 3, 9, P.terracottaMain, P.creamGlaze, true, 'tile', 'glaze');
  placeAmphora(43, 61, 18, 3, 10, P.creamGlaze, P.amberGlaze, false, 'glaze', 'glaze');
  placeWickerBasket(60, 61, 14, 70, 22, 6, false);
  placeAmphora(78, 61, 18, 3, 11, P.celadonGlaze, P.celadonLight, false, 'glaze', 'glaze');
  placeAmphora(89, 61, 18, 3, 9, P.amberGlaze, P.terracottaDark, true, 'glaze', 'tile');

  // 6d. Upper stepped pottery shelf (top at y=76 -> props at y=77, z=13..19)
  placeAmphora(22, 77, 16, 2, 8, P.terracottaLight, P.terracottaDark, false, 'tile', 'tile');
  placeAmphora(32, 77, 16, 2, 9, P.cobaltLight, P.creamGlaze, false, 'glaze', 'glaze');
  placeAmphora(44, 77, 16, 2, 7, P.celadonLight, P.celadonGlaze, false, 'glaze', 'glaze');
  placeAmphora(63, 77, 16, 2, 8, P.amberGlaze, P.creamGlaze, false, 'glaze', 'glaze');
  placeWickerBasket(72, 77, 13, 80, 19, 5, false);
  placeAmphora(88, 77, 16, 2, 9, P.terracottaMain, P.creamGlaze, false, 'tile', 'glaze');

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel: lod }, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: CLOTH_PARTS,
    kineticParts: [],
  });

  alignBuffersGroundZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticMetadata = articulationMetadata;
  handle.groundOffsetY = 0;

  return handle;
}
