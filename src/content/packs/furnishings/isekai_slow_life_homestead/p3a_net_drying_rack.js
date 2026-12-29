/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p3a_net_drying_rack.js
 * Phase 3 Wave P3A10 (AT2 Atomic Host Rework):
 * `c6_home_net_drying_rack` - 渔网晾晒木架 (Salt-Cured Fir Fishing-Net Drying Frame).
 *
 * Rework upgrades over Phase 1:
 * - Fixes hanging fishing-net clothParts penetration and mid-air upward protrusion:
 *   PlaneGeometry is centered at position, so setting position[1] = beamBottomY - height/2
 *   (1.802 - 0.52 = 1.282m) with rotation [0, 0, 0] and pin: 'top' anchors both net panels
 *   flush beneath the ridge drying beam (y = 0.762m..1.802m) with gentle sea-breeze sway
 *   (amplitude: 0.105) in both LOD0 and LOD1.
 * - Exports top-level static atomicSpec (v1), furnishingMeta (with interactionSockets),
 *   kineticParts, and clothParts so readAtomicSpec(entry) passes without invoking build().
 * - Supports dual-signature build(idOrCtx, maybeCtx) for LOD0 and LOD1.
 */

import {
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c6_home_net_drying_rack';
export const entryId = ITEM_ID;

const VS = 0.017;
const DIM_X = 136;
const DIM_Y = 122;
const DIM_Z = 58;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.459; // Front oak net-mending bench top at y = 27 * 0.017m
const BEAM_BOTTOM_Y = 1.802; // Underside of pegged cedar ridge beam at y = 106 * 0.017m
const NET_PANEL_W = 0.72;
const NET_PANEL_H = 1.04;
const NET_CENTER_Y = Number((BEAM_BOTTOM_Y - NET_PANEL_H * 0.5).toFixed(4)); // 1.282m -> spans 0.762m..1.802m

export const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([-0.44, NET_CENTER_Y, 0.0]),
    size: Object.freeze([NET_PANEL_W, NET_PANEL_H]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xb4a07d,
    pin: 'top',
    amplitude: 0.105,
    phase: 0.0,
  }),
  Object.freeze({
    position: Object.freeze([0.44, NET_CENTER_Y, 0.0]),
    size: Object.freeze([NET_PANEL_W, NET_PANEL_H]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xa38f6e,
    pin: 'top',
    amplitude: 0.105,
    phase: 1.7,
  }),
]);

export const kineticParts = Object.freeze([]);

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'sea_breeze_net_panel_west',
    kind: 'swaying_draped_net',
    pivotMeters: Object.freeze([-0.44, BEAM_BOTTOM_Y, 0.0]),
    axis: 'x',
    amplitudeDeg: 8.0,
  }),
  Object.freeze({
    id: 'sea_breeze_net_panel_east',
    kind: 'swaying_draped_net',
    pivotMeters: Object.freeze([0.44, BEAM_BOTTOM_Y, 0.0]),
    axis: 'x',
    amplitudeDeg: 8.0,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '渔网晾晒木架',
  nameEn: 'Salt-Cured Fir Fishing-Net Drying Frame',
  lore: '耐海风防腐杉木榫接而成的 A 字双柱渔网晾晒架，粗木桩滑橇配铁箍锚脚稳立地面，顶梁密排斜插木栓挂钉与系网麻绳，配中层系网横杠、底层空置条板架与前侧橡木修网坐凳，静待披挂渔网与修补作业。',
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
      at: Object.freeze([0.0, BEAM_BOTTOM_Y, 0.0]),
      clearanceM: Object.freeze([1.8, 0.96, 0.42]),
      accepts: Object.freeze(['fish', 'seafood', 'anchor', 'nautical', 'crab', 'clam']),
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
    ropeHemp: paint('silk', 0xbca982),
    castIron: paint('metal', 0x363b42),
    cobbleAnchor: paint('ashlar', 0x676d73),
  };
}

function buildAFrameAndPeggedBeam(g, P) {
  // Twin heavy salt-cured fir foot skids resting flush on Y = 0 (x = 13..21 and x = 115..123, z = 6..52)
  for (const fx of [13, 115]) {
    g.box(fx, 0, 6, fx + 8, 4, 52, P.firDark, 'timber');
    g.box(fx, 0, 6, fx + 8, 2, 10, P.castIron, 'forged_metal');
    g.box(fx, 0, 48, fx + 8, 2, 52, P.castIron, 'forged_metal');
    g.box(fx + 1, 5, 7, fx + 7, 9, 13, P.cobbleAnchor, 'ashlar');

    // Classic A-frame twin shear-legs crossing at top (y = 109, z = 29)
    const cx = fx + 4;
    strand(g, [[cx, 4, 11], [cx, 111, 28]], P.firWeathered, 2.3, 'timber');
    strand(g, [[cx, 4, 47], [cx, 111, 30]], P.firWeathered, 2.3, 'timber');

    // Mid-height cross-tie timber strut & upper lashing collar
    g.box(cx - 2, 54, 19, cx + 2, 57, 39, P.firDark, 'timber');
    g.box(cx - 3, 102, 26, cx + 3, 106, 32, P.ropeHemp, 'fabric');
    g.box(cx - 3, 106, 26, cx + 3, 108, 32, P.castIron, 'forged_metal');
  }

  // Overhanging pegged cedar ridge drying beam (x = 4..132, y = 106..110, z = 27..31)
  g.box(4, 106, 27, 132, 110, 31, P.oakHoney, 'timber');
  g.box(4, 106, 27, 6, 110, 31, P.castIron, 'forged_metal');
  g.box(130, 106, 27, 132, 110, 31, P.castIron, 'forged_metal');

  // Hemp rope binding collars along ridge beam anchoring the two hanging net panels
  for (const rx of [28, 42, 56, 80, 94, 108]) {
    g.box(rx, 105, 26, rx + 2, 111, 32, P.ropeHemp, 'fabric');
  }

  // 8 angled wooden drying pegs projecting along front & rear of ridge beam
  for (let px = 26; px <= 110; px += 12) {
    g.box(px, 109, 25, px + 1, 111, 27, P.pegLight, 'endgrain');
    g.box(px, 109, 31, px + 1, 111, 33, P.pegLight, 'endgrain');
  }

  // Mid-level net spreader crossbars (y = 68..70) keeping hanging nets open to the breeze
  g.box(16, 68, 22, 120, 70, 24, P.firWeathered, 'timber');
  g.box(16, 68, 34, 120, 70, 36, P.firWeathered, 'timber');
  // Diagonal anti-sway wind braces under ridge beam
  strand(g, [[17, 84, 29], [36, 106, 29]], P.firDark, 1.5, 'timber');
  strand(g, [[119, 84, 29], [100, 106, 29]], P.firDark, 1.5, 'timber');
}

function buildSlattedBaseAndMendingBench(g, P) {
  // Lower empty ventilated slatted storage rack spanning between rear A-frame skids (y = 8..11, z = 14..32)
  g.box(21, 7, 15, 115, 9, 17, P.firDark, 'timber');
  g.box(21, 7, 29, 115, 9, 31, P.firDark, 'timber');
  for (let sx = 24; sx <= 112; sx += 5) {
    g.box(sx, 10, 14, sx + 3, 11, 32, P.oakHoney, 'timber');
  }

  // Front empty oak net-mending bench (x = 34..102, y = 0..26, z = 42..51 -> surfaceTopY = 0.459m)
  for (const bx of [37, 95]) {
    g.box(bx, 0, 43, bx + 4, 23, 50, P.firDark, 'timber');
    g.box(bx, 0, 43, bx + 4, 2, 50, P.castIron, 'iron');
  }
  g.box(41, 10, 45, 95, 13, 48, P.firWeathered, 'timber');
  g.box(34, 24, 42, 102, 26, 51, P.oakHoney, 'timber');
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();

  buildAFrameAndPeggedBeam(g, P);
  buildSlattedBaseAndMendingBench(g, P);

  ctx.inspectGrid?.(g, 'root');

  return finish(id, g, { ...ctx, lodLevel: lod }, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: Object.freeze([]),
    clothParts,
    kineticParts,
    kineticMetadata,
  });
}

export const buildP3aNetDryingRack = build;
export default build;
