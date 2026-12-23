/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/at4_p2_c3_cw_furn_relic_specimen_glass_vitrine.js
 * Phase 2 Atomic Voxel Mastercraft Host — Clockwork Relic Specimen Glass Vitrine (`c3_cw_furn_relic_specimen_glass_vitrine`).
 *
 * Pure empty architectural host (Skill 16 + 18):
 *   - Brass-cornered moisture-proof black-walnut plinth grounded flush on Y = 0 with recessed toe-kick (`g.clear`).
 *   - Lower 2x3 bank of 6 specimen storage drawers with riveted brass cup pulls and empty brass index frames.
 *   - Four-sided narrow riveted brass showcase frame paired with 4 compliant transparent `glassPanes`,
 *     velvet-lined empty lower deck, stepped central riser plinth, and an empty upper specimen shelf.
 *   - Arched cogwheel-motif brass pediment crest with twin corner finials and front brass provenance nameplate.
 *   - Zero baked gear relics, mineral specimens, crystal vials, magnifying loupes, or index cards.
 */

import {
  grid,
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_cw_furn_relic_specimen_glass_vitrine';

const VS = 0.016;
const SX = 90;
const SY = 128;
const SZ = 42;
const CX = SX / 2;
const CZ = SZ / 2;

const round4 = (v) => Math.round(v * 10000) / 10000;
const wx = (vx) => round4((vx - CX) * VS);
const wy = (vy) => round4(vy * VS);
const wz = (vz) => round4((vz - CZ) * VS);

const P = Object.freeze({
  walnutDark: paint('timber', 0x2e1f16),
  walnutMain: paint('timber', 0x4a3222),
  walnutWarm: paint('timber', 0x63442e),
  velvetNavy: paint('timber', 0x223347),
  velvetTrim: paint('timber', 0x2f4660),
  brass: paint('metal', 0xd8a842),
  brassDark: paint('metal', 0x916b22),
  copperRivet: paint('metal', 0xb86239),
  forgedIron: paint('metal', 0x2a2726),
  plaqueGlyph: paint('metal', 0xedd085),
  crystalTeal: paint('glaze', 0x5be3f5),
  crystalDeep: paint('glaze', 0x2689a8),
  crystalAmber: paint('glaze', 0xffbe55),
  crystalAmethyst: paint('glaze', 0xb788f5),
  slateMatrix: paint('timber', 0x3b3f47),
  parchment: paint('timber', 0xdccaa4),
  leatherSpine: paint('timber', 0x5c2b22),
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
  name: '发条遗物标本玻璃陈列柜',
  nameEn: 'Clockwork Relic Specimen Glass Vitrine',
  packId: 'pack_c3_culture_clockwork_relic_expedition',
  familyId: 'c3_cw_family_expedition_study_and_display',
  variantId: 'relic_specimen_glass_vitrine',
  category: 'furnishing',
  functionalSlotType: 'display_shelf',
  defaultPolityId: 'neutral_clockwork_relic_expedition',
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: SX, sy: SY, sz: SZ }),
  footprintW: 2,
  footprintD: 1,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(4), y: 0, z: wz(4) }),
    max: Object.freeze({ x: wx(86), y: wy(124), z: wz(38) }),
  }),
  lore: '发条遗物远征队考工馆专用的黑胡桃木与铆钉黄铜玻璃标本陈列柜，黄铜包角防潮底座上设六口标本抽屉，四面窄铜框嵌透明玻璃罩并铺深蓝绒布阶梯托台，顶部饰拱形齿轮纹铜冠与远征铭牌。',
  tags: Object.freeze([
    'furnishing',
    'display_shelf',
    'vitrine',
    'clockwork_expedition',
    'specimen_cabinet',
    'atomic_host',
    'empty_host',
  ]),
});

const FRONT_Z = round4(wz(38) + 0.28);
const FRONT_APP_Z = round4(wz(38) + 0.64);
const DECK_TOP_Y = wy(50);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_vitrine_front',
    actionId: 'inspect_relic_vitrine',
    role: 'display',
    contact: [0, 0, FRONT_Z],
    approach: [0, 0, FRONT_APP_Z],
    exit: [0, 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_drawers_left',
    actionId: 'access_specimen_drawers',
    role: 'storage',
    contact: [wx(26), 0, FRONT_Z],
    approach: [wx(26), 0, FRONT_APP_Z],
    exit: [wx(26), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_drawers_right',
    actionId: 'access_specimen_drawers',
    role: 'storage',
    contact: [wx(64), 0, FRONT_Z],
    approach: [wx(64), 0, FRONT_APP_Z],
    exit: [wx(64), 0, FRONT_APP_Z],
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
  surfaceTopY: DECK_TOP_Y,
  groundOffsetY: 0,
  supportRects: Object.freeze([
    Object.freeze({
      id: 'vitrine_center_riser_rect',
      x: 0,
      y: wy(54),
      z: wz(20),
      hx: round4(16 * VS),
      hz: round4(7 * VS),
    }),
    Object.freeze({
      id: 'vitrine_upper_shelf_rect',
      x: 0,
      y: wy(80),
      z: wz(18),
      hx: round4(33 * VS),
      hz: round4(7 * VS),
    }),
  ]),
  storageProfile: Object.freeze({
    kind: 'specimen_drawer_vitrine',
    slots: 6,
    capacityKg: 80,
    lockable: true,
    acceptsTags: Object.freeze([
      'clockwork_relic',
      'mineral_specimen',
      'crystal_vial',
      'gear_assembly',
      'field_journal',
      'loupe',
    ]),
  }),
  interactionSockets: INTERACTION_SOCKETS,
  articulationMetadata: Object.freeze([
    Object.freeze({
      id: 'front_vitrine_glass_door',
      label: '前侧黄铜框玻璃展门',
      kind: 'hinge_reference',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([wx(9), wy(79), wz(34)]),
      note: '静态单网格宿主，玻璃展门开合参数供后续多部件拆分参考。',
    }),
    Object.freeze({
      id: 'lower_specimen_drawers',
      label: '下层两列三行六口标本抽屉',
      kind: 'slide_reference',
      axis: Object.freeze([0, 0, 1]),
      distance: 0.28,
      note: '静态单网格宿主，抽屉滑轨行程参数供后续多部件拆分参考。',
    }),
  ]),
  kineticMetadata: Object.freeze({
    staticSingleMesh: true,
    convertibleParts: Object.freeze(['front_vitrine_glass_door', 'lower_specimen_drawers']),
  }),
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 4,
    storageSlotCapacity: 6,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
});

const SPECIMEN_DISPLAY_TAGS = Object.freeze([
  'clockwork_relic',
  'mineral_specimen',
  'crystal_vial',
  'gear_assembly',
  'instrument',
  'curio',
  'loupe',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'vitrine_center_riser',
      kind: 'display',
      socket: 'socket_vitrine_front',
      at: Object.freeze([0, wy(54), wz(20)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: SPECIMEN_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.52, 0.36, 0.22]),
    }),
    Object.freeze({
      id: 'vitrine_lower_left',
      kind: 'display',
      socket: 'socket_drawers_left',
      at: Object.freeze([wx(19), DECK_TOP_Y, wz(21)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: SPECIMEN_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.28, 0.42, 0.32]),
    }),
    Object.freeze({
      id: 'vitrine_lower_right',
      kind: 'display',
      socket: 'socket_drawers_right',
      at: Object.freeze([wx(71), DECK_TOP_Y, wz(21)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: SPECIMEN_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.28, 0.42, 0.32]),
    }),
    Object.freeze({
      id: 'vitrine_upper_shelf',
      kind: 'display',
      socket: 'socket_vitrine_front',
      at: Object.freeze([0, wy(80), wz(18)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: SPECIMEN_DISPLAY_TAGS,
      clearanceM: Object.freeze([1.06, 0.38, 0.22]),
    }),
    Object.freeze({
      id: 'vitrine_hood_surface',
      kind: 'surface',
      socket: 'socket_vitrine_front',
      at: Object.freeze([0, wy(112), wz(18)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['field_journal', 'small_box', 'lantern', 'curio']),
      clearanceM: Object.freeze([0.82, 0.34, 0.34]),
    }),
    Object.freeze({
      id: 'specimen_drawers_left',
      kind: 'storage',
      socket: 'socket_drawers_left',
      at: Object.freeze([wx(26), wy(28), wz(35)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 3,
      accepts: Object.freeze([
        'clockwork_relic',
        'mineral_specimen',
        'crystal_vial',
        'gear_assembly',
        'field_journal',
        'loupe',
      ]),
    }),
    Object.freeze({
      id: 'specimen_drawers_right',
      kind: 'storage',
      socket: 'socket_drawers_right',
      at: Object.freeze([wx(64), wy(28), wz(35)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 3,
      accepts: Object.freeze([
        'clockwork_relic',
        'mineral_specimen',
        'crystal_vial',
        'gear_assembly',
        'field_journal',
        'loupe',
      ]),
    }),
    Object.freeze({
      id: 'vitrine_expedition_plaque',
      kind: 'text',
      socket: 'socket_vitrine_front',
      at: Object.freeze([0, wy(111), wz(38)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const VITRINE_GLASS_PANES = Object.freeze([
  // Front glass pane
  Object.freeze({
    id: 'vitrine_glass_front',
    position: Object.freeze([0, wy(78), wz(33.5)]),
    size: Object.freeze([round4(70 * VS), round4(56 * VS)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xe6f6ff,
    opacity: 0.14,
  }),
  // Rear glass pane
  Object.freeze({
    id: 'vitrine_glass_rear',
    position: Object.freeze([0, wy(78), wz(8.5)]),
    size: Object.freeze([round4(70 * VS), round4(56 * VS)]),
    rotation: Object.freeze([0, Math.PI, 0]),
    tint: 0xe6f6ff,
    opacity: 0.14,
  }),
  // Left glass pane
  Object.freeze({
    id: 'vitrine_glass_left',
    position: Object.freeze([wx(8.5), wy(78), 0]),
    size: Object.freeze([round4(22 * VS), round4(56 * VS)]),
    rotation: Object.freeze([0, -Math.PI / 2, 0]),
    tint: 0xe6f6ff,
    opacity: 0.14,
  }),
  // Right glass pane
  Object.freeze({
    id: 'vitrine_glass_right',
    position: Object.freeze([wx(81.5), wy(78), 0]),
    size: Object.freeze([round4(22 * VS), round4(56 * VS)]),
    rotation: Object.freeze([0, Math.PI / 2, 0]),
    tint: 0xe6f6ff,
    opacity: 0.14,
  }),
]);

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

export function build(idOrThree = entryId, ctx = {}) {
  const buildId = typeof idOrThree === 'string' ? idOrThree : entryId;
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = grid(SX, SY, SZ, VS);

  // 1. Brass-cornered moisture-proof black-walnut plinth base flush on Y = 0 (y=0..8)
  g.box(4, 0, 4, 86, 6, 38, P.walnutDark, 'timber');
  // Carve recessed front toe-kick cleanly with g.clear (never colorHex = 0)
  for (let x = 11; x < 79; x++) {
    for (let y = 0; y < 3; y++) {
      for (let z = 35; z < 38; z++) {
        g.clear(x, y, z);
      }
    }
  }
  g.box(5, 6, 5, 85, 8, 37, P.walnutMain, 'timber');
  // Riveted brass corner bumper guards on plinth
  for (const bx of [4, 83]) {
    for (const bz of [4, 35]) {
      g.box(bx, 0, bz, bx + 3, 6, bz + 3, P.brassDark, 'forged_metal');
      g.set(bx + 1, 4, bz + 1, P.copperRivet, 'forged_metal');
    }
  }

  // 2. Lower specimen cabinet carcass & 2x3 bank of 6 specimen drawers (y=8..47)
  g.box(6, 8, 6, 84, 47, 35, P.walnutMain, 'timber');
  // Side recessed decorative walnut panels
  for (const sx of [6, 83]) {
    for (let y = 13; y < 42; y++) {
      for (let z = 11; z < 31; z++) {
        g.clear(sx, y, z);
        g.set(sx === 6 ? 7 : 82, y, z, P.walnutDark, 'timber');
      }
    }
  }
  // Vertical brass corner channels on lower carcass
  for (const cx of [6, 82]) {
    g.box(cx, 8, 34, cx + 2, 47, 36, P.brassDark, 'forged_metal');
    g.box(cx, 8, 6, cx + 2, 47, 8, P.brassDark, 'forged_metal');
  }
  // 2 columns x 3 rows = 6 wide specimen drawers on front face (z=35..36)
  for (const [x0, x1] of [
    [10, 44],
    [46, 80],
  ]) {
    for (const [y0, y1] of [
      [10, 21],
      [23, 34],
      [36, 46],
    ]) {
      g.box(x0, y0, 35, x1, y1, 37, P.walnutWarm, 'timber');
      const midX = Math.floor((x0 + x1) / 2);
      const midY = Math.floor((y0 + y1) / 2);
      // Riveted brass cup pull handle & empty brass label holder frame
      g.box(midX - 5, midY - 2, 36, midX + 5, midY + 1, 38, P.brass, 'forged_metal');
      g.clear(midX - 3, midY - 1, 37);
      g.clear(midX + 3, midY - 1, 37);
      g.box(midX - 4, midY + 2, 36, midX + 4, midY + 4, 37, P.brassDark, 'forged_metal');
    }
  }

  // 3. Molded upper showcase deck & empty velvet display floor (y=47..50, surfaceTopY=0.80m)
  g.box(4, 47, 4, 86, 50, 38, P.walnutDark, 'timber');
  g.box(5, 49, 5, 85, 50, 37, P.brassDark, 'forged_metal');
  // Deep navy velvet lining inside the vitrine floor
  g.box(10, 49, 10, 80, 50, 32, P.velvetNavy, 'timber');
  // Central stepped empty velvet riser stage (y=50..54, zero baked specimens!)
  g.box(28, 50, 13, 62, 53, 27, P.walnutDark, 'timber');
  g.box(29, 53, 14, 61, 54, 26, P.velvetTrim, 'timber');
  g.box(28, 50, 26, 62, 51, 27, P.brass, 'forged_metal');

  // 4. Four-sided openwork riveted narrow brass vitrine frame (y=50..108)
  for (const px of [7, 80]) {
    for (const pz of [7, 32]) {
      g.box(px, 50, pz, px + 3, 108, pz + 3, P.brassDark, 'forged_metal');
      // Copper rivets spaced along the vertical brass mullions
      for (let ry = 56; ry <= 104; ry += 10) {
        g.set(px + 1, ry, pz + (pz === 32 ? 2 : 0), P.copperRivet, 'forged_metal');
      }
    }
    // Side brass shelf-support horizontal rails
    g.box(px + 1, 78, 10, px + 2, 80, 32, P.brassDark, 'forged_metal');
  }
  // Slender front & rear brass framing sills at bottom and top of glass bay
  g.box(10, 50, 33, 80, 52, 35, P.brassDark, 'forged_metal');
  g.box(10, 50, 7, 80, 52, 9, P.brassDark, 'forged_metal');
  g.box(10, 106, 33, 80, 108, 35, P.brassDark, 'forged_metal');
  g.box(10, 106, 7, 80, 108, 9, P.brassDark, 'forged_metal');
  g.box(7, 106, 10, 10, 108, 32, P.brassDark, 'forged_metal');
  g.box(80, 106, 10, 83, 108, 32, P.brassDark, 'forged_metal');

  // Mid-height brass-bracketed upper specimen shelf (y=78..80, x=10..80, z=11..25)
  g.box(10, 78, 11, 80, 80, 25, P.walnutDark, 'timber');
  g.box(11, 79, 12, 79, 80, 24, P.velvetNavy, 'timber');
  g.box(10, 78, 24, 80, 80, 25, P.brass, 'forged_metal');

  // Crisp brass door framing: slim vertical center astragal divider & upper corner gussets
  g.box(44, 52, 33, 46, 106, 34, P.brassDark, 'forged_metal');
  g.box(44, 78, 33, 46, 81, 35, P.brass, 'forged_metal'); // tiny clasp latch
  for (const [gx, dir] of [[10, 1], [76, -1]]) {
    g.box(gx, 103, 33, gx + 4, 106, 34, P.brass, 'forged_metal');
    g.box(gx + (dir > 0 ? 0 : 2), 100, 33, gx + (dir > 0 ? 2 : 4), 103, 34, P.brass, 'forged_metal');
  }

  // 4b. Grounded brass & crystal relic specimens populating both display tiers
  // (A) Central riser stage (y=54..75, center x=45, z=20): Clockwork brass astrolabe / orrery with glowing teal core
  g.box(40, 54, 16, 50, 56, 24, P.brassDark, 'forged_metal');
  g.box(42, 56, 18, 48, 57, 22, P.brass, 'forged_metal');
  g.box(44, 57, 19, 46, 61, 21, P.brassDark, 'forged_metal');
  // Outer meridian brass ring
  for (let a = 0; a < 20; a += 1) {
    const ang = (a / 20) * Math.PI * 2;
    const rx = Math.round(45 + Math.cos(ang) * 6.2);
    const ry = Math.round(66 + Math.sin(ang) * 6.2);
    g.box(rx, ry, 19, rx + 1, ry + 1, 21, P.brass, 'forged_metal');
  }
  // Glowing teal crystal core sphere suspended inside ring
  g.box(43, 64, 18, 47, 68, 22, P.crystalDeep, 'glaze');
  g.box(44, 65, 19, 46, 67, 21, P.crystalTeal, 'glaze');
  // Top brass finial pin
  g.box(44, 72, 19, 46, 75, 21, P.brass, 'forged_metal');

  // (B) Lower-left deck (y=50..69, x=14..26, z=16..27): Faceted cyan crystal cluster in slate matrix & brass collar
  g.box(15, 50, 17, 25, 52, 26, P.brassDark, 'forged_metal');
  g.box(16, 52, 18, 24, 55, 25, P.slateMatrix, 'timber');
  g.box(19, 55, 20, 22, 66, 23, P.crystalTeal, 'glaze');
  g.box(20, 66, 21, 21, 69, 22, P.crystalTeal, 'glaze');
  g.box(16, 55, 19, 19, 62, 22, P.crystalDeep, 'glaze');
  g.box(21, 55, 22, 24, 60, 24, P.crystalDeep, 'glaze');

  // (C) Lower-right deck (y=50..70, x=64..76, z=16..27): Brass-capped amber relic specimen vial & pressure dial
  g.box(65, 50, 17, 75, 52, 26, P.brassDark, 'forged_metal');
  g.box(67, 52, 19, 73, 54, 24, P.brass, 'forged_metal');
  g.box(68, 54, 20, 72, 65, 23, P.crystalAmber, 'glaze');
  g.box(67, 65, 19, 73, 67, 24, P.brass, 'forged_metal');
  g.box(69, 67, 20, 71, 70, 23, P.copperRivet, 'forged_metal');

  // (D) Upper shelf left (y=80..98, x=15..29, z=15..22): Mounted brass escapement cogwheel relic on iron stand
  g.box(18, 80, 16, 26, 82, 21, P.forgedIron, 'forged_metal');
  g.box(21, 82, 18, 23, 90, 19, P.forgedIron, 'forged_metal');
  for (let a = 0; a < 16; a += 1) {
    const ang = (a / 16) * Math.PI * 2;
    const gx = Math.round(22 + Math.cos(ang) * 4.8);
    const gy = Math.round(92 + Math.sin(ang) * 4.8);
    g.box(gx, gy, 17, gx + 1, gy + 1, 20, a % 2 === 0 ? P.brass : P.brassDark, 'forged_metal');
  }
  g.box(21, 91, 17, 23, 93, 20, P.copperRivet, 'forged_metal');

  // (E) Upper shelf center (y=80..101, x=40..50, z=15..22): Amethyst crystal prism spire in clawed brass bezel
  g.box(41, 80, 15, 49, 82, 22, P.brassDark, 'forged_metal');
  g.box(42, 82, 16, 48, 85, 21, P.brass, 'forged_metal');
  g.box(43, 85, 17, 47, 97, 20, P.crystalAmethyst, 'glaze');
  g.box(44, 97, 18, 46, 101, 19, P.crystalAmethyst, 'glaze');
  // Four corner bezel claws gripping the spire
  for (const [cx, cz] of [[42, 16], [47, 16], [42, 20], [47, 20]]) {
    g.box(cx, 85, cz, cx + 1, 90, cz + 1, P.brass, 'forged_metal');
  }

  // (F) Upper shelf right (y=80..95, x=60..75, z=14..22): Stacked leather field journals & brass sextant relic
  g.box(61, 80, 14, 73, 83, 21, P.leatherSpine, 'timber');
  g.box(62, 81, 15, 72, 82, 21, P.parchment, 'timber');
  g.box(63, 83, 15, 72, 86, 21, P.walnutWarm, 'timber');
  g.box(65, 86, 16, 70, 88, 20, P.brassDark, 'forged_metal');
  g.box(66, 88, 17, 69, 93, 19, P.brass, 'forged_metal');
  g.box(64, 91, 17, 71, 93, 19, P.brass, 'forged_metal');

  // 5. Upper walnut-and-brass crown hood & front expedition nameplate (y=108..114)
  g.box(4, 108, 4, 86, 112, 38, P.walnutDark, 'timber');
  g.box(5, 111, 5, 85, 112, 37, P.walnutMain, 'timber');
  g.box(4, 109, 37, 86, 110, 38, P.brass, 'forged_metal');

  // Front riveted brass expedition provenance nameplate (x=30..60, y=109..114, z=36..38)
  g.box(30, 109, 36, 60, 114, 38, P.brassDark, 'forged_metal');
  g.box(31, 110, 37, 59, 113, 38, P.forgedIron, 'forged_metal');
  for (let gx = 34; gx <= 54; gx += 4) {
    g.box(gx, 111, 37, gx + 2, 112, 38, P.plaqueGlyph, 'forged_metal');
  }

  // 6. Arched cogwheel-motif brass pediment crest & twin corner finials (y=112..124)
  for (let dx = -16; dx <= 16; dx++) {
    for (let dy = 0; dy <= 12; dy++) {
      const dist = Math.hypot(dx, dy);
      if (dist <= 12.2 && dist >= 5.2) {
        const ang = Math.atan2(dy, dx);
        const tooth = Math.cos(ang * 10) > 0.25 && dist > 10.2;
        if (dist <= 10.6 || tooth) {
          const mat = dist >= 9.6 ? P.brass : P.brassDark;
          g.box(CX + dx, 112 + dy, 33, CX + dx + 1, 113 + dy, 36, mat, 'forged_metal');
        }
      }
    }
  }
  // Hollow center of the cogwheel crest cleanly cleared via g.clear
  for (let dx = -4; dx <= 4; dx++) {
    for (let dy = 1; dy <= 5; dy++) {
      if (Math.hypot(dx, dy) < 4.5) {
        for (let z = 33; z < 36; z++) {
          g.clear(CX + dx, 112 + dy, z);
        }
      }
    }
  }
  // Twin turned brass corner finials atop front corners
  for (const fx of [7, 80]) {
    g.box(fx, 112, 33, fx + 3, 115, 36, P.brassDark, 'forged_metal');
    g.box(fx + 1, 115, 34, fx + 2, 118, 35, P.brass, 'forged_metal');
  }

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(buildId, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes: VITRINE_GLASS_PANES,
    clothParts: [],
    kineticParts: [],
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.glassPanes = VITRINE_GLASS_PANES;
  handle.clothParts = [];
  handle.kineticParts = [];
  return handle;
}
