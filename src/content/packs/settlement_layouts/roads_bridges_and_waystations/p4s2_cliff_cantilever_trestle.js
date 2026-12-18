/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_cliff_cantilever_trestle.js
 * Unified Variant B Architectural Mastercraft Upgrade (U1A01):
 * `c10_rdw_cliff_cantilever_trestle` - 山崖挑栈桥 (Cliffside Cantilever Timber Trestle).
 *
 * 0.0625m (1/16m) Micro-Voxel Civil Engineering & Interactive Architecture:
 *  - Stratified granite cliff-retaining wall grounded continuously at `y = 0`
 *    (`13.6m x 7.7m x 6.3m`, VS = 0.0625m, front +Z chasm view), reinforced by
 *    `ArchitecturalRelief` stepped retaining piers, carved west/east trailhead stone
 *    portal arches (`archRing` + `steppedPier`), a recessed spring-trough arch niche,
 *    stepped rock strata, and mossy seepage ledges.
 *  - Seven deep-socketed horizontal pine cantilever girders braced by continuous
 *    6-connected diagonal knee-brace struts with forged-iron collar hoops and bolt
 *    straps carrying a walkable planked mountain roadway (`3.0m` above cliff base)
 *    with pierced outer balustrades, stepped post capitals, and an overhanging
 *    mono-pitch rockfall-shelter slate gallery roof with dense exposed rafter tails.
 *  - Central cliffside dry-masonry spring drinking trough (`waterLayout` v2 pool +
 *    cliff-seep bronze spout `pour` flow, zero static water voxels), 4 fixed trailhead
 *    iron lanterns (`emissive_glow` + 8 `glassPanes`), 4 mountain-pass wind pennants
 *    (`clothParts`, `pin: 'top'`), and 3 separable kinetic sub-meshes:
 *    `trestle_pass_barrier`, `trestle_west_gale_lantern`, `trestle_east_gale_lantern`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';
import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_cliff_cantilever_trestle';

const VS = 0.0625; // 1/16m per voxel (scaled 1.6x from 0.10m baseline)
const W = 237;
const H = 138;
const D = 122;

const DECK_Y = 48; // 3.0m walkable cantilever plank roadway
const PLATE_Y = 93; // 5.8125m gallery outer eaves plate

// Cliffside spring dry-masonry drinking trough (zero static water voxels)
const POOL_X0 = 106;
const POOL_X1 = 128;
const POOL_Z0 = 45;
const POOL_Z1 = 56;
const POOL_FLOOR_Y = 50;
const POOL_LEVEL_Y = 54;
const POOL_RIM_Y = 58;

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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "cliff_spring_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 199,
    spillRimY: 3.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "cliff_spring_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.0625,
          y: 3.625,
          z: -0.625,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "cliff_spring_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -0.0625,
          y: 3.775,
          z: -0.6625,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "cliff_spring_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -0.0625,
      y: 3.875,
      z: -0.625,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Rich mountain cliff, pine timber, slate & forged metal paint() palette
  const cliffBasalt = paint('ashlar', 0x3b424a);
  const cliffGranite = paint('ashlar', 0x57606a);
  const cliffStrata = paint('ashlar', 0x767f88);
  const cliffAshlar = paint('ashlar', 0xa8a59c);
  const sandstoneKey = paint('ashlar', 0xc2b8a3);
  const cliffMoss = paint('plaster', 0x3f5e42);
  const cliffLichen = paint('plaster', 0x6c7a56);
  const pineDark = paint('timber', 0x3c291b);
  const pineBeam = paint('timber', 0x583e28);
  const pinePlank = paint('timber', 0x7e5c3e);
  const pineLight = paint('timber', 0xa47f58);
  const pineWeathered = paint('timber', 0x6b5039);
  const pineEnd = paint('endgrain', 0xd1af7d);
  const slateRoof = paint('tile', 0x344452);
  const slateLight = paint('tile', 0x4d6274);
  const slateRidge = paint('tile', 0x2a3743);
  const copperFlash = paint('tile', 0x3a776a);
  const copperPatina = paint('plaster', 0x4e8f7e);
  const ironDark = paint('metal', 0x242931);
  const ironSteel = paint('metal', 0x62707e);
  const bronzeTrim = paint('metal', 0xb68d3c);
  const bronzeAged = paint('metal', 0x8d6e30);

  // 1. Massive Stratified Mountain Cliff Wall & Battered Retaining Buttresses (grounded y = 0..122)
  g.box(10, 0, 10, 226, 16, 49, cliffBasalt);
  g.box(10, 17, 10, 226, 54, 45, cliffGranite);
  g.box(10, 55, 10, 226, 93, 42, cliffStrata);
  g.box(10, 94, 10, 226, 122, 38, cliffGranite);

  // Stratified geological horizontal ledges, talus ribs & moss seepage patches on cliff face
  g.box(10, 28, 42, 226, 33, 47, cliffStrata);
  g.box(10, 70, 40, 226, 75, 44, cliffAshlar);
  g.box(10, 104, 36, 226, 108, 40, cliffStrata);
  for (let mx = 26; mx <= 208; mx += 28) {
    g.box(mx, 10, 46, mx + 11, 21, 50, cliffMoss);
    g.box(mx + 4, 18, 47, mx + 9, 23, 50, cliffLichen);
    g.box(mx + 6, 54, 41, mx + 15, 62, 44, cliffMoss);
    g.box(mx + 10, 95, 37, mx + 18, 101, 40, cliffLichen);
  }

  // ArchitecturalRelief stepped retaining buttress piers along lower cliff face & rear cliff ribs
  const bayXs = [22, 54, 86, 118, 150, 182, 214];
  const cliffLowerFront = wallFrame(g, 'front', 46);
  const cliffUpperFront = wallFrame(g, 'front', 41);
  const cliffRear = wallFrame(g, 'rear', 14);
  for (const bx of bayXs) {
    steppedPier(cliffLowerFront, {
      center: bx,
      base: 0,
      spring: DECK_Y - 2,
      half: 4,
      stone: cliffGranite,
      trim: cliffAshlar,
    });
    // Heavy carved stone socket collar around cantilever girder anchor
    g.box(bx - 5, DECK_Y - 7, 40, bx + 5, DECK_Y, 49, cliffAshlar);
    g.box(bx - 6, DECK_Y - 8, 41, bx + 6, DECK_Y - 7, 48, sandstoneKey);
    // Rear cliff battered rib for multi-face masonry depth
    steppedPier(cliffRear, {
      center: bx,
      base: 0,
      spring: 68,
      half: 2,
      stone: cliffBasalt,
      trim: cliffGranite,
    });
  }
  // Upper cliff pilasters framing gallery bays (recessed flush with cliff, clear of roadway)
  for (const bx of [54, 86, 150, 182]) {
    steppedPier(cliffUpperFront, {
      center: bx,
      base: DECK_Y + 2,
      spring: PLATE_Y - 2,
      half: 2,
      stone: cliffGranite,
      trim: cliffAshlar,
    });
  }

  // Twin West & East Stone Trailhead Portal Abutments + ArchitecturalRelief Arches & Stepped Piers
  for (const ax of [10, 214]) {
    g.box(ax, 0, 45, ax + 11, DECK_Y, 101, cliffGranite);
    g.box(ax, DECK_Y - 2, 45, ax + 11, DECK_Y, 101, cliffAshlar);
    // Inner and outer stone portal piers flanking clear mountain roadway (z = 54..90 unobstructed)
    g.box(ax + 1, DECK_Y + 1, 91, ax + 10, PLATE_Y, 101, cliffAshlar);
    g.box(ax + 1, DECK_Y + 1, 45, ax + 10, PLATE_Y + 9, 53, cliffAshlar);
    // Stone plinth molding at pier bases
    g.box(ax, DECK_Y + 1, 90, ax + 11, DECK_Y + 3, 101, sandstoneKey);
    g.box(ax, DECK_Y + 1, 44, ax + 11, DECK_Y + 3, 54, sandstoneKey);
  }

  // Carved stone portal arches spanning West (-X) and East (+X) trailheads (open underneath!)
  const westPortal = wallFrame(g, 'left', 14);
  const eastPortal = wallFrame(g, 'right', 221);
  for (const portal of [westPortal, eastPortal]) {
    steppedPier(portal, {
      center: 96,
      base: DECK_Y,
      spring: 74,
      half: 3,
      stone: cliffAshlar,
      trim: sandstoneKey,
    });
    steppedPier(portal, {
      center: 48,
      base: DECK_Y,
      spring: 74,
      half: 3,
      stone: cliffAshlar,
      trim: sandstoneKey,
    });
    archRing(portal, {
      center: 72,
      spring: 74,
      radius: 16,
      thickness: 4,
      depth: 6,
      stone: cliffAshlar,
      joint: cliffBasalt,
      key: sandstoneKey,
    });
  }

  // Recessed stone arch niche above central cliffside spring drinking trough
  const springFront = wallFrame(g, 'front', 43);
  archRing(springFront, {
    center: 117,
    spring: 68,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: cliffAshlar,
    joint: cliffBasalt,
    key: sandstoneKey,
  });

  // 2. Seven Deep-Socketed Cantilever Pine Girders & Continuous 6-Connected Diagonal Knee-Braces
  for (const bx of bayXs) {
    // Main horizontal cantilever girder (`z = 38..103`, `y = 43..47`) with endgrain & iron bolt straps
    g.box(bx - 2, DECK_Y - 5, 38, bx + 2, DECK_Y - 1, 103, pineDark);
    g.box(bx - 1, DECK_Y - 4, 103, bx + 1, DECK_Y - 2, 103, pineEnd);
    // Forged-iron collar straps & bolt studs along girder
    for (const sz of [49, 74, 94]) {
      g.box(bx - 3, DECK_Y - 5, sz, bx + 3, DECK_Y - 1, sz + 2, ironDark);
      g.box(bx - 3, DECK_Y - 3, sz + 1, bx + 3, DECK_Y - 3, sz + 1, ironSteel);
    }

    // Continuous 6-connected diagonal knee-brace strut from cliff socket (z=45, y=16) to girder (z=95, y=43)
    const braceSteps = 50;
    for (let s = 0; s <= braceSteps; s += 1) {
      const z = 45 + s;
      const y = 16 + Math.round((s / braceSteps) * 27);
      g.box(bx - 2, y, z, bx + 2, y + 3, z + 1, pineBeam);
      // Forged-iron hoop collars binding the diagonal knee-brace at lower, mid, and upper thirds
      if (s === 12 || s === 26 || s === 40) {
        g.box(bx - 3, y - 1, z, bx + 3, y + 4, z + 2, ironDark);
        g.box(bx - 3, y + 1, z + 1, bx + 3, y + 2, z + 1, bronzeAged);
      }
    }
    // Secondary short corbel brace (`z = 46..67, y = 32..43`) with iron clamp
    for (let s = 0; s <= 21; s += 1) {
      const z = 46 + s;
      const y = 32 + Math.round((s / 21) * 11);
      g.box(bx - 2, y, z, bx + 2, y + 2, z + 1, pineDark);
      if (s === 10) {
        g.box(bx - 3, y, z, bx + 3, y + 2, z + 1, ironDark);
      }
    }
  }
  // Longitudinal sway-bracing ledger beam connecting all 7 diagonal struts (`z = 72..76, y = 30..34`)
  g.box(22, 30, 72, 214, 34, 76, pineDark);
  for (const bx of bayXs) {
    g.box(bx - 3, 29, 71, bx + 3, 35, 77, ironDark);
    g.box(bx - 1, 31, 77, bx + 1, 33, 77, bronzeTrim);
  }

  // 3. Walkable Transverse Timber Plank Roadway, Wheel Curbs & Pierced Outer Safety Balustrade
  for (let px = 22; px <= 213; px += 3) {
    const pMat = (px % 9 === 0) ? pineWeathered : (px % 6 === 0) ? pinePlank : pineLight;
    g.box(px, DECK_Y, 45, Math.min(213, px + 2), DECK_Y, 100, pMat);
  }
  // Inner & outer wheel-guard curbs with iron tie cleats (`y = DECK_Y+1..DECK_Y+2`)
  g.box(22, DECK_Y + 1, 45, 213, DECK_Y + 2, 47, pineDark);
  g.box(22, DECK_Y + 1, 98, 213, DECK_Y + 2, 100, pineDark);
  for (let cx = 30; cx <= 206; cx += 16) {
    g.box(cx, DECK_Y + 1, 98, cx + 1, DECK_Y + 2, 100, ironDark);
  }

  // Outer Gallery Roof Posts, Stepped Post Capitals, Corbels & Pierced Timber Safety Balustrade
  for (const bx of bayXs) {
    g.box(bx - 2, DECK_Y + 1, 96, bx + 2, PLATE_Y, 100, pineDark);
    // Iron post-shoe bracket at deck base
    g.box(bx - 3, DECK_Y + 1, 95, bx + 3, DECK_Y + 4, 101, ironDark);
    // Stepped decorative timber capital collar at handrail height & under eaves plate
    g.box(bx - 3, DECK_Y + 16, 95, bx + 3, DECK_Y + 18, 101, pineBeam);
    g.box(bx - 2, DECK_Y + 19, 96, bx + 2, DECK_Y + 19, 100, bronzeTrim);
    g.box(bx - 3, PLATE_Y - 4, 95, bx + 3, PLATE_Y - 2, 101, pineBeam);
    // Upper knee-brace corbels supporting eaves purlin (both along Z and X)
    g.box(bx - 2, PLATE_Y - 8, 90, bx + 2, PLATE_Y - 3, 96, pineBeam);
    g.box(bx - 6, PLATE_Y - 6, 97, bx + 6, PLATE_Y - 2, 99, pineBeam);
    // Horizontal tie beam back into cliff wall (`z = 40..100, y = PLATE_Y-2..PLATE_Y+1`)
    g.box(bx - 2, PLATE_Y - 2, 40, bx + 2, PLATE_Y + 1, 100, pineBeam);
    g.box(bx - 1, PLATE_Y - 1, 100, bx + 1, PLATE_Y, 100, pineEnd);
  }

  // Continuous molded outer top handrail (`y = DECK_Y+16..18`), mid rail (`y = DECK_Y+8..10`) & pierced balusters
  g.box(22, DECK_Y + 16, 96, 213, DECK_Y + 17, 101, pineBeam);
  g.box(22, DECK_Y + 18, 97, 213, DECK_Y + 18, 100, pineLight);
  g.box(22, DECK_Y + 8, 97, 213, DECK_Y + 10, 99, pinePlank);
  for (let ux = 28; ux <= 208; ux += 6) {
    g.box(ux, DECK_Y + 3, 97, ux + 1, DECK_Y + 15, 99, pineLight);
    // Intermediate newel finial stud every 18 voxels
    if ((ux - 28) % 18 === 0) {
      g.box(ux - 1, DECK_Y + 18, 97, ux + 2, DECK_Y + 19, 100, pineBeam);
      g.box(ux, DECK_Y + 20, 98, ux + 1, DECK_Y + 20, 99, bronzeTrim);
    }
  }
  // Outer eaves longitudinal purlin beam (`y = PLATE_Y-2..PLATE_Y+2`)
  g.box(13, PLATE_Y - 2, 96, 223, PLATE_Y + 2, 101, pineDark);

  // 4. Overhanging Mono-Pitch Rockfall-Shelter Slate Gallery Roof (`z = 35..110, y = 90..109`)
  for (let dz = 0; dz <= 75; dz += 1) {
    const z = 35 + dz;
    const y = Math.round(109 - (dz / 75) * 19);
    const col = (dz % 6 === 0) ? slateLight : (dz % 6 === 5) ? slateRidge : slateRoof;
    g.box(10, y, z, 226, y + 3, z, col);
  }
  // Standing-seam slate roof ribs & copper cliff-flashing hood along top roof-to-cliff junction
  for (let sx = 14; sx <= 222; sx += 16) {
    for (let dz = 2; dz <= 72; dz += 2) {
      const z = 35 + dz;
      const y = Math.round(109 - (dz / 75) * 19);
      g.box(sx, y + 4, z, sx + 1, y + 4, z + 1, slateRidge);
    }
  }
  g.box(10, 110, 34, 226, 114, 39, copperFlash);
  g.box(10, 114, 35, 226, 115, 38, copperPatina);
  // Dense exposed chamfered dark-pine eaves rafter tails & fascia board (`z = 101..109`)
  g.box(10, PLATE_Y - 2, 107, 226, PLATE_Y, 108, pineDark);
  for (let rx = 18; rx <= 218; rx += 8) {
    g.box(rx, PLATE_Y - 4, 101, rx + 2, PLATE_Y - 1, 108, pineDark);
    g.box(rx, PLATE_Y - 3, 109, rx + 2, PLATE_Y - 2, 109, pineEnd);
  }

  // 5. Cliffside Spring Drinking Trough (ZERO static water voxels!), Wayfarer Benches, Cache & Lanterns
  g.box(POOL_X0, DECK_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y, POOL_Z1, cliffGranite);
  g.clearBox(POOL_X0 + 3, POOL_FLOOR_Y + 1, POOL_Z0 + 3, POOL_X1 - 3, POOL_RIM_Y + 3, POOL_Z1 - 3);
  g.box(POOL_X0, POOL_RIM_Y, POOL_Z0, POOL_X1, POOL_RIM_Y, POOL_Z0 + 2, cliffAshlar);
  g.box(POOL_X0, POOL_RIM_Y, POOL_Z1 - 2, POOL_X1, POOL_RIM_Y, POOL_Z1, cliffAshlar);
  g.box(POOL_X0, POOL_RIM_Y, POOL_Z0, POOL_X0 + 2, POOL_RIM_Y, POOL_Z1, sandstoneKey);
  g.box(POOL_X1 - 2, POOL_RIM_Y, POOL_Z0, POOL_X1, POOL_RIM_Y, POOL_Z1, sandstoneKey);
  // Bronze cliff-seep water spout projecting from cliff above trough
  g.box(115, POOL_RIM_Y + 4, 40, 119, POOL_RIM_Y + 8, 49, bronzeTrim);
  g.box(116, POOL_RIM_Y + 5, 49, 118, POOL_RIM_Y + 7, 50, bronzeAged);

  // Two oak wayfarer rest benches (slatted seat + legs), iron-bound rescue chest & carved stone mileage marker
  for (const bx0 of [77, 141]) {
    g.box(bx0, DECK_Y + 1, 46, bx0 + 2, DECK_Y + 5, 52, pineDark);
    g.box(bx0 + 17, DECK_Y + 1, 46, bx0 + 19, DECK_Y + 5, 52, pineDark);
    g.box(bx0 - 1, DECK_Y + 6, 45, bx0 + 20, DECK_Y + 7, 53, pinePlank);
    g.box(bx0, DECK_Y + 7, 46, bx0 + 19, DECK_Y + 7, 52, pineLight);
  }
  g.box(58, DECK_Y + 1, 45, 70, DECK_Y + 9, 53, ironDark);
  g.box(58, DECK_Y + 5, 45, 70, DECK_Y + 6, 54, bronzeTrim);
  g.box(63, DECK_Y + 4, 53, 65, DECK_Y + 7, 54, ironSteel);
  g.box(189, DECK_Y + 1, 45, 198, DECK_Y + 17, 51, cliffAshlar);
  g.box(188, DECK_Y + 17, 44, 199, DECK_Y + 18, 52, sandstoneKey);
  g.box(191, DECK_Y + 8, 51, 196, DECK_Y + 13, 52, bronzeTrim);

  // 4 Fixed Wrought-Iron Trailhead & Cliff-Alcove Lanterns (`emissive_glow` + 8 `glassPanes`)
  const glassRecords = [];
  const fixedLanterns = [
    { x: 16, y: DECK_Y + 29, z: 96 },
    { x: 219, y: DECK_Y + 29, z: 96 },
    { x: 102, y: DECK_Y + 26, z: 46 },
    { x: 132, y: DECK_Y + 26, z: 46 },
  ];
  for (const fl of fixedLanterns) {
    g.box(fl.x - 3, fl.y - 2, fl.z - 3, fl.x + 3, fl.y, fl.z + 3, ironDark);
    for (const dx of [-3, 3]) {
      for (const dz of [-3, 3]) {
        g.box(fl.x + dx, fl.y + 1, fl.z + dz, fl.x + dx, fl.y + 6, fl.z + dz, ironDark);
      }
    }
    g.box(fl.x - 2, fl.y + 1, fl.z - 2, fl.x + 2, fl.y + 5, fl.z + 2, 0xffd066, 'emissive_glow');
    g.box(fl.x - 3, fl.y + 6, fl.z - 3, fl.x + 3, fl.y + 8, fl.z + 3, bronzeTrim);
    g.box(fl.x - 1, fl.y + 9, fl.z - 1, fl.x + 1, fl.y + 10, fl.z + 1, ironSteel);
    glassRecords.push({ axis: 'z', x: fl.x + 0.5, y: fl.y + 3.5, z: fl.z + 3.5, w: 0.42, h: 0.42 });
    glassRecords.push({ axis: 'x', x: fl.x + 3.5, y: fl.y + 3.5, z: fl.z + 0.5, w: 0.42, h: 0.42 });
  }

  // Projecting wrought-iron scroll brackets on West & East outer gallery posts (`x = 54, 182`) for gale lanterns
  for (const lx of [54, 182]) {
    g.box(lx - 1, PLATE_Y - 5, 100, lx + 1, PLATE_Y - 3, 106, ironDark);
    g.box(lx - 1, PLATE_Y - 8, 100, lx + 1, PLATE_Y - 5, 103, ironSteel);
  }

  // 6. Four Mountain-Pass Wind Pennants (`clothParts`, pin: 'top')
  const clothAnchors = [
    { x: 54, y: PLATE_Y - 3, z: 103, w: 0.54, h: 1.25, tint: 0x9b2d24, phase: 0.2 },
    { x: 86, y: PLATE_Y - 3, z: 103, w: 0.54, h: 1.25, tint: 0xc28f34, phase: 0.9 },
    { x: 150, y: PLATE_Y - 3, z: 103, w: 0.54, h: 1.25, tint: 0xc28f34, phase: 1.6 },
    { x: 182, y: PLATE_Y - 3, z: 103, w: 0.54, h: 1.25, tint: 0x9b2d24, phase: 2.3 },
  ];
  for (const b of clothAnchors) {
    g.box(b.x - 3, b.y, b.z - 3, b.x + 3, b.y + 1, b.z, pineDark);
    g.box(b.x - 1, b.y + 1, b.z - 1, b.x + 1, b.y + 2, b.z, bronzeTrim);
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
  

  // 7. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Operable Iron-and-Pine Mountain Pass Barrier Gate at West Portal (3x29x35 at 0.0625m)
  const gateGrid = new VoxelCraftGrid(3, 29, 35, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 2, 28, 2, ironDark);
  gateGrid.box(0, 0, 32, 2, 28, 34, ironDark);
  gateGrid.box(0, 3, 0, 2, 6, 34, pineBeam);
  gateGrid.box(0, 21, 0, 2, 24, 34, pineBeam);
  gateGrid.box(0, 12, 0, 2, 14, 34, bronzeTrim);
  for (const gz of [8, 14, 20, 26]) {
    gateGrid.box(0, 6, gz, 2, 22, gz + 1, ironSteel);
    gateGrid.box(1, 23, gz, 1, 27, gz + 1, ironSteel);
  }
  const gatePivot = Object.freeze([toX(22), toY(DECK_Y + 1), toZ(58)]);

  // Sub-mesh B & C: Twin Oscillating Wrought-Iron Mountain Gale Lanterns (10x14x10 at 0.0625m)
  function makeGaleLanternGrid() {
    const lg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
    lg.box(4, 10, 4, 5, 13, 5, ironDark);
    lg.box(2, 8, 2, 7, 9, 7, bronzeTrim);
    for (const lx of [2, 7]) {
      for (const lz of [2, 7]) {
        lg.box(lx, 2, lz, lx, 8, lz, ironDark);
      }
    }
    lg.box(3, 3, 3, 6, 7, 6, 0xffd066, 'emissive_glow');
    lg.box(2, 0, 2, 7, 2, 7, ironDark);
    lg.box(4, 0, 4, 5, 0, 5, bronzeAged);
    return lg;
  }
  const westLanternPivot = Object.freeze([toX(54), toY(PLATE_Y - 19), toZ(104)]);
  const eastLanternPivot = Object.freeze([toX(182), toY(PLATE_Y - 19), toZ(104)]);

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

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.75,7.75,6.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.5,"hz":2.55,"floorY":0,"ceiling":6.5875}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
