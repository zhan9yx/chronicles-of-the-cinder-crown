/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/at2_05_shop_furn_stepped_book_wall.js
 * AT2-05 Seat 1 Standalone Atomic Furnishing Module:
 * `c8_shop_furn_stepped_book_wall` - 阶梯挑高藏书壁架 (Tall Stepped Library Bookcase Wall).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: tall dark-oak & walnut stepped library bookcase wall with three
 *     locked lower rare-book cabinet doors, a projecting pull-out oak reading ledge, four tiers
 *     of deep empty book bays with brass category label strips and right-bay scroll pigeonholes,
 *     a full-width upper brass slide rail, and a standing angled rolling wooden library ladder.
 *  2. Zero baked loose items (no baked bound books, scroll tubes, globes, candlesticks, or open
 *     tomes); all books, scrolls, and reading props attach dynamically via `atomicSpec` ports
 *     (`surface`, `text`, `display`, `storage`).
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     native `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 12`,
 *     exact `surfaceTopY = 0.784`, zero-error floor alignment (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and `kineticParts = []` with ladder/door metadata in `kineticMetadata`.
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_stepped_book_wall';

const VS = 0.016;
const DIM_X = 140;
const DIM_Y = 166;
const DIM_Z = 56;

const MAT_WOOD = 'wood';
const MAT_METAL = 'metal';

const SURFACE_TOP_Y = 0.784; // y = 49 * 0.016m (projecting pull-out oak reading ledge)

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'rolling_library_ladder_slide',
    kind: 'brass_rail_rolling_ladder',
    pivotMeters: Object.freeze([0.68, 2.32, 0.16]),
    axis: 'x',
    travelMeters: 1.48,
  }),
  Object.freeze({
    id: 'reading_ledge_pullout',
    kind: 'pullout_reading_board',
    pivotMeters: Object.freeze([0.0, 0.784, 0.24]),
    axis: 'z',
    travelMeters: 0.22,
  }),
  Object.freeze({
    id: 'rare_book_cabinet_doors',
    kind: 'hinged_rare_book_doors',
    pivotMeters: Object.freeze([0.0, 0.36, 0.14]),
    axis: 'y',
    amplitudeDeg: 100.0,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '阶梯挑高藏书壁架',
  nameEn: 'Tall Stepped Library Bookcase Wall',
  lore: '通顶深橡木阶梯式多格藏书壁架，顶部横贯黄铜滑轨并斜靠带滚轮的立式木梯，每层留空深书格嵌分类黄铜铭牌条，中层挑出可抽拉阅书托板，底部设三扇带锁珍本柜门。',
  category: 'furnishing',
  domain: 'premises',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 1,
  heightM: 2.64,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'premises',
    'furnishing',
    'bookshop',
    'library',
    'display_shelf',
    'book_wall',
    'atomic_host',
    'at2_05',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 12,
    capacityKg: 72,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'door_rare_cabinet_left',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeRad: Object.freeze([0, 1.75]),
      pivot: Object.freeze([-0.94, 0.36, 0.14]),
    }),
    Object.freeze({
      node: 'door_rare_cabinet_center',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeRad: Object.freeze([0, 1.75]),
      pivot: Object.freeze([-0.3, 0.36, 0.14]),
    }),
    Object.freeze({
      node: 'door_rare_cabinet_right',
      kind: 'hinge',
      axis: Object.freeze([0, 1, 0]),
      rangeRad: Object.freeze([-1.75, 0]),
      pivot: Object.freeze([0.94, 0.36, 0.14]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_bookwall_front',
      actionId: 'browse_high_shelves',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.04 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_rare_cabinet_left',
      actionId: 'access_rare_book_cabinet',
      part: 'door_rare_cabinet_left',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.66, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.66, y: 0.0, z: 0.58 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.66, y: 0.0, z: 1.04 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_rare_cabinet_center',
      actionId: 'access_rare_book_cabinet',
      part: 'door_rare_cabinet_center',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.58 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.04 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_rare_cabinet_right',
      actionId: 'access_rare_book_cabinet',
      part: 'door_rare_cabinet_right',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 0.0, z: 0.58 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 0.0, z: 1.04 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'surface_reading_ledge',
      kind: 'surface',
      socket: 'sock_bookwall_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.24]),
      clearanceM: Object.freeze([0.74, 0.32, 0.26]),
      accepts: Object.freeze(['book', 'ledger_book', 'scroll', 'magnifying_glass', 'candlestick']),
    }),
    Object.freeze({
      id: 'text_catalogue_index',
      kind: 'text',
      socket: 'sock_bookwall_front',
      at: Object.freeze([0.0, 1.15, 0.12]),
    }),
    Object.freeze({
      id: 'display_shelves_left',
      kind: 'display',
      socket: 'sock_bookwall_front',
      at: Object.freeze([-0.66, 1.56, 0.04]),
      clearanceM: Object.freeze([0.58, 1.32, 0.34]),
      accepts: Object.freeze(['book', 'tome', 'scroll', 'bookend', 'curio']),
    }),
    Object.freeze({
      id: 'display_shelves_center',
      kind: 'display',
      socket: 'sock_bookwall_front',
      at: Object.freeze([0.0, 1.56, 0.04]),
      clearanceM: Object.freeze([0.58, 1.32, 0.34]),
      accepts: Object.freeze(['book', 'tome', 'scroll', 'globe', 'curio']),
    }),
    Object.freeze({
      id: 'display_shelves_right',
      kind: 'display',
      socket: 'sock_bookwall_front',
      at: Object.freeze([0.66, 1.56, 0.04]),
      clearanceM: Object.freeze([0.58, 1.32, 0.34]),
      accepts: Object.freeze(['scroll', 'book', 'tome', 'map_tube', 'curio']),
    }),
    Object.freeze({
      id: 'storage_rare_cabinet_left',
      kind: 'storage',
      socket: 'sock_rare_cabinet_left',
      node: 'door_rare_cabinet_left',
      at: Object.freeze([-0.66, 0.36, 0.08]),
      slots: 4,
      accepts: Object.freeze(['rare_tome', 'book', 'scroll', 'grimoire', 'ledger_book']),
    }),
    Object.freeze({
      id: 'storage_rare_cabinet_center',
      kind: 'storage',
      socket: 'sock_rare_cabinet_center',
      node: 'door_rare_cabinet_center',
      at: Object.freeze([0.0, 0.36, 0.08]),
      slots: 4,
      accepts: Object.freeze(['rare_tome', 'book', 'scroll', 'grimoire', 'ledger_book']),
    }),
    Object.freeze({
      id: 'storage_rare_cabinet_right',
      kind: 'storage',
      socket: 'sock_rare_cabinet_right',
      node: 'door_rare_cabinet_right',
      at: Object.freeze([0.66, 0.36, 0.08]),
      slots: 4,
      accepts: Object.freeze(['rare_tome', 'book', 'scroll', 'grimoire', 'map_tube']),
    }),
  ]),
});

function createPalette() {
  return {
    oakDark: (_x, y) => ((y >> 4) & 1 ? 0x3d281a : 0x332115),
    walnutMain: (_x, y) => ((y >> 4) & 1 ? 0x5e3f29 : 0x523622),
    oakLight: (x) => ((x >> 3) & 1 ? 0x916845 : 0x825c3c),
    ladderOak: 0xa4784d,
    brassBright: 0xd9a846,
    brassAged: 0xa87e35,
    ironDark: 0x2b2e36,
  };
}

function buildBookcaseCarcassAndCabinets(g, P) {
  // Grounded molded dark-oak base plinth (y = 0..6, x = 4..136, z = 6..38)
  g.box(4, 0, 6, 136, 6, 38, P.oakDark, MAT_WOOD);
  g.box(3, 0, 34, 8, 4, 39, P.brassAged, MAT_METAL);
  g.box(132, 0, 34, 137, 4, 39, P.brassAged, MAT_METAL);

  // Lower locked rare-book cabinet base (y = 7..42, x = 6..134, z = 6..36)
  g.box(6, 7, 6, 134, 42, 36, P.walnutMain, MAT_WOOD);

  // 3 recessed beveled rare-book cabinet doors with brass pulls, hinges & keyholes
  const cabBays = [
    { x0: 11, x1: 44, pullX: 40 },
    { x0: 52, x1: 88, pullX: 84 },
    { x0: 96, x1: 129, pullX: 99 },
  ];
  for (const C of cabBays) {
    g.box(C.x0, 9, 36, C.x1, 39, 37, P.oakDark, MAT_WOOD);
    g.box(C.x0 + 2, 11, 37, C.x1 - 2, 37, 37, P.walnutMain, MAT_WOOD);
    g.box(C.x0 + 4, 13, 37, C.x1 - 4, 35, 37, P.oakLight, MAT_WOOD);
    // Brass lock escutcheon & ring pull
    g.box(C.pullX, 23, 37, C.pullX + 1, 26, 38, P.brassBright, MAT_METAL);
    g.box(C.pullX, 28, 37, C.pullX + 1, 29, 38, P.ironDark, MAT_METAL);
  }

  // Stepped waist counter & projecting pull-out oak reading ledge (top flush at y = 48 -> 0.784m)
  g.box(4, 43, 6, 136, 46, 39, P.oakDark, MAT_WOOD);
  g.box(6, 47, 7, 134, 48, 38, P.oakLight, MAT_WOOD);
  // Central pull-out reading board projecting forward (x = 46..94, z = 38..46, top y = 48)
  g.box(46, 46, 38, 94, 48, 46, P.oakLight, MAT_WOOD);
  g.box(46, 46, 46, 94, 47, 47, P.brassBright, MAT_METAL);
  g.box(66, 46, 47, 74, 47, 48, P.brassBright, MAT_METAL);

  // Upper tall stepped bookcase carcass (y = 49..152, x = 6..134, z = 6..34)
  // Paneled back wall
  g.box(6, 49, 6, 134, 152, 9, P.oakDark, MAT_WOOD);
  // 4 fluted vertical dividers creating 3 wide bays
  for (const px of [6, 46, 90, 130]) {
    g.box(px, 49, 9, px + 4, 152, 34, P.oakDark, MAT_WOOD);
    // Brass capital accents under the cornice
    g.box(px - 1, 145, 32, px + 5, 148, 35, P.brassAged, MAT_METAL);
  }

  // 4 tiers of completely EMPTY deep book shelves with inlaid brass category label strips
  const shelfYs = [68, 92, 116, 140];
  for (const sy of shelfYs) {
    g.box(10, sy, 9, 130, sy + 2, 33, P.oakLight, MAT_WOOD);
    // Brass category nameplate strip centered on each of the 3 bays
    for (const bx of [28, 70, 112]) {
      g.box(bx - 7, sy + 1, 33, bx + 7, sy + 2, 34, P.brassBright, MAT_METAL);
    }
  }

  // Empty wooden scroll pigeonhole cubbies in right-lower bay (y = 70..92, x = 94..130, ZERO baked scrolls!)
  g.box(94, 81, 10, 130, 82, 31, P.oakDark, MAT_WOOD);
  for (let gx = 101; gx <= 125; gx += 7) {
    g.box(gx, 71, 10, gx, 91, 31, P.oakDark, MAT_WOOD);
  }

  // Stepped classical crown pediment & turned brass finial (y = 152..165)
  g.box(3, 152, 5, 137, 157, 37, P.oakDark, MAT_WOOD);
  g.box(4, 157, 6, 136, 158, 36, P.brassAged, MAT_METAL);
  for (let st = 0; st < 5; st += 1) {
    g.box(22 + st * 8, 158 + st, 8, 118 - st * 8, 158 + st, 34, P.walnutMain, MAT_WOOD);
  }
  // Central turned brass crest finial
  g.box(68, 163, 19, 72, 164, 23, P.brassBright, MAT_METAL);
  g.box(69, 165, 20, 71, 165, 22, P.brassBright, MAT_METAL);
}

function buildBrassRailAndRollingLadder(g, P, coarse) {
  // Full-width upper brass rolling-ladder slide rail (y = 144..145, z = 37..38)
  g.box(6, 144, 37, 134, 145, 38, P.brassBright, MAT_METAL);
  for (const bx of [8, 48, 92, 132]) {
    g.box(bx - 1, 143, 34, bx + 1, 146, 38, P.brassAged, MAT_METAL);
  }

  // Standing angled oak rolling library ladder parked on right bay (x = 104..122)
  // Leans smoothly from z = 51 at y = 0 up to z = 38 at y = 144
  const zAtY = (y) => Math.round(51 - (y / 144) * 13);
  const railStep = coarse ? 6 : 3;
  for (const lx of [104, 120]) {
    // Brass floor rolling caster wheel shoe at y = 0..4
    g.box(lx, 0, 50, lx + 2, 4, 53, P.brassAged, MAT_METAL);
    // Sloped oak ladder side stringer rising from y = 4 to y = 146
    for (let ly = 4; ly <= 144; ly += railStep) {
      const lz = zAtY(ly);
      g.box(lx, ly, lz - 1, lx + 2, Math.min(146, ly + railStep), lz + 1, P.ladderOak, MAT_WOOD);
    }
    // Curved brass roller hook clasping over the top slide rail (y = 144..149)
    g.box(lx, 144, 36, lx + 2, 149, 40, P.brassBright, MAT_METAL);
    g.clearBox(lx, 145, 37, lx + 2, 146, 38);
  }

  // Horizontal oak ladder treads with brass under-rod reinforcements (10 steps)
  const rungStep = coarse ? 18 : 13;
  for (let ry = 14; ry <= 134; ry += rungStep) {
    const rz = zAtY(ry);
    g.box(106, ry, rz - 1, 120, ry + 1, rz + 1, P.oakLight, MAT_WOOD);
    g.box(106, ry - 1, rz, 120, ry - 1, rz, P.brassAged, MAT_METAL);
  }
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
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const coarse = lodLevel >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();

  buildBookcaseCarcassAndCabinets(g, P);
  buildBrassRailAndRollingLadder(g, P, coarse);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel };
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
