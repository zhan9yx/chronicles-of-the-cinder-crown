/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/at2_02_home_net_drying_rack.js
 * AT2-02 Seat 6 Standalone Atomic Furnishing Module:
 * `c6_home_net_drying_rack` - 渔网晾晒木架 (Salt-Cured Fir Fishing-Net Drying Frame).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: weathered salt-resistant fir A-frame twin shear-leg drying
 *     rack anchored on heavy timber foot skids with cast-iron footings, pegged top drying
 *     ridge beam, mid-level net spreader rail, bare slatted lower storage rack, and an empty
 *     front oak net-mending bench.
 *  2. Zero baked pickupable goods (no baked catch, float buckets, rope coils, or mending
 *     shuttles); lightweight dynamic net drape panels use valid `clothParts` (`pin: 'top'`),
 *     while all nets, tools, and gear attach via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 6`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_home_net_drying_rack';

const VS = 0.017;
const DIM_X = 136;
const DIM_Y = 122;
const DIM_Z = 58;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.459; // Front oak net-mending bench top at y = 27 * 0.017m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'sea_breeze_net_panel_west',
    kind: 'swaying_draped_net',
    pivotMeters: [-0.45, 1.802, 0.05],
    axis: 'x',
    amplitudeDeg: 8.0,
  }),
  Object.freeze({
    id: 'sea_breeze_net_panel_east',
    kind: 'swaying_draped_net',
    pivotMeters: [0.45, 1.802, 0.05],
    axis: 'x',
    amplitudeDeg: 8.0,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '渔网晾晒木架',
  nameEn: 'Salt-Cured Fir Fishing-Net Drying Frame',
  lore: '耐海风防腐杉木榫接而成的 A 字双柱渔网晾晒架，粗木桩滑橇配铁箍锚脚稳立地面，顶梁密排斜插木栓挂钉，配中层系网横杠、底层空置条板架与前侧橡木修网坐凳，静待披挂渔网与修补作业。',
  category: 'furnishing',
  domain: 'furnishings',
  homesteadGroup: 'lakeside_fishing',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 1,
  heightM: 1.97,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'homestead',
    'fishing',
    'net_rack',
    'shoreline',
    'atomic_host',
    'at2_02',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 6,
    capacityKg: 30,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_net_rack_front',
      actionId: 'mend_fishing_net',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.58 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 1.02 }) }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_mending_bench_seat',
      actionId: 'sit_mending_bench',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.44 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.92 }) }),
      yawRad: 0.0,
    }),
    Object.freeze({
      id: 'sock_lower_slat_rack',
      actionId: 'access_lower_net_rack',
      actorAnchor: 'feet',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 0.0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 0.0, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 0.0, z: 1.0 }) }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_net_mending',
      kind: 'station',
      socket: 'sock_net_rack_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.24]),
      domain: 'net_mending',
    }),
    Object.freeze({
      id: 'seat_mending_bench',
      kind: 'seat',
      socket: 'sock_mending_bench_seat',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.28]),
    }),
    Object.freeze({
      id: 'display_upper_net_beam',
      kind: 'display',
      socket: 'sock_net_rack_front',
      at: Object.freeze([0.0, 1.802, 0.0]),
      clearanceM: Object.freeze([1.8, 0.96, 0.42]),
      accepts: Object.freeze(['fishing_net', 'hemp_rope', 'float_line', 'drying_kelp']),
    }),
    Object.freeze({
      id: 'surface_mending_bench',
      kind: 'surface',
      socket: 'sock_net_rack_front',
      at: Object.freeze([0.0, SURFACE_TOP_Y, 0.28]),
      clearanceM: Object.freeze([1.08, 0.36, 0.24]),
      accepts: Object.freeze(['mending_shuttle', 'twine_spool', 'cork_float', 'small_prop']),
    }),
    Object.freeze({
      id: 'input_wet_nets',
      kind: 'input',
      socket: 'sock_net_rack_front',
      at: Object.freeze([0.0, 1.19, 0.0]),
      slots: 4,
      accepts: Object.freeze(['wet_fishing_net', 'damaged_net', 'hemp_twine']),
    }),
    Object.freeze({
      id: 'storage_lower_slat_rack',
      kind: 'storage',
      socket: 'sock_lower_slat_rack',
      at: Object.freeze([0.0, 0.204, -0.1]),
      slots: 6,
      accepts: Object.freeze(['fishing_net', 'cork_float', 'sinker_stone', 'rope_coil', 'mending_shuttle']),
    }),
  ]),
});

function createPalette() {
  return {
    firDark: paint('timber', 0x543925),
    firWeathered: paint('timber', 0x735238),
    oakHoney: paint('timber', 0x9b7044),
    pegLight: paint('timber', 0xc29b62),
    ropeHemp: paint('plaster', 0xbca982),
    castIron: paint('metal', 0x363b42),
    cobbleAnchor: paint('ashlar', 0x676d73),
  };
}

function buildAFrameAndPeggedBeam(g, P) {
  // Twin heavy salt-cured fir foot skids resting flush on Y = 0 (x = 13..21 and x = 115..123, z = 6..52)
  for (const fx of [13, 115]) {
    g.box(fx, 0, 6, fx + 8, 4, 52, P.firDark);
    // Cast-iron ground-anchor brackets & coastal counterweight stones at skid tips
    g.box(fx, 0, 6, fx + 8, 2, 10, P.castIron, MAT_METAL);
    g.box(fx, 0, 48, fx + 8, 2, 52, P.castIron, MAT_METAL);
    g.box(fx + 1, 5, 7, fx + 7, 9, 13, P.cobbleAnchor);

    // Classic A-frame twin shear-legs crossing at top (y = 109, z = 29)
    const cx = fx + 4;
    strand(g, [[cx, 4, 11], [cx, 111, 28]], P.firWeathered, 2.3, 1);
    strand(g, [[cx, 4, 47], [cx, 111, 30]], P.firWeathered, 2.3, 1);

    // Mid-height cross-tie timber strut & upper lashing collar
    g.box(cx - 2, 54, 19, cx + 2, 57, 39, P.firDark);
    g.box(cx - 3, 102, 26, cx + 3, 106, 32, P.ropeHemp);
    g.box(cx - 3, 106, 26, cx + 3, 108, 32, P.castIron, MAT_METAL);
  }

  // Overhanging pegged cedar ridge drying beam (x = 4..132, y = 106..110, z = 27..31)
  g.box(4, 106, 27, 132, 110, 31, P.oakHoney);
  // Decorative chamfered iron end-caps on ridge beam
  g.box(4, 106, 27, 6, 110, 31, P.castIron, MAT_METAL);
  g.box(130, 106, 27, 132, 110, 31, P.castIron, MAT_METAL);

  // 8 angled wooden drying pegs projecting along front & rear of ridge beam
  for (let px = 26; px <= 110; px += 12) {
    g.box(px, 109, 25, px + 1, 111, 27, P.pegLight);
    g.box(px, 109, 31, px + 1, 111, 33, P.pegLight);
  }

  // Mid-level net spreader crossbars (y = 68..70) keeping hanging nets open to the breeze
  g.box(16, 68, 22, 120, 70, 24, P.firWeathered);
  g.box(16, 68, 34, 120, 70, 36, P.firWeathered);
  // Diagonal anti-sway wind braces under ridge beam
  strand(g, [[17, 84, 29], [36, 106, 29]], P.firDark, 1.5, 1);
  strand(g, [[119, 84, 29], [100, 106, 29]], P.firDark, 1.5, 1);
}

function buildSlattedBaseAndMendingBench(g, P) {
  // Lower empty ventilated slatted storage rack spanning between rear A-frame skids (y = 8..11, z = 14..32)
  g.box(21, 7, 15, 115, 9, 17, P.firDark);
  g.box(21, 7, 29, 115, 9, 31, P.firDark);
  for (let sx = 24; sx <= 112; sx += 5) {
    g.box(sx, 10, 14, sx + 3, 11, 32, P.oakHoney);
  }

  // Front empty oak net-mending bench (x = 34..102, y = 0..26, z = 42..51 -> surfaceTopY = 0.459m)
  // Completely bare seat surface (ZERO baked shuttles, floats, or baskets!)
  for (const bx of [37, 95]) {
    g.box(bx, 0, 43, bx + 4, 23, 50, P.firDark);
    g.box(bx, 0, 43, bx + 4, 2, 50, P.castIron, MAT_METAL);
  }
  g.box(41, 10, 45, 95, 13, 48, P.firWeathered); // lower bench stretcher
  g.box(34, 24, 42, 102, 26, 51, P.oakHoney); // thick smooth bench plank
}

function buildClothParts() {
  // 2 lightweight draped hemp-net mesh panels pinned strictly at the top ridge beam (pin: 'top')
  return [
    {
      position: [-0.46, 1.802, 0.04],
      size: [0.76, 1.02],
      rotation: [0.06, 0, 0],
      tint: 0xb4a07d,
      pin: 'top',
      amplitude: 0.075,
      phase: 0.0,
    },
    {
      position: [0.46, 1.802, 0.04],
      size: [0.76, 1.02],
      rotation: [0.06, 0, 0],
      tint: 0xa38f6e,
      pin: 'top',
      amplitude: 0.075,
      phase: 1.7,
    },
  ];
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

  buildAFrameAndPeggedBeam(g, P);
  buildSlattedBaseAndMendingBench(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: buildClothParts(),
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
