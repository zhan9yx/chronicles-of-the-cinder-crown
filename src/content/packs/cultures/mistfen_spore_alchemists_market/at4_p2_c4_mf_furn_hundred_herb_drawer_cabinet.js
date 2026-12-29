/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/at4_p2_c4_mf_furn_hundred_herb_drawer_cabinet.js
 * Phase 2 (S2_PHASE2) Wave P2A11 Seat 1 Standalone Atomic Furnishing Module:
 * `c4_mf_furn_hundred_herb_drawer_cabinet` - 雾沼孢子炼金师百草药抽屉柜 (Mistfen Hundred-Herb Drawer Cabinet).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: Mistfen Spore Alchemists' Market deep moss-timber and
 *     oxidized-bronze apothecary cabinet with anti-damp stone-and-timber plinth flush on Y = 0,
 *     lower bulk-storage cabinet with flanking doors and a genuinely hollowed (`g.clearBox(...)`)
 *     central two-tier cubby, wide empty waist-height dispensing and herb-cutting counter
 *     (`surfaceTopY = 0.864m`), upper 60-drawer hundred-herb matrix with bronze pull rings and
 *     blank label slots, and a carved mistfen mushroom-cap crown cornice with bronze shop plaque.
 *  2. Strictly zero baked pickupable goods or tools (no baked potion vials, spore jars, mortar
 *     and pestle, scales, dried herb bundles, or ledgers); all botanical reagent storage,
 *     dispensing counter staging, cubby display, and plaque reading bind dynamically via
 *     `atomicSpec` (`storage`, `surface`, `display`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'apothecary_herb_cabinet'`
 *     with `slots === 24`, single-mesh discipline (zero `articulations`, zero `socket.part`,
 *     zero `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y
 *     === 0`, `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_mf_furn_hundred_herb_drawer_cabinet';

const VS = 0.018; // 18mm moss-timber joinery, 60-drawer apothecary matrix & oxidized bronze rings
const DIM_X = 104; // 1.872m width
const DIM_Y = 106; // 1.908m height including mushroom-cap cornice & bronze shop plaque
const DIM_Z = 42; // 0.756m depth (lower counter projects forward of upper drawer bank)

const CX = 52;
const COUNTER_TOP_GY = 48;
const SURFACE_TOP_Y = +(COUNTER_TOP_GY * VS).toFixed(4); // 0.864m wide empty herb-dispensing counter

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
    partKey: 'hundred_herb_drawer_matrix',
    motionKind: 'slide_z',
    note: 'Sixty apothecary herb drawers with bronze pull rings and blank label slots; static host mesh in Phase 2.',
  }),
  Object.freeze({
    partKey: 'lower_bulk_cabinet_doors',
    motionKind: 'hinge_y',
    note: 'Flanking West and East lower storage doors with oxidized-bronze strap hinges.',
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '雾沼孢子炼金师百草药抽屉柜',
  nameEn: 'Mistfen Moss-Timber Hundred-Herb Apothecary Drawer Cabinet',
  lore: '雾沼炼金师市集特有的深绿苔木与氧化青铜百子药柜，防潮石木底座稳贴地面，下层设对开储物柜与空置中格，腰部伸出宽厚空置配药切药台面，上层密排青铜拉环百草药抽屉矩阵，顶饰菌伞雕花冠檐与药铺铜牌。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'counter',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 1,
  heightM: 1.89,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'cultures',
    'mistfen_spore_alchemists_market',
    'counter',
    'apothecary',
    'herb_drawer_cabinet',
    'atomic_host',
    'p2a11',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'apothecary_herb_cabinet',
    slots: 24,
    capacityKg: 80,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_cabinet_front',
      role: 'apothecary_cabinet_front',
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
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(30),
      hx: +(44 * VS).toFixed(4),
      hz: +(8 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'storage_hundred_herb_drawers',
      kind: 'storage',
      socket: 'sock_cabinet_front',
      at: Object.freeze([toLocalX(CX), toLocalY(72), toLocalZ(21)]),
      accepts: Object.freeze([
        'dried_herb',
        'mushroom_spore',
        'alchemical_reagent',
        'botanical_root',
        'potion_vial',
        'seed_packet',
      ]),
      slots: 24,
    }),
    Object.freeze({
      id: 'surface_dispensing_desk_west',
      kind: 'surface',
      socket: 'sock_cabinet_front',
      at: Object.freeze([toLocalX(26), SURFACE_TOP_Y, toLocalZ(30)]),
      accepts: Object.freeze([
        'mortar_pestle',
        'apothecary_scale',
        'potion_vial',
        'spore_jar',
        'herb_bundle',
        'ledger_book',
      ]),
      clearanceM: Object.freeze([0.56, 0.44, 0.32]),
    }),
    Object.freeze({
      id: 'surface_dispensing_desk_center',
      kind: 'surface',
      socket: 'sock_cabinet_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(30)]),
      accepts: Object.freeze([
        'mortar_pestle',
        'apothecary_scale',
        'potion_vial',
        'spore_jar',
        'herb_bundle',
        'cutting_knife',
      ]),
      clearanceM: Object.freeze([0.56, 0.44, 0.32]),
    }),
    Object.freeze({
      id: 'surface_dispensing_desk_east',
      kind: 'surface',
      socket: 'sock_cabinet_front',
      at: Object.freeze([toLocalX(78), SURFACE_TOP_Y, toLocalZ(30)]),
      accepts: Object.freeze([
        'mortar_pestle',
        'apothecary_scale',
        'potion_vial',
        'spore_jar',
        'herb_bundle',
        'ledger_book',
      ]),
      clearanceM: Object.freeze([0.56, 0.44, 0.32]),
    }),
    Object.freeze({
      id: 'display_lower_cubby_shelf',
      kind: 'display',
      socket: 'sock_cabinet_front',
      at: Object.freeze([toLocalX(CX), toLocalY(26), toLocalZ(28)]),
      accepts: Object.freeze([
        'spore_jar',
        'herb_basket',
        'potion_vial',
        'reagent_tin',
        'dried_herb',
        'apothecary_jar',
        'jar',
        'herb_bundle',
        'herb',
        'potion_bottle',
      ]),
      clearanceM: Object.freeze([0.46, 0.26, 0.32]),
    }),
    Object.freeze({
      id: 'text_apothecary_plaque',
      kind: 'text',
      socket: 'sock_cabinet_front',
      at: Object.freeze([toLocalX(CX), toLocalY(101), toLocalZ(24)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    stoneDark: paint('ashlar', 0x38423c),
    stoneMoss: paint('ashlar', 0x4c5c52),
    mossWoodMain: paint('timber', 0x3b4d3c),
    mossWoodLight: paint('timber', 0x526950),
    mossWoodDark: paint('timber', 0x263327),
    camphorDrawer: paint('timber', 0x6b563c),
    camphorLight: paint('timber', 0x856d4e),
    bronzePatina: paint('metal', 0x4a7866),
    bronzeAged: paint('metal', 0x7c6942),
    bronzeBright: paint('metal', 0xb89c5a),
    labelBlank: paint('glaze', 0xd9cfb8),
    slatePad: paint('ashlar', 0x2f3835),
  };

  // 1. Anti-damp swamp-stone & moss-timber base plinth flush on Y = 0
  g.box(4, 0, 4, 100, 4, 38, pal.stoneDark, 'ashlar');
  g.box(5, 1, 5, 99, 4, 37, pal.stoneMoss, 'ashlar');
  g.box(4, 4, 4, 100, 7, 38, pal.mossWoodDark, 'timber');
  // Oxidized verdigris-bronze front corner kick guards
  g.box(4, 1, 36, 9, 5, 39, pal.bronzePatina, 'metal');
  g.box(95, 1, 36, 100, 5, 39, pal.bronzePatina, 'metal');

  // 2. Lower deep bulk-storage cabinet (gy = 7..45) with flanking doors & hollowed central cubby
  g.box(5, 7, 5, 99, 45, 36, pal.mossWoodMain, 'timber');
  // Flanking West & East recessed cabinet doors (gx = 9..34 and gx = 70..95)
  for (const [dx0, dx1, isWest] of [[9, 34, true], [70, 95, false]]) {
    g.box(dx0, 10, 35, dx1, 41, 37, pal.mossWoodDark, 'timber');
    g.box(dx0 + 2, 12, 36, dx1 - 2, 39, 37, pal.mossWoodLight, 'timber');
    // Oxidized-bronze strap hinges on outer stile
    const hx = isWest ? dx0 : dx1 - 4;
    for (const hy of [14, 34]) {
      g.box(hx, hy, 36, hx + 4, hy + 2, 38, pal.bronzePatina, 'metal');
      g.set(hx + 2, hy, 37, pal.bronzeBright, 'metal');
    }
    // Aged-bronze ring pull near inner stile
    const px = isWest ? dx1 - 4 : dx0 + 3;
    g.box(px, 24, 36, px + 2, 27, 38, pal.bronzeAged, 'metal');
    g.set(px, 25, 37, pal.bronzeBright, 'metal');
  }
  // Central genuinely hollowed two-tier empty bulk cubby (gx = 38..66, gy = 10..41)
  g.clearBox(38, 10, 16, 66, 41, 37);
  g.box(38, 9, 16, 66, 11, 36, pal.camphorDrawer, 'timber');
  g.box(38, 24, 16, 66, 26, 35, pal.camphorLight, 'timber');

  // 3. Wide thick empty waist-height dispensing & herb-cutting counter (`SURFACE_TOP_Y = 0.864m`)
  g.box(3, 45, 4, 101, 48, 39, pal.mossWoodDark, 'timber');
  g.box(4, 46, 5, 100, 48, 38, pal.mossWoodLight, 'timber');
  g.box(5, 47, 6, 99, 48, 37, pal.camphorDrawer, 'timber');
  // Flush inlaid dark-slate cutting pad centered on empty prep surface
  g.box(34, 47, 23, 70, 48, 35, pal.bronzeAged, 'metal');
  g.box(35, 47, 24, 69, 48, 34, pal.slatePad, 'ashlar');
  // Oxidized-bronze corner rim caps on counter front corners
  g.box(3, 45, 37, 7, 48, 39, pal.bronzePatina, 'metal');
  g.box(97, 45, 37, 101, 48, 39, pal.bronzePatina, 'metal');

  // 4. Upper dense 60-drawer hundred-herb apothecary matrix (gy = 48..94, stepped back gz = 5..21)
  g.box(6, 48, 5, 98, 94, 21, pal.mossWoodDark, 'timber');
  // Flanking vertical moss-wood pilasters with bronze fungal-vine strips
  for (const px0 of [6, 93]) {
    g.box(px0, 48, 5, px0 + 5, 94, 22, pal.mossWoodMain, 'timber');
    for (let gy = 52; gy <= 90; gy += 6) {
      g.box(px0 + 1, gy, 21, px0 + 4, gy + 2, 23, pal.bronzePatina, 'metal');
      g.set(px0 + 2, gy + 1, 22, pal.bronzeBright, 'metal');
    }
  }

  // 6 rows x 10 columns of distinct apothecary herb drawers with blank label slots & bronze pull rings
  for (let row = 0; row < 6; row += 1) {
    const dy0 = 50 + row * 7;
    for (let col = 0; col < 10; col += 1) {
      const dx0 = 12 + col * 8;
      const woodCol = (row + col) % 2 === 0 ? pal.camphorDrawer : pal.camphorLight;
      // Recessed drawer front face (6x5 voxels)
      g.box(dx0, dy0, 20, dx0 + 7, dy0 + 6, 22, woodCol, 'timber');
      // Blank ivory label slot along upper strip of each drawer
      g.box(dx0 + 1, dy0 + 4, 21, dx0 + 6, dy0 + 5, 22, pal.labelBlank, 'glaze');
      // Tiny oxidized-bronze pull ring below label slot
      g.box(dx0 + 3, dy0 + 1, 21, dx0 + 4, dy0 + 3, 23, pal.bronzeAged, 'metal');
      g.set(dx0 + 3, dy0 + 2, 22, pal.bronzeBright, 'metal');
    }
  }

  // 5. Top Mistfen mushroom-cap carved crown cornice & bronze apothecary shop plaque (gy = 94..105)
  g.box(4, 94, 4, 100, 99, 24, pal.mossWoodDark, 'timber');
  g.box(5, 95, 5, 99, 98, 23, pal.mossWoodLight, 'timber');
  g.box(4, 98, 4, 100, 99, 24, pal.bronzePatina, 'metal');

  // Rhythmic carved mistfen mushroom-cap reliefs along the front cornice fascia
  for (let mx = 10; mx <= 94; mx += 12) {
    if (mx >= 34 && mx <= 70) continue; // reserve center for bronze shop plaque
    g.box(mx - 2, 96, 23, mx + 3, 98, 25, pal.bronzePatina, 'metal');
    g.box(mx - 1, 98, 23, mx + 2, 99, 25, pal.bronzeBright, 'metal');
    g.set(mx, 95, 24, pal.bronzeAged, 'metal');
  }

  // Twin corner carved fungal-dome finials atop cornice ends
  for (const fx of [8, 95]) {
    g.box(fx - 1, 99, 19, fx + 2, 102, 22, pal.bronzeAged, 'metal');
    g.box(fx - 2, 101, 18, fx + 3, 103, 23, pal.bronzePatina, 'metal');
    g.box(fx - 1, 103, 19, fx + 2, 104, 22, pal.bronzeBright, 'metal');
  }

  // Centered curved bronze Apothecary Shop Plaque (`text_apothecary_plaque` target)
  g.box(36, 97, 20, 68, 104, 24, pal.bronzePatina, 'metal');
  g.box(38, 98, 22, 66, 103, 24, pal.mossWoodDark, 'timber');
  // Raised gilded botanical-leaf & mortar emblem on plaque face
  g.box(42, 100, 23, 62, 102, 25, pal.bronzeBright, 'metal');
  g.box(49, 99, 23, 55, 103, 25, pal.bronzeAged, 'metal');
  g.box(50, 100, 24, 54, 102, 25, pal.bronzeBright, 'metal');
  // Small bronze crest cap atop plaque
  g.box(46, 104, 21, 58, 106, 23, pal.bronzeBright, 'metal');

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.24,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
