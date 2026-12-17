/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p4s2_fountain_plaza.js
 * Phase 4 Wave P4B13 (Seat neon03) Building Asset Upgrade:
 * `c8_str_fountain_plaza` - 石砌喷泉坪 (Flagstone Fountain Plaza Square).
 *
 * Civic Architecture & Interactive Upgrades:
 *  - Raised travertine and bluestone flagstone civic plaza grounded at `y = 0`
 *    (`11.6m x 7.2m x 11.6m`, VS = 0.1m, front +Z) with four broad cardinal granite
 *    stairways, recessed perimeter drainage gutters, carved balustrades, stone benches,
 *    and corner floral planters.
 *  - Multi-tiered carved limestone octagonal fountain spire featuring three stacked
 *    dry-masonry basins (lower octagonal pool, mid scalloped catch-bowl with 4 bronze
 *    spouts, upper crown bowl — zero static water voxels) driven by strict `waterLayout`
 *    v2 (3 pools + 8 cascading `pour` flows).
 *  - Four corner dressed-stone lamp-piers with wrought-iron civic lanterns
 *    (`emissive_glow` 3x3x3 + 8 `glassPanes`), copper pyramid caps, and 4 Morningstar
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

export const entryId = 'c8_str_fountain_plaza';

const VS = 0.1; // 0.10m per voxel
const W = 124;
const H = 82;
const D = 124;

const CX = 62;
const CZ = 62;
const DECK_Y = 4; // 0.4m raised civic flagstone plaza

// Three-tier dry-masonry fountain cavity heights (zero static water voxels)
const LOW_BOTTOM_Y = 5;
const LOW_LEVEL_Y = 10;
const LOW_RIM_Y = 12;

const MID_BOTTOM_Y = 25;
const MID_LEVEL_Y = 28;
const MID_RIM_Y = 30;

const TOP_BOTTOM_Y = 42;
const TOP_LEVEL_Y = 44;
const TOP_RIM_Y = 45;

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

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Immediately evaluated civic stone, bronze & botanical palette (16 distinct colors)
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
  g.box(8, 0, 8, 115, DECK_Y - 1, 115, bluestoneDeep);
  g.box(8, DECK_Y, 8, 115, DECK_Y, 115, travertineMain);
  // Radial checkerboard & bluestone drainage gutter border around central court
  for (let z = 14; z <= 109; z += 6) {
    for (let x = 14; x <= 109; x += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? travertineWarm : travertineMain;
      g.box(x, DECK_Y, z, x + 5, DECK_Y, z + 5, col);
    }
  }
  // Recessed bluestone perimeter drainage gutter (1-voxel depression at ring x/z = 22..101)
  for (let i = 22; i <= 101; i += 1) {
    g.box(i, DECK_Y, 22, i, DECK_Y, 23, gutterDark);
    g.box(i, DECK_Y, 100, i, DECK_Y, 101, gutterDark);
    g.box(22, DECK_Y, i, 23, DECK_Y, i, gutterDark);
    g.box(100, DECK_Y, i, 101, DECK_Y, i, gutterDark);
  }
  // Four broad cardinal granite stairways (width 28 vox = 2.8m) descending smoothly to y = 0
  for (let step = 0; step < 4; step += 1) {
    const sy = DECK_Y - 1 - step;
    g.box(CX - 14, 0, 116 + step, CX + 14, sy, 116 + step, (step % 2 === 0) ? bluestoneLight : bluestoneMid);
    g.box(CX - 14, 0, 7 - step, CX + 14, sy, 7 - step, (step % 2 === 0) ? bluestoneLight : bluestoneMid);
    g.box(7 - step, 0, CZ - 14, 7 - step, sy, CZ + 14, (step % 2 === 0) ? bluestoneLight : bluestoneMid);
    g.box(116 + step, 0, CZ - 14, 116 + step, sy, CZ + 14, (step % 2 === 0) ? bluestoneLight : bluestoneMid);
  }

  // 2. Central Three-Tiered Octagonal Fountain Spire (ZERO static water voxels!)
  // Tier 1: Lower Octagonal Basin (`r = 22` outer wall, `r = 18` carved dry mosaic cavity)
  fillOctagon(g, CX, CZ, DECK_Y + 1, LOW_RIM_Y, 22, travertineMain);
  fillOctagon(g, CX, CZ, LOW_RIM_Y, LOW_RIM_Y + 1, 23, limestoneCap);
  clearOctagon(g, CX, CZ, LOW_BOTTOM_Y + 1, LOW_RIM_Y + 2, 18);
  fillOctagon(g, CX, CZ, DECK_Y + 1, LOW_BOTTOM_Y, 18, mosaicSlate);
  // 8 stepped pedestal pilasters & bronze tie-rings on lower basin exterior
  for (const [dx, dz] of [[0, 22], [0, -22], [22, 0], [-22, 0], [15, 15], [-15, 15], [15, -15], [-15, -15]]) {
    g.box(CX + dx - 2, DECK_Y + 1, CZ + dz - 2, CX + dx + 2, LOW_RIM_Y + 1, CZ + dz + 2, limestoneCap);
    g.box(CX + dx - 1, LOW_RIM_Y - 3, CZ + dz - 1, CX + dx + 1, LOW_RIM_Y - 2, CZ + dz + 1, bronzeTrim);
  }

  // Central Fluted Stone Column supporting Tier 2 & Tier 3
  fillOctagon(g, CX, CZ, LOW_BOTTOM_Y, 22, 6, travertineWarm);
  fillOctagon(g, CX, CZ, LOW_BOTTOM_Y, LOW_BOTTOM_Y + 4, 8, limestoneCap);
  // Tier 2: Mid-Height Scalloped Catch-Bowl (`y = 22..30`, `r = 11` outer, `r = 8` dry cavity)
  fillOctagon(g, CX, CZ, 22, 24, 9, travertineMain);
  fillOctagon(g, CX, CZ, MID_BOTTOM_Y, MID_RIM_Y, 11, travertineWarm);
  fillOctagon(g, CX, CZ, MID_RIM_Y, MID_RIM_Y, 12, limestoneCap);
  clearOctagon(g, CX, CZ, MID_BOTTOM_Y + 1, MID_RIM_Y + 1, 8);
  // 4 cardinal bronze lion-head spouts projecting from mid-tier bowl
  for (const [dx, dz] of [[0, 12], [0, -12], [12, 0], [-12, 0]]) {
    g.box(CX + dx - 1, MID_RIM_Y - 3, CZ + dz - 1, CX + dx + 1, MID_RIM_Y - 1, CZ + dz + 1, bronzeTrim);
  }

  // Upper Fluted Column & Tier 3 Crown Catch-Bowl (`y = 30..45`, `r = 6` outer, `r = 4` dry cavity)
  fillOctagon(g, CX, CZ, MID_BOTTOM_Y, 41, 3, travertineWarm);
  fillOctagon(g, CX, CZ, TOP_BOTTOM_Y, TOP_RIM_Y, 6, limestoneCap);
  clearOctagon(g, CX, CZ, TOP_BOTTOM_Y + 1, TOP_RIM_Y + 1, 4);
  // Central Spire Pedestal rising from top bowl to y = 54 (where kinetic armillary rotates!)
  g.box(CX - 2, TOP_BOTTOM_Y, CZ - 2, CX + 2, 52, CZ + 2, travertineWarm);
  g.box(CX - 1, 52, CZ - 1, CX + 1, 54, CZ + 1, bronzeTrim);

  // Bronze Votive Offering Coffer (SE rim) & Stone Civic Water Plaque (SW rim)
  g.box(CX + 17, DECK_Y + 1, CZ + 17, CX + 21, DECK_Y + 7, CZ + 21, ironDark);
  g.box(CX + 16, DECK_Y + 4, CZ + 16, CX + 22, DECK_Y + 5, CZ + 22, bronzeTrim);
  g.box(CX - 21, DECK_Y + 1, CZ + 17, CX - 17, DECK_Y + 9, CZ + 21, limestoneCap);
  g.box(CX - 20, DECK_Y + 4, CZ + 21, CX - 18, DECK_Y + 7, CZ + 22, bronzeTrim);

  // 3. Four Corner Monumental Limestone Lamp-Piers (`emissive_glow` 3x3x3 + `glassPanes` + `clothParts`)
  const glassRecords = [];
  const clothAnchors = [];
  const corners = [
    { x: 16, z: 16, sx: 1, sz: 1, phase: 0.2 },
    { x: 107, z: 16, sx: -1, sz: 1, phase: 0.9 },
    { x: 16, z: 107, sx: 1, sz: -1, phase: 1.6 },
    { x: 107, z: 107, sx: -1, sz: -1, phase: 2.3 },
  ];
  for (const c of corners) {
    // Stepped stone pier base & fluted shaft (`y = DECK_Y+1..40`)
    g.box(c.x - 4, DECK_Y + 1, c.z - 4, c.x + 4, DECK_Y + 6, c.z + 4, bluestoneMid);
    g.box(c.x - 3, DECK_Y + 7, c.z - 3, c.x + 3, 38, c.z + 3, travertineMain);
    g.box(c.x - 4, 22, c.z - 4, c.x + 4, 23, c.z + 4, limestoneCap);
    g.box(c.x - 4, 38, c.z - 4, c.x + 4, 40, c.z + 4, limestoneCap);
    // Wrought-iron lantern housing with `emissive_glow` 3x3x3 solidly seated on y = 40!
    for (const dx of [-3, 3]) {
      for (const dz of [-3, 3]) {
        g.box(c.x + dx, 41, c.z + dz, c.x + dx, 46, c.z + dz, ironDark);
      }
    }
    g.box(c.x - 1, 41, c.z - 1, c.x + 1, 44, c.z + 1, 0xffd26a, 'emissive_glow');
    // Verdigris copper pyramid rooflet & bronze finial
    g.box(c.x - 4, 47, c.z - 4, c.x + 4, 48, c.z + 4, copperVerdigris);
    g.box(c.x - 2, 49, c.z - 2, c.x + 2, 50, c.z + 2, copperVerdigris);
    g.box(c.x - 1, 51, c.z - 1, c.x + 1, 53, c.z + 1, bronzeTrim);

    // 2 glazed lantern panes per corner pier (8 total)
    glassRecords.push({ axis: 'z', x: c.x + 0.5, y: 43.5, z: c.z + 3.5, w: 0.56, h: 0.56 });
    glassRecords.push({ axis: 'x', x: c.x + 3.5, y: 43.5, z: c.z + 0.5, w: 0.56, h: 0.56 });

    // Projecting oak & iron banner arm facing inward toward plaza center
    const bx = c.x + c.sx * 4;
    const bz = c.z + c.sz * 2;
    g.box(Math.min(c.x, bx), 34, bz - 1, Math.max(c.x, bx), 35, bz + 1, ironDark);
    clothAnchors.push({ x: bx, y: 34, z: bz, w: 0.64, h: 1.55, tint: 0x264b7a, phase: c.phase });

    // Projecting South iron lamp brackets on the two +Z front piers for oscillating kinetic lanterns
    if (c.z === 107) {
      g.box(c.x - 1, 39, c.z + 3, c.x + 1, 40, c.z + 8, ironDark);
    }
  }

  // 4. Perimeter Carved Balustrades, 4 Stone Planter Benches & Floral Corner Planters
  const balSegs = [
    [22, 46, 10, 'h'], [77, 101, 10, 'h'],
    [22, 46, 113, 'h'], [77, 101, 113, 'h'],
    [22, 46, 10, 'v'], [77, 101, 10, 'v'],
    [22, 46, 113, 'v'], [77, 101, 113, 'v'],
  ];
  for (const [u0, u1, fixed, dir] of balSegs) {
    if (dir === 'h') {
      g.box(u0, DECK_Y + 1, fixed - 1, u1, DECK_Y + 2, fixed + 1, bluestoneMid);
      g.box(u0, DECK_Y + 7, fixed - 1, u1, DECK_Y + 8, fixed + 1, limestoneCap);
      for (let u = u0; u <= u1; u += 4) {
        g.box(u, DECK_Y + 3, fixed, u + 1, DECK_Y + 6, fixed, travertineWarm);
      }
    } else {
      g.box(fixed - 1, DECK_Y + 1, u0, fixed + 1, DECK_Y + 2, u1, bluestoneMid);
      g.box(fixed - 1, DECK_Y + 7, u0, fixed + 1, DECK_Y + 8, u1, limestoneCap);
      for (let u = u0; u <= u1; u += 4) {
        g.box(fixed, DECK_Y + 3, u, fixed, DECK_Y + 6, u + 1, travertineWarm);
      }
    }
  }

  // 4 Carved Stone & Oak Plaza Benches around the fountain promenade
  const benches = [
    [CX - 38, CZ - 7, CX - 34, CZ + 7],
    [CX + 34, CZ - 7, CX + 38, CZ + 7],
    [CX - 7, CZ - 38, CX + 7, CZ - 34],
    [CX - 7, CZ + 34, CX + 7, CZ + 38],
  ];
  for (const [x0, z0, x1, z1] of benches) {
    g.box(x0, DECK_Y + 1, z0, x1, DECK_Y + 3, z1, bluestoneLight);
    g.box(x0, DECK_Y + 4, z0, x1, DECK_Y + 4, z1, oakBench);
  }

  // 4 Corner Raised Floral Planters inside the square near the lamp-piers
  for (const [px, pz] of [[28, 28], [95, 28], [28, 95], [95, 95]]) {
    g.box(px - 4, DECK_Y + 1, pz - 4, px + 4, DECK_Y + 5, pz + 4, travertineMain);
    g.box(px - 3, DECK_Y + 5, pz - 3, px + 3, DECK_Y + 5, pz + 3, planterSoil);
    g.box(px - 3, DECK_Y + 6, pz - 3, px + 3, DECK_Y + 9, pz + 3, foliageDeep);
    g.box(px - 2, DECK_Y + 10, pz - 2, px + 2, DECK_Y + 11, pz + 2, foliageLight);
    g.box(px - 1, DECK_Y + 11, pz - 1, px + 1, DECK_Y + 12, pz + 1, bloomCrimson);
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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'lower_octagonal_basin',
        outlineXZ: octagonOutline(CX, CZ, 17.5, toX, toZ),
        bottomY: toY(LOW_BOTTOM_Y),
        levelY: toY(LOW_LEVEL_Y),
        rimY: toY(LOW_RIM_Y),
        waveM: 0.03,
      }),
      Object.freeze({
        id: 'mid_tier_bowl',
        outlineXZ: octagonOutline(CX, CZ, 7.6, toX, toZ),
        bottomY: toY(MID_BOTTOM_Y),
        levelY: toY(MID_LEVEL_Y),
        rimY: toY(MID_RIM_Y),
        waveM: 0.02,
      }),
      Object.freeze({
        id: 'upper_tier_bowl',
        outlineXZ: octagonOutline(CX, CZ, 3.6, toX, toZ),
        bottomY: toY(TOP_BOTTOM_Y),
        levelY: toY(TOP_LEVEL_Y),
        rimY: toY(TOP_RIM_Y),
        waveM: 0.015,
      }),
    ]),
    flows: Object.freeze([
      // 4 upper-tier cascades pouring from top bowl into mid bowl
      Object.freeze({ id: 'upper_pour_n', kind: 'pour', source: Object.freeze([toX(CX), toY(TOP_RIM_Y), toZ(CZ - 5)]), receiver: 'mid_tier_bowl', landingXZ: Object.freeze([toX(CX), toZ(CZ - 6.5)]), widthM: 0.16 }),
      Object.freeze({ id: 'upper_pour_s', kind: 'pour', source: Object.freeze([toX(CX), toY(TOP_RIM_Y), toZ(CZ + 5)]), receiver: 'mid_tier_bowl', landingXZ: Object.freeze([toX(CX), toZ(CZ + 6.5)]), widthM: 0.16 }),
      Object.freeze({ id: 'upper_pour_w', kind: 'pour', source: Object.freeze([toX(CX - 5), toY(TOP_RIM_Y), toZ(CZ)]), receiver: 'mid_tier_bowl', landingXZ: Object.freeze([toX(CX - 6.5), toZ(CZ)]), widthM: 0.16 }),
      Object.freeze({ id: 'upper_pour_e', kind: 'pour', source: Object.freeze([toX(CX + 5), toY(TOP_RIM_Y), toZ(CZ)]), receiver: 'mid_tier_bowl', landingXZ: Object.freeze([toX(CX + 6.5), toZ(CZ)]), widthM: 0.16 }),
      // 4 lower-tier cascades pouring from mid-tier bronze spouts into lower octagonal basin
      Object.freeze({ id: 'lower_pour_n', kind: 'pour', source: Object.freeze([toX(CX), toY(MID_RIM_Y - 2), toZ(CZ - 12)]), receiver: 'lower_octagonal_basin', landingXZ: Object.freeze([toX(CX), toZ(CZ - 14.5)]), widthM: 0.22 }),
      Object.freeze({ id: 'lower_pour_s', kind: 'pour', source: Object.freeze([toX(CX), toY(MID_RIM_Y - 2), toZ(CZ + 12)]), receiver: 'lower_octagonal_basin', landingXZ: Object.freeze([toX(CX), toZ(CZ + 14.5)]), widthM: 0.22 }),
      Object.freeze({ id: 'lower_pour_w', kind: 'pour', source: Object.freeze([toX(CX - 12), toY(MID_RIM_Y - 2), toZ(CZ)]), receiver: 'lower_octagonal_basin', landingXZ: Object.freeze([toX(CX - 14.5), toZ(CZ)]), widthM: 0.22 }),
      Object.freeze({ id: 'lower_pour_e', kind: 'pour', source: Object.freeze([toX(CX + 12), toY(MID_RIM_Y - 2), toZ(CZ)]), receiver: 'lower_octagonal_basin', landingXZ: Object.freeze([toX(CX + 14.5), toZ(CZ)]), widthM: 0.22 }),
    ]),
  });

  // 5. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Slowly Rotating Gilt-Bronze Civic Armillary Finial atop Fountain Spire (10x12x10)
  const armGrid = new VoxelCraftGrid(10, 12, 10, { voxelSizeMeters: VS });
  armGrid.box(4, 0, 4, 5, 11, 5, bronzeTrim);
  armGrid.box(1, 4, 4, 8, 5, 5, bronzeTrim);
  armGrid.box(4, 4, 1, 5, 5, 8, bronzeTrim);
  armGrid.box(2, 2, 4, 7, 9, 5, copperVerdigris);
  armGrid.clearBox(3, 3, 4, 6, 8, 5);
  armGrid.box(4, 5, 4, 5, 6, 5, 0xffd26a, 'emissive_glow');
  const armPivot = Object.freeze([toX(CX), toY(54), toZ(CZ)]);

  // Sub-mesh B & C: Twin Oscillating Bronze Hanging Lanterns on SW & SE Front Entrance Piers (6x9x6)
  function makeHangingLanternGrid() {
    const lg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
    lg.box(2, 6, 2, 3, 8, 3, ironDark);
    lg.box(1, 5, 1, 4, 5, 4, bronzeTrim);
    lg.box(2, 2, 2, 3, 4, 3, 0xffd26a, 'emissive_glow');
    lg.box(1, 0, 1, 4, 1, 4, ironDark);
    return lg;
  }
  const swLanternPivot = Object.freeze([toX(16), toY(30), toZ(114)]);
  const seLanternPivot = Object.freeze([toX(107), toY(30), toZ(114)]);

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
    waterLayout,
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
