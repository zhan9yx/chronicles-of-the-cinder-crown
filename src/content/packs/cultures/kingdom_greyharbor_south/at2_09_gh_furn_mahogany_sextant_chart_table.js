/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/at2_09_gh_furn_mahogany_sextant_chart_table.js
 * AT2-09 Seat 3 Standalone Atomic Furnishing Module:
 * `c3_gh_furn_mahogany_sextant_chart_table` - 红木六分仪海图桌 (Pelagic Captain Mahogany Sextant & Sea-Chart Table).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: Kingdom of Greyharbor South deep-mahogany captain's
 *     sea-chart drafting table flush on Y = 0 with brass-shod turned legs, bare lower
 *     slatted chart-case shelf, wide flat sea-chart drawer bank (upper & lower sliding
 *     map drawers), right-side empty 2x2 cylindrical chart-roll cubby rack, wide mahogany
 *     tabletop (surfaceTopY = 0.864m) inlaid with a flush brass compass rose azimuth dial,
 *     three-sided brass anti-roll fiddle rails, and an empty adjustable brass sextant
 *     cradle bracket on the rear-right corner.
 *  2. Zero baked pickupable goods (no baked unrolled parchment sea-charts, brass sextants,
 *     dividers, paperweights, spyglasses, or ship's logbooks); all charts, instruments,
 *     and navigation logs attach dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 12`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_gh_furn_mahogany_sextant_chart_table';

const VS = 0.016;
const DIM_X = 128;
const DIM_Y = 76;
const DIM_Z = 84;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.864; // Wide mahogany sea-chart tabletop at y = 54 * 0.016m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'chart_drawer_upper_slide',
    kind: 'flat_seachart_map_drawer',
    pivotMeters: [-0.12, 0.72, 0.464],
    axis: 'z',
    travelMeters: 0.34,
  }),
  Object.freeze({
    id: 'chart_drawer_lower_slide',
    kind: 'flat_seachart_map_drawer',
    pivotMeters: [-0.12, 0.512, 0.464],
    axis: 'z',
    travelMeters: 0.34,
  }),
  Object.freeze({
    id: 'sextant_cradle_arm_swivel',
    kind: 'adjustable_brass_sextant_yoke',
    pivotMeters: [0.656, 0.912, -0.352],
    axis: 'y',
    rangeDeg: [-60, 60],
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '红木六分仪海图桌',
  nameEn: 'Pelagic Captain Mahogany Sextant & Sea-Chart Table',
  lore: '南灰港王国制式深红木包黄铜护角宽幅海图测绘桌，桌面三面设防滚落黄铜围栏并镶嵌黄铜罗盘方位玫瑰刻度盘，桌下配宽幅扁平海图抽屉组、侧边空置圆筒海图卷搁槽与可调黄铜六分仪挂架。',
  category: 'furnishing',
  domain: 'cultures',
  functionalSlotType: 'counter',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 2,
  heightM: 1.18,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'cultures',
    'kingdom_greyharbor_south',
    'chart_table',
    'sextant_compass',
    'navigation_station',
    'atomic_host',
    'at2_09',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 12,
    capacityKg: 30,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'chart_drawer_upper',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.34]),
      pivotLocal: Object.freeze([-0.12, 0.72, 0.464]),
    }),
    Object.freeze({
      node: 'chart_drawer_lower',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.34]),
      pivotLocal: Object.freeze([-0.12, 0.512, 0.464]),
    }),
    Object.freeze({
      node: 'sextant_cradle_arm',
      kind: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([-60, 60]),
      pivotLocal: Object.freeze([0.656, 0.912, -0.352]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_nav_station',
      kind: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: SURFACE_TOP_Y, z: 0.52 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.08, y: 0, z: 1.1 }) }),
    }),
    Object.freeze({
      id: 'sock_chart_surface',
      kind: 'surface',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.14, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.14, y: SURFACE_TOP_Y, z: 0.04 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.14, y: 0, z: 1.1 }) }),
    }),
    Object.freeze({
      id: 'sock_sextant_cradle',
      kind: 'display',
      part: 'sextant_cradle_arm',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.656, y: 1.12, z: -0.352 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 0, z: 1.1 }) }),
    }),
    Object.freeze({
      id: 'sock_chart_cubby',
      kind: 'display',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.704, y: 0.608, z: 0.448 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.72, y: 0, z: 1.1 }) }),
    }),
    Object.freeze({
      id: 'sock_drawer_upper',
      kind: 'storage',
      part: 'chart_drawer_upper',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.12, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.12, y: 0.72, z: 0.464 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.12, y: 0, z: 1.1 }) }),
    }),
    Object.freeze({
      id: 'sock_drawer_lower',
      kind: 'storage',
      part: 'chart_drawer_lower',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.12, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.12, y: 0.512, z: 0.464 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.12, y: 0, z: 1.1 }) }),
    }),
    Object.freeze({
      id: 'sock_azimuth_scale',
      kind: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.12, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.12, y: SURFACE_TOP_Y, z: 0.48 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.12, y: 0, z: 1.1 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'navigation_chart_station',
      kind: 'station',
      domain: 'navigation',
      socket: 'sock_nav_station',
      at: Object.freeze([-0.08, SURFACE_TOP_Y, 0.52]),
    }),
    Object.freeze({
      id: 'chart_tabletop_surface',
      kind: 'surface',
      socket: 'sock_chart_surface',
      at: Object.freeze([-0.14, SURFACE_TOP_Y, 0.04]),
      accepts: Object.freeze([
        'sea_chart',
        'parchment_map',
        'brass_dividers',
        'paperweight',
        'ships_logbook',
        'spyglass',
        'parchment_sheet',
        'compass',
        'logbook',
        'ledger_book',
      ]),
      clearanceM: Object.freeze([1.18, 0.34, 0.86]),
    }),
    Object.freeze({
      id: 'sextant_cradle_display',
      kind: 'display',
      socket: 'sock_sextant_cradle',
      node: 'sextant_cradle_arm',
      at: Object.freeze([0.656, 1.12, -0.352]),
      accepts: Object.freeze(['brass_sextant', 'astrolabe', 'octant', 'spyglass']),
      clearanceM: Object.freeze([0.34, 0.36, 0.32]),
    }),
    Object.freeze({
      id: 'chart_roll_cubby_display',
      kind: 'display',
      socket: 'sock_chart_cubby',
      at: Object.freeze([0.704, 0.608, 0.448]),
      accepts: Object.freeze(['rolled_chart', 'scroll_tube', 'navigation_scroll', 'spyglass_case', 'scroll', 'parchment_sheet']),
      clearanceM: Object.freeze([0.28, 0.34, 0.72]),
    }),
    Object.freeze({
      id: 'upper_chart_drawer_storage',
      kind: 'storage',
      socket: 'sock_drawer_upper',
      node: 'chart_drawer_upper',
      at: Object.freeze([-0.12, 0.72, 0.464]),
      accepts: Object.freeze(['sea_chart', 'parchment_map', 'ships_logbook', 'brass_dividers', 'compass']),
      slots: 6,
    }),
    Object.freeze({
      id: 'lower_chart_drawer_storage',
      kind: 'storage',
      socket: 'sock_drawer_lower',
      node: 'chart_drawer_lower',
      at: Object.freeze([-0.12, 0.512, 0.464]),
      accepts: Object.freeze(['sea_chart', 'rolled_chart', 'navigation_scroll', 'wax_seal_kit', 'inkwell']),
      slots: 6,
    }),
    Object.freeze({
      id: 'azimuth_scale_plaque',
      kind: 'text',
      socket: 'sock_azimuth_scale',
      at: Object.freeze([-0.12, SURFACE_TOP_Y, 0.48]),
    }),
  ]),
});

function createPalette() {
  return {
    mahoganyDeep: paint('timber', 0x401e14),
    mahoganyMain: paint('timber', 0x622f20),
    mahoganyWarm: paint('timber', 0x854430),
    brassBright: paint('metal', 0xe0b146),
    bronzeAged: paint('metal', 0x996d2c),
    ironDark: paint('metal', 0x2c3038),
    ivoryDial: paint('ashlar', 0xebe2ce),
    navyVelvet: paint('ashlar', 0x1e385c),
  };
}

function buildChartTableVoxels(g, P) {
  // 1. Four stout turned deep-mahogany legs flush on Y = 0 with brass floor ferrules
  for (const lx of [12, 115]) {
    for (const lz of [12, 71]) {
      g.box(lx - 3, 0, lz - 3, lx + 3, 49, lz + 3, P.mahoganyDeep, 'timber');
      // Gilded brass floor shoe ferrule (y = 0..5)
      g.box(lx - 3, 0, lz - 3, lx + 3, 4, lz + 3, P.bronzeAged, MAT_METAL);
      g.box(lx - 3, 5, lz - 3, lx + 3, 5, lz + 3, P.brassBright, MAT_METAL);
      // Mid-leg brass collar ring
      g.box(lx - 4, 22, lz - 4, lx + 4, 23, lz + 4, P.brassBright, MAT_METAL);
    }
    // Front-to-back lower stretcher beams
    g.box(lx - 2, 10, 15, lx + 2, 13, 68, P.mahoganyMain, 'timber');
  }
  // Long front & rear lower stretchers + bare slatted lower chart-case shelf (y = 11..13)
  g.box(15, 10, 11, 112, 13, 14, P.mahoganyMain, 'timber');
  g.box(15, 10, 69, 112, 13, 72, P.mahoganyMain, 'timber');
  for (let sx = 18; sx <= 108; sx += 6) {
    g.box(sx, 12, 15, sx + 3, 13, 68, P.mahoganyWarm, 'timber');
  }

  // 2. Under-table flat sea-chart drawer cabinet & right-side empty chart-roll cubby (y = 26..49)
  // Left & rear solid cabinet carcass
  g.box(13, 26, 12, 97, 49, 71, P.mahoganyDeep, 'timber');
  g.box(12, 29, 16, 13, 46, 67, P.mahoganyMain, 'timber');
  g.box(17, 29, 11, 110, 46, 12, P.mahoganyMain, 'timber');

  // Three wide flat sea-chart map drawers on front (+Z, x = 17..94, y = 28..47)
  for (const [dy0, dy1] of [
    [28, 33],
    [35, 40],
    [42, 47],
  ]) {
    g.box(17, dy0, 71, 94, dy1, 72, P.mahoganyMain, 'timber');
    g.box(19, dy0 + 1, 72, 92, dy1 - 1, 72, P.mahoganyWarm, 'timber');
    // Twin flush maritime brass campaign pulls & center index-label frame
    for (const px of [31, 80]) {
      g.box(px - 4, dy0 + 2, 72, px + 4, dy0 + 3, 73, P.brassBright, MAT_METAL);
      g.box(px - 2, dy0 + 2, 73, px + 2, dy0 + 2, 73, P.ironDark, MAT_METAL);
    }
    g.box(52, dy0 + 1, 72, 59, dy1 - 1, 73, P.brassBright, MAT_METAL);
    g.box(53, dy0 + 2, 73, 58, dy0 + 3, 73, P.ivoryDial, 'fabric');
  }

  // Right-side empty 2x2 cylindrical sea-chart roll cubby rack (x = 98..114, y = 26..49, z = 13..71)
  g.box(98, 26, 13, 114, 28, 71, P.mahoganyDeep, 'timber');
  g.box(98, 47, 13, 114, 49, 71, P.mahoganyDeep, 'timber');
  g.box(113, 26, 13, 115, 49, 71, P.mahoganyDeep, 'timber');
  g.box(98, 26, 12, 114, 49, 14, P.mahoganyDeep, 'timber');
  // Internal cross-dividers forming 4 deep hollow empty chart-roll pigeonholes (ZERO baked scrolls!)
  g.box(105, 28, 14, 106, 47, 71, P.mahoganyMain, 'timber');
  g.box(98, 37, 14, 113, 38, 71, P.mahoganyMain, 'timber');
  // Brass cubby rim trim
  g.box(98, 26, 71, 115, 27, 71, P.brassBright, MAT_METAL);
  g.box(98, 48, 71, 115, 49, 71, P.brassBright, MAT_METAL);

  // 3. Wide deep-mahogany tabletop (y = 50..54 -> surfaceTopY = 0.864m, x = 8..119, z = 8..75)
  g.box(8, 50, 8, 119, 53, 75, P.mahoganyDeep, 'timber');
  g.box(10, 53, 10, 117, 54, 73, P.mahoganyMain, 'timber');
  // Heavy gilded brass corner protector L-plates at all 4 tabletop corners
  for (const [cx0, cx1] of [
    [8, 14],
    [113, 119],
  ]) {
    for (const [cz0, cz1] of [
      [8, 14],
      [69, 75],
    ]) {
      g.box(cx0, 50, cz0, cx1, 54, cz1, P.brassBright, MAT_METAL);
    }
  }

  // Flush inlaid brass compass rose azimuth dial on tabletop (center x = 56, z = 41, y = 54)
  const rcx = 56;
  const rcz = 41;
  for (let dx = -12; dx <= 12; dx += 1) {
    for (let dz = -12; dz <= 12; dz += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= 12.2 && dist >= 10.8) {
        g.box(rcx + dx, 54, rcz + dz, rcx + dx, 54, rcz + dz, P.brassBright, MAT_METAL);
      } else if (dist < 10.8 && dist >= 9.0) {
        g.box(rcx + dx, 54, rcz + dz, rcx + dx, 54, rcz + dz, P.ivoryDial, 'glaze');
      } else if (dist < 9.0) {
        // 8-point cardinal & ordinal compass rose inlaid star
        const onCardinal = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        const onDiag = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && dist <= 7.0;
        if (onCardinal || onDiag) {
          g.box(rcx + dx, 54, rcz + dz, rcx + dx, 54, rcz + dz, P.brassBright, MAT_METAL);
        } else {
          g.box(rcx + dx, 54, rcz + dz, rcx + dx, 54, rcz + dz, P.mahoganyDeep, 'timber');
        }
      }
    }
  }
  // Front inlaid brass meridian scale rule along +Z lip (z = 72..73, y = 54)
  g.box(24, 54, 72, 88, 54, 73, P.brassBright, MAT_METAL);
  for (let tx = 28; tx <= 84; tx += 8) {
    g.box(tx, 54, 72, tx, 54, 72, P.ironDark, MAT_METAL);
  }

  // 4. Three-sided brass anti-roll fiddle rails (rear z = 10, left x = 10, right x = 117, y = 55..58)
  g.box(10, 58, 10, 117, 58, 11, P.brassBright, MAT_METAL);
  g.box(10, 58, 10, 11, 58, 70, P.brassBright, MAT_METAL);
  g.box(116, 58, 10, 117, 58, 70, P.brassBright, MAT_METAL);
  for (let rx = 10; rx <= 116; rx += 13) {
    g.box(rx, 55, 10, rx + 1, 57, 11, P.bronzeAged, MAT_METAL);
  }
  for (let rz = 22; rz <= 70; rz += 12) {
    g.box(10, 55, rz, 11, 57, rz + 1, P.bronzeAged, MAT_METAL);
    g.box(116, 55, rz, 117, 57, rz + 1, P.bronzeAged, MAT_METAL);
  }

  // 5. Rear-right empty adjustable brass sextant cradle bracket (x = 105, z = 20, y = 55..73)
  const sx = 105;
  const sz = 20;
  // Bolted brass swivel base plate & vertical adjustable stem
  g.box(sx - 4, 55, sz - 4, sx + 4, 56, sz + 4, P.bronzeAged, MAT_METAL);
  g.box(sx - 2, 57, sz - 2, sx + 2, 58, sz + 2, P.brassBright, MAT_METAL);
  g.box(sx - 1, 59, sz - 1, sx + 1, 66, sz + 1, P.brassBright, MAT_METAL);
  // Wing-nut tension adjustment collar
  g.box(sx - 3, 62, sz - 1, sx + 3, 63, sz + 1, P.bronzeAged, MAT_METAL);
  // Empty twin-arm U-shaped velvet-lined brass sextant yoke (ZERO baked sextant!)
  g.box(sx - 6, 67, sz - 2, sx + 6, 68, sz + 2, P.brassBright, MAT_METAL);
  g.box(sx - 6, 69, sz - 2, sx - 5, 73, sz + 2, P.brassBright, MAT_METAL);
  g.box(sx + 5, 69, sz - 2, sx + 6, 73, sz + 2, P.brassBright, MAT_METAL);
  g.box(sx - 4, 69, sz - 1, sx + 4, 69, sz + 1, P.navyVelvet, 'fabric');
}

function alignFloorToZero(handle) {
  if (!handle?.object3D) return;
  const buffers = Array.isArray(handle.object3D.buffers) ? handle.object3D.buffers : [];
  let minY = Infinity;
  for (let i = 0; i < buffers.length; i += 1) {
    const pos = buffers[i]?.positions;
    if (!pos) continue;
    for (let k = 0; k < pos.length; k += 3) {
      if (pos[k + 1] < minY) minY = pos[k + 1];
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
    if (
      handle.object3D.bounds &&
      handle.object3D.bounds !== handle.bounds &&
      handle.object3D.bounds.min &&
      handle.object3D.bounds.max
    ) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();
  buildChartTableVoxels(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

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
  handle.groundOffsetY = 0;

  return handle;
}
