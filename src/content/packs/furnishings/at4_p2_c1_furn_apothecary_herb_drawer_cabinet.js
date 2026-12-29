/**
 * @file src/content/packs/furnishings/at4_p2_c1_furn_apothecary_herb_drawer_cabinet.js
 * Phase 2 Atomic Voxel Mastercraft Host — Apothecary Herb Drawer Cabinet (`c1_furn_apothecary_herb_drawer_cabinet`).
 *
 * Pure empty architectural host (Skill 16 + 18):
 *   - Moisture-proof walnut plinth base grounded flush on Y = 0 with recessed front toe-kick and brass corner guards.
 *   - Lower 3x2 deep bulk-herb drawer bank with recessed shadow reveals, porcelain label plates, and brass pulls.
 *   - Protruding mid-level flat bluestone-inlaid compounding work counter (surfaceTopY = 0.896m) with brass rule edge.
 *   - Upper 5x4 hundred-herb small drawer matrix with brass label frames, porcelain plaques, and brass ring pulls.
 *   - Carved walnut dentil crown cornice with an empty top display shoulder and low gallery rail.
 *   - Zero baked potion bottles, mortars, pestles, herb bundles, scales, dosing spoons, or prescription sheets.
 */

import {
  grid,
  finish,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_furn_apothecary_herb_drawer_cabinet';

const VS = 0.016;
const SX = 96;
const SY = 128;
const SZ = 48;
const CX = SX / 2;
const CZ = SZ / 2;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

const P = Object.freeze({
  walnutDark: paint('timber', 0x452d1d),
  walnutMain: paint('timber', 0x6b472d),
  walnutWarm: paint('timber', 0x82593a),
  walnutLight: paint('timber', 0x996d4a),
  bluestone: paint('ashlar', 0x5c6670),
  bluestoneLight: paint('ashlar', 0x76818c),
  porcelain: paint('ashlar', 0xece6d8),
  brass: paint('metal', 0xd6a640),
  brassDark: paint('metal', 0x8f6920),
  forgedIron: paint('metal', 0x2e2926),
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
  name: '药房百草抽屉药柜',
  nameEn: 'Apothecary Herb Drawer Cabinet',
  packId: 'pack_c1_furnishings_interior_fixtures',
  familyId: 'c1_family_apothecary_storage_and_benches',
  variantId: 'apothecary_herb_drawer_cabinet',
  category: 'furnishing',
  functionalSlotType: 'storage_chest',
  defaultPolityId: 'neutral_mistfen_apothecary_coven',
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: SX, sy: SY, sz: SZ }),
  footprintW: 2,
  footprintD: 1,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(3), y: 0, z: wz(4) }),
    max: Object.freeze({ x: wx(93), y: wy(123), z: wz(44) }),
  }),
  lore: '雾沼药师结社常用的胡桃木多格百子药柜，厚实防潮木底座稳固贴地，下设六口深屉与上排二十口带白瓷签牌黄铜拉环百草小屉，中段外挑青石嵌面平直配药台，顶部雕花冠檐留出空置陈列台肩。',
  tags: Object.freeze([
    'furnishing',
    'storage_chest',
    'display_shelf',
    'apothecary',
    'herb_cabinet',
    'atomic_host',
    'empty_host',
  ]),
});

const FRONT_Z = round4(wz(44) + 0.28);
const FRONT_APP_Z = round4(wz(44) + 0.64);
const COUNTER_TOP_Y = wy(56);
const CROWN_TOP_Y = wy(119);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_counter_front',
    actionId: 'compound_herbal_remedy',
    role: 'station',
    contact: [0, 0, FRONT_Z],
    approach: [0, 0, FRONT_APP_Z],
    exit: [0, 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_drawers_left',
    actionId: 'access_herb_drawers',
    role: 'storage',
    contact: [wx(28), 0, FRONT_Z],
    approach: [wx(28), 0, FRONT_APP_Z],
    exit: [wx(28), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_drawers_right',
    actionId: 'access_herb_drawers',
    role: 'storage',
    contact: [wx(68), 0, FRONT_Z],
    approach: [wx(68), 0, FRONT_APP_Z],
    exit: [wx(68), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'furnishing',
  functionalSlotType: 'storage_chest',
  supportsClutter: true,
  surfaceTopY: COUNTER_TOP_Y,
  groundOffsetY: 0,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'mid_compounding_counter_rect',
      x: 0,
      y: COUNTER_TOP_Y,
      z: wz(36),
      hx: round4(40 * VS),
      hz: round4(7 * VS),
    }),
    Object.freeze({
      id: 'top_crown_shoulder_rect',
      x: 0,
      y: CROWN_TOP_Y,
      z: wz(18),
      hx: round4(40 * VS),
      hz: round4(10 * VS),
    }),
  ]),
  storageProfile: Object.freeze({
    kind: 'apothecary_drawer_cabinet',
    slots: 20,
    capacityKg: 120,
    lockable: true,
    acceptsTags: Object.freeze([
      'herb',
      'dried_herb',
      'reagent',
      'alchemical_powder',
      'mineral_salt',
      'seed_packet',
      'vial',
    ]),
  }),
  interactionSockets: INTERACTION_SOCKETS,
  articulationMetadata: Object.freeze([
    Object.freeze({
      id: 'upper_herb_drawer_matrix',
      label: '上层五列四行二十口百草药斗',
      kind: 'slide_reference',
      axis: Object.freeze([0, 0, 1]),
      distance: 0.24,
      note: '静态单网格宿主，抽屉滑轨行程参数供后续多部件拆分参考。',
    }),
    Object.freeze({
      id: 'lower_bulk_drawer_bank',
      label: '下层三列两行六口大号药材深屉',
      kind: 'slide_reference',
      axis: Object.freeze([0, 0, 1]),
      distance: 0.3,
      note: '静态单网格宿主，深屉滑轨行程参数供后续多部件拆分参考。',
    }),
  ]),
  kineticMetadata: Object.freeze({
    staticSingleMesh: true,
    convertibleParts: Object.freeze(['upper_herb_drawer_matrix', 'lower_bulk_drawer_bank']),
  }),
  contributionSpec: Object.freeze({
    comfortScoreDelta: 3,
    displaySlotCapacity: 2,
    storageSlotCapacity: 20,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'apothecary_compounding_station',
      kind: 'station',
      domain: 'alchemy',
      socket: 'socket_counter_front',
      at: Object.freeze([0, 0, FRONT_Z]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
    Object.freeze({
      id: 'upper_herb_drawers_left',
      kind: 'storage',
      socket: 'socket_drawers_left',
      at: Object.freeze([wx(28), wy(84), wz(29)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 7,
      accepts: Object.freeze([
        'herb',
        'dried_herb',
        'reagent',
        'alchemical_powder',
        'seed_packet',
      ]),
    }),
    Object.freeze({
      id: 'upper_herb_drawers_right',
      kind: 'storage',
      socket: 'socket_drawers_right',
      at: Object.freeze([wx(68), wy(84), wz(29)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 7,
      accepts: Object.freeze([
        'herb',
        'dried_herb',
        'reagent',
        'alchemical_powder',
        'seed_packet',
      ]),
    }),
    Object.freeze({
      id: 'lower_bulk_drawers',
      kind: 'storage',
      socket: 'socket_counter_front',
      at: Object.freeze([0, wy(30), wz(40)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 6,
      accepts: Object.freeze([
        'herb',
        'dried_herb',
        'reagent',
        'mineral_salt',
        'vial',
      ]),
    }),
    Object.freeze({
      id: 'compounding_counter_surface',
      kind: 'surface',
      socket: 'socket_counter_front',
      at: Object.freeze([0, COUNTER_TOP_Y, wz(36)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'mortar_pestle',
        'apothecary_scale',
        'potion_bottle',
        'vial',
        'herb_bundle',
        'recipe_scroll',
        'dosing_spoon',
      ]),
      clearanceM: Object.freeze([1.28, 0.42, 0.24]),
    }),
    Object.freeze({
      id: 'crown_shoulder_display_left',
      kind: 'display',
      socket: 'socket_drawers_left',
      at: Object.freeze([wx(28), CROWN_TOP_Y, wz(18)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'apothecary_jar',
        'potion_bottle',
        'herb_bundle',
        'ceramic_crock',
      ]),
      clearanceM: Object.freeze([0.56, 0.44, 0.34]),
    }),
    Object.freeze({
      id: 'crown_shoulder_display_right',
      kind: 'display',
      socket: 'socket_drawers_right',
      at: Object.freeze([wx(68), CROWN_TOP_Y, wz(18)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze([
        'apothecary_jar',
        'potion_bottle',
        'herb_bundle',
        'ceramic_crock',
      ]),
      clearanceM: Object.freeze([0.56, 0.44, 0.34]),
    }),
    Object.freeze({
      id: 'herb_drawer_index_text',
      kind: 'text',
      socket: 'socket_counter_front',
      at: Object.freeze([0, wy(85), wz(29)]),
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

  // 1. Thick moisture-proof walnut plinth base flush on Y = 0 (y=0..8)
  g.box(5, 0, 6, 91, 7, 41, P.walnutDark, 'timber');
  // Carve recessed front toe-kick cleanly with g.clear (never colorHex = 0)
  for (let x = 11; x < 85; x++) {
    for (let y = 0; y < 4; y++) {
      for (let z = 38; z < 41; z++) {
        g.clear(x, y, z);
      }
    }
  }
  // Stepped base molding & brass corner kick guards
  g.box(6, 7, 6, 90, 9, 41, P.walnutMain, 'timber');
  for (const bx of [5, 88]) {
    g.box(bx, 0, 38, bx + 3, 5, 41, P.brassDark, 'forged_metal');
    g.box(bx, 0, 6, bx + 3, 5, 9, P.brassDark, 'forged_metal');
  }

  // 2. Lower bulk-herb cabinet carcass & 3x2 deep drawer bank (y=9..52, z=6..40)
  g.box(6, 9, 6, 90, 52, 39, P.walnutMain, 'timber');
  // Side recessed panel frames on left & right lower walls
  for (const sx of [6, 89]) {
    for (let y = 14; y < 47; y++) {
      for (let z = 11; z < 34; z++) {
        g.clear(sx, y, z);
        g.set(sx === 6 ? 7 : 88, y, z, P.walnutDark, 'timber');
      }
    }
  }
  // Six deep drawers (3 columns x 2 rows) on front face z=39..41
  const deepCols = [
    [10, 34],
    [36, 60],
    [62, 86],
  ];
  const deepRows = [
    [11, 29],
    [31, 49],
  ];
  for (const [x0, x1] of deepCols) {
    for (const [y0, y1] of deepRows) {
      g.box(x0, y0, 39, x1, y1, 41, P.walnutWarm, 'timber');
      // Inner recessed frame border
      g.box(x0 + 1, y0 + 1, 40, x1 - 1, y0 + 2, 41, P.walnutDark, 'timber');
      g.box(x0 + 1, y1 - 2, 40, x1 - 1, y1 - 1, 41, P.walnutDark, 'timber');
      // Brass-framed porcelain herb-category label plate
      const midX = Math.floor((x0 + x1) / 2);
      const midY = Math.floor((y0 + y1) / 2);
      g.box(midX - 5, midY + 1, 40, midX + 5, midY + 5, 42, P.brassDark, 'forged_metal');
      g.box(midX - 4, midY + 2, 41, midX + 4, midY + 4, 42, P.porcelain, 'glaze');
      // Brass bail-pull handle below label
      g.box(midX - 4, midY - 4, 41, midX + 4, midY - 2, 42, P.brass, 'forged_metal');
      g.box(midX - 3, midY - 3, 41, midX + 3, midY - 2, 42, P.forgedIron, 'forged_metal');
    }
  }

  // 3. Mid-level protruding flat empty compounding work counter (y=52..56, surfaceTopY=0.896m)
  g.box(4, 52, 6, 92, 55, 44, P.walnutDark, 'timber');
  g.box(5, 55, 7, 91, 56, 43, P.bluestone, 'ashlar');
  // Walnut perimeter banding & inlaid brass dosing scale bar along front edge
  g.box(4, 55, 42, 92, 56, 44, P.walnutWarm, 'timber');
  g.box(4, 55, 6, 6, 56, 44, P.walnutWarm, 'timber');
  g.box(90, 55, 6, 92, 56, 44, P.walnutWarm, 'timber');
  g.box(16, 55, 42, 80, 56, 43, P.brass, 'forged_metal');
  for (const cx of [4, 90]) {
    g.box(cx, 52, 42, cx + 2, 56, 44, P.brassDark, 'forged_metal');
  }

  // 4. Upper recessed hundred-herb cabinet carcass & 5x4 small drawer matrix (y=56..113, z=6..28)
  g.box(6, 56, 6, 90, 113, 27, P.walnutMain, 'timber');
  // Fluted corner pilasters flanking the upper drawer matrix
  for (const px of [6, 86]) {
    g.box(px, 56, 25, px + 4, 113, 29, P.walnutDark, 'timber');
    g.box(px + 1, 60, 28, px + 3, 109, 30, P.walnutLight, 'timber');
    g.box(px, 56, 26, px + 4, 59, 30, P.brassDark, 'forged_metal');
    g.box(px, 110, 26, px + 4, 113, 30, P.brassDark, 'forged_metal');
  }

  // 5 columns x 4 rows = 20 small apothecary herb drawers on z=27..29
  for (let col = 0; col < 5; col++) {
    const x0 = 11 + col * 15;
    const x1 = x0 + 14;
    for (let row = 0; row < 4; row++) {
      const y0 = 58 + row * 13;
      const y1 = y0 + 12;
      g.box(x0, y0, 27, x1, y1, 29, P.walnutWarm, 'timber');
      // Subtle top/bottom walnut trim bevel
      g.box(x0, y0, 28, x1, y0 + 1, 29, P.walnutDark, 'timber');
      const midX = x0 + 7;
      // Brass label frame + white porcelain herb name plaque
      g.box(midX - 4, y0 + 6, 28, midX + 4, y0 + 10, 30, P.brassDark, 'forged_metal');
      g.box(midX - 3, y0 + 7, 29, midX + 3, y0 + 9, 30, P.porcelain, 'glaze');
      // Centered brass ring pull below the label
      g.box(midX - 2, y0 + 2, 29, midX + 2, y0 + 5, 30, P.brass, 'forged_metal');
      g.clear(midX, y0 + 3, 29);
    }
  }

  // 5. Carved walnut dentil crown cornice & empty top display shoulder (y=113..123)
  g.box(5, 113, 5, 91, 115, 30, P.walnutDark, 'timber');
  // Dentil molding blocks along front and sides
  for (let dx = 5; dx <= 89; dx += 4) {
    g.box(dx, 115, 29, dx + 2, 117, 31, P.walnutLight, 'timber');
  }
  g.box(4, 115, 5, 92, 117, 30, P.walnutMain, 'timber');
  g.box(3, 117, 4, 93, 119, 32, P.walnutDark, 'timber');
  // Brass frieze accent strip along the crown front
  g.box(5, 117, 31, 91, 118, 32, P.brass, 'forged_metal');
  // Empty top display shoulder with low scalloped rear & side gallery rails (y=119..123)
  g.box(5, 119, 6, 91, 120, 29, P.bluestoneLight, 'ashlar');
  g.box(5, 119, 5, 91, 122, 7, P.walnutWarm, 'timber');
  g.box(5, 119, 5, 7, 122, 29, P.walnutWarm, 'timber');
  g.box(89, 119, 5, 91, 122, 29, P.walnutWarm, 'timber');
  for (let sx = 9; sx <= 85; sx += 8) {
    g.box(sx, 122, 5, sx + 5, 123, 7, P.walnutLight, 'timber');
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
