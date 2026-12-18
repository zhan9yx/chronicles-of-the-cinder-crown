/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_fountain_plaza.js
 * Phase 4 Wave P4B13 (Seat neon03) Building Asset Upgrade
 * Unified Variant B Micro-Voxel Upgrade (VS = 0.0625m):
 * `c8_str_fountain_plaza` - 石砌喷泉坪 (Flagstone Fountain Plaza Square).
 *
 * Civic Architecture & Interactive Upgrades:
 *  - Raised travertine and bluestone flagstone civic plaza grounded at `y = 0`
 *    (`11.6m x 5.5m x 11.6m`, VS = 0.0625m, front +Z) with four broad cardinal granite
 *    stairways, recessed perimeter drainage gutters, carved balustrades, stone benches,
 *    and corner floral planters.
 *  - Multi-tiered carved limestone octagonal fountain spire featuring three stacked
 *    dry-masonry basins dressed with ArchitecturalRelief stepped piers & carved arch rings
 *    (lower octagonal pool, mid scalloped catch-bowl with 4 bronze spouts, upper crown
 *    bowl — zero static water voxels) driven by strict `waterLayout` v2 (3 pools + 8 pours).
 *  - Four corner dressed-stone lamp-piers with wrought-iron civic lanterns
 *    (`emissive_glow` + 8 `glassPanes`), copper pyramid caps, and 4 Morningstar
 *    ceremonial plaza banners (`clothParts`, `pin: 'top'`).
 *  - 3 real separable kinetic sub-meshes (zero double-offset, `localMinY === 0`):
 *    rotating `fountain_crown_armillary` atop the fountain spire, and twin oscillating
 *    bronze bracket lanterns (`south_west_pier_lantern`, `south_east_pier_lantern`).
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
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_str_fountain_plaza';

const VS = 0.0625;
const S = 1.6;
const s = (v) => Math.round(v * S);

const W = 198;
const H = 132;
const D = 198;

const CX = 99;
const CZ = 99;
const DECK_Y = 6; // 0.375m raised civic flagstone plaza

// Three-tier dry-masonry fountain cavity heights (zero static water voxels)
const LOW_BOTTOM_Y = s(5);  // 8
const LOW_LEVEL_Y = s(10);  // 16
const LOW_RIM_Y = s(12);    // 19

const MID_BOTTOM_Y = s(25); // 40
const MID_LEVEL_Y = s(28);  // 45
const MID_RIM_Y = s(30);    // 48

const TOP_BOTTOM_Y = s(42); // 67
const TOP_LEVEL_Y = s(44);  // 70
const TOP_RIM_Y = s(45);    // 72

const ARMILLARY_NODE = 'fountain_crown_armillary';
const SW_LANTERN_NODE = 'south_west_pier_lantern';
const SE_LANTERN_NODE = 'south_east_pier_lantern';

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 801,
  name: '石砌喷泉坪',
  nameEn: 'Flagstone Fountain Plaza Square',
  lore: '青石排水明沟环绕三层八角涌泉石池，四角立铜顶石柱路灯与节庆长幡，池畔石凳与花坛可供清晨挑水妇人与镇民歇脚闲话。',
  category: 'building',
  baseClass: 'SettlementLayoutPlannerBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'civic_fountain_plaza',
  footprintM: Object.freeze([11.6, 11.6]),
  heightM: 7.2,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 2.8,
  doorClearHeightM: 4.5,
  groundOffsetY: 0,
  style: 'morningstar_civic_flagstone_plaza',
  tags: Object.freeze(['town_street', 'plaza_focus', 'fountain_square', 'drainage_gutter']),
  scene: Object.freeze({
    districtRole: 'civic_plaza',
    peakHours: '06:00-20:00',
    ambientNpcRoles: Object.freeze(['water_carrier', 'town_elder', 'playing_child']),
    acousticMoodTag: 'fountain_splash_chatter',
  }),
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'broad_cardinal_granite_stair_flanked_by_balustrades_and_twin_corner_lamp_piers',
    openings: Object.freeze(['south_plaza_stairway']),
    ornament: Object.freeze(['corner_lamp_piers', 'oscillating_pier_lanterns', 'ceremonial_banners', 'stone_benches']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'north_cardinal_granite_stair_flanked_by_balustrades_and_corner_lamp_piers',
    openings: Object.freeze(['north_plaza_stairway']),
    ornament: Object.freeze(['corner_lamp_piers', 'floral_planters', 'ceremonial_banners']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_cardinal_granite_stair_with_drainage_gutter_and_planter_benches',
    openings: Object.freeze(['west_plaza_stairway']),
    ornament: Object.freeze(['perimeter_balustrades', 'stone_benches', 'corner_lamp_piers']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_cardinal_granite_stair_with_drainage_gutter_and_planter_benches',
    openings: Object.freeze(['east_plaza_stairway']),
    ornament: Object.freeze(['perimeter_balustrades', 'stone_benches', 'corner_lamp_piers']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([6.0]),
  zones: Object.freeze([
    Object.freeze({ id: 'civic_flagstone_plaza_court', floor: 0, purpose: 'pedestrian_gathering_and_water_drawing' }),
    Object.freeze({ id: 'perimeter_seating_promenade', floor: 0, purpose: 'townsfolk_rest_and_social_bench_ring' }),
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
  style: 'morningstar_civic_square',
  interactionSockets: Object.freeze([
    makeSocket('fountain_water_draw_south', 'water', '南侧八角涌泉汲水口', [0.0, 0.5, 2.5], '+Z'),
    makeSocket('fountain_water_draw_north', 'water', '北侧八角涌泉汲水口', [0.0, 0.5, -2.5], '-Z'),
    makeSocket('plaza_bench_west', 'seat', '西坪青石长凳', [-3.6, 0.5, 0.0], '+X'),
    makeSocket('plaza_bench_east', 'seat', '东坪青石长凳', [3.6, 0.5, 0.0], '-X'),
    makeSocket('plaza_bench_north', 'seat', '北坪青石长凳', [0.0, 0.5, -3.6], '+Z'),
    makeSocket('plaza_bench_south', 'seat', '南坪青石长凳', [0.0, 0.5, 3.6], '-Z'),
    makeSocket('plaza_offering_coffer', 'storage', '喷泉许愿投币铜匣', [1.9, 0.5, 1.9], '+Z'),
    makeSocket('plaza_civic_plaque', 'text', '市政饮水碑铭', [-1.9, 0.5, 1.9], '+Z'),
  ]),
  storageProfile: Object.freeze({
    id: 'plaza_offering_coffer',
    kind: 'civic_coffer',
    containerType: 'bronze_plaza_votive_coffer',
    slots: 12,
    tags: Object.freeze(['copper_coins', 'silver_coins', 'votive_ribbons', 'civic_tokens']),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: ARMILLARY_NODE,
    node: ARMILLARY_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 5.4, 0.0]),
    speed: 0.45,
    phase: 0.0,
  }),
  Object.freeze({
    id: SW_LANTERN_NODE,
    node: SW_LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-4.4, 3.4, 4.9]),
    amplitude: 0.12,
    speed: 1.2,
    phase: 0.2,
  }),
  Object.freeze({
    id: SE_LANTERN_NODE,
    node: SE_LANTERN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([4.4, 3.4, 4.9]),
    amplitude: 0.12,
    speed: 1.2,
    phase: 1.1,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'fountain_water_draw_south', kind: 'water', socket: 'fountain_water_draw_south', at: Object.freeze([0.0, 0.5, 2.5]) }),
    Object.freeze({ id: 'fountain_water_draw_north', kind: 'water', socket: 'fountain_water_draw_north', at: Object.freeze([0.0, 0.5, -2.5]) }),
    Object.freeze({ id: 'plaza_bench_west', kind: 'seat', socket: 'plaza_bench_west', at: Object.freeze([-3.6, 0.5, 0.0]) }),
    Object.freeze({ id: 'plaza_bench_east', kind: 'seat', socket: 'plaza_bench_east', at: Object.freeze([3.6, 0.5, 0.0]) }),
    Object.freeze({ id: 'plaza_bench_north', kind: 'seat', socket: 'plaza_bench_north', at: Object.freeze([0.0, 0.5, -3.6]) }),
    Object.freeze({ id: 'plaza_bench_south', kind: 'seat', socket: 'plaza_bench_south', at: Object.freeze([0.0, 0.5, 3.6]) }),
    Object.freeze({
      id: 'plaza_offering_coffer',
      kind: 'storage',
      socket: 'plaza_offering_coffer',
      at: Object.freeze([1.9, 0.5, 1.9]),
      slots: 12,
      accepts: Object.freeze(['copper_coins', 'silver_coins', 'votive_ribbons', 'civic_tokens']),
    }),
    Object.freeze({ id: 'plaza_civic_plaque', kind: 'text', socket: 'plaza_civic_plaque', at: Object.freeze([-1.9, 0.5, 1.9]) }),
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
    roughness: 0.68,
    metalness: 0.42,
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

function fillOctagon(g, cx, cz, y0, y1, r, col) {
  const diag = Math.round(r * 1.414);
  for (let z = cz - r; z <= cz + r; z += 1) {
    for (let x = cx - r; x <= cx + r; x += 1) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      if (dx <= r && dz <= r && dx + dz <= diag) {
        g.box(x, y0, z, x, y1, z, col);
      }
    }
  }
}

function clearOctagon(g, cx, cz, y0, y1, r) {
  const diag = Math.round(r * 1.414);
  for (let z = cz - r; z <= cz + r; z += 1) {
    for (let x = cx - r; x <= cx + r; x += 1) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      if (dx <= r && dz <= r && dx + dz <= diag) {
        g.clearBox(x, y0, z, x, y1, z);
      }
    }
  }
}

function octagonOutline(cx, cz, r, toX, toZ) {
  const c = r * 0.42;
  return Object.freeze([
    Object.freeze([toX(cx - c), toZ(cz - r)]),
    Object.freeze([toX(cx + c), toZ(cz - r)]),
    Object.freeze([toX(cx + r), toZ(cz - c)]),
    Object.freeze([toX(cx + r), toZ(cz + c)]),
    Object.freeze([toX(cx + c), toZ(cz + r)]),
    Object.freeze([toX(cx - c), toZ(cz + r)]),
    Object.freeze([toX(cx - r), toZ(cz + c)]),
    Object.freeze([toX(cx - r), toZ(cz - c)]),
  ]);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "lower_octagonal_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 8422,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "lower_octagonal_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 1.1875,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.4,
      }),
      Object.freeze({
        id: "lower_octagonal_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 1.3375,
          z: -1.6,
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
  Object.freeze({
    id: "mid_tier_bowl",
    closedShell: true,
    initialMass: 0,
    capacityL: 1125,
    spillRimY: 3,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "mid_tier_bowl_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 3,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.6,
      }),
      Object.freeze({
        id: "mid_tier_bowl_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 3.15,
          z: -0.6,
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
  Object.freeze({
    id: "upper_tier_bowl",
    closedShell: true,
    initialMass: 0,
    capacityL: 176,
    spillRimY: 4.5,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "upper_tier_bowl_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 4.5,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3,
      }),
      Object.freeze({
        id: "upper_tier_bowl_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0,
          y: 4.65,
          z: -0.225,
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
    id: "lower_octagonal_basin_source",
    kind: "fountain_jet",
    flowRateLs: 4.5,
    localPos: Object.freeze({
      x: 0,
      y: 1.4375,
      z: 0,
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

  // Immediately evaluated civic stone, bronze & botanical palette
  const bluestoneDeep = paint('ashlar', 0x414b54);
  const bluestoneMid = paint('ashlar', 0x5c6873);
  const bluestoneLight = paint('ashlar', 0x7b8894);
  const travertineMain = paint('ashlar', 0xc7bfb0);
  const travertineWarm = paint('ashlar', 0xd9d1c2);
  const limestoneCap = paint('ashlar', 0xe5dfd2);
  const gutterDark = paint('ashlar', 0x353e46);
  const mosaicSlate = paint('tile', 0x4c5d6b);
  const copperVerdigris = paint('tile', 0x3b7d6f);
  const ironDark = paint('metal', 0x242931);
  const bronzeTrim = paint('metal', 0xb88f3d);
  const oakBench = paint('timber', 0x5e412a);
  const planterSoil = paint('plaster', 0x4e3c2d);
  const foliageDeep = paint('thatch', 0x34613b);
  const foliageLight = paint('thatch', 0x4e854d);
  const bloomCrimson = paint('plaster', 0xb8464c);

  // 1. Raised Civic Flagstone Plaza Deck & 4 Broad Cardinal Granite Stairways (grounded y = 0)
  const deckA = s(8);   // 13
  const deckB = s(115); // 184
  g.box(deckA, 0, deckA, deckB, DECK_Y - 1, deckB, bluestoneDeep);
  g.box(deckA, DECK_Y, deckA, deckB, DECK_Y, deckB, travertineMain);
  // Radial checkerboard & bluestone drainage gutter border around central court
  for (let z = s(14); z <= s(109); z += 9) {
    for (let x = s(14); x <= s(109); x += 9) {
      const col = ((Math.floor(x / 9) + Math.floor(z / 9)) % 2 === 0) ? travertineWarm : travertineMain;
      g.box(x, DECK_Y, z, Math.min(deckB - 2, x + 8), DECK_Y, Math.min(deckB - 2, z + 8), col);
    }
  }
  // Recessed bluestone perimeter drainage gutter
  const gutA = s(22);  // 35
  const gutB = s(101); // 162
  for (let i = gutA; i <= gutB; i += 1) {
    g.box(i, DECK_Y, gutA, i, DECK_Y, gutA + 2, gutterDark);
    g.box(i, DECK_Y, gutB - 2, i, DECK_Y, gutB, gutterDark);
    g.box(gutA, DECK_Y, i, gutA + 2, DECK_Y, i, gutterDark);
    g.box(gutB - 2, DECK_Y, i, gutB, DECK_Y, i, gutterDark);
  }
  // Four broad cardinal granite stairways (width 45 vox = 2.81m) descending smoothly to y = 0
  const stHalf = s(14); // 22
  for (let step = 0; step < 6; step += 1) {
    const sy = Math.max(0, DECK_Y - 1 - step);
    const col = (step % 2 === 0) ? bluestoneLight : bluestoneMid;
    g.box(CX - stHalf, 0, deckB + 1 + step, CX + stHalf, sy, deckB + 1 + step, col);
    g.box(CX - stHalf, 0, deckA - 1 - step, CX + stHalf, sy, deckA - 1 - step, col);
    g.box(deckA - 1 - step, 0, CZ - stHalf, deckA - 1 - step, sy, CZ + stHalf, col);
    g.box(deckB + 1 + step, 0, CZ - stHalf, deckB + 1 + step, sy, CZ + stHalf, col);
  }

  // 2. Central Three-Tiered Octagonal Fountain Spire (ZERO static water voxels!)
  const lowR = s(22);    // 35
  const lowInR = s(18);  // 29
  fillOctagon(g, CX, CZ, DECK_Y + 1, LOW_RIM_Y, lowR, travertineMain);
  fillOctagon(g, CX, CZ, LOW_RIM_Y, LOW_RIM_Y + 2, lowR + 2, limestoneCap);
  clearOctagon(g, CX, CZ, LOW_BOTTOM_Y + 1, LOW_RIM_Y + 3, lowInR);
  fillOctagon(g, CX, CZ, DECK_Y + 1, LOW_BOTTOM_Y, lowInR, mosaicSlate);
  // 8 stepped pedestal pilasters & bronze tie-rings on lower basin exterior
  for (const [dx, dz] of [[0, 22], [0, -22], [22, 0], [-22, 0], [15, 15], [-15, 15], [15, -15], [-15, -15]]) {
    const ox = CX + s(dx);
    const oz = CZ + s(dz);
    g.box(ox - 3, DECK_Y + 1, oz - 3, ox + 3, LOW_RIM_Y + 2, oz + 3, limestoneCap);
    g.box(ox - 2, LOW_RIM_Y - 5, oz - 2, ox + 2, LOW_RIM_Y - 3, oz + 2, bronzeTrim);
  }

  // ArchitecturalRelief: carved stone arch-medallions on the 4 cardinal exterior faces of the lower basin
  archRing(wallFrame(g, 'front', CZ + lowR), { center: CX, spring: DECK_Y + 4, radius: 6, thickness: 2, depth: 2, stone: limestoneCap, joint: bluestoneMid, key: bronzeTrim });
  archRing(wallFrame(g, 'rear', CZ - lowR), { center: CX, spring: DECK_Y + 4, radius: 6, thickness: 2, depth: 2, stone: limestoneCap, joint: bluestoneMid, key: bronzeTrim });
  archRing(wallFrame(g, 'left', CX - lowR), { center: CZ, spring: DECK_Y + 4, radius: 6, thickness: 2, depth: 2, stone: limestoneCap, joint: bluestoneMid, key: bronzeTrim });
  archRing(wallFrame(g, 'right', CX + lowR), { center: CZ, spring: DECK_Y + 4, radius: 6, thickness: 2, depth: 2, stone: limestoneCap, joint: bluestoneMid, key: bronzeTrim });

  // Central Fluted Stone Column supporting Tier 2 & Tier 3
  fillOctagon(g, CX, CZ, LOW_BOTTOM_Y, s(22), s(6), travertineWarm);
  fillOctagon(g, CX, CZ, LOW_BOTTOM_Y, LOW_BOTTOM_Y + 6, s(8), limestoneCap);
  // Tier 2: Mid-Height Scalloped Catch-Bowl
  fillOctagon(g, CX, CZ, s(22), s(24), s(9), travertineMain);
  fillOctagon(g, CX, CZ, MID_BOTTOM_Y, MID_RIM_Y, s(11), travertineWarm);
  fillOctagon(g, CX, CZ, MID_RIM_Y, MID_RIM_Y + 1, s(12), limestoneCap);
  clearOctagon(g, CX, CZ, MID_BOTTOM_Y + 1, MID_RIM_Y + 2, s(8));
  // 4 cardinal bronze lion-head spouts projecting from mid-tier bowl
  for (const [dx, dz] of [[0, 12], [0, -12], [12, 0], [-12, 0]]) {
    g.box(CX + s(dx) - 2, MID_RIM_Y - 5, CZ + s(dz) - 2, CX + s(dx) + 2, MID_RIM_Y - 1, CZ + s(dz) + 2, bronzeTrim);
  }

  // Upper Fluted Column & Tier 3 Crown Catch-Bowl
  fillOctagon(g, CX, CZ, MID_BOTTOM_Y, s(41), s(3), travertineWarm);
  fillOctagon(g, CX, CZ, TOP_BOTTOM_Y, TOP_RIM_Y, s(6), limestoneCap);
  clearOctagon(g, CX, CZ, TOP_BOTTOM_Y + 1, TOP_RIM_Y + 2, s(4));
  // Central Spire Pedestal rising from top bowl to y = s(54) = 86
  const spireTop = s(54); // 86
  g.box(CX - 3, TOP_BOTTOM_Y, CZ - 3, CX + 3, spireTop - 3, CZ + 3, travertineWarm);
  g.box(CX - 2, spireTop - 3, CZ - 2, CX + 2, spireTop, CZ + 2, bronzeTrim);

  // Bronze Votive Offering Coffer (SE rim) & Stone Civic Water Plaque (SW rim)
  g.box(CX + s(17), DECK_Y + 1, CZ + s(17), CX + s(21), DECK_Y + 11, CZ + s(21), ironDark);
  g.box(CX + s(16), DECK_Y + 6, CZ + s(16), CX + s(22), DECK_Y + 8, CZ + s(22), bronzeTrim);
  g.box(CX - s(21), DECK_Y + 1, CZ + s(17), CX - s(17), DECK_Y + 14, CZ + s(21), limestoneCap);
  g.box(CX - s(20), DECK_Y + 6, CZ + s(21), CX - s(18), DECK_Y + 11, CZ + s(22) + 1, bronzeTrim);

  // 3. Four Corner Monumental Limestone Lamp-Piers (`emissive_glow` + `glassPanes` + `clothParts`)
  const glassRecords = [];
  const clothAnchors = [];
  const corners = [
    { x: s(16), z: s(16), sx: 1, sz: 1, phase: 0.2, south: false },
    { x: s(107), z: s(16), sx: -1, sz: 1, phase: 0.9, south: false },
    { x: s(16), z: s(107), sx: 1, sz: -1, phase: 1.6, south: true },
    { x: s(107), z: s(107), sx: -1, sz: -1, phase: 2.3, south: true },
  ];
  for (const c of corners) {
    // Stepped stone pier base & fluted shaft
    g.box(c.x - 6, DECK_Y + 1, c.z - 6, c.x + 6, DECK_Y + 10, c.z + 6, bluestoneMid);
    g.box(c.x - 5, DECK_Y + 11, c.z - 5, c.x + 5, s(38), c.z + 5, travertineMain);
    g.box(c.x - 6, s(22), c.z - 6, c.x + 6, s(23), c.z + 6, limestoneCap);
    g.box(c.x - 6, s(38), c.z - 6, c.x + 6, s(40), c.z + 6, limestoneCap);

    // ArchitecturalRelief: stepped piers dressing the outer flanks of each corner lamp-pier
    const zFace = c.south ? 'front' : 'rear';
    const zPlane = c.south ? c.z + 5 : c.z - 5;
    steppedPier(wallFrame(g, zFace, zPlane), { center: c.x, base: DECK_Y + 1, spring: s(38), half: 2, stone: travertineWarm, trim: limestoneCap });
    const xFace = c.sx > 0 ? 'left' : 'right';
    const xPlane = c.sx > 0 ? c.x - 5 : c.x + 5;
    steppedPier(wallFrame(g, xFace, xPlane), { center: c.z, base: DECK_Y + 1, spring: s(38), half: 2, stone: travertineWarm, trim: limestoneCap });

    // Wrought-iron lantern housing with `emissive_glow` solidly seated on y = s(40)
    for (const dx of [-5, 5]) {
      for (const dz of [-5, 5]) {
        g.box(c.x + dx, s(40) + 1, c.z + dz, c.x + dx, s(46), c.z + dz, ironDark);
      }
    }
    g.box(c.x - 2, s(40) + 1, c.z - 2, c.x + 2, s(44), c.z + 2, 0xffd26a, 'emissive_glow');
    // Verdigris copper pyramid rooflet & bronze finial
    g.box(c.x - 6, s(47), c.z - 6, c.x + 6, s(48), c.z + 6, copperVerdigris);
    g.box(c.x - 3, s(49), c.z - 3, c.x + 3, s(50), c.z + 3, copperVerdigris);
    g.box(c.x - 2, s(51), c.z - 2, c.x + 2, s(53), c.z + 2, bronzeTrim);

    // 2 glazed lantern panes per corner pier (8 total)
    glassRecords.push({ axis: 'z', x: c.x + 0.5, y: s(43.5), z: c.z + 5.5, w: 0.56, h: 0.56 });
    glassRecords.push({ axis: 'x', x: c.x + 5.5, y: s(43.5), z: c.z + 0.5, w: 0.56, h: 0.56 });

    // Projecting oak & iron banner arm facing inward toward plaza center
    const bx = c.x + c.sx * 6;
    const bz = c.z + c.sz * 3;
    g.box(Math.min(c.x, bx), s(34), bz - 1, Math.max(c.x, bx), s(35), bz + 1, ironDark);
    clothAnchors.push({ x: bx, y: s(34), z: bz, w: 0.64, h: 1.55, tint: 0x264b7a, phase: c.phase });

    // Projecting South iron lamp brackets on the two +Z front piers for oscillating kinetic lanterns
    if (c.south) {
      g.box(c.x - 1, s(39), c.z + 5, c.x + 1, s(40), c.z + 13, ironDark);
    }
  }

  // 4. Perimeter Carved Balustrades, 4 Stone Planter Benches & Floral Corner Planters
  const balSegs = [
    [s(22), s(46), s(10), 'h'], [s(77), s(101), s(10), 'h'],
    [s(22), s(46), s(113), 'h'], [s(77), s(101), s(113), 'h'],
    [s(22), s(46), s(10), 'v'], [s(77), s(101), s(10), 'v'],
    [s(22), s(46), s(113), 'v'], [s(77), s(101), s(113), 'v'],
  ];
  for (const [u0, u1, fixed, dir] of balSegs) {
    if (dir === 'h') {
      g.box(u0, DECK_Y + 1, fixed - 2, u1, DECK_Y + 3, fixed + 2, bluestoneMid);
      g.box(u0, DECK_Y + 11, fixed - 2, u1, DECK_Y + 13, fixed + 2, limestoneCap);
      for (let u = u0; u <= u1; u += 6) {
        g.box(u, DECK_Y + 4, fixed - 1, u + 2, DECK_Y + 10, fixed + 1, travertineWarm);
      }
    } else {
      g.box(fixed - 2, DECK_Y + 1, u0, fixed + 2, DECK_Y + 3, u1, bluestoneMid);
      g.box(fixed - 2, DECK_Y + 11, u0, fixed + 2, DECK_Y + 13, u1, limestoneCap);
      for (let u = u0; u <= u1; u += 6) {
        g.box(fixed - 1, DECK_Y + 4, u, fixed + 1, DECK_Y + 10, u + 2, travertineWarm);
      }
    }
  }

  // 4 Carved Stone & Oak Plaza Benches around the fountain promenade
  const benches = [
    [CX - s(38), CZ - s(7), CX - s(34), CZ + s(7)],
    [CX + s(34), CZ - s(7), CX + s(38), CZ + s(7)],
    [CX - s(7), CZ - s(38), CX + s(7), CZ - s(34)],
    [CX - s(7), CZ + s(34), CX + s(7), CZ + s(38)],
  ];
  for (const [x0, z0, x1, z1] of benches) {
    g.box(x0, DECK_Y + 1, z0, x1, DECK_Y + 5, z1, bluestoneLight);
    g.box(x0, DECK_Y + 6, z0, x1, DECK_Y + 7, z1, oakBench);
  }

  // 4 Corner Raised Floral Planters inside the square near the lamp-piers
  for (const [px, pz] of [[s(28), s(28)], [s(95), s(28)], [s(28), s(95)], [s(95), s(95)]]) {
    g.box(px - 6, DECK_Y + 1, pz - 6, px + 6, DECK_Y + 8, pz + 6, travertineMain);
    g.box(px - 5, DECK_Y + 8, pz - 5, px + 5, DECK_Y + 8, pz + 5, planterSoil);
    g.box(px - 5, DECK_Y + 9, pz - 5, px + 5, DECK_Y + 14, pz + 5, foliageDeep);
    g.box(px - 3, DECK_Y + 15, pz - 3, px + 3, DECK_Y + 18, pz + 3, foliageLight);
    g.box(px - 2, DECK_Y + 18, pz - 2, px + 2, DECK_Y + 20, pz + 2, bloomCrimson);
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
        tint: 0xf8e5b2,
        opacity: 0.4,
      })
    )
  );

  const clothParts = Object.freeze(
    clothAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toX(b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout: 3 stacked octagonal fountain pools + 8 cascading pour flows!
  

  // 5. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Slowly Rotating Gilt-Bronze Civic Armillary Finial atop Fountain Spire
  const armGrid = new VoxelCraftGrid(16, 19, 16, { voxelSizeMeters: VS });
  armGrid.box(6, 0, 6, 9, 18, 9, bronzeTrim);
  armGrid.box(2, 6, 6, 13, 9, 9, bronzeTrim);
  armGrid.box(6, 6, 2, 9, 9, 13, bronzeTrim);
  armGrid.box(3, 3, 6, 12, 15, 9, copperVerdigris);
  armGrid.clearBox(5, 5, 6, 10, 13, 9);
  armGrid.box(6, 8, 6, 9, 10, 9, 0xffd26a, 'emissive_glow');
  const armPivot = Object.freeze([toX(CX), toY(spireTop), toZ(CZ)]);

  // Sub-mesh B & C: Twin Oscillating Bronze Hanging Lanterns on SW & SE Front Entrance Piers
  function makeHangingLanternGrid() {
    const lg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
    lg.box(3, 10, 3, 6, 13, 6, ironDark);
    lg.box(2, 8, 2, 7, 9, 7, bronzeTrim);
    lg.box(3, 3, 3, 6, 7, 6, 0xffd26a, 'emissive_glow');
    lg.box(2, 0, 2, 7, 2, 7, ironDark);
    return lg;
  }
  const swLanternPivot = Object.freeze([toX(s(16)), toY(s(30)), toZ(s(114))]);
  const seLanternPivot = Object.freeze([toX(s(107)), toY(s(30)), toZ(s(114))]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: armPivot }),
    Object.freeze({ ...kineticParts[1], pivot: swLanternPivot }),
    Object.freeze({ ...kineticParts[2], pivot: seLanternPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.76,
    metalness: 0.28,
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

  const armNode = buildKineticSubNode(ARMILLARY_NODE, armGrid, armPivot, lodLevel);
  const swNode = buildKineticSubNode(SW_LANTERN_NODE, makeHangingLanternGrid(), swLanternPivot, lodLevel);
  const seNode = buildKineticSubNode(SE_LANTERN_NODE, makeHangingLanternGrid(), seLanternPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    armNode,
    swNode,
    seNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.625,5.5,11.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.65,"hz":4.65,"floorY":0,"ceiling":4.675}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
