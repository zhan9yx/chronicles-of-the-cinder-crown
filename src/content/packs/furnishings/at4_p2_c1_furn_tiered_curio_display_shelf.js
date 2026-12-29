/**
 * @file src/content/packs/furnishings/at4_p2_c1_furn_tiered_curio_display_shelf.js
 * Phase 2 Atomic Voxel Mastercraft Host — Tiered Carved Curio Display Shelf (`c1_furn_tiered_curio_display_shelf`).
 *
 * Pure empty architectural host (Skill 16 + 18):
 *   - Hardwood rosewood plinth and twin-door lower cabinet base grounded flush on Y = 0 with forged-iron strap hinges.
 *   - Fluted corner pilasters with brass collars and open geometric latticework backing for light passthrough.
 *   - Asymmetric staggered tiered recessed display shelves with decorative brass corner brackets.
 *   - Carved key-fret valance apron and multi-stepped overhanging crown cornice molding.
 *   - Zero baked curios, trinkets, jars, bottles, scrolls, books, or pickup items.
 */

import {
  grid,
  finish,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_furn_tiered_curio_display_shelf';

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
  rosewoodDark: paint('timber', 0x422419),
  rosewoodMain: paint('timber', 0x633826),
  rosewoodWarm: paint('timber', 0x7d4b34),
  rosewoodLight: paint('timber', 0x996246),
  shelfInlay: paint('timber', 0x542e20),
  brass: paint('metal', 0xd4a442),
  brassDark: paint('metal', 0x8f6922),
  forgedIron: paint('metal', 0x2c2725),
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
  name: '多格雕花百货陈列博古架',
  nameEn: 'Tiered Carved Curio Merchandise Display Shelf',
  packId: 'pack_c1_furnishings_interior_fixtures',
  familyId: 'c1_family_display_shelves_and_cabinets',
  variantId: 'tiered_curio_display_shelf',
  category: 'furnishing',
  functionalSlotType: 'display_shelf',
  defaultPolityId: 'concord_emerald_bough',
  voxelSizeMeters: VS,
  grid: Object.freeze({ sx: SX, sy: SY, sz: SZ }),
  footprintW: 2,
  footprintD: 1,
  bounds: Object.freeze({
    min: Object.freeze({ x: wx(2), y: 0, z: wz(4) }),
    max: Object.freeze({ x: wx(88), y: wy(125), z: wz(38) }),
  }),
  lore: '错落有致的深色花梨木博古展示架，底部为贴地倒角裙边与铆钉铁合页双门暗柜，四角立柱雕槽镶铜箍，背部设镂空木格栅，错层展格与顶檐回纹牙板留出充裕空置陈列位。',
  tags: Object.freeze([
    'furnishing',
    'display_shelf',
    'curio',
    'retail',
    'carved_wood',
    'atomic_host',
    'empty_host',
  ]),
});

const FRONT_Z = round4(wz(38) + 0.28);
const FRONT_APP_Z = round4(wz(38) + 0.64);
const DECK_TOP_Y = wy(30);

const INTERACTION_SOCKETS = Object.freeze([
  makeSocket({
    id: 'socket_browse_front',
    actionId: 'inspect_display_goods',
    role: 'display',
    contact: [0, 0, FRONT_Z],
    approach: [0, 0, FRONT_APP_Z],
    exit: [0, 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_browse_left',
    actionId: 'inspect_display_goods',
    role: 'display',
    contact: [wx(26), 0, FRONT_Z],
    approach: [wx(26), 0, FRONT_APP_Z],
    exit: [wx(26), 0, FRONT_APP_Z],
    yawRad: Math.PI,
  }),
  makeSocket({
    id: 'socket_browse_right',
    actionId: 'inspect_display_goods',
    role: 'display',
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
      id: 'lower_deck_left_rect',
      x: wx(29),
      y: DECK_TOP_Y,
      z: wz(21),
      hx: round4(17 * VS),
      hz: round4(11 * VS),
    }),
    Object.freeze({
      id: 'lower_deck_right_rect',
      x: wx(65),
      y: DECK_TOP_Y,
      z: wz(21),
      hx: round4(14 * VS),
      hz: round4(11 * VS),
    }),
    Object.freeze({
      id: 'top_gallery_shelf_rect',
      x: wx(45),
      y: wy(104),
      z: wz(21),
      hx: round4(19 * VS),
      hz: round4(10 * VS),
    }),
  ]),
  storageProfile: Object.freeze({
    kind: 'curio_base_cabinet',
    slots: 4,
    capacityKg: 60,
    lockable: true,
    acceptsTags: Object.freeze([
      'curio',
      'trinket',
      'book',
      'scroll',
      'small_box',
      'ceramic_vessel',
    ]),
  }),
  interactionSockets: INTERACTION_SOCKETS,
  articulationMetadata: Object.freeze([
    Object.freeze({
      id: 'lower_cabinet_door_left',
      label: '底层暗柜左木门',
      kind: 'hinge_reference',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([wx(10), wy(17), wz(35)]),
      note: '静态单网格宿主，双门铁合页开合参数供后续多部件拆分参考。',
    }),
    Object.freeze({
      id: 'lower_cabinet_door_right',
      label: '底层暗柜右木门',
      kind: 'hinge_reference',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([wx(80), wy(17), wz(35)]),
      note: '静态单网格宿主，双门铁合页开合参数供后续多部件拆分参考。',
    }),
  ]),
  kineticMetadata: Object.freeze({
    staticSingleMesh: true,
    convertibleParts: Object.freeze(['lower_cabinet_door_left', 'lower_cabinet_door_right']),
  }),
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 6,
    storageSlotCapacity: 4,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
});

const CURIO_DISPLAY_TAGS = Object.freeze([
  'curio',
  'trinket',
  'ceramic_vessel',
  'potion_bottle',
  'book',
  'scroll',
  'small_box',
  'instrument',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'curio_bay_lower_left',
      kind: 'display',
      socket: 'socket_browse_left',
      at: Object.freeze([wx(29), DECK_TOP_Y, wz(21)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: CURIO_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.54, 0.4, 0.36]),
    }),
    Object.freeze({
      id: 'curio_bay_lower_right',
      kind: 'display',
      socket: 'socket_browse_right',
      at: Object.freeze([wx(65), DECK_TOP_Y, wz(21)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: CURIO_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.44, 0.28, 0.36]),
    }),
    Object.freeze({
      id: 'curio_bay_mid_left',
      kind: 'display',
      socket: 'socket_browse_left',
      at: Object.freeze([wx(29), wy(58), wz(21)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: CURIO_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.54, 0.4, 0.36]),
    }),
    Object.freeze({
      id: 'curio_bay_mid_right',
      kind: 'display',
      socket: 'socket_browse_right',
      at: Object.freeze([wx(64), wy(50), wz(21)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: CURIO_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.46, 0.44, 0.36]),
    }),
    Object.freeze({
      id: 'curio_bay_upper_left',
      kind: 'display',
      socket: 'socket_browse_left',
      at: Object.freeze([wx(26), wy(86), wz(21)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: CURIO_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.46, 0.44, 0.36]),
    }),
    Object.freeze({
      id: 'curio_bay_upper_right',
      kind: 'display',
      socket: 'socket_browse_right',
      at: Object.freeze([wx(60), wy(80), wz(21)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: CURIO_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.56, 0.34, 0.36]),
    }),
    Object.freeze({
      id: 'top_gallery_surface',
      kind: 'surface',
      socket: 'socket_browse_front',
      at: Object.freeze([wx(45), wy(104), wz(21)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: CURIO_DISPLAY_TAGS,
      clearanceM: Object.freeze([0.62, 0.22, 0.34]),
    }),
    Object.freeze({
      id: 'base_cabinet_left',
      kind: 'storage',
      socket: 'socket_browse_left',
      at: Object.freeze([wx(27), wy(17), wz(21)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 2,
      accepts: Object.freeze([
        'curio',
        'trinket',
        'book',
        'scroll',
        'small_box',
        'ceramic_vessel',
      ]),
    }),
    Object.freeze({
      id: 'base_cabinet_right',
      kind: 'storage',
      socket: 'socket_browse_right',
      at: Object.freeze([wx(63), wy(17), wz(21)]),
      rotation: Object.freeze([0, 0, 0, 1]),
      slots: 2,
      accepts: Object.freeze([
        'curio',
        'trinket',
        'book',
        'scroll',
        'small_box',
        'ceramic_vessel',
      ]),
    }),
  ]),
});

/**
 * Stamps a pair of decorative brass corner brackets beneath a horizontal shelf joint.
 */
function stampShelfBrackets(g, xLeft, xRight, yBelow) {
  for (const [bx, dir] of [
    [xLeft, 1],
    [xRight - 1, -1],
  ]) {
    for (const bz of [10, 32]) {
      g.box(bx, yBelow - 3, bz, bx + 1, yBelow, bz + 2, P.brassDark, 'forged_metal');
      g.box(
        dir > 0 ? bx : bx - 3,
        yBelow - 1,
        bz,
        dir > 0 ? bx + 4 : bx + 1,
        yBelow,
        bz + 2,
        P.brass,
        'forged_metal'
      );
    }
  }
}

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

  // 1. Lower hardwood plinth & twin-door cabinet base flush on Y = 0 (y=0..30)
  g.box(5, 0, 6, 85, 6, 36, P.rosewoodDark, 'timber');
  // Carve recessed front toe-kick cleanly with g.clear (never colorHex = 0)
  for (let x = 11; x < 79; x++) {
    for (let y = 0; y < 3; y++) {
      for (let z = 33; z < 36; z++) {
        g.clear(x, y, z);
      }
    }
  }
  // Brass corner kick guards
  for (const bx of [5, 82]) {
    g.box(bx, 0, 33, bx + 3, 4, 36, P.brassDark, 'forged_metal');
    g.box(bx, 0, 6, bx + 3, 4, 9, P.brassDark, 'forged_metal');
  }

  // Enclosed lower cabinet body (y=6..28)
  g.box(6, 6, 7, 84, 28, 35, P.rosewoodMain, 'timber');
  // Twin recessed-panel cabinet doors on front face (z=34..36)
  for (const [x0, x1, hingeX, pullX] of [
    [10, 44, 10, 40],
    [46, 80, 75, 48],
  ]) {
    g.box(x0, 8, 34, x1, 26, 36, P.rosewoodWarm, 'timber');
    // Recessed inner door panel
    for (let x = x0 + 3; x < x1 - 3; x++) {
      for (let y = 11; y < 23; y++) {
        g.clear(x, y, 35);
        g.set(x, y, 34, P.shelfInlay, 'timber');
      }
    }
    // Forged-iron strap hinges
    g.box(hingeX, 11, 35, hingeX + 5, 13, 37, P.forgedIron, 'forged_metal');
    g.box(hingeX, 21, 35, hingeX + 5, 23, 37, P.forgedIron, 'forged_metal');
    // Brass circular door pull plate
    g.box(pullX, 15, 35, pullX + 2, 19, 37, P.brass, 'forged_metal');
  }

  // Molded cabinet deck top (y=28..30, surfaceTopY=0.48m)
  g.box(4, 28, 5, 86, 30, 37, P.rosewoodDark, 'timber');
  g.box(5, 29, 6, 85, 30, 36, P.rosewoodWarm, 'timber');

  // 2. Fluted vertical corner pilasters with brass base/capital collars (y=30..118)
  for (const px of [6, 80]) {
    for (const pz of [7, 31]) {
      g.box(px, 30, pz, px + 4, 118, pz + 4, P.rosewoodDark, 'timber');
      // Fluted face accent
      const fz = pz === 31 ? pz + 3 : pz;
      g.box(px + 1, 34, fz, px + 3, 114, fz + 1, P.rosewoodLight, 'timber');
      // Brass collar rings at bottom, middle, and top
      g.box(px, 30, pz, px + 4, 33, pz + 4, P.brassDark, 'forged_metal');
      g.box(px, 73, pz, px + 4, 75, pz + 4, P.brassDark, 'forged_metal');
      g.box(px, 115, pz, px + 4, 118, pz + 4, P.brass, 'forged_metal');
    }
    // Open side fretwork rails between front & rear pilasters
    for (const sy of [48, 74, 100]) {
      g.box(px + 1, sy, 11, px + 3, sy + 2, 31, P.rosewoodMain, 'timber');
    }
    g.box(px + 1, 30, 20, px + 3, 118, 22, P.rosewoodMain, 'timber');
  }

  // 3. Open geometric latticework hardwood backing (z=7..9, y=30..116, real air gaps)
  for (let x = 14; x <= 76; x += 12) {
    g.box(x, 30, 7, x + 2, 116, 9, P.rosewoodDark, 'timber');
  }
  for (let y = 38; y <= 112; y += 14) {
    g.box(10, y, 7, 80, y + 2, 9, P.rosewoodDark, 'timber');
  }
  // Small brass diamond bosses at lattice intersections
  for (let x = 14; x <= 76; x += 12) {
    for (let y = 38; y <= 112; y += 28) {
      g.box(x, y, 8, x + 2, y + 2, 10, P.brassDark, 'forged_metal');
    }
  }

  // 4. Asymmetric staggered tiered recessed display shelves & vertical divider stiles (100% empty!)
  // Lower central offset divider (x=48..50, y=30..58)
  g.box(48, 30, 9, 50, 58, 33, P.rosewoodMain, 'timber');
  // Mid-right lower shelf (x=48..80, y=48..50)
  g.box(48, 48, 9, 80, 50, 34, P.rosewoodWarm, 'timber');
  g.box(48, 48, 33, 80, 50, 35, P.rosewoodDark, 'timber');
  stampShelfBrackets(g, 50, 80, 48);

  // Mid-left shelf (x=10..50, y=56..58)
  g.box(10, 56, 9, 50, 58, 34, P.rosewoodWarm, 'timber');
  g.box(10, 56, 33, 50, 58, 35, P.rosewoodDark, 'timber');
  stampShelfBrackets(g, 10, 48, 56);

  // Mid-upper offset divider (x=40..42, y=58..104)
  g.box(40, 58, 9, 42, 104, 33, P.rosewoodMain, 'timber');
  // Upper-right shelf (x=40..80, y=78..80)
  g.box(40, 78, 9, 80, 80, 34, P.rosewoodWarm, 'timber');
  g.box(40, 78, 33, 80, 80, 35, P.rosewoodDark, 'timber');
  stampShelfBrackets(g, 42, 80, 78);

  // Upper-left shelf (x=10..42, y=84..86)
  g.box(10, 84, 9, 42, 86, 34, P.rosewoodWarm, 'timber');
  g.box(10, 84, 33, 42, 86, 35, P.rosewoodDark, 'timber');
  stampShelfBrackets(g, 10, 40, 84);

  // Top gallery shelf & flanking short vertical stiles (x=24..66, y=102..104)
  g.box(24, 86, 9, 26, 104, 33, P.rosewoodMain, 'timber');
  g.box(64, 80, 9, 66, 104, 33, P.rosewoodMain, 'timber');
  g.box(24, 102, 9, 66, 104, 34, P.rosewoodWarm, 'timber');
  g.box(24, 102, 33, 66, 104, 35, P.rosewoodDark, 'timber');
  stampShelfBrackets(g, 26, 64, 102);

  // 5. Carved key-fret valance apron & multi-stepped overhanging crown cornice (y=114..125)
  g.box(10, 116, 32, 80, 118, 35, P.rosewoodMain, 'timber');
  // Fretwork valance drops along the front frieze
  for (let fx = 12; fx <= 74; fx += 6) {
    g.box(fx, 113, 33, fx + 3, 116, 35, P.rosewoodLight, 'timber');
  }
  // Multi-stepped overhanging cornice molding
  g.box(5, 118, 6, 85, 120, 36, P.rosewoodDark, 'timber');
  // Carved dentil molding blocks
  for (let dx = 5; dx <= 83; dx += 4) {
    g.box(dx, 120, 35, dx + 2, 122, 37, P.rosewoodLight, 'timber');
  }
  g.box(4, 120, 5, 86, 122, 36, P.rosewoodMain, 'timber');
  g.box(2, 122, 4, 88, 125, 38, P.rosewoodDark, 'timber');
  // Brass crown frieze inlay strip & corner corner-caps
  g.box(4, 123, 37, 86, 124, 38, P.brass, 'forged_metal');
  for (const cx of [2, 86]) {
    g.box(cx, 122, 36, cx + 2, 125, 38, P.brassDark, 'forged_metal');
  }

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(buildId, g, effectiveCtx, {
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
