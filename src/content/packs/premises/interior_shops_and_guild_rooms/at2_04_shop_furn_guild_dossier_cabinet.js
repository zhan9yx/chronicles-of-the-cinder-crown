/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/at2_04_shop_furn_guild_dossier_cabinet.js
 * AT2-04 Seat 1 Standalone Atomic Furnishing Module:
 * `c8_shop_furn_guild_dossier_cabinet` - 公会档案卷宗格柜 (Guild Brass-Tag Dossier Cabinet).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: tall deep-walnut guild archive cabinet with riveted wrought-iron
 *     and brass corner reinforcement resting flush on Y = 0, full finished rear back-panel, lower
 *     locked double-door vault cupboard (`door_vault_lower`) flanked by twin brass-tagged filing
 *     drawer banks (`drawer_archive_bank`), mid-height pull-out consulting and writing desk leaf
 *     (`leaf_consulting_desk`) inlaid with dark green blotter trim, upper 3x4 = 12 deep hollow
 *     classification cubbies each fitted with a forged-brass label nameplate frame, and a stepped
 *     crown cornice bearing a gilded Guild Crest medallion.
 *  2. Strictly zero baked pickupable goods (no baked scrolls, parchment dossiers, wax seals,
 *     quill pens, or ink bottles); all files, books, and writing tools attach dynamically via
 *     `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 24`,
 *     flush floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and clean
 *     `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_guild_dossier_cabinet';

const VS = 0.017; // 17mm fine cabinetry grain
const DIM_X = 114; // 1.938m width
const DIM_Y = 130; // 2.21m height
const DIM_Z = 56; // 0.952m depth (including pull-out consulting leaf clearance)

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = +(49 * VS).toFixed(4); // 0.833m pull-out consulting writing leaf top

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'leaf_consulting_desk_slide',
    kind: 'pull_out_writing_leaf',
    node: 'leaf_consulting_desk',
    pivotMeters: [0.0, SURFACE_TOP_Y, toLocalZ(42)],
    axis: 'z',
    travelMeters: 0.24,
  }),
  Object.freeze({
    id: 'door_vault_lower_hinge',
    kind: 'double_leaf_locked_doors',
    node: 'door_vault_lower',
    pivotMeters: [0.0, toLocalY(26), toLocalZ(38)],
    axis: 'y',
    swingDeg: 105,
  }),
  Object.freeze({
    id: 'drawer_archive_bank_slide',
    kind: 'sliding_archive_drawers',
    node: 'drawer_archive_bank',
    pivotMeters: [toLocalX(24), toLocalY(26), toLocalZ(38)],
    axis: 'z',
    travelMeters: 0.28,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '公会档案卷宗格柜',
  nameEn: 'Guild Brass-Tag Dossier Cabinet',
  lore: '深胡桃木黄铜包角的高大公会档案卷宗格柜，上层设三列四行十二只带黄铜标签框的空置分类卷宗方格，中层配可抽拉式查阅书写木板，下层为带锁双开档案柜门与两侧分类抽屉，静待归档契约与卷宗。',
  category: 'furnishing',
  domain: 'premises',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 1,
  heightM: 2.159,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'premises',
    'furnishing',
    'guild_room',
    'storage_chest',
    'dossier_cabinet',
    'atomic_host',
    'at2_04',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 24,
    capacityKg: 72,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'leaf_consulting_desk',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.24]),
      pivot: Object.freeze([0.0, SURFACE_TOP_Y, toLocalZ(42)]),
    }),
    Object.freeze({
      node: 'door_vault_lower',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 105]),
      pivot: Object.freeze([0.0, toLocalY(26), toLocalZ(38)]),
    }),
    Object.freeze({
      node: 'drawer_archive_bank',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.28]),
      pivot: Object.freeze([toLocalX(24), toLocalY(26), toLocalZ(38)]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_search_dossiers_front',
      actionId: 'search_guild_dossiers',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.66 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.1 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_consulting_leaf_front',
      actionId: 'slide_consulting_leaf',
      part: 'leaf_consulting_desk',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.98 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.68 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.12 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_lower_vault_doors',
      actionId: 'open_archive_vault',
      part: 'door_vault_lower',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.98 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.68 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.12 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_side_archive_drawers',
      actionId: 'open_archive_drawers',
      part: 'drawer_archive_bank',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.56, y: 0.0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.56, y: 0.0, z: 0.66 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.56, y: 0.0, z: 1.1 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_guild_archiving',
      kind: 'station',
      socket: 'sock_search_dossiers_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, toLocalZ(44)]),
      domain: 'archiving',
    }),
    Object.freeze({
      id: 'text_guild_index_directory',
      kind: 'text',
      socket: 'sock_search_dossiers_front',
      at: Object.freeze([0.0, toLocalY(85), toLocalZ(39)]),
    }),
    Object.freeze({
      id: 'surface_consulting_writing_leaf',
      kind: 'surface',
      socket: 'sock_consulting_leaf_front',
      node: 'leaf_consulting_desk',
      at: Object.freeze([0.0, SURFACE_TOP_Y, toLocalZ(44)]),
      clearanceM: Object.freeze([1.36, 0.36, 0.32]),
      accepts: Object.freeze(['dossier_scroll', 'ledger_book', 'parchment_sheet', 'ink_bottle', 'wax_seal']),
    }),
    Object.freeze({
      id: 'display_upper_cubby_left',
      kind: 'display',
      socket: 'sock_search_dossiers_front',
      at: Object.freeze([toLocalX(24), toLocalY(84), toLocalZ(25)]),
      clearanceM: Object.freeze([0.46, 0.96, 0.42]),
      accepts: Object.freeze(['dossier_scroll', 'ledger_book', 'contract_folio', 'sealed_letter']),
    }),
    Object.freeze({
      id: 'display_upper_cubby_right',
      kind: 'display',
      socket: 'sock_search_dossiers_front',
      at: Object.freeze([toLocalX(89), toLocalY(84), toLocalZ(25)]),
      clearanceM: Object.freeze([0.46, 0.96, 0.42]),
      accepts: Object.freeze(['dossier_scroll', 'ledger_book', 'contract_folio', 'sealed_letter']),
    }),
    Object.freeze({
      id: 'storage_upper_cubbies',
      kind: 'storage',
      socket: 'sock_search_dossiers_front',
      at: Object.freeze([0.0, toLocalY(84), toLocalZ(25)]),
      slots: 12,
      accepts: Object.freeze(['dossier_scroll', 'ledger_book', 'contract_folio', 'sealed_letter', 'map_tube']),
    }),
    Object.freeze({
      id: 'storage_lower_vault',
      kind: 'storage',
      socket: 'sock_lower_vault_doors',
      node: 'door_vault_lower',
      at: Object.freeze([0.0, toLocalY(26), toLocalZ(25)]),
      slots: 8,
      accepts: Object.freeze(['dossier_scroll', 'ledger_book', 'guild_seal', 'strongbox_key', 'contract_folio']),
    }),
    Object.freeze({
      id: 'storage_side_drawers',
      kind: 'storage',
      socket: 'sock_side_archive_drawers',
      node: 'drawer_archive_bank',
      at: Object.freeze([toLocalX(24), toLocalY(26), toLocalZ(25)]),
      slots: 4,
      accepts: Object.freeze(['parchment_sheet', 'ink_bottle', 'wax_seal', 'quill_pen', 'sealed_letter']),
    }),
  ]),
});

function createPalette() {
  return {
    walnutDark: paint('timber', 0x3b281b),
    walnutMain: paint('timber', 0x5e402b),
    walnutLight: paint('timber', 0x875f41),
    blotterGreen: paint('timber', 0x2c523c),
    wroughtIron: paint('metal', 0x292d35),
    brassBright: paint('metal', 0xd9ab48),
    bronzeAged: paint('metal', 0x9c7634),
  };
}

function buildCabinetCarcassAndLowerVault(g, P) {
  // 1. Grounded Dark-Walnut Base Plinth resting flush on Y = 0 (x = 7..106, y = 0..7, z = 8..40)
  g.box(7, 0, 8, 106, 7, 40, P.walnutDark);
  // Brass corner foot guards resting flush on Y = 0
  for (const bx of [7, 103]) {
    g.box(bx, 0, 8, bx + 3, 5, 11, P.brassBright, MAT_METAL);
    g.box(bx, 0, 37, bx + 3, 5, 40, P.brassBright, MAT_METAL);
  }

  // 2. Full Solid Rear Back-Panel (z = 8..10, y = 7..119) & Outer Side Walls
  g.box(8, 7, 8, 105, 119, 10, P.walnutDark);
  g.box(8, 7, 10, 10, 119, 39, P.walnutDark); // West outer carcass wall
  g.box(103, 7, 10, 105, 119, 39, P.walnutDark); // East outer carcass wall

  // Riveted wrought-iron & brass vertical corner angle-guards along front & rear edges
  for (const ix of [7, 105]) {
    g.box(ix, 6, 8, ix + 1, 119, 10, P.wroughtIron, MAT_METAL);
    g.box(ix, 6, 38, ix + 1, 119, 40, P.wroughtIron, MAT_METAL);
    for (let ry = 14; ry <= 112; ry += 16) {
      g.box(ix, ry, 40, ix + 1, ry + 1, 40, P.brassBright, MAT_METAL);
    }
  }

  // Internal vertical column partitions (x = 38..40 and x = 73..75) dividing 3 full-height columns
  g.box(38, 7, 11, 40, 119, 38, P.walnutDark);
  g.box(73, 7, 11, 75, 119, 38, P.walnutDark);

  // 3. Lower Section (y = 8..44): Center Locked Double-Door Vault + Flanking 2-Tier Filing Drawers
  // Center locked double-leaf paneled cupboard doors (`door_vault_lower`, x = 41..72, y = 8..44)
  g.box(41, 8, 37, 56, 44, 39, P.walnutMain); // left door leaf
  g.box(57, 8, 37, 72, 44, 39, P.walnutMain); // right door leaf
  // Recessed beveled molding panels on each door leaf
  g.box(44, 12, 39, 53, 40, 39, P.walnutDark);
  g.box(60, 12, 39, 69, 40, 39, P.walnutDark);
  // Wrought-iron strap hinges & central brass keyhole lock escutcheon + twin door pulls
  for (const hy of [14, 36]) {
    g.box(41, hy, 40, 44, hy + 2, 40, P.wroughtIron, MAT_METAL);
    g.box(69, hy, 40, 72, hy + 2, 40, P.wroughtIron, MAT_METAL);
  }
  g.box(55, 23, 40, 58, 29, 41, P.brassBright, MAT_METAL); // brass lockplate
  g.box(53, 25, 40, 54, 27, 41, P.bronzeAged, MAT_METAL); // left door knob
  g.box(59, 25, 40, 60, 27, 41, P.bronzeAged, MAT_METAL); // right door knob

  // Left & Right 2-tier deep walnut filing drawers (`drawer_archive_bank`, x = 11..37 & x = 76..102)
  for (const [dx0, dx1] of [[11, 37], [76, 102]]) {
    for (const [dy0, dy1] of [[9, 25], [27, 43]]) {
      g.box(dx0, dy0, 37, dx1, dy1, 39, P.walnutMain);
      g.box(dx0 + 2, dy0 + 2, 39, dx1 - 2, dy1 - 2, 39, P.walnutLight);
      const midX = Math.floor((dx0 + dx1) * 0.5);
      // Brass index label holder & aged-bronze bail handle
      g.box(midX - 4, dy1 - 5, 40, midX + 4, dy1 - 3, 40, P.brassBright, MAT_METAL);
      g.box(midX - 3, dy0 + 4, 40, midX + 3, dy0 + 5, 41, P.bronzeAged, MAT_METAL);
    }
  }
}

function buildConsultingLeafAndUpperCubbies(g, P) {
  // 1. Mid-Height Waist Counter & Pull-Out Consulting Writing Desk Leaf (`leaf_consulting_desk`)
  // Main waist divider slab (y = 45..48, z = 8..40)
  g.box(7, 45, 8, 106, 48, 40, P.walnutDark);
  // Extended pull-out consulting & writing board (x = 14..99, y = 46..48 -> surfaceTopY = 0.833m, z = 40..50)
  g.box(14, 46, 40, 99, 48, 50, P.walnutLight);
  // Inlaid dark-emerald leather writing blotter surface (strictly bare, ZERO baked papers/ink!)
  g.box(18, 48, 41, 95, 48, 48, P.blotterGreen);
  // Twin brass finger-pull knobs & corner guards on consulting leaf front edge
  g.box(14, 46, 49, 16, 48, 50, P.brassBright, MAT_METAL);
  g.box(97, 46, 49, 99, 48, 50, P.brassBright, MAT_METAL);
  g.box(52, 46, 51, 61, 47, 51, P.brassBright, MAT_METAL);

  // 2. Upper Section: 3 Columns x 4 Rows = 12 Deep Hollow Empty Classification Cubbies (y = 50..118)
  // Strictly EMPTY cubby cavities (ZERO baked scrolls or dossiers!)
  const shelfYs = [66, 83, 100, 117];
  for (const sy of shelfYs) {
    g.box(11, sy, 11, 102, sy + 1, 38, P.walnutMain);
    g.box(11, sy, 38, 102, sy + 1, 39, P.walnutLight); // beveled shelf nose
  }
  // 12 Forged-Brass Classification Label Nameplate Frames (3 cols x 4 rows)
  const colCenters = [24, 57, 89];
  const labelRows = [48, 66, 83, 100];
  for (const ly of labelRows) {
    for (const cx of colCenters) {
      g.box(cx - 4, ly, 39, cx + 4, ly + 1, 40, P.brassBright, MAT_METAL);
      g.box(cx - 2, ly, 40, cx + 2, ly, 40, P.walnutDark); // recessed index card slot
    }
  }

  // 3. Stepped Dark-Walnut Crown Cornice & Gilded Guild Emblem Crest (y = 119..126)
  g.box(6, 119, 7, 107, 121, 41, P.walnutDark);
  g.box(5, 122, 6, 108, 124, 42, P.walnutMain);
  // Brass crown corner angle caps
  for (const cx of [5, 105]) {
    g.box(cx, 122, 39, cx + 3, 124, 42, P.brassBright, MAT_METAL);
  }
  // Centered Gilded-Bronze Guild Crest Medallion on frieze
  g.box(49, 120, 41, 64, 126, 43, P.bronzeAged, MAT_METAL);
  g.box(52, 121, 43, 61, 125, 44, P.brassBright, MAT_METAL);
}

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();

  buildCabinetCarcassAndLowerVault(g, P);
  buildConsultingLeafAndUpperCubbies(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;

  return handle;
}
