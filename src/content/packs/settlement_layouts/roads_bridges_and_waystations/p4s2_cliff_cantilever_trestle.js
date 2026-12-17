/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_cliff_cantilever_trestle.js
 * Phase 4 Wave P4B15 (Seat neon02) Building Asset Upgrade:
 * `c10_rdw_cliff_cantilever_trestle` - 山崖挑栈桥 (Cliffside Cantilever Timber Trestle).
 *
 * Mountain Civil Engineering & Interactive Upgrades:
 *  - Massive stratified granite cliff-retaining wall grounded continuously at `y = 0`
 *    (`13.8m x 7.7m x 6.4m`, VS = 0.1m, front +Z chasm view), reinforced by battered
 *    masonry buttresses, stepped rock strata, mossy seepage ledges, and twin trailhead
 *    stone portal abutments.
 *  - Seven deep-socketed horizontal pine cantilever girders braced by continuous
 *    6-connected diagonal knee-brace struts and forged-iron bolt straps carrying a
 *    walkable planked mountain roadway (`3.0m` above cliff base) with pierced outer
 *    safety balustrades and an overhanging mono-pitch rockfall-shelter slate gallery roof.
 *  - Central cliffside dry-masonry spring drinking trough (`waterLayout` v2 pool +
 *    cliff-seep bronze spout `pour` flow, zero static water voxels), 4 fixed trailhead
 *    iron lanterns (`emissive_glow` 3x3x3 + 8 `glassPanes`), 4 mountain-pass wind
 *    pennants (`clothParts`, `pin: 'top'`), and 3 separable kinetic sub-meshes:
 *    operable `trestle_pass_barrier` (`actuator`+`rotate`) and twin oscillating
 *    gale lanterns (`trestle_west_gale_lantern`, `trestle_east_gale_lantern`).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_cliff_cantilever_trestle';

const VS = 0.1; // 0.10m per voxel
const W = 148;
const H = 86;
const D = 76;

const DECK_Y = 30; // 3.0m walkable cantilever plank roadway
const PLATE_Y = 58; // 5.8m gallery outer eaves plate

// Cliffside spring dry-masonry drinking trough (zero static water voxels)
const POOL_X0 = 66;
const POOL_X1 = 80;
const POOL_Z0 = 28;
const POOL_Z1 = 35;
const POOL_FLOOR_Y = 31;
const POOL_LEVEL_Y = 34;
const POOL_RIM_Y = 36;

const GATE_NODE = 'trestle_pass_barrier';
const WEST_LANTERN_NODE = 'trestle_west_gale_lantern';
const EAST_LANTERN_NODE = 'trestle_east_gale_lantern';

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 109,
  name: '山崖挑栈桥',
  nameEn: 'Cliffside Cantilever Timber Trestle',
  lore: '陡峭山崖腰部凿孔深插粗方木悬挑托梁，下方斜撑牛腿顶住层状岩壁，上铺防滑厚板栈道、双层护栏与防落石斜坡板瓦长廊，崖壁引山泉入石槽，外悬防风铁灯。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'cliff_cantilever_trestle',
  footprintM: Object.freeze([13.8, 6.4]),
  heightM: 7.7,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 2.8,
  doorClearHeightM: 2.6,
  groundOffsetY: 0,
  style: 'mountain_cliff_cantilever_gallery',
  tags: Object.freeze(['road_network', 'trestle', 'cliff_road', 'mountain_pass']),
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'seven_bay_cantilever_timber_gallery_with_diagonal_knee_braces_balustrade_and_rockfall_eaves',
    openings: Object.freeze(['chasm_view_gallery_bays']),
    ornament: Object.freeze(['diagonal_knee_braces', 'forged_iron_bolt_straps', 'oscillating_gale_lanterns', 'wind_pennants']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'stratified_battered_granite_cliff_retaining_wall_with_buttresses_and_talus_footings',
    openings: Object.freeze(['cliff_drainage_weeps']),
    ornament: Object.freeze(['stepped_rock_strata', 'granite_buttresses', 'moss_seepage_bands']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_trailhead_stone_portal_abutment_with_operable_pass_barrier_and_lantern',
    openings: Object.freeze(['west_trestle_portal']),
    ornament: Object.freeze(['stone_portal_pier', 'operable_pass_barrier', 'trailhead_lantern']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_trailhead_stone_portal_abutment_with_mileage_marker_and_lantern',
    openings: Object.freeze(['east_trestle_portal']),
    ornament: Object.freeze(['stone_portal_pier', 'mileage_stone_marker', 'trailhead_lantern']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([2.7]),
  zones: Object.freeze([
    Object.freeze({ id: 'cliff_cantilever_gallery_deck', floor: 0, purpose: 'sheltered_mountain_pass_carriageway' }),
    Object.freeze({ id: 'cliff_spring_rest_alcove', floor: 0, purpose: 'wayfarer_water_draw_and_rest_bench' }),
  ]),
});

function makeSocket(id, kind, label, pos, facing) {
  const [x, y, z] = pos;
  const dx = facing === '+X' ? 0.6 : facing === '-X' ? -0.6 : 0;
  const dz = facing === '+Z' ? 0.6 : facing === '-Z' ? -0.6 : 0;
  return Object.freeze({
    id,
    kind,
    label,
    position: Object.freeze([x, y, z]),
    facing,
    approachLocal: Object.freeze({ position: Object.freeze({ x: +(x + dx).toFixed(3), y, z: +(z + dz).toFixed(3) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: +(x + dx * 1.2).toFixed(3), y, z: +(z + dz * 1.2).toFixed(3) }) }),
  });
}

export const furnishingMeta = Object.freeze({
  style: 'mountain_pass_trestle_waystation',
  interactionSockets: Object.freeze([
    makeSocket('west_trestle_portal', 'door', '西栈口关隘栏门', [-5.8, 3.1, 0.8], '-X'),
    makeSocket('east_trestle_portal', 'door', '东栈口山道入口', [5.8, 3.1, 0.8], '+X'),
    makeSocket('cliff_spring_trough', 'water', '崖壁山泉石水槽', [0.0, 3.1, -0.4], '+Z'),
    makeSocket('trestle_emergency_cache', 'storage', '栈道应急绳索铁箱', [-2.6, 3.1, -0.5], '+Z'),
    makeSocket('trestle_rest_bench_w', 'seat', '西侧歇脚木凳', [-1.8, 3.1, -0.4], '+Z'),
    makeSocket('trestle_rest_bench_e', 'seat', '东侧歇脚木凳', [2.2, 3.1, -0.4], '+Z'),
    makeSocket('cliff_mileage_marker', 'text', '山口里程碑刻', [4.8, 3.1, -0.4], '+Z'),
    makeSocket('chasm_overlook_post', 'clue', '绝壁眺望护栏', [0.0, 3.1, 2.2], '+Z'),
  ]),
  storageProfile: Object.freeze({
    id: 'trestle_emergency_cache',
    kind: 'waystation_chest',
    containerType: 'iron_bound_mountain_rescue_chest',
    slots: 16,
    tags: Object.freeze(['climbing_rope', 'lantern_oil', 'rock_pitons', 'trail_rations']),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-5.6, 3.1, 2.1]),
    range: 1.4,
    speed: 1.6,
    defaultState: 'closed',
  }),
  Object.freeze({
    id: WEST_LANTERN_NODE,
    node: WEST_LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-4.0, 4.6, 2.8]),
    amplitude: 0.16,
    speed: 1.35,
    phase: 0.2,
  }),
  Object.freeze({
    id: EAST_LANTERN_NODE,
    node: EAST_LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([4.0, 4.6, 2.8]),
    amplitude: 0.16,
    speed: 1.35,
    phase: 1.4,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'west_trestle_portal', kind: 'door', socket: 'west_trestle_portal', node: GATE_NODE, at: Object.freeze([-5.8, 3.1, 0.8]) }),
    Object.freeze({ id: 'east_trestle_portal', kind: 'door', socket: 'east_trestle_portal', at: Object.freeze([5.8, 3.1, 0.8]) }),
    Object.freeze({ id: 'cliff_spring_trough', kind: 'water', socket: 'cliff_spring_trough', at: Object.freeze([0.0, 3.1, -0.4]) }),
    Object.freeze({
      id: 'trestle_emergency_cache',
      kind: 'storage',
      socket: 'trestle_emergency_cache',
      at: Object.freeze([-2.6, 3.1, -0.5]),
      slots: 16,
      accepts: Object.freeze(['climbing_rope', 'lantern_oil', 'rock_pitons', 'trail_rations']),
    }),
    Object.freeze({ id: 'trestle_rest_bench_w', kind: 'seat', socket: 'trestle_rest_bench_w', at: Object.freeze([-1.8, 3.1, -0.4]) }),
    Object.freeze({ id: 'trestle_rest_bench_e', kind: 'seat', socket: 'trestle_rest_bench_e', at: Object.freeze([2.2, 3.1, -0.4]) }),
    Object.freeze({ id: 'cliff_mileage_marker', kind: 'text', socket: 'cliff_mileage_marker', at: Object.freeze([4.8, 3.1, -0.4]) }),
    Object.freeze({ id: 'chasm_overlook_post', kind: 'clue', socket: 'chasm_overlook_post', at: Object.freeze([0.0, 3.1, 2.2]) }),
  ]),
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.width;
  const gy = g.dimY ?? g.height;
  const gz = g.dimZ ?? g.depth;
  let minX = gx, maxX = -1;
  let minY = gy, maxY = -1;
  let minZ = gz, maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
        if (g.isSolid ? g.isSolid(x, y, z) : g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.76,
    metalness: 0.3,
    groundOffsetY: 0,
  });
  const buffers = [];
  for (const buf of (handle.object3D?.buffers ?? handle.buffers ?? [])) {
    if (buf.positions && buf.positions.length > 0) {
      let minY = Infinity;
      for (let i = 1; i < buf.positions.length; i += 3) {
        if (buf.positions[i] < minY) minY = buf.positions[i];
      }
      if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
        const shifted = new Float32Array(buf.positions.length);
        for (let i = 0; i < buf.positions.length; i += 3) {
          shifted[i] = buf.positions[i];
          shifted[i + 1] = buf.positions[i + 1] - minY;
          shifted[i + 2] = buf.positions[i + 2];
        }
        buf.positions = shifted;
      }
    }
    buf.name = buf.materialKey || name;
    buffers.push(buf);
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    buffers,
    children: [],
  };
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Immediately evaluated mountain cliff, pine timber & slate palette (16 distinct colors)
  const cliffBasalt = paint('ashlar', 0x3b424a);
  const cliffGranite = paint('ashlar', 0x57606a);
  const cliffStrata = paint('ashlar', 0x767f88);
  const cliffAshlar = paint('ashlar', 0xa8a59c);
  const cliffMoss = paint('plaster', 0x3f5e42);
  const pineDark = paint('timber', 0x3c291b);
  const pineBeam = paint('timber', 0x583e28);
  const pinePlank = paint('timber', 0x7e5c3e);
  const pineLight = paint('timber', 0xa47f58);
  const pineEnd = paint('endgrain', 0xd1af7d);
  const slateRoof = paint('tile', 0x344452);
  const slateLight = paint('tile', 0x4d6274);
  const copperFlash = paint('tile', 0x3a776a);
  const ironDark = paint('metal', 0x242931);
  const ironSteel = paint('metal', 0x62707e);
  const bronzeTrim = paint('metal', 0xb68d3c);

  // 1. Massive Stratified Mountain Cliff Wall & Battered Retaining Buttresses (grounded y = 0..76)
  // Base talus footing extending forward slightly for stability (`y = 0..10`)
  g.box(6, 0, 6, 141, 10, 31, cliffBasalt);
  g.box(6, 11, 6, 141, 34, 28, cliffGranite);
  g.box(6, 35, 6, 141, 58, 26, cliffStrata);
  g.box(6, 59, 6, 141, 76, 24, cliffGranite);
  // Stratified geological horizontal bands & moss seepage patches on cliff face
  g.box(6, 18, 26, 141, 21, 29, cliffStrata);
  g.box(6, 44, 25, 141, 47, 27, cliffAshlar);
  for (let mx = 16; mx <= 130; mx += 18) {
    g.box(mx, 6, 29, mx + 7, 13, 31, cliffMoss);
    g.box(mx + 4, 34, 26, mx + 9, 39, 28, cliffMoss);
  }
  // Battered masonry retaining piers along the lower cliff face (`z = 26..32, y = 0..29`)
  const bayXs = [14, 34, 54, 74, 94, 114, 134];
  for (const bx of bayXs) {
    g.box(bx - 3, 0, 26, bx + 3, 14, 33, cliffAshlar);
    g.box(bx - 2, 15, 26, bx + 2, 29, 31, cliffGranite);
    // Socket collar stone at beam anchor
    g.box(bx - 3, 26, 25, bx + 3, 30, 30, cliffAshlar);
  }
  // Twin West & East Stone Trailhead Portal Abutments (grounded solidly to y = 0!)
  for (const ax of [6, 134]) {
    g.box(ax, 0, 28, ax + 7, DECK_Y, 63, cliffGranite);
    g.box(ax, DECK_Y - 1, 28, ax + 7, DECK_Y, 63, cliffAshlar);
    // Outer stone portal pier flanking roadway entrance
    g.box(ax + 1, DECK_Y + 1, 57, ax + 6, PLATE_Y, 63, cliffAshlar);
    g.box(ax + 1, DECK_Y + 1, 28, ax + 6, PLATE_Y + 6, 33, cliffAshlar);
  }

  // 2. Seven Deep-Socketed Cantilever Pine Girders & Continuous 6-Connected Diagonal Knee-Braces
  for (const bx of bayXs) {
    // Main horizontal cantilever girder (`z = 24..64`, `y = 27..29`) with iron bolt straps & endgrain
    g.box(bx - 1, DECK_Y - 3, 24, bx + 1, DECK_Y - 1, 64, pineDark);
    g.box(bx - 1, DECK_Y - 2, 64, bx + 1, DECK_Y - 2, 64, pineEnd);
    g.box(bx - 2, DECK_Y - 3, 30, bx + 2, DECK_Y - 1, 32, ironDark);
    g.box(bx - 2, DECK_Y - 3, 58, bx + 2, DECK_Y - 1, 60, ironDark);

    // Continuous 6-connected diagonal knee-brace strut from lower cliff socket (z=28, y=10) to girder (z=59, y=27)
    for (let s = 0; s <= 31; s += 1) {
      const z = 28 + s;
      const y = 10 + Math.round((s / 31) * 17);
      g.box(bx - 1, y, z, bx + 1, y + 2, z + 1, pineBeam);
    }
    // Secondary short corbel brace (`z = 29..42, y = 20..27`)
    for (let s = 0; s <= 13; s += 1) {
      const z = 29 + s;
      const y = 20 + Math.round((s / 13) * 7);
      g.box(bx - 1, y, z, bx + 1, y + 1, z + 1, pineDark);
    }
  }
  // Longitudinal sway-bracing ledger beam connecting all 7 diagonal struts (`z = 46, y = 19..21`)
  g.box(14, 19, 45, 134, 21, 47, pineDark);

  // 3. Walkable Transverse Timber Plank Roadway, Wheel Curbs & Outer Safety Balustrade
  for (let px = 14; px <= 133; px += 2) {
    g.box(px, DECK_Y, 28, px + 1, DECK_Y, 62, (px % 4 === 0) ? pinePlank : pineLight);
  }
  // Inner & outer wheel-guard curbs (`y = DECK_Y+1`)
  g.box(14, DECK_Y + 1, 28, 133, DECK_Y + 1, 29, pineDark);
  g.box(14, DECK_Y + 1, 61, 133, DECK_Y + 1, 62, pineDark);

  // Outer Gallery Roof Posts & Pierced Timber Safety Balustrade (`z = 61..62`)
  for (const bx of bayXs) {
    g.box(bx - 1, DECK_Y + 1, 60, bx + 1, PLATE_Y, 62, pineDark);
    // Upper knee-brace corbel supporting eaves purlin
    g.box(bx - 1, PLATE_Y - 5, 56, bx + 1, PLATE_Y - 2, 60, pineBeam);
    // Horizontal tie beam back into cliff wall (`z = 25..62, y = PLATE_Y..PLATE_Y+2`)
    g.box(bx - 1, PLATE_Y - 1, 25, bx + 1, PLATE_Y + 1, 62, pineBeam);
  }
  // Continuous outer top handrail (`y = DECK_Y+10`) & mid rail (`y = DECK_Y+6`) + pierced balusters
  g.box(14, DECK_Y + 10, 60, 133, DECK_Y + 11, 63, pineBeam);
  g.box(14, DECK_Y + 5, 61, 133, DECK_Y + 6, 62, pinePlank);
  for (let ux = 18; ux <= 130; ux += 4) {
    g.box(ux, DECK_Y + 2, 61, ux + 1, DECK_Y + 9, 62, pineLight);
  }
  // Outer eaves longitudinal purlin beam (`y = PLATE_Y-1..PLATE_Y+1`)
  g.box(8, PLATE_Y - 1, 60, 139, PLATE_Y + 1, 63, pineDark);

  // 4. Overhanging Mono-Pitch Rockfall-Shelter Slate Gallery Roof (`z = 22..68, y = 56..68`)
  for (let dz = 0; dz <= 46; dz += 1) {
    const z = 22 + dz;
    const y = Math.round(68 - (dz / 46) * 12);
    const col = (dz % 4 === 0) ? slateLight : slateRoof;
    g.box(6, y, z, 141, y + 2, z, col);
  }
  // Copper cliff-flashing hood along top roof-to-cliff junction (`z = 21..24, y = 69..71`)
  g.box(6, 69, 21, 141, 71, 24, copperFlash);
  // Exposed dark-pine rafter tails under outer eaves (`z = 63..67`)
  for (let rx = 14; rx <= 134; rx += 10) {
    g.box(rx, PLATE_Y - 3, 63, rx + 1, PLATE_Y - 1, 67, pineDark);
  }

  // 5. Cliffside Spring Drinking Trough (ZERO static water voxels!), Wayfarer Benches, Cache & Lanterns
  // Dry-masonry granite spring trough (`x = 66..80, z = 28..35`)
  g.box(POOL_X0, DECK_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y, POOL_Z1, cliffGranite);
  g.clearBox(POOL_X0 + 2, POOL_FLOOR_Y + 1, POOL_Z0 + 2, POOL_X1 - 2, POOL_RIM_Y + 2, POOL_Z1 - 2);
  g.box(POOL_X0, POOL_RIM_Y, POOL_Z0, POOL_X1, POOL_RIM_Y, POOL_Z0 + 1, cliffAshlar);
  g.box(POOL_X0, POOL_RIM_Y, POOL_Z1 - 1, POOL_X1, POOL_RIM_Y, POOL_Z1, cliffAshlar);
  // Bronze cliff-seep water spout projecting from cliff above trough
  g.box(72, POOL_RIM_Y + 3, 25, 74, POOL_RIM_Y + 5, 31, bronzeTrim);

  // Two oak wayfarer rest benches, iron-bound emergency rescue chest & stone mileage marker
  g.box(48, DECK_Y + 1, 28, 60, DECK_Y + 4, 33, pinePlank);
  g.box(88, DECK_Y + 1, 28, 100, DECK_Y + 4, 33, pinePlank);
  g.box(36, DECK_Y + 1, 28, 44, DECK_Y + 6, 33, ironDark);
  g.box(36, DECK_Y + 3, 28, 44, DECK_Y + 4, 34, bronzeTrim);
  g.box(118, DECK_Y + 1, 28, 124, DECK_Y + 11, 32, cliffAshlar);
  g.box(119, DECK_Y + 5, 32, 123, DECK_Y + 8, 33, bronzeTrim);

  // 4 Fixed Wrought-Iron Trailhead & Cliff-Alcove Lanterns (`emissive_glow` 3x3x3 + 8 `glassPanes`)
  const glassRecords = [];
  const fixedLanterns = [
    { x: 10, y: DECK_Y + 18, z: 60 },
    { x: 137, y: DECK_Y + 18, z: 60 },
    { x: 64, y: DECK_Y + 16, z: 29 },
    { x: 82, y: DECK_Y + 16, z: 29 },
  ];
  for (const fl of fixedLanterns) {
    // Solid iron wall bracket welded to pier/cliff
    g.box(fl.x - 2, fl.y - 1, fl.z - 2, fl.x + 2, fl.y, fl.z + 2, ironDark);
    for (const dx of [-2, 2]) {
      for (const dz of [-2, 2]) {
        g.box(fl.x + dx, fl.y + 1, fl.z + dz, fl.x + dx, fl.y + 4, fl.z + dz, ironDark);
      }
    }
    g.box(fl.x - 1, fl.y + 1, fl.z - 1, fl.x + 1, fl.y + 3, fl.z + 1, 0xffd066, 'emissive_glow');
    g.box(fl.x - 2, fl.y + 4, fl.z - 2, fl.x + 2, fl.y + 5, fl.z + 2, bronzeTrim);
    glassRecords.push({ axis: 'z', x: fl.x + 0.5, y: fl.y + 2.5, z: fl.z + 2.5, w: 0.42, h: 0.42 });
    glassRecords.push({ axis: 'x', x: fl.x + 2.5, y: fl.y + 2.5, z: fl.z + 0.5, w: 0.42, h: 0.42 });
  }

  // Projecting iron brackets on West & East outer gallery posts (`x = 34, 114`) for oscillating gale lanterns
  g.box(33, PLATE_Y - 3, 62, 35, PLATE_Y - 2, 66, ironDark);
  g.box(113, PLATE_Y - 3, 62, 115, PLATE_Y - 2, 66, ironDark);

  // 6. Four Mountain-Pass Wind Pennants (`clothParts`, pin: 'top')
  const clothAnchors = [
    { x: 34, y: PLATE_Y - 2, z: 64, w: 0.54, h: 1.25, tint: 0x9b2d24, phase: 0.2 },
    { x: 54, y: PLATE_Y - 2, z: 64, w: 0.54, h: 1.25, tint: 0xc28f34, phase: 0.9 },
    { x: 94, y: PLATE_Y - 2, z: 64, w: 0.54, h: 1.25, tint: 0xc28f34, phase: 1.6 },
    { x: 114, y: PLATE_Y - 2, z: 64, w: 0.54, h: 1.25, tint: 0x9b2d24, phase: 2.3 },
  ];
  for (const b of clothAnchors) {
    g.box(b.x - 2, b.y, b.z - 2, b.x + 2, b.y + 1, b.z, pineDark);
  }

  // Exact tight occupied bounds alignment matching meshWithBakedAO()
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (x) => +((x - cx) * VS).toFixed(4);
  const toY = (y) => +((y - occ.minY) * VS).toFixed(4);
  const toZ = (z) => +((z - cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRecords.map((w) =>
      Object.freeze({
        position: Object.freeze([toX(w.x), toY(w.y), toZ(w.z)]),
        size: Object.freeze([w.w, w.h]),
        rotation: Object.freeze(w.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]),
        tint: 0xf7e1a8,
        opacity: 0.42,
      })
    )
  );

  const clothParts = Object.freeze(
    clothAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toX(b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.z + 0.5),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.11,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout: cliffside spring trough pool + cliff-seep bronze spout pour flow
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'cliff_spring_trough',
        outlineXZ: Object.freeze([
          Object.freeze([toX(POOL_X0 + 1.5), toZ(POOL_Z0 + 1.5)]),
          Object.freeze([toX(POOL_X1 - 1.5), toZ(POOL_Z0 + 1.5)]),
          Object.freeze([toX(POOL_X1 - 1.5), toZ(POOL_Z1 - 1.5)]),
          Object.freeze([toX(POOL_X0 + 1.5), toZ(POOL_Z1 - 1.5)]),
        ]),
        bottomY: toY(POOL_FLOOR_Y),
        levelY: toY(POOL_LEVEL_Y),
        rimY: toY(POOL_RIM_Y),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'cliff_spring_pour',
        kind: 'pour',
        source: Object.freeze([toX(73), toY(POOL_RIM_Y + 4), toZ(30)]),
        receiver: 'cliff_spring_trough',
        landingXZ: Object.freeze([toX(73), toZ(32)]),
        widthM: 0.14,
      }),
    ]),
  });

  // 7. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Operable Iron-and-Pine Mountain Pass Barrier Gate at West Portal (2x18x22)
  const gateGrid = new VoxelCraftGrid(2, 18, 22, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 1, 17, 1, ironDark);
  gateGrid.box(0, 0, 20, 1, 17, 21, ironDark);
  gateGrid.box(0, 2, 0, 1, 4, 21, pineBeam);
  gateGrid.box(0, 13, 0, 1, 15, 21, pineBeam);
  gateGrid.box(0, 8, 0, 1, 9, 21, bronzeTrim);
  for (const gz of [6, 11, 16]) {
    gateGrid.box(0, 4, gz, 1, 13, gz + 1, ironSteel);
  }
  const gatePivot = Object.freeze([toX(14), toY(DECK_Y + 1), toZ(36)]);

  // Sub-mesh B & C: Twin Oscillating Wrought-Iron Mountain Gale Lanterns (6x9x6)
  function makeGaleLanternGrid() {
    const lg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
    lg.box(2, 6, 2, 3, 8, 3, ironDark);
    lg.box(1, 5, 1, 4, 5, 4, bronzeTrim);
    lg.box(2, 2, 2, 3, 4, 3, 0xffd066, 'emissive_glow');
    lg.box(1, 0, 1, 4, 1, 4, ironDark);
    return lg;
  }
  const westLanternPivot = Object.freeze([toX(34), toY(PLATE_Y - 12), toZ(65)]);
  const eastLanternPivot = Object.freeze([toX(114), toY(PLATE_Y - 12), toZ(65)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gatePivot }),
    Object.freeze({ ...kineticParts[1], pivot: westLanternPivot }),
    Object.freeze({ ...kineticParts[2], pivot: eastLanternPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.8,
    metalness: 0.26,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    waterLayout,
    kineticParts: resolvedKineticParts,
  });

  const gateNode = buildKineticSubNode(GATE_NODE, gateGrid, gatePivot, lodLevel);
  const westNode = buildKineticSubNode(WEST_LANTERN_NODE, makeGaleLanternGrid(), westLanternPivot, lodLevel);
  const eastNode = buildKineticSubNode(EAST_LANTERN_NODE, makeGaleLanternGrid(), eastLanternPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    gateNode,
    westNode,
    eastNode,
  ];
  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const c of (node.children ?? [])) {
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(handle.object3D);
    };
  }

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
