/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_human_wheat_market_pavilion.js
 * Unified Variant B (VS = 0.0625m) Building Asset Upgrade:
 * `c6_homeland_human_wheat_market_pavilion` - 麦穗集摊 (Golden-Wheat Village Market Pavilion).
 *
 * Morningstar Plains Village Market Pavilion & Granary Shed Architecture:
 *  - Grounded river-cobble courtyard apron and stepped fieldstone plinth (VS = 0.0625m, S = 1.28,
 *    front +Z, `bufMinY === 0`, `groundOffsetY === 0`) supporting a rear moisture-proof
 *    half-timbered granary & ledger room and a front open-timber village market arcade.
 *  - Warm terracotta clay-tile gable roof with oak bargeboards and 6.25cm eaves rafter tails,
 *    stepped stone corner piers (`steppedPier`) on all four facades, arched granary doorway
 *    (`archRing`), 4 recessed shuttered mullioned windows (`glassPanes`), and a crimson-and-cream
 *    striped linen front awning canopy with 4 hanging striped cloth valances & harvest banners
 *    (`clothParts`, `pin: 'top'`).
 *  - Twin front oak market counters stocked with wicker baskets of fresh milled flour, ruby orchard
 *    apples, golden wheat sheaves, and sweet wheat-ale casks, lit by 4 warm forged-iron eaves
 *    lanterns (`emissive_glow` cores).
 *  - East dry-carved fieldstone grain-rinse & horse-watering trough paired with strict v2
 *    `waterLayout` (1 pool `wheat_village_rinse_trough` + 1 timber eaves spout `pour` flow,
 *    ZERO static water voxels).
 *  - Walkable furnished rear granary with burlap flour-sack racks, harvest ledger desk with warm
 *    oil lamp (`emissive_glow`), and 12-slot oak grain-storage chest.
 *  - 3 real separable kinetic sub-meshes aligned to occupied bounds midpoint (zero double-offset):
 *    operable `wheat_pavilion_granary_door` (`actuator` + `travel: 'rotate'`), swinging
 *    `wheat_pavilion_market_sign` (`oscillate`), and `wheat_pavilion_rooster_vane` (`wind`).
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
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_human_wheat_market_pavilion';

const VS = 0.0625; // 6.25cm per voxel (S = 1.28 from 0.08m)
const W = 154;     // 9.625m
const H = 118;     // 7.375m
const D = 134;     // 8.375m

const MID_X = 77;

// Rear moisture-proof granary & ledger shed footprint
const A = 20;
const B = 133;
const C = 18;
const D_WALL = 74;
const WALL_T = 5;

// Front open-timber market arcade extends z = 74..113
const PORCH_Z1 = 113;

const GRADE = 6;    // Interior oak floor & stone plinth crown at y=6 (0.375m)
const PLATE = 59;   // Main eaves wall-plate at y=59 (3.6875m)
const RIDGE_Y = 92; // Roof ridge peak at y=92 (5.75m)

// Central granary doorway (clear width = 29 * 0.0625 = 1.8125m, clear height = 42 * 0.0625 = 2.625m)
const DOOR_X0 = 63;
const DOOR_X1 = 91;

// East dry-carved fieldstone grain-rinse & horse-watering trough (strict v2 waterLayout)
const POOL_X0 = 115;
const POOL_X1 = 133;
const POOL_Z0 = 79;
const POOL_Z1 = 97;
const POOL_FLOOR_Y = 5;
const POOL_LEVEL_Y = 11;
const POOL_RIM_Y = 14;

const DOOR_NODE = 'wheat_pavilion_granary_door';
const SIGN_NODE = 'wheat_pavilion_market_sign';
const VANE_NODE = 'wheat_pavilion_rooster_vane';

function makeSocket(id, kind, label, approach, contact, exit, part = undefined) {
  const s = {
    id,
    kind,
    label,
    approachLocal: Object.freeze({ position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }) }),
  };
  if (part) s.part = part;
  return Object.freeze(s);
}

export const spec = Object.freeze({
  id: entryId,
  name: '麦穗集摊',
  nameEn: 'Golden-Wheat Village Market Pavilion',
  category: 'building',
  subCategory: 'human_wheat_market_pavilion',
  polityId: 'kingdom_morningstar',
  buildingRole: 'homeland_market_pavilion',
  footprintM: Object.freeze([9.6, 8.32]),
  heightM: 7.36,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 1.8125,
  doorClearHeightM: 2.625,
  groundOffsetY: 0,
  style: 'morningstar_plains_half_timber_wheat_pavilion',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'open_oak_village_market_arcade_with_crimson_cream_awning_and_arched_granary_door',
    openings: Object.freeze(['front_market_colonnade', 'central_granary_arch_door']),
    ornament: Object.freeze(['striped_linen_awning', 'flour_apple_produce_baskets', 'village_eaves_lanterns', 'hanging_wheat_sign']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'half_timber_plaster_granary_rear_wall_with_twin_shuttered_windows_and_eaves_lantern',
    openings: Object.freeze(['rear_granary_window_w', 'rear_granary_window_e']),
    ornament: Object.freeze(['stepped_fieldstone_piers', 'oak_half_timber_beams', 'rear_eaves_lantern']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_half_timber_gable_with_shuttered_window_eaves_lantern_and_harvest_banner',
    openings: Object.freeze(['west_granary_window']),
    ornament: Object.freeze(['stepped_fieldstone_piers', 'west_eaves_lantern', 'west_harvest_banner']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_half_timber_gable_with_shuttered_window_grain_rinse_trough_and_timber_spout',
    openings: Object.freeze(['east_granary_window']),
    ornament: Object.freeze(['fieldstone_rinse_trough', 'timber_rainwater_spout', 'east_harvest_banner']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.2]),
  zones: Object.freeze([
    Object.freeze({ id: 'front_wheat_market_arcade', floor: 0, purpose: 'flour_baskets_orchard_apples_and_sweet_wheat_ale_counters' }),
    Object.freeze({ id: 'rear_granary_ledger_room', floor: 0, purpose: 'burlap_flour_sack_racks_ledger_desk_and_grain_chest' }),
    Object.freeze({ id: 'east_grain_rinse_bay', floor: 0, purpose: 'dry_carved_fieldstone_rinse_and_watering_trough' }),
  ]),
});

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'village_granary_chest', slots: 12 }),
  interactionSockets: Object.freeze([
    makeSocket('granary_door_socket', 'door', '推开防潮储粮小披屋木门', [0.0, 0.48, 1.3], [0.0, 1.3, 0.5], [0.0, 0.48, -0.3], DOOR_NODE),
    makeSocket('wheat_counter_socket', 'counter', '麦穗摊台选购新磨面粉与甜麦酒', [-1.8, 0.48, 3.0], [-1.8, 1.1, 2.2], [-1.8, 0.48, 3.2]),
    makeSocket('granary_chest_socket', 'storage', '开启储粮间橡木谷物货箱', [-2.2, 0.48, -0.8], [-2.7, 0.95, -0.8], [-2.0, 0.48, -0.8]),
    makeSocket('market_board_socket', 'text', '查阅村集粮价与鲜果牌价', [1.9, 0.48, 3.0], [1.9, 1.35, 2.2], [1.9, 0.48, 3.2]),
    makeSocket('rinse_trough_socket', 'water', '石槽清水洗果或饮马解渴', [3.6, 0.32, 2.0], [3.1, 0.85, 1.5], [3.8, 0.32, 2.0]),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    nodeName: DOOR_NODE,
    label: '防潮储粮间橡木门扉',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.9, 0.48, 0.5]),
    minAngle: 0,
    maxAngle: 1.5,
    speed: 2.0,
    phase: 0,
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    nodeName: SIGN_NODE,
    label: '麦穗集摊悬吊麦束招牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([1.6, 2.4, 2.9]),
    amplitude: 0.15,
    speed: 1.4,
    phase: 0.35,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    nodeName: VANE_NODE,
    label: '屋脊铜制金鸡风向标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 6.08, -1.3]),
    amplitude: 0.42,
    speed: 0.95,
    phase: 1.1,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'granary_door',
      kind: 'door',
      socket: 'granary_door_socket',
      node: DOOR_NODE,
      at: Object.freeze([0.0, 1.3, 0.5]),
    }),
    Object.freeze({
      id: 'wheat_market_counter',
      kind: 'counter',
      socket: 'wheat_counter_socket',
      at: Object.freeze([-1.8, 1.1, 2.2]),
    }),
    Object.freeze({
      id: 'granary_flour_chest',
      kind: 'storage',
      socket: 'granary_chest_socket',
      at: Object.freeze([-2.7, 0.95, -0.8]),
      accepts: Object.freeze(['wheat_flour', 'orchard_apple', 'sweet_wheat_ale']),
      slots: 12,
    }),
    Object.freeze({
      id: 'market_price_board',
      kind: 'text',
      socket: 'market_board_socket',
      at: Object.freeze([1.9, 1.35, 2.2]),
    }),
    Object.freeze({
      id: 'grain_rinse_trough',
      kind: 'water',
      socket: 'rinse_trough_socket',
      at: Object.freeze([3.1, 0.85, 1.5]),
    }),
  ]),
});

function computeOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * _strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const yzOff = yOff + z * _strideZ;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[yzOff + x] !== 0) {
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
  if (maxX < 0) {
    return { minX: 0, maxX: dimX - 1, minY: 0, maxY: dimY - 1, minZ: 0, maxZ: dimZ - 1 };
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = undefined) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (mat !== undefined) {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  } else {
    g.box(ax, ay, az, bx, by, bz, color);
  }
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const subHandle = buildCraftAssetHandle(name, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
  });
  const srcBuffers = subHandle?.object3D?.buffers ?? [];
  const buffers = [];
  for (const buf of srcBuffers) {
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
    position: [pivot[0], pivot[1], pivot[2]],
    pivot: [pivot[0], pivot[1], pivot[2]],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function addVillageWindow(g, face, plane, uCenter, vBase, halfW, height, P, glassRecs) {
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const stamp = (ua, va, da, ub, vb, db, color, mat = undefined) => {
    if (isSide) {
      clampBox(g, plane + sign * da, va, ua, plane + sign * db, vb, ub, color, mat);
    } else {
      clampBox(g, ua, va, plane + sign * da, ub, vb, plane + sign * db, color, mat);
    }
  };

  if (isSide) {
    g.clearBox(
      Math.min(plane + sign * -5, plane + sign * 3),
      vBase,
      u0,
      Math.max(plane + sign * -5, plane + sign * 3),
      v1,
      u1
    );
  } else {
    g.clearBox(
      u0,
      vBase,
      Math.min(plane + sign * -5, plane + sign * 3),
      u1,
      v1,
      Math.max(plane + sign * -5, plane + sign * 3)
    );
  }

  // Honey-oak frame, stone sill, and warm terracotta rain hood
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.oakDark);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.oakDark);
  stamp(u0 - 2, v1 + 1, -2, u1 + 2, v1 + 3, 2, P.oakDark);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 4, P.stoneTrim);
  stamp(u0 - 4, v1 + 4, -1, u1 + 4, v1 + 5, 5, P.terracotta);
  // Recessed timber cross mullions
  stamp(uCenter, vBase, -1, uCenter, v1, -1, P.oakWarm);
  stamp(u0, vBase + Math.floor(height * 0.5), -1, u1, vBase + Math.floor(height * 0.5), -1, P.oakWarm);

  // Flanking painted crimson wooden shutters
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 6 : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 6;
    stamp(su0, vBase, 1, su1, v1, 2, P.crimsonPaint);
  }

  glassRecs.push({
    axis: isSide ? 'x' : 'z',
    x: isSide ? plane + sign * -1.5 : uCenter,
    y: vBase + height * 0.5,
    z: isSide ? uCenter : plane + sign * -1.5,
    w: Number(((halfW * 2 - 1) * VS).toFixed(3)),
    h: Number(((height - 1) * VS).toFixed(3)),
  });
}

function addVillageLantern(g, cx, topY, cz, P) {
  // Forged-iron hook & brass roof cap
  clampBox(g, cx, topY - 3, cz, cx, topY, cz, P.ironPaint, 'metal');
  clampBox(g, cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, P.brassPaint, 'metal');
  // Flush-mounted 3x3x3 emissive_glow warm village lantern core
  clampBox(g, cx - 1, topY - 8, cz - 1, cx + 1, topY - 6, cz + 1, P.lanternGlow, 'emissive_glow');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, P.ironPaint, 'metal');
    }
  }
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, P.brassPaint, 'metal');
  clampBox(g, cx, topY - 12, cz, cx, topY - 10, cz, P.crimsonPaint);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "wheat_village_rinse_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 711,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "wheat_village_rinse_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.0005,
          y: 0.875,
          z: 1.3755,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.45,
      }),
      Object.freeze({
        id: "wheat_village_rinse_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.0005,
          y: 1.025,
          z: 0.963,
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
    id: "wheat_village_rinse_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.0005,
      y: 1.125,
      z: 1.3755,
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
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  const evalColor = (surface, hex) => paint(surface, hex)(0, 0, 0);

  const P = {
    apronCobble: paint('ashlar', 0x76746e),
    stoneDark: paint('ashlar', 0x565a60),
    stoneMid: paint('ashlar', 0x727579),
    stoneTrim: paint('ashlar', 0xa6a092),
    wallPlaster: paint('plaster', 0xeadec6),
    wallPlasterWarm: paint('plaster', 0xdcd0b6),
    terracotta: paint('tile', 0xb65c3c),
    terracottaDark: paint('tile', 0x91462d),
    oakDark: paint('timber', 0x543820),
    oakWarm: paint('timber', 0x805834),
    oakPlank: paint('timber', 0xa87d4e),
    wickerBasket: paint('thatch', 0xb88f4c),
    wheatGold: paint('thatch', 0xd8b254),
    flourCream: paint('plaster', 0xf0e9d8),
    appleRed: paint('glaze', 0xb8352a),
    aleClay: paint('tile', 0x8f5634),
    burlapSack: paint('thatch', 0xc9b082),
    crimsonPaint: paint('silk', 0xa4342b),
    creamPaint: paint('silk', 0xede3cf),
    ironPaint: paint('metal', 0x2f333a),
    brassPaint: paint('metal', 0xc99c3e),
    crimsonCloth: evalColor('silk', 0xa4342b),
    creamLinen: evalColor('silk', 0xede3cf),
    lanternGlow: evalColor('glaze', 0xffbb54),
    glassTint: evalColor('glaze', 0xdcebf4),
  };

  // 1. Grounded River-Cobble Courtyard Apron (y = 0..1) & Stepped Fieldstone Plinth (y = 0..GRADE)
  g.box(8, 0, 8, 145, 1, 125, P.apronCobble);
  g.box(8, 0, 123, 145, 2, 125, P.stoneDark);
  g.box(8, 0, 8, 145, 2, 10, P.stoneDark);
  g.box(8, 0, 8, 10, 2, 125, P.stoneDark);
  g.box(143, 0, 8, 145, 2, 125, P.stoneDark);

  // Main granary + front market arcade stepped fieldstone platform (y = 0..GRADE)
  g.box(A - 3, 0, C - 3, B + 3, GRADE - 1, PORCH_Z1 + 3, P.stoneDark);
  g.box(A - 1, GRADE, C - 1, B + 1, GRADE, PORCH_Z1 + 1, P.stoneTrim);
  g.box(A + 3, GRADE, C + 3, B - 3, GRADE, PORCH_Z1 - 3, P.oakPlank);
  // Front entry steps (+Z, x = 56..97, z = PORCH_Z1+1 .. PORCH_Z1+8)
  g.box(56, 0, PORCH_Z1 + 1, 97, 5, PORCH_Z1 + 4, P.stoneMid);
  g.box(59, 0, PORCH_Z1 + 5, 95, 3, PORCH_Z1 + 8, P.stoneTrim);

  // 2. Rear Moisture-Proof Half-Timbered Granary & Ledger Room (x = A..B, z = C..D_WALL)
  g.box(A, GRADE + 1, C, B, 21, C + WALL_T - 1, P.stoneMid);
  g.box(A, GRADE + 1, D_WALL - WALL_T + 1, B, 21, D_WALL, P.stoneMid);
  g.box(A, GRADE + 1, C, A + WALL_T - 1, 21, D_WALL, P.stoneMid);
  g.box(B - WALL_T + 1, GRADE + 1, C, B, 21, D_WALL, P.stoneMid);
  // Molded stone belt course at y = 21..22
  g.box(A - 2, 21, C - 2, B + 2, 22, C + WALL_T - 1, P.stoneTrim);
  g.box(A - 2, 21, D_WALL - WALL_T + 1, B + 2, 22, D_WALL + 2, P.stoneTrim);
  g.box(A - 2, 21, C - 2, A + WALL_T - 1, 22, D_WALL + 2, P.stoneTrim);
  g.box(B - WALL_T + 1, 21, C - 2, B + 2, 22, D_WALL + 2, P.stoneTrim);

  // Upper creamy lime-plaster walls (y = 23..PLATE)
  g.box(A, 23, C, B, PLATE, C + WALL_T - 1, P.wallPlaster);
  g.box(A, 23, D_WALL - WALL_T + 1, B, PLATE, D_WALL, P.wallPlaster);
  g.box(A, 23, C, A + WALL_T - 1, PLATE, D_WALL, P.wallPlasterWarm);
  g.box(B - WALL_T + 1, 23, C, B, PLATE, D_WALL, P.wallPlasterWarm);
  // Clear walkable interior
  g.clearBox(A + WALL_T, GRADE + 1, C + WALL_T, B - WALL_T, PLATE - 1, D_WALL - WALL_T);

  // Stepped corner fieldstone piers (`steppedPier`) on all 4 facades & honey-oak half-timber framing
  const rearStamp = wallFrame(g, 'rear', C);
  const frontGranaryStamp = wallFrame(g, 'front', D_WALL);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const stamp of [rearStamp, frontGranaryStamp]) {
    steppedPier(stamp, { center: A + 2, base: 0, spring: 22, half: 3, stone: P.stoneDark, trim: P.stoneTrim });
    steppedPier(stamp, { center: B - 2, base: 0, spring: 22, half: 3, stone: P.stoneDark, trim: P.stoneTrim });
    steppedPier(stamp, { center: A + 2, base: 23, spring: PLATE - 2, half: 2, stone: P.oakDark, trim: P.oakWarm });
    steppedPier(stamp, { center: B - 2, base: 23, spring: PLATE - 2, half: 2, stone: P.oakDark, trim: P.oakWarm });
  }
  for (const stamp of [leftStamp, rightStamp]) {
    steppedPier(stamp, { center: C + 2, base: 0, spring: 22, half: 3, stone: P.stoneDark, trim: P.stoneTrim });
    steppedPier(stamp, { center: D_WALL - 2, base: 0, spring: 22, half: 3, stone: P.stoneDark, trim: P.stoneTrim });
    steppedPier(stamp, { center: C + 2, base: 23, spring: PLATE - 2, half: 2, stone: P.oakDark, trim: P.oakWarm });
    steppedPier(stamp, { center: D_WALL - 2, base: 23, spring: PLATE - 2, half: 2, stone: P.oakDark, trim: P.oakWarm });
  }

  for (const ry of [23, 42, PLATE - 2]) {
    clampBox(g, A - 1, ry, C - 1, B + 1, ry + 2, C + 1, P.oakDark);
    clampBox(g, A - 1, ry, D_WALL - 1, B + 1, ry + 2, D_WALL + 1, P.oakDark);
    clampBox(g, A - 1, ry, C - 1, A + 1, ry + 2, D_WALL + 1, P.oakDark);
    clampBox(g, B - 1, ry, C - 1, B + 1, ry + 2, D_WALL + 1, P.oakDark);
  }
  // 6.25cm oak eaves rafter tails under rear & front wall-plate
  for (let rx = A + 4; rx <= B - 4; rx += 9) {
    rearStamp(rx, PLATE - 2, 1, rx + 2, PLATE, 5, P.oakWarm);
  }

  // Central arched granary doorway on D_WALL (+Z)
  g.clearBox(DOOR_X0, GRADE + 1, D_WALL - 6, DOOR_X1, 49, D_WALL + 3);
  g.box(DOOR_X0 - 3, GRADE + 1, D_WALL - 4, DOOR_X0 - 1, 50, D_WALL + 2, P.oakDark);
  g.box(DOOR_X1 + 1, GRADE + 1, D_WALL - 4, DOOR_X1 + 3, 50, D_WALL + 2, P.oakDark);
  archRing(frontGranaryStamp, {
    center: MID_X,
    spring: 38,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.oakDark,
    key: P.terracotta,
  });

  // 3. Four Recessed Shuttered Village Windows (`glassPanes`) on Rear, West & East Facades
  const glassRecs = [];
  addVillageWindow(g, 'rear', C, 49, 26, 8, 18, P, glassRecs);
  addVillageWindow(g, 'rear', C, 105, 26, 8, 18, P, glassRecs);
  addVillageWindow(g, 'left', A, 46, 26, 9, 18, P, glassRecs);
  addVillageWindow(g, 'right', B, 46, 26, 9, 18, P, glassRecs);

  // 4. Warm Terracotta Clay-Tile Gable Roof & Golden Wheat-Sheaf Ridge Finials
  const rx0 = A - 6;
  const rx1 = B + 6;
  const rz0 = C - 6;
  const rz1 = D_WALL + 6;
  const midRoofZ = (rz0 + rz1) * 0.5;
  const halfSpanZ = (rz1 - rz0) * 0.5;

  // Solid half-timber plaster gable triangles at West & East ends
  for (let z = C; z <= D_WALL; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 3));
    if (roofY > PLATE) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 1, z, P.wallPlaster);
      g.box(B - 4, PLATE + 1, z, B, roofY - 1, z, P.wallPlaster);
      if ((z - C) % 12 === 0) {
        g.box(A - 1, PLATE + 1, z, A, roofY - 1, z, P.oakDark);
        g.box(B, PLATE + 1, z, B + 1, roofY - 1, z, P.oakDark);
      }
    }
  }

  // Pitched terracotta clay-tile slopes with oak bargeboards
  for (let z = rz0; z <= rz1; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 3));
    const roofBrush = Math.round(dist) % 6 === 0 ? P.terracottaDark : P.terracotta;
    g.box(rx0, roofY, z, rx1, roofY + 3, z, roofBrush);
    g.box(rx0 + 3, roofY - 1, z, rx1 - 3, roofY - 1, z, P.oakWarm);
    clampBox(g, rx0 - 1, roofY - 1, z, rx0 + 1, roofY + 3, z, P.oakDark);
    clampBox(g, rx1 - 1, roofY - 1, z, rx1 + 1, roofY + 3, z, P.oakDark);
  }
  // Terracotta ridge cap & golden wheat-sheaf finials at gable peaks
  g.box(rx0 - 1, RIDGE_Y + 3, Math.floor(midRoofZ) - 2, rx1 + 1, RIDGE_Y + 5, Math.ceil(midRoofZ) + 2, P.terracottaDark);
  for (const fx of [rx0, rx1]) {
    clampBox(g, fx - 1, RIDGE_Y + 5, Math.floor(midRoofZ) - 1, fx + 1, RIDGE_Y + 9, Math.ceil(midRoofZ) + 1, P.oakDark);
    clampBox(g, fx - 1, RIDGE_Y + 9, Math.floor(midRoofZ) - 1, fx + 1, RIDGE_Y + 12, Math.ceil(midRoofZ) + 1, P.wheatGold);
  }

  // 5. Front Open-Timber Village Market Arcade (+Z, z = 74..113), Crimson-Cream Linen Awning & Produce Counters
  for (const px of [A + 3, 56, 97, B - 3]) {
    clampBox(g, px - 3, GRADE + 1, PORCH_Z1 - 5, px + 3, GRADE + 6, PORCH_Z1, P.stoneDark);
    clampBox(g, px - 2, GRADE + 7, PORCH_Z1 - 4, px + 2, 46, PORCH_Z1 - 1, P.oakDark);
    clampBox(g, px - 3, 45, PORCH_Z1 - 5, px + 3, 46, PORCH_Z1, P.oakWarm);
    // 6.25cm diagonal oak knee braces supporting arcade beam
    for (let k = 0; k < 5; k += 1) {
      clampBox(g, px - 1, 39 + k, PORCH_Z1 - 5 - k, px + 1, 40 + k, PORCH_Z1 - 4 - k, P.oakWarm);
    }
  }
  g.box(A, 46, PORCH_Z1 - 4, B, 49, PORCH_Z1 - 1, P.oakDark);
  g.box(A, 46, D_WALL, A + 3, 49, PORCH_Z1 - 1, P.oakDark);
  g.box(B - 3, 46, D_WALL, B, 49, PORCH_Z1 - 1, P.oakDark);

  // Sloped crimson-and-cream striped coarse-linen rain awning canopy over front market arcade
  for (let dz = 0; dz <= 42; dz += 1) {
    const z = D_WALL + dz;
    const py = 59 - Math.floor((dz / 42) * 12);
    for (let x = A - 5; x <= B + 5; x += 1) {
      const stripe = Math.floor((x - (A - 5)) / 8) % 2 === 0 ? P.crimsonPaint : P.creamPaint;
      g.box(x, py, z, x, py + 1, z, stripe);
    }
  }
  // Front timber awning fascia & swinging wheat-sign iron bracket at x = 101..104
  g.box(A - 5, 46, PORCH_Z1 + 3, B + 5, 48, PORCH_Z1 + 5, P.oakDark);
  clampBox(g, 101, 44, PORCH_Z1, 104, 45, PORCH_Z1 + 5, P.ironPaint, 'metal');

  // West grain & produce oak counter (x = 26..54, z = 87..102) with flour, apples & wheat sheaves
  g.box(26, GRADE + 1, 90, 54, GRADE + 13, 101, P.oakWarm);
  g.box(24, GRADE + 14, 88, 55, GRADE + 16, 102, P.oakPlank);
  clampBox(g, 27, GRADE + 17, 92, 33, GRADE + 19, 99, P.wickerBasket);
  clampBox(g, 28, GRADE + 19, 93, 32, GRADE + 21, 97, P.flourCream);
  clampBox(g, 36, GRADE + 17, 92, 42, GRADE + 19, 99, P.wickerBasket);
  clampBox(g, 37, GRADE + 19, 93, 41, GRADE + 21, 97, P.appleRed);
  clampBox(g, 45, GRADE + 17, 92, 51, GRADE + 19, 99, P.wickerBasket);
  clampBox(g, 46, GRADE + 19, 93, 50, GRADE + 22, 97, P.wheatGold);
  clampBox(g, 26, GRADE + 1, 78, 33, GRADE + 10, 86, P.burlapSack);
  clampBox(g, 45, GRADE + 1, 105, 52, GRADE + 13, 110, P.wheatGold);
  clampBox(g, 45, GRADE + 6, 105, 52, GRADE + 7, 110, P.crimsonPaint);

  // East sweet wheat-ale & market-price oak counter (x = 95..110, z = 87..102)
  g.box(95, GRADE + 1, 90, 110, GRADE + 13, 101, P.oakWarm);
  g.box(93, GRADE + 14, 88, 111, GRADE + 16, 102, P.oakPlank);
  clampBox(g, 97, GRADE + 17, 92, 104, GRADE + 22, 99, P.oakDark);
  clampBox(g, 97, GRADE + 19, 92, 104, GRADE + 20, 99, P.ironPaint, 'metal');
  clampBox(g, 106, GRADE + 17, 93, 109, GRADE + 21, 97, P.aleClay);
  clampBox(g, 100, GRADE + 15, 102, 110, GRADE + 27, 104, P.oakDark);
  clampBox(g, 101, GRADE + 23, 104, 109, GRADE + 23, 104, P.flourCream);
  clampBox(g, 101, GRADE + 19, 104, 108, GRADE + 19, 104, P.flourCream);
  clampBox(g, 101, GRADE + 1, 105, 109, GRADE + 13, 110, P.wheatGold);
  clampBox(g, 101, GRADE + 6, 105, 109, GRADE + 7, 110, P.crimsonPaint);

  // 6. East Dry-Carved Fieldstone Grain-Rinse & Horse-Watering Trough (strict v2 waterLayout)
  g.box(POOL_X0 - 3, 2, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, P.stoneDark);
  g.box(POOL_X0 - 3, POOL_RIM_Y, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, P.stoneTrim);
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 5, POOL_Z1);
  // Timber rainwater eaves downspout feeding the stone watering trough
  clampBox(g, POOL_X1 + 1, 20, 87, POOL_X1 + 3, 46, 90, P.oakDark);
  clampBox(g, POOL_X1 - 3, 19, 87, POOL_X1 + 1, 21, 90, P.oakWarm);

  // 7. Four Warm Village Market Lanterns (all flush-attached 3x3x3 `emissive_glow` cores!)
  clampBox(g, 55, 44, PORCH_Z1, 58, 45, PORCH_Z1 + 4, P.ironPaint, 'metal');
  addVillageLantern(g, 56, 44, PORCH_Z1 + 4, P);
  clampBox(g, 96, 44, PORCH_Z1, 99, 45, PORCH_Z1 + 4, P.ironPaint, 'metal');
  addVillageLantern(g, 97, 44, PORCH_Z1 + 4, P);
  clampBox(g, A - 6, 46, 28, A - 1, 47, 30, P.ironPaint, 'metal');
  addVillageLantern(g, A - 6, 46, 28, P);
  clampBox(g, MID_X - 1, 49, C - 6, MID_X + 1, 50, C - 1, P.ironPaint, 'metal');
  addVillageLantern(g, MID_X, 49, C - 6, P);

  // 8. Walkable Furnished Rear Moisture-Proof Granary Interior
  g.box(28, GRADE + 1, 23, 125, 41, 28, P.oakDark);
  for (let sy = GRADE + 8; sy <= 36; sy += 9) {
    g.clearBox(31, sy - 5, 25, 123, sy - 1, 29);
    g.box(29, sy, 24, 124, sy + 1, 29, P.oakWarm);
    for (let sx = 33; sx <= 118; sx += 10) {
      const itemColor = (sx / 10) % 3 === 0 ? P.burlapSack : (sx / 10) % 3 === 1 ? P.aleClay : P.wheatGold;
      clampBox(g, sx, sy - 5, 26, sx + 4, sy - 2, 28, itemColor);
    }
  }

  // East interior harvest ledger desk with open book & warm oil lamp (x = 92..120, z = 44..56)
  clampBox(g, 92, GRADE + 1, 44, 95, GRADE + 13, 56, P.oakDark);
  clampBox(g, 118, GRADE + 1, 44, 120, GRADE + 13, 56, P.oakDark);
  clampBox(g, 91, GRADE + 14, 42, 122, GRADE + 16, 58, P.oakPlank);
  clampBox(g, 100, GRADE + 17, 47, 109, GRADE + 17, 52, P.flourCream);
  clampBox(g, 114, GRADE + 17, 47, 116, GRADE + 19, 49, P.lanternGlow, 'emissive_glow');

  // West interior oak grain-storage chest (x = 28..44, z = 46..61)
  clampBox(g, 28, GRADE + 1, 46, 44, GRADE + 12, 61, P.oakWarm);
  clampBox(g, 28, GRADE + 12, 46, 44, GRADE + 13, 61, P.oakDark);
  clampBox(g, 28, GRADE + 6, 46, 44, GRADE + 7, 61, P.ironPaint, 'metal');
  clampBox(g, 44, GRADE + 6, 52, 44, GRADE + 9, 55, P.brassPaint, 'metal');

  // Interior exposed oak ceiling joists at y = PLATE - 3
  for (let x = A + 13; x <= B - 13; x += 18) {
    clampBox(g, x, PLATE - 3, C + WALL_T, x + 2, PLATE - 1, D_WALL - WALL_T, P.oakDark);
  }

  // 9. Compute exact occupied voxel bounds for centered multi-channel alignment
  const bounds = computeOccupiedBounds(g);
  const centerX = (bounds.minX + bounds.maxX + 1) * 0.5 * VS;
  const centerZ = (bounds.minZ + bounds.maxZ + 1) * 0.5 * VS;
  const baseY = bounds.minY * VS;
  const toX = (vx) => Number(((vx + 0.5) * VS - centerX).toFixed(3));
  const toY = (vy) => Number((vy * VS - baseY).toFixed(3));
  const toZ = (vz) => Number(((vz + 0.5) * VS - centerZ).toFixed(3));

  const glassPanes = Object.freeze(
    glassRecs.map((rec, idx) =>
      Object.freeze({
        id: `wheat_granary_window_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([rec.w, rec.h]),
        rotation: Object.freeze([0, rec.axis === 'x' ? Math.PI * 0.5 : 0, 0]),
        tint: P.glassTint,
        opacity: 0.44,
      })
    )
  );

  // 4 Crimson-and-Cream Awning Valances & Village Harvest Banners (`clothParts`, strict `pin: 'top'`)
  const clothSpecs = [
    { id: 'front_awning_valance_w', x: 40, y: 46, z: PORCH_Z1 + 5, w: 1.5, h: 0.5, rotY: 0, tint: P.crimsonCloth, phase: 0.0 },
    { id: 'front_awning_valance_e', x: 114, y: 46, z: PORCH_Z1 + 5, w: 1.5, h: 0.5, rotY: 0, tint: P.creamLinen, phase: 0.8 },
    { id: 'west_harvest_banner', x: A - 3, y: 54, z: 61, w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.crimsonCloth, phase: 1.6 },
    { id: 'east_harvest_banner', x: B + 3, y: 54, z: 61, w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.creamLinen, phase: 2.4 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((b) =>
      Object.freeze({
        id: b.id,
        position: Object.freeze([toX(b.x), toY(b.y), toZ(b.z)]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, b.rotY, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.09,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (1 dry-carved stone rinse & watering trough + 1 timber eaves spout pour flow)
  

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  // (a) Operable iron-hinged oak granary door (`actuator` + `travel: 'rotate'`)
  const doorGrid = new VoxelCraftGrid(28, 41, 3, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 27, 40, 2, P.oakWarm);
  doorGrid.box(0, 0, 0, 3, 40, 2, P.oakDark);
  doorGrid.box(24, 0, 0, 27, 40, 2, P.oakDark);
  doorGrid.box(0, 5, 0, 27, 8, 2, P.ironPaint);
  doorGrid.box(0, 32, 0, 27, 35, 2, P.ironPaint);
  doorGrid.box(22, 17, 2, 24, 20, 2, P.brassPaint);
  const doorPivot = Object.freeze([toX(DOOR_X0), toY(GRADE + 1), toZ(D_WALL - 1)]);

  // (b) Swinging golden-wheat sheaf shop sign suspended from front porch bracket (`oscillate`)
  const signGrid = new VoxelCraftGrid(15, 13, 3, { voxelSizeMeters: VS });
  signGrid.box(3, 10, 0, 3, 12, 2, P.ironPaint);
  signGrid.box(11, 10, 0, 11, 12, 2, P.ironPaint);
  signGrid.box(0, 0, 0, 14, 9, 2, P.oakDark);
  signGrid.box(1, 1, 0, 13, 8, 2, P.crimsonPaint);
  signGrid.box(5, 3, 0, 9, 6, 2, P.wheatGold);
  const signPivot = Object.freeze([toX(102), toY(31), toZ(PORCH_Z1 + 4)]);

  // (c) Brass village rooster weathervane atop roof ridge (`wind`)
  const vaneGrid = new VoxelCraftGrid(15, 13, 5, { voxelSizeMeters: VS });
  vaneGrid.box(6, 0, 1, 8, 12, 3, P.ironPaint);
  vaneGrid.box(0, 6, 1, 14, 8, 3, P.brassPaint);
  vaneGrid.box(1, 5, 1, 5, 10, 3, P.brassPaint);
  vaneGrid.box(10, 8, 1, 14, 10, 3, P.crimsonPaint);
  const vanePivot = Object.freeze([toX(MID_X), toY(RIDGE_Y + 5), toZ(midRoofZ)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.8,
    metalness: 0.18,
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

  const doorNode = buildKineticSubNode(DOOR_NODE, doorGrid, doorPivot, lodLevel);
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    doorNode,
    signNode,
    vaneNode,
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
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.625,6.625,7.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":3.45,"hz":2.95,"floorY":0,"ceiling":5.6312}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
