/**
 * @file src/content/packs/cultures/kingdom_morningstar/at4_p2_c3_ms_furn_royal_seal_oak_high_desk.js
 * Phase 2 (S2_PHASE2) Wave P2A10 Seat 2 — Atomic Host Remaster:
 * `c3_ms_furn_royal_seal_oak_high_desk` (晨星王国御印橡木高脚书案 / Royal Seal Carved Oak High Desk)
 *
 * Pure empty Kingdom of Morningstar royal-chancery carved standing oak high desk host:
 * - Four stepped carved oak plinth legs with brass toe-caps & solid brass footrest crossbar flush at Y = 0
 * - Front visitor-facing carved Morningstar eight-point gilded crest relief apron panel
 * - Scribe-side twin locked official document drawers with brass keyhole escutcheons & bail pulls
 * - Spacious empty standing writing desktop (Y = 0.976m) with flush inlaid sapphire blotter & side gallery rails
 * - Upper truly hollowed five-cubby empty chancery folio pigeonhole hutch & front royal brass plaque
 * - Strictly ZERO baked royal seals, wax sticks, decrees, quills, inkwells, or candlesticks
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_ms_furn_royal_seal_oak_high_desk';

const VOXEL_SIZE_METERS = 0.016;
const GRID_SX = 116;
const GRID_SY = 88;
const GRID_SZ = 62;
const DESK_TOP_Y = 0.976;

const P = Object.freeze({
  plinthDark: paint('timber', 0x342114),
  oakDark: paint('timber', 0x4f321e),
  oakMain: paint('timber', 0x6f482a),
  oakPolished: paint('timber', 0x8f613b),
  royalBlue: paint('silk', 0x1e3866),
  ironDark: paint('metal', 0x262930),
  brassDeep: paint('metal', 0x997024),
  brassBright: paint('metal', 0xdca940),
  plaqueBrass: paint('metal', 0xce9f3b),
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
  packId: 'pack_c3_culture_kingdom_morningstar',
  name: '晨星王国御印橡木高脚书案',
  nameEn: 'Royal Seal Carved Oak Chancery High Desk',
  lore: '晨星王国宫廷书记官专用的站立式雕花橡木高脚书案，四根阶梯雕花木脚配黄铜脚踏横档，前侧浮雕蓝底晨星金徽护板，中层设带锁孔与铜拉手的双格公文抽屉，上方设空置高脚书写案面、五格空置卷宗架与王室铜铭牌。',
  familyId: 'c3_ms_family_chancery_furnishings',
  variantId: 'royal_seal_oak_high_desk',
  appearanceSignature: 'empty_morningstar_carved_oak_high_desk_footrest_folio_pigeonholes',
  rarityTier: 2,
  sculptArchetype: 'royal_seal_oak_high_desk',
  functionalSlotType: 'counter',
  footprintW: 3,
  footprintD: 1,
  purchaseCostGp: 136,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  grid: Object.freeze({ sx: GRID_SX, sy: GRID_SY, sz: GRID_SZ }),
  defaultPolityId: 'kingdom_morningstar',
  interactionActionId: 'petition_counter',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 4,
    displaySlotCapacity: 2,
    storageSlotCapacity: 14,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  tags: Object.freeze(['culture', 'morningstar', 'furnishing', 'counter', 'kingdom_morningstar', 'atomic_host']),
});

const articulationMetadata = Object.freeze([
  Object.freeze({
    id: 'chancery_drawer_left',
    label: 'Left Locked Official Document Drawer',
    motion: 'slide',
    axis: Object.freeze([0, 0, -1]),
    distanceM: 0.34,
  }),
  Object.freeze({
    id: 'chancery_drawer_right',
    label: 'Right Locked Official Document Drawer',
    motion: 'slide',
    axis: Object.freeze([0, 0, -1]),
    distanceM: 0.34,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'chancery_high_desk',
  functionalSlotType: 'counter',
  footprintW: 3,
  footprintD: 1,
  surfaceTopY: DESK_TOP_Y,
  storageProfile: Object.freeze({
    slots: 14,
    kind: 'chancery_high_desk',
  }),
  articulationMetadata,
  interactionSockets: Object.freeze([
    makeSocket('patron_front', 'petition_counter', [0, 0, 0.94], [0, 0, 0.66], [0, 0, 1.04], Math.PI),
    makeSocket('scribe_rear', 'draft_chancery_decree', [0, 0, -0.92], [0, 0, -0.64], [0, 0, -1.02], 0),
    makeSocket('royal_plaque_face', 'read_text', [0, 0, 0.88], [0, 0, 0.62], [0, 0, 0.96], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_royal_scribe',
      kind: 'station',
      domain: 'chancery',
      socket: 'scribe_rear',
      at: Object.freeze([0, 0, -0.58]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'surface_writing_blotter',
      kind: 'surface',
      socket: 'scribe_rear',
      at: Object.freeze([0, DESK_TOP_Y, -0.08]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['parchment_decree', 'royal_seal', 'wax_seal_kit', 'inkwell', 'quill_pen', 'ledger_book', 'parchment_sheet', 'scroll', 'wax_seal', 'wax_stamp_kit']),
      clearanceM: Object.freeze([0.96, 0.36, 0.42]),
    }),
    Object.freeze({
      id: 'surface_side_lamp_spot',
      kind: 'surface',
      socket: 'scribe_rear',
      at: Object.freeze([0.64, DESK_TOP_Y, -0.06]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['candlestick', 'lantern_small', 'inkwell', 'hourglass', 'bell_desk', 'candle', 'lantern']),
      clearanceM: Object.freeze([0.28, 0.48, 0.36]),
    }),
    Object.freeze({
      id: 'display_hutch_crown',
      kind: 'display',
      socket: 'patron_front',
      at: Object.freeze([0, 1.328, 0.24]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['royal_seal', 'banner_mini', 'scroll_case', 'candlestick', 'curio_item', 'scroll', 'candle', 'crown']),
      clearanceM: Object.freeze([1.3, 0.36, 0.22]),
    }),
    Object.freeze({
      id: 'display_left_wing',
      kind: 'display',
      socket: 'scribe_rear',
      at: Object.freeze([-0.64, DESK_TOP_Y, -0.06]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['royal_seal', 'wax_seal_kit', 'scroll_case', 'book_tome', 'signet', 'wax_seal', 'scroll']),
      clearanceM: Object.freeze([0.28, 0.36, 0.36]),
    }),
    Object.freeze({
      id: 'storage_drawer_left',
      kind: 'storage',
      socket: 'scribe_rear',
      at: Object.freeze([-0.34, 0.78, -0.26]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['parchment_decree', 'royal_seal', 'wax_seal_kit', 'ledger_book', 'sealed_letter']),
      slots: 4,
    }),
    Object.freeze({
      id: 'storage_drawer_right',
      kind: 'storage',
      socket: 'scribe_rear',
      at: Object.freeze([0.34, 0.78, -0.26]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['parchment_decree', 'royal_seal', 'wax_seal_kit', 'ledger_book', 'sealed_letter']),
      slots: 4,
    }),
    Object.freeze({
      id: 'storage_folio_pigeonholes',
      kind: 'storage',
      socket: 'scribe_rear',
      at: Object.freeze([0, 1.14, 0.22]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['parchment_decree', 'scroll_tube', 'folio_binder', 'sealed_letter']),
      slots: 6,
    }),
    Object.freeze({
      id: 'text_royal_plaque',
      kind: 'text',
      socket: 'royal_plaque_face',
      at: Object.freeze([0, 1.2, 0.384]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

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

  // 1. Four stepped carved oak plinth legs with brass toe-caps flush at Y = 0 (y = 0..56)
  const legCoords = [
    [9, 9],
    [99, 9],
    [9, 44],
    [99, 44],
  ];
  for (const [lx, lz] of legCoords) {
    // Stepped lion-paw plinth shoe flush at y = 0..4
    g.box(lx - 1, 0, lz - 1, lx + 8, 2, lz + 8, P.plinthDark, 'timber');
    g.box(lx, 3, lz, lx + 7, 6, lz + 7, P.oakDark, 'timber');
    // Brass foot scuff collar
    g.box(lx - 1, 2, lz - 1, lx + 8, 2, lz + 8, P.brassDeep, 'brass');
    // Turned/fluted sturdy leg column rising to desktop apron (y = 7..56)
    g.box(lx + 1, 7, lz + 1, lx + 6, 56, lz + 6, P.oakMain, 'timber');
    // Carved ankle & knee turnings
    g.box(lx, 12, lz, lx + 7, 15, lz + 7, P.oakDark, 'timber');
    g.box(lx, 38, lz, lx + 7, 41, lz + 7, P.oakDark, 'timber');
    if (isHighDetail) {
      g.clearBox(lx + 1, 17, lz + 1, lx + 1, 36, lz + 1);
      g.clearBox(lx + 6, 17, lz + 1, lx + 6, 36, lz + 1);
      g.clearBox(lx + 1, 17, lz + 6, lx + 1, 36, lz + 6);
      g.clearBox(lx + 6, 17, lz + 6, lx + 6, 36, lz + 6);
    }
  }

  // Lower side stretcher rails & scribe-side solid brass footrest crossbar (y = 11..13)
  g.box(11, 10, 16, 15, 14, 44, P.oakDark, 'timber');
  g.box(101, 10, 16, 105, 14, 44, P.oakDark, 'timber');
  // Visitor-side lower wooden stretcher rail (z = 46..49)
  g.box(16, 10, 46, 100, 14, 49, P.oakDark, 'timber');
  // Scribe-side (-Z) solid brass standing footrest crossbar (z = 12..14, y = 11..13)
  g.box(16, 11, 12, 100, 13, 14, P.brassBright, 'brass');
  // Brass footrest mounting collars & center floor support strut
  g.box(16, 10, 11, 19, 14, 15, P.brassDeep, 'brass');
  g.box(97, 10, 11, 100, 14, 15, P.brassDeep, 'brass');
  g.box(56, 0, 11, 60, 12, 15, P.plinthDark, 'timber');
  g.box(55, 10, 11, 61, 14, 15, P.brassDeep, 'brass');

  // 2. Side carved wainscot skirts & visitor-facing (+Z) Morningstar gilded crest apron panel (y = 18..55)
  g.box(11, 18, 15, 14, 55, 46, P.oakMain, 'timber');
  g.box(102, 18, 15, 105, 55, 46, P.oakMain, 'timber');
  // Visitor-facing front apron wall (z = 48..51)
  g.box(15, 18, 48, 101, 55, 51, P.oakDark, 'timber');
  // Raised carved oak coffer frame surrounding Morningstar crest panel
  g.box(21, 21, 51, 95, 51, 52, P.oakPolished, 'timber');
  g.clearBox(24, 24, 51, 92, 48, 52);
  // Royal sapphire-blue recessed crest field
  g.box(24, 24, 50, 92, 48, 51, P.royalBlue, 'silk');
  // Sculpted eight-point gilded Morningstar emblem in center of front apron
  const cx = 58;
  const cy = 36;
  g.box(cx - 10, cy - 1, 52, cx + 10, cy + 1, 52, P.brassBright, 'brass');
  g.box(cx - 1, cy - 9, 52, cx + 1, cy + 9, 52, P.brassBright, 'brass');
  g.box(cx - 4, cy - 4, 52, cx + 4, cy + 4, 53, P.brassBright, 'brass');
  if (isHighDetail) {
    // Four diagonal star rays & brass corner flourishes
    for (let d = 2; d <= 6; d += 1) {
      g.set(cx + d, cy + d, 52, P.brassBright, 'brass');
      g.set(cx - d, cy + d, 52, P.brassBright, 'brass');
      g.set(cx + d, cy - d, 52, P.brassBright, 'brass');
      g.set(cx - d, cy - d, 52, P.brassBright, 'brass');
    }
    g.box(25, 25, 52, 28, 28, 52, P.brassDeep, 'brass');
    g.box(88, 25, 52, 91, 28, 52, P.brassDeep, 'brass');
    g.box(25, 44, 52, 28, 47, 52, P.brassDeep, 'brass');
    g.box(88, 44, 52, 91, 47, 52, P.brassDeep, 'brass');
  }

  // 3. Mid-tier scribe-side (-Z) twin locked official document drawers (y = 43..55, z = 11..48)
  g.box(15, 42, 12, 101, 55, 48, P.oakMain, 'timber');
  for (const [dx0, dx1] of [
    [18, 55],
    [61, 98],
  ]) {
    g.box(dx0, 44, 11, dx1, 54, 12, P.oakDark, 'timber');
    const dMid = Math.round((dx0 + dx1) / 2);
    // Bowed brass bail pull handle & keyhole escutcheon
    g.box(dMid - 5, 48, 10, dMid + 5, 50, 11, P.brassBright, 'brass');
    g.clearBox(dMid - 3, 48, 10, dMid + 3, 49, 10);
    g.box(dMid - 1, 52, 10, dMid + 1, 53, 11, P.brassDeep, 'brass');
    if (isHighDetail) {
      g.set(dMid, 52, 10, P.ironDark, 'iron');
    }
  }

  // 4. Wide empty standing oak writing desktop (x = 6..110, y = 56..60, top = 0.976m, z = 8..54)
  g.box(6, 56, 8, 110, 60, 54, P.oakPolished, 'timber');
  g.box(7, 55, 9, 109, 55, 53, P.oakDark, 'timber');
  // Flush inlaid sapphire-blue leather writing blotter mat (strictly empty!)
  g.box(24, 60, 13, 92, 60, 37, P.royalBlue, 'silk');
  if (isHighDetail) {
    // Gilded brass inlay border framing the empty blotter mat
    g.box(23, 60, 12, 93, 60, 12, P.brassDeep, 'brass');
    g.box(23, 60, 38, 93, 60, 38, P.brassDeep, 'brass');
    g.box(23, 60, 12, 23, 60, 38, P.brassDeep, 'brass');
    g.box(93, 60, 12, 93, 60, 38, P.brassDeep, 'brass');
    // Chamfered underside bullnose on overhanging desktop edges
    g.clearBox(6, 56, 8, 110, 56, 8);
    g.clearBox(6, 56, 54, 110, 56, 54);
  }
  // Low side book-stop gallery rails on left & right desktop wings (y = 61..66)
  for (const gx of [7, 108]) {
    g.box(gx, 61, 11, gx + 1, 65, 51, P.oakDark, 'timber');
    g.box(gx, 66, 11, gx + 1, 66, 51, P.brassBright, 'brass');
  }

  // 5. Upper empty five-cubby chancery folio pigeonhole hutch (x = 12..104, y = 61..83, z = 40..53)
  g.box(12, 61, 40, 104, 82, 53, P.oakDark, 'timber');
  // Truly hollow out 5 crisp empty vertical folio cubbies opening toward the scribe (-Z)
  const cubbyWidth = 16;
  for (let i = 0; i < 5; i += 1) {
    const cx0 = 15 + i * 18;
    g.clearBox(cx0, 62, 40, cx0 + cubbyWidth - 1, 79, 50);
    // Mid-height shelf divider inside center cubby for small seal boxes/rolls
    if (i === 2) {
      g.box(cx0, 70, 41, cx0 + cubbyWidth - 1, 71, 50, P.oakPolished, 'timber');
    }
  }
  // Stepped carved crown top shelf on hutch (y = 80..83, top = 1.328m)
  g.box(10, 80, 39, 106, 82, 54, P.oakPolished, 'timber');
  if (isHighDetail) {
    // Low brass gallery rail along rear (+Z) crown edge
    for (const bx of [14, 36, 58, 80, 102]) {
      g.box(bx, 83, 52, bx + 1, 86, 53, P.brassDeep, 'brass');
    }
    g.box(14, 86, 52, 103, 86, 53, P.brassBright, 'brass');
  }

  // 6. Visitor-facing (+Z) Royal Chancery engraved brass nameplate plaque (x = 40..76, y = 71..79, z = 53..55)
  g.box(40, 71, 53, 76, 79, 54, P.ironDark, 'iron');
  g.box(42, 72, 54, 74, 78, 55, P.plaqueBrass, 'brass');
  if (isHighDetail) {
    g.set(41, 72, 54, P.brassBright, 'brass');
    g.set(75, 72, 54, P.brassBright, 'brass');
    g.set(41, 78, 54, P.brassBright, 'brass');
    g.set(75, 78, 54, P.brassBright, 'brass');
  }

  ctx.inspectGrid?.(g, 'root');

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
  handle.kineticMetadata = articulationMetadata;
  handle.groundOffsetY = 0;

  return handle;
}
