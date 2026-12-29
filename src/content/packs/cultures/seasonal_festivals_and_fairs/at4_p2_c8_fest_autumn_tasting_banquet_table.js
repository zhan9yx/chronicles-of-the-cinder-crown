/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/at4_p2_c8_fest_autumn_tasting_banquet_table.js
 * Phase 2 Atomic Voxel Mastercraft Host — Autumn Harvest Tasting Banquet Table (`c8_fest_autumn_tasting_banquet_table`).
 *
 * Pure empty architectural host (Skill 16 + 18):
 *   - Triple heavy carved oak trestle pedestals with hollowed Gothic-autumn arch cutouts (`g.clear(...)`),
 *     forged-bronze sled foot caps grounded flush on Y = 0, and a wedged mortise-and-tenon through-stretcher.
 *   - Wide flat empty joined-oak banquet tabletop (`surfaceTopY = 0.81m`) with a flush inlaid burnished-copper
 *     central runner strip, dark walnut inlay border, autumn-maple apron panels, and copper stud rivets.
 *   - Twin low empty plank tasting benches flanking both long sides flush on Y = 0, plus a west-end carved
 *     oak-and-copper harvest festival plaque and two compliant end-drape cloth runner strips.
 *   - Zero baked wine goblets, bread loaves, fruit baskets, pies, plates, candlesticks, or flower vases.
 */

import {
  grid,
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_autumn_tasting_banquet_table';

const VS = 0.018;
const SX = 148;
const SY = 56;
const SZ = 76;
const CX = SX / 2;
const CZ = SZ / 2;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

const P = Object.freeze({
  oakDark: paint('timber', 0x452d1c),
  oakMain: paint('timber', 0x6b462b),
  oakWarm: paint('timber', 0x875a36),
  autumnMaple: paint('timber', 0x9c4f28),
  walnutInlay: paint('timber', 0x2f1e13),
  bronzeDark: paint('metal', 0x5c3e1e),
  copperInlay: paint('metal', 0xb86f35),
  brassStud: paint('metal', 0xd6a449),
  plaqueSlate: paint('ashlar', 0x2c2724),
  plaqueGlyph: paint('metal', 0xdfa94c),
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
  name: '秋收庆典品鉴长宴桌',
  nameEn: 'Autumn Harvest Tasting Banquet Table',
  packId: 'pack_c8_seasonal_festivals_and_fairs',
  familyId: 'c8_fest_family_autumn_harvest_banquet',
  variantId: 'autumn_tasting_banquet_table',
  category: 'furnishing',
  functionalSlotType: 'dining_table',
  defaultPolityId: 'kingdom_morningstar',
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: SX, sy: SY, sz: SZ }),
  footprintW: 3,
  footprintD: 2,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(5), y: 0, z: wz(4) }),
    max: Object.freeze({ x: wx(141), y: wy(45), z: wz(72) }),
  }),
  lore: '秋收庆典广场专用的露天品鉴长木桌宿主，三组雕花镂空橡木桌架与穿榫横撑紧贴地面，围边饰秋枫木板与黄铜铆钉，平整空置拼木长桌面中轴嵌平红铜条，双侧配低矮空置品鉴长凳，西端悬秋收庆典铜框铭牌。',
  tags: Object.freeze([
    'culture',
    'festival',
    'autumn_harvest',
    'banquet_table',
    'dining_table',
    'furnishing',
    'atomic_host',
    'empty_host',
  ]),
});

const TABLE_TOP_Y = wy(45);
const FRONT_Z = round4(wz(72) + 0.28);
const FRONT_APP_Z = round4(wz(72) + 0.66);
const REAR_Z = round4(wz(4) - 0.28);
const REAR_APP_Z = round4(wz(4) - 0.66);
const WEST_X = round4(wx(5) - 0.30);
const WEST_APP_X = round4(wx(5) - 0.68);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_banquet_front_west',
    actionId: 'taste_harvest_banquet_dishes',
    role: 'surface',
    contact: [wx(32), 0, FRONT_Z],
    approach: [wx(32), 0, FRONT_APP_Z],
    exit: [wx(32), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_banquet_front_center',
    actionId: 'taste_harvest_banquet_dishes',
    role: 'surface',
    contact: [wx(74), 0, FRONT_Z],
    approach: [wx(74), 0, FRONT_APP_Z],
    exit: [wx(74), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_banquet_front_east',
    actionId: 'taste_harvest_banquet_dishes',
    role: 'surface',
    contact: [wx(116), 0, FRONT_Z],
    approach: [wx(116), 0, FRONT_APP_Z],
    exit: [wx(116), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_banquet_rear_west',
    actionId: 'taste_harvest_banquet_dishes',
    role: 'surface',
    contact: [wx(32), 0, REAR_Z],
    approach: [wx(32), 0, REAR_APP_Z],
    exit: [wx(32), 0, REAR_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_banquet_rear_east',
    actionId: 'taste_harvest_banquet_dishes',
    role: 'surface',
    contact: [wx(116), 0, REAR_Z],
    approach: [wx(116), 0, REAR_APP_Z],
    exit: [wx(116), 0, REAR_APP_Z],
    yawRad: 0,
  }),
  makeSocket({
    id: 'socket_banquet_plaque_west',
    actionId: 'read_harvest_festival_plaque',
    role: 'text',
    contact: [WEST_X, 0, 0],
    approach: [WEST_APP_X, 0, 0],
    exit: [WEST_APP_X, 0, 0],
    yawRad: Math.PI / 2,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'furnishing',
  functionalSlotType: 'dining_table',
  supportsClutter: true,
  surfaceTopY: TABLE_TOP_Y,
  groundOffsetY: 0,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'banquet_tabletop_main_rect',
      x: 0,
      y: TABLE_TOP_Y,
      z: 0,
      hx: round4(64 * VS),
      hz: round4(20 * VS),
    }),
  ]),
  interactionSockets: INTERACTION_SOCKETS,
  articulationMetadata: Object.freeze([
    Object.freeze({
      id: 'end_festival_runner_drapes',
      label: '庆典长桌双端垂檐绣金桌旗',
      kind: 'cloth_reference',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([wx(8), TABLE_TOP_Y, 0]),
      note: '静态单网格宿主，双端垂檐桌旗摆动参数由 clothParts 提供。',
    }),
  ]),
  kineticMetadata: Object.freeze({
    staticSingleMesh: true,
    convertibleParts: Object.freeze(['end_festival_runner_drapes']),
  }),
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 3,
    storageSlotCapacity: 0,
    customerSeatCapacity: 6,
    lightRadiusM: 0,
  }),
});

const TASTING_SURFACE_TAGS = Object.freeze([
  'dish',
  'feast_platter',
  'roast_pie',
  'bread_loaf',
  'cheese_wheel',
  'goblet',
  'cider_pitcher',
  'wine_bottle',
  'plate',
  'tableware',
  'food',
]);

const CENTERPIECE_DISPLAY_TAGS = Object.freeze([
  'fruit_basket',
  'harvest_centerpiece',
  'candlestick',
  'flower_vase',
  'wine_decanter',
  'tasting_board',
  'feast_platter',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tasting_seat_south_west',
      kind: 'surface',
      socket: 'socket_banquet_front_west',
      at: Object.freeze([wx(32), TABLE_TOP_Y, wz(49)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: TASTING_SURFACE_TAGS,
      clearanceM: Object.freeze([0.58, 0.45, 0.34]),
    }),
    Object.freeze({
      id: 'tasting_seat_south_center',
      kind: 'surface',
      socket: 'socket_banquet_front_center',
      at: Object.freeze([wx(74), TABLE_TOP_Y, wz(49)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: TASTING_SURFACE_TAGS,
      clearanceM: Object.freeze([0.62, 0.45, 0.34]),
    }),
    Object.freeze({
      id: 'tasting_seat_south_east',
      kind: 'surface',
      socket: 'socket_banquet_front_east',
      at: Object.freeze([wx(116), TABLE_TOP_Y, wz(49)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: TASTING_SURFACE_TAGS,
      clearanceM: Object.freeze([0.58, 0.45, 0.34]),
    }),
    Object.freeze({
      id: 'tasting_seat_north_west',
      kind: 'surface',
      socket: 'socket_banquet_rear_west',
      at: Object.freeze([wx(32), TABLE_TOP_Y, wz(27)]),
      rotation: Object.freeze([0, 1, 0, 0]),
      accepts: TASTING_SURFACE_TAGS,
      clearanceM: Object.freeze([0.58, 0.45, 0.34]),
    }),
    Object.freeze({
      id: 'tasting_seat_north_east',
      kind: 'surface',
      socket: 'socket_banquet_rear_east',
      at: Object.freeze([wx(116), TABLE_TOP_Y, wz(27)]),
      rotation: Object.freeze([0, 1, 0, 0]),
      accepts: TASTING_SURFACE_TAGS,
      clearanceM: Object.freeze([0.58, 0.45, 0.34]),
    }),
    Object.freeze({
      id: 'centerpiece_display_west',
      kind: 'display',
      socket: 'socket_banquet_front_west',
      at: Object.freeze([wx(44), TABLE_TOP_Y, wz(38)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: CENTERPIECE_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.46, 0.55, 0.32]),
    }),
    Object.freeze({
      id: 'centerpiece_display_center',
      kind: 'display',
      socket: 'socket_banquet_front_center',
      at: Object.freeze([wx(74), TABLE_TOP_Y, wz(38)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: CENTERPIECE_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.52, 0.6, 0.34]),
    }),
    Object.freeze({
      id: 'centerpiece_display_east',
      kind: 'display',
      socket: 'socket_banquet_front_east',
      at: Object.freeze([wx(104), TABLE_TOP_Y, wz(38)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: CENTERPIECE_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.46, 0.55, 0.32]),
    }),
    Object.freeze({
      id: 'harvest_festival_plaque_text',
      kind: 'text',
      socket: 'socket_banquet_plaque_west',
      at: Object.freeze([wx(6), wy(33), wz(38)]),
      rotation: Object.freeze([0, -0.7071, 0, 0.7071]),
    }),
  ]),
});

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'west_end_runner_drape_north',
    position: Object.freeze([-1.192, 0.67, -0.256]),
    rotation: Object.freeze([0, round4(-Math.PI / 2), 0]),
    size: Object.freeze([0.11, 0.28]),
    tint: 0x9c3d24,
    pin: 'top',
    amplitude: 0.042,
    phase: 0.2,
  }),
  Object.freeze({
    id: 'west_end_runner_drape_south',
    position: Object.freeze([-1.192, 0.67, 0.256]),
    rotation: Object.freeze([0, round4(-Math.PI / 2), 0]),
    size: Object.freeze([0.11, 0.28]),
    tint: 0x9c3d24,
    pin: 'top',
    amplitude: 0.042,
    phase: 1.05,
  }),
  Object.freeze({
    id: 'east_end_runner_drape',
    position: Object.freeze([1.192, 0.67, 0]),
    rotation: Object.freeze([0, round4(Math.PI / 2), 0]),
    size: Object.freeze([0.252, 0.28]),
    tint: 0x9c3d24,
    pin: 'top',
    amplitude: 0.044,
    phase: 0.65,
  }),
]);

function alignFloorToZero(handle) {
  const buffers = handle?.object3D?.buffers;
  if (!Array.isArray(buffers) || buffers.length === 0) return;

  let minY = Infinity;
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (!Number.isFinite(minY)) return;

  if (Math.abs(minY) > 1e-6) {
    for (const buf of buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] -= minY;
      }
    }
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y -= minY;
      handle.bounds.max.y -= minY;
    }
  }
  if (handle.bounds?.min) handle.bounds.min.y = 0;
}

function buildCarvedTrestle(g, x0, x1) {
  // Broad sled foot flush on Y = 0 (y=0..5, z=18..58)
  g.box(x0 - 1, 0, 18, x1 + 1, 3, 58, P.oakDark, 'timber');
  g.box(x0, 3, 21, x1, 6, 55, P.oakMain, 'timber');
  // Forged-bronze protective toe caps on both sled foot ends
  g.box(x0 - 1, 0, 18, x1 + 1, 4, 21, P.bronzeDark, 'forged_metal');
  g.box(x0 - 1, 0, 55, x1 + 1, 4, 58, P.bronzeDark, 'forged_metal');

  // Sculpted pedestal column body (y=6..36, z=25..51)
  g.box(x0 + 1, 6, 25, x1 - 1, 36, 51, P.oakMain, 'timber');
  // Upper spreading trestle bolster supporting tabletop (y=34..41, z=19..57)
  g.box(x0, 34, 19, x1, 41, 57, P.oakDark, 'timber');

  // Carve decorative concave waist notches and a centered autumn arch hollow via g.clear
  for (let y = 11; y <= 30; y++) {
    const waist = y >= 16 && y <= 25 ? 3 : 2;
    for (let x = x0 + 1; x < x1 - 1; x++) {
      for (let dz = 0; dz < waist; dz++) {
        g.clear(x, y, 25 + dz);
        g.clear(x, y, 50 - dz);
      }
    }
  }
  // Hollow centered pointed arch opening in the upper-lower trestle panel
  for (let y = 21; y <= 31; y++) {
    const halfSpan = y < 27 ? 4 : Math.max(1, 31 - y);
    for (let z = CZ - halfSpan; z <= CZ + halfSpan; z++) {
      for (let x = x0 + 1; x < x1 - 1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function buildLowBench(g, zStart, zEnd) {
  const zMid = Math.floor((zStart + zEnd) / 2);
  // Three stout bench legs flush on Y = 0 (y=0..22)
  for (const bx of [23, 71, 119]) {
    g.box(bx, 0, zStart, bx + 6, 3, zEnd, P.oakDark, 'timber');
    g.box(bx + 1, 3, zStart + 1, bx + 5, 22, zEnd - 1, P.oakMain, 'timber');
    // Brass base collar accent
    g.box(bx, 2, zStart, bx + 6, 3, zStart + 1, P.bronzeDark, 'forged_metal');
    g.box(bx, 2, zEnd - 1, bx + 6, 3, zEnd, P.bronzeDark, 'forged_metal');
  }
  // Lower longitudinal bench tie rail
  g.box(24, 9, zMid - 1, 124, 12, zMid + 2, P.oakDark, 'timber');
  // Flat empty plank bench seat (y=22..25, x=18..130)
  g.box(18, 22, zStart, 130, 25, zEnd, P.oakWarm, 'timber');
  g.box(18, 22, zStart, 130, 23, zEnd, P.oakDark, 'timber');
}

export function build(idOrThree = entryId, ctx = {}) {
  const buildId = typeof idOrThree === 'string' ? idOrThree : entryId;
  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const g = grid(SX, SY, SZ, VS);

  // 1. Triple heavy carved oak trestle pedestals grounded flush on Y = 0
  buildCarvedTrestle(g, 22, 30);
  buildCarvedTrestle(g, 70, 78);
  buildCarvedTrestle(g, 118, 126);

  // Heavy mortise-and-tenon through-stretcher beam with wedged tenon keys (y=13..18, z=35..41)
  g.box(16, 13, 35, 132, 18, 41, P.oakDark, 'timber');
  g.box(17, 11, 37, 19, 20, 39, P.autumnMaple, 'timber');
  g.box(129, 11, 37, 131, 20, 39, P.autumnMaple, 'timber');

  // Angled longitudinal knee braces from stretcher up to under-table frame
  for (let k = 0; k < 10; k++) {
    g.box(30 + k, 18 + k * 2, 36, 32 + k, 20 + k * 2, 40, P.oakMain, 'timber');
    g.box(116 - k, 18 + k * 2, 36, 118 - k, 20 + k * 2, 40, P.oakMain, 'timber');
  }

  // 2. Autumn-maple decorated skirt apron with burnished brass stud trim (y=35..41)
  g.box(12, 35, 19, 136, 41, 22, P.oakDark, 'timber');
  g.box(12, 35, 54, 136, 41, 57, P.oakDark, 'timber');
  g.box(12, 35, 22, 15, 41, 54, P.oakDark, 'timber');
  g.box(133, 35, 22, 136, 41, 54, P.oakDark, 'timber');

  // Recessed autumn-maple ornamental fascia bands along front & rear aprons
  g.box(15, 36, 56, 133, 40, 58, P.autumnMaple, 'timber');
  g.box(15, 36, 18, 133, 40, 20, P.autumnMaple, 'timber');
  // Burnished brass festival studs evenly spaced along both long aprons
  for (let sx = 18; sx <= 130; sx += 8) {
    g.box(sx, 37, 57, sx + 2, 39, 59, P.brassStud, 'forged_metal');
    g.box(sx, 37, 17, sx + 2, 39, 19, P.brassStud, 'forged_metal');
  }

  // 3. Spacious flat empty joined-oak banquet tabletop (x=8..140, y=41..45, z=16..60)
  // Lower bevel lip
  g.box(9, 41, 17, 139, 43, 59, P.oakDark, 'timber');
  // Main flat tabletop slab (top strictly flush at y=45 -> surfaceTopY = 0.81m)
  g.box(8, 43, 16, 140, 45, 60, P.oakWarm, 'timber');
  // Subtle perimeter dark-oak framing band flush at y=44..45
  g.box(8, 44, 16, 140, 45, 18, P.oakMain, 'timber');
  g.box(8, 44, 58, 140, 45, 60, P.oakMain, 'timber');
  g.box(8, 44, 18, 10, 45, 58, P.oakMain, 'timber');
  g.box(138, 44, 18, 140, 45, 58, P.oakMain, 'timber');

  // Flush central inlaid burnished-copper runner strip flanked by dark walnut borders (y=44..45)
  g.box(12, 44, 35, 136, 45, 36, P.walnutInlay, 'timber');
  g.box(12, 44, 40, 136, 45, 41, P.walnutInlay, 'timber');
  g.box(12, 44, 36, 136, 45, 40, P.copperInlay, 'forged_metal');
  // Periodic brass diamond inlays flush along the central copper runner
  for (let ix = 22; ix <= 126; ix += 16) {
    g.box(ix, 44, 37, ix + 3, 45, 39, P.brassStud, 'forged_metal');
  }

  // Forged-bronze corner reinforcement brackets at the four tabletop corners
  for (const [cx, cz] of [
    [8, 16],
    [136, 16],
    [8, 56],
    [136, 56],
  ]) {
    g.box(cx, 41, cz, cx + 4, 45, cz + 4, P.bronzeDark, 'forged_metal');
    g.set(cx + 1, 44, cz + 1, P.brassStud(cx + 1, 44, cz + 1), 'forged_metal');
  }

  // 4. West-end carved autumn-harvest festival heraldic plaque (x=5..9, y=26..40, z=28..48)
  g.box(7, 26, 28, 12, 40, 48, P.oakDark, 'timber');
  g.box(6, 27, 29, 8, 39, 47, P.copperInlay, 'forged_metal');
  // Carve recessed slate tablet face cleanly via g.clear and inset dark slate + brass motif
  for (let y = 29; y < 37; y++) {
    for (let z = 31; z < 45; z++) {
      g.clear(6, y, z);
      const isGlyph =
        (y === 33 && z >= 34 && z <= 41) ||
        (z === 38 && y >= 30 && y <= 35) ||
        (Math.abs(y - 33) === 2 && Math.abs(z - 38) === 2);
      g.set(7, y, z, (isGlyph ? P.plaqueGlyph : P.plaqueSlate)(7, y, z), isGlyph ? 'forged_metal' : 'ashlar');
    }
  }
  // Corner brass rivets on the festival plaque
  for (const [py, pz] of [
    [27, 29],
    [27, 46],
    [38, 29],
    [38, 46],
  ]) {
    g.set(5, py, pz, P.brassStud(5, py, pz), 'forged_metal');
  }

  // 5. Twin low empty side tasting benches grounded flush on Y = 0 (z=4..13 and z=63..72)
  buildLowBench(g, 4, 13);
  buildLowBench(g, 63, 72);

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(buildId, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: CLOTH_PARTS,
    kineticParts: [],
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.glassPanes = [];
  handle.clothParts = CLOTH_PARTS;
  handle.kineticParts = [];
  return handle;
}
