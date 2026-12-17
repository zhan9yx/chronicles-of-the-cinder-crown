/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_human_wheat_market_pavilion.js
 * Phase 4 Wave P4B20 (Cross-Seat neon01) Building Asset Upgrade:
 * `c6_homeland_human_wheat_market_pavilion` - 麦穗集摊 (Golden-Wheat Village Market Pavilion).
 *
 * Morningstar Plains Village Market Pavilion & Granary Shed Architecture:
 *  - Grounded river-cobble courtyard apron and stepped fieldstone plinth (`9.60m x 7.36m x 8.32m`,
 *    VS = 0.08m, front +Z, `bufMinY === 0`, `groundOffsetY === 0`) supporting a rear moisture-proof
 *    half-timbered granary & ledger room and a front open-timber village market arcade.
 *  - Warm terracotta clay-tile gable roof with oak bargeboards, stepped stone corner piers
 *    (`steppedPier`), arched granary doorway (`archRing`), 4 recessed shuttered mullioned windows
 *    (`glassPanes`), and a crimson-and-cream striped linen front awning canopy with 4 hanging
 *    striped cloth valances & harvest banners (`clothParts`, `pin: 'top'`).
 *  - Twin front oak market counters stocked with wicker baskets of fresh milled flour, ruby orchard
 *    apples, golden wheat sheaves, and sweet wheat-ale casks, lit by 4 warm forged-iron eaves
 *    lanterns (`emissive_glow` 3x3x3 cores).
 *  - East dry-carved fieldstone grain-rinse & horse-watering trough paired with strict v2
 *    `waterLayout` (1 pool `wheat_village_rinse_trough` + 1 timber eaves spout `pour` flow,
 *    ZERO static water voxels).
 *  - Walkable furnished rear granary with burlap flour-sack racks, harvest ledger desk with warm
 *    oil lamp (`emissive_glow` 2x2x2), and 12-slot oak grain-storage chest.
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

const VS = 0.08; // 0.08m per voxel
const W = 120;   // 9.60m
const H = 92;    // 7.36m
const D = 104;   // 8.32m

const MID_X = 60;

// Rear moisture-proof granary & ledger shed footprint
const A = 16;
const B = 104;
const C = 14;
const D_WALL = 58;

// Front open-timber market arcade extends z = 58..88
const PORCH_Z1 = 88;

const GRADE = 5;    // Interior oak floor & stone plinth crown at y=5 (0.40m)
const PLATE = 46;   // Main eaves wall-plate at y=46 (3.68m)
const RIDGE_Y = 72; // Roof ridge peak at y=72 (5.76m)

// Central granary doorway (clear width = 23 * 0.08 = 1.84m, clear height = 33 * 0.08 = 2.64m)
const DOOR_X0 = 49;
const DOOR_X1 = 71;

// East dry-carved fieldstone grain-rinse & horse-watering trough (strict v2 waterLayout)
const POOL_X0 = 90;
const POOL_X1 = 104;
const POOL_Z0 = 62;
const POOL_Z1 = 76;
const POOL_FLOOR_Y = 4;
const POOL_LEVEL_Y = 9;
const POOL_RIM_Y = 11;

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
  doorClearWidthM: 1.84,
  doorClearHeightM: 2.64,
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
      Math.min(plane + sign * -4, plane + sign * 2),
      vBase,
      u0,
      Math.max(plane + sign * -4, plane + sign * 2),
      v1,
      u1
    );
  } else {
    g.clearBox(
      u0,
      vBase,
      Math.min(plane + sign * -4, plane + sign * 2),
      u1,
      v1,
      Math.max(plane + sign * -4, plane + sign * 2)
    );
  }

  // Honey-oak frame, stone sill, and warm terracotta rain hood
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.oakDarkFlat);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.oakDarkFlat);
  stamp(u0 - 2, v1 + 1, -2, u1 + 2, v1 + 2, 2, P.oakDarkFlat);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.stoneTrim);
  stamp(u0 - 3, v1 + 3, -1, u1 + 3, v1 + 4, 4, P.terracottaFlat);
  // Recessed timber cross mullions
  stamp(uCenter, vBase, -1, uCenter, v1, -1, P.oakWarmFlat);
  stamp(u0, vBase + Math.floor(height * 0.5), -1, u1, vBase + Math.floor(height * 0.5), -1, P.oakWarmFlat);

  // Flanking painted crimson wooden shutters
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 5 : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 5;
    stamp(su0, vBase, 1, su1, v1, 2, P.crimsonCloth);
  }

  glassRecs.push({
    axis: isSide ? 'x' : 'z',
    x: isSide ? plane + sign * -1.2 : uCenter,
    y: vBase + height * 0.5,
    z: isSide ? uCenter : plane + sign * -1.2,
    w: Number(((halfW * 2 - 1) * VS).toFixed(3)),
    h: Number(((height - 1) * VS).toFixed(3)),
  });
}

function addVillageLantern(g, cx, topY, cz, P) {
  // Forged-iron hook & brass roof cap
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.ironDark, 'metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.brassMid, 'metal');
  // Flush-mounted 3x3x3 emissive_glow warm village lantern core (zero detached cells!)
  clampBox(g, cx - 1, topY - 7, cz - 1, cx + 1, topY - 5, cz + 1, P.lanternGlow, 'emissive_glow');
  // Forged-iron corner cage bars connecting cap to lower brass tray
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 4, cz + dz, P.ironDark, 'metal');
    }
  }
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 8, cz + 2, P.brassMid, 'metal');
  clampBox(g, cx, topY - 10, cz, cx, topY - 9, cz, P.crimsonCloth);
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Legal surface names only; immediately evaluated integer flat colors + surface-craft brushes
  const evalColor = (surface, hex) => paint(surface, hex)(0, 0, 0);

  const P = {
    apronCobble: paint('ashlar', 0x76746e),
    stoneDark: paint('ashlar', 0x565a60),
    stoneMid: paint('ashlar', 0x727579),
    stoneTrim: evalColor('ashlar', 0xa6a092),
    wallPlaster: paint('plaster', 0xeadec6),
    terracotta: paint('tile', 0xb65c3c),
    terracottaDark: paint('tile', 0x91462d),
    terracottaFlat: evalColor('tile', 0xb65c3c),
    oakDark: paint('timber', 0x543820),
    oakDarkFlat: evalColor('timber', 0x543820),
    oakWarm: paint('timber', 0x805834),
    oakWarmFlat: evalColor('timber', 0x805834),
    oakPlank: paint('timber', 0xa87d4e),
    wickerBasket: paint('thatch', 0xb88f4c),
    wheatGold: evalColor('thatch', 0xd8b254),
    flourCream: evalColor('plaster', 0xf0e9d8),
    appleRed: evalColor('glaze', 0xb8352a),
    aleClay: evalColor('tile', 0x8f5634),
    burlapSack: paint('thatch', 0xc9b082),
    crimsonCloth: evalColor('silk', 0xa4342b),
    creamLinen: evalColor('silk', 0xede3cf),
    ironDark: evalColor('metal', 0x2f333a),
    brassMid: evalColor('metal', 0xc99c3e),
    lanternGlow: evalColor('glaze', 0xffbb54),
    glassTint: evalColor('glaze', 0xdcebf4),
  };

  // 1. Grounded River-Cobble Courtyard Apron (y = 0..1) & Stepped Fieldstone Plinth (y = 0..GRADE)
  g.box(6, 0, 6, 113, 1, 97, P.apronCobble);
  g.box(6, 0, 96, 113, 2, 97, P.stoneDark);
  g.box(6, 0, 6, 113, 2, 7, P.stoneDark);
  g.box(6, 0, 6, 7, 2, 97, P.stoneDark);
  g.box(112, 0, 6, 113, 2, 97, P.stoneDark);

  // Main granary + front market arcade stepped fieldstone platform (y = 0..GRADE)
  g.box(A - 2, 0, C - 2, B + 2, GRADE - 1, PORCH_Z1 + 2, P.stoneDark);
  g.box(A - 1, GRADE, C - 1, B + 1, GRADE, PORCH_Z1 + 1, P.stoneTrim);
  g.box(A + 2, GRADE, C + 2, B - 2, GRADE, PORCH_Z1 - 2, P.oakPlank);
  // Front entry steps (+Z, x = 44..76, z = PORCH_Z1+1 .. PORCH_Z1+6)
  g.box(44, 0, PORCH_Z1 + 1, 76, 4, PORCH_Z1 + 3, P.stoneMid);
  g.box(46, 0, PORCH_Z1 + 4, 74, 2, PORCH_Z1 + 6, P.stoneTrim);

  // 2. Rear Moisture-Proof Half-Timbered Granary & Ledger Room (x = A..B, z = C..D_WALL)
  g.box(A, GRADE + 1, C, B, 16, C + 3, P.stoneMid);
  g.box(A, GRADE + 1, D_WALL - 3, B, 16, D_WALL, P.stoneMid);
  g.box(A, GRADE + 1, C, A + 3, 16, D_WALL, P.stoneMid);
  g.box(B - 3, GRADE + 1, C, B, 16, D_WALL, P.stoneMid);
  // Molded stone belt course at y = 17
  g.box(A - 1, 17, C - 1, B + 1, 17, C + 3, P.stoneTrim);
  g.box(A - 1, 17, D_WALL - 3, B + 1, 17, D_WALL + 1, P.stoneTrim);
  g.box(A - 1, 17, C - 1, A + 3, 17, D_WALL + 1, P.stoneTrim);
  g.box(B - 3, 17, C - 1, B + 1, 17, D_WALL + 1, P.stoneTrim);

  // Upper creamy lime-plaster walls (y = 18..PLATE)
  g.box(A, 18, C, B, PLATE, C + 3, P.wallPlaster);
  g.box(A, 18, D_WALL - 3, B, PLATE, D_WALL, P.wallPlaster);
  g.box(A, 18, C, A + 3, PLATE, D_WALL, P.wallPlaster);
  g.box(B - 3, 18, C, B, PLATE, D_WALL, P.wallPlaster);
  // Clear walkable interior
  g.clearBox(A + 4, GRADE + 1, C + 4, B - 4, PLATE - 1, D_WALL - 4);

  // Stepped corner fieldstone piers (`steppedPier`) & honey-oak half-timber framing
  const rearStamp = wallFrame(g, 'rear', C);
  const frontGranaryStamp = wallFrame(g, 'front', D_WALL);
  steppedPier(rearStamp, { center: A, base: 0, spring: 17, half: 2, stone: P.stoneDark, trim: P.stoneTrim });
  steppedPier(rearStamp, { center: B, base: 0, spring: 17, half: 2, stone: P.stoneDark, trim: P.stoneTrim });
  steppedPier(frontGranaryStamp, { center: A, base: 0, spring: 17, half: 2, stone: P.stoneDark, trim: P.stoneTrim });
  steppedPier(frontGranaryStamp, { center: B, base: 0, spring: 17, half: 2, stone: P.stoneDark, trim: P.stoneTrim });

  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    clampBox(g, cx - 1, 18, cz - 1, cx + 1, PLATE + 1, cz + 1, P.oakDark);
  }
  for (const ry of [18, 33, PLATE - 1]) {
    clampBox(g, A - 1, ry, C - 1, B + 1, ry + 1, C + 1, P.oakDark);
    clampBox(g, A - 1, ry, D_WALL - 1, B + 1, ry + 1, D_WALL + 1, P.oakDark);
    clampBox(g, A - 1, ry, C - 1, A + 1, ry + 1, D_WALL + 1, P.oakDark);
    clampBox(g, B - 1, ry, C - 1, B + 1, ry + 1, D_WALL + 1, P.oakDark);
  }

  // Central arched granary doorway on D_WALL (+Z)
  g.clearBox(DOOR_X0, GRADE + 1, D_WALL - 5, DOOR_X1, 38, D_WALL + 2);
  g.box(DOOR_X0 - 2, GRADE + 1, D_WALL - 3, DOOR_X0 - 1, 39, D_WALL + 1, P.oakDark);
  g.box(DOOR_X1 + 1, GRADE + 1, D_WALL - 3, DOOR_X1 + 2, 39, D_WALL + 1, P.oakDark);
  archRing(frontGranaryStamp, {
    center: MID_X,
    spring: 30,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: P.stoneTrim,
    joint: P.oakDarkFlat,
    key: P.terracottaFlat,
  });

  // 3. Four Recessed Shuttered Village Windows (`glassPanes`) on Rear, West & East Facades
  const glassRecs = [];
  addVillageWindow(g, 'rear', C, 38, 20, 6, 14, P, glassRecs);
  addVillageWindow(g, 'rear', C, 82, 20, 6, 14, P, glassRecs);
  addVillageWindow(g, 'left', A, 36, 20, 7, 14, P, glassRecs);
  addVillageWindow(g, 'right', B, 36, 20, 7, 14, P, glassRecs);

  // 4. Warm Terracotta Clay-Tile Gable Roof & Golden Wheat-Sheaf Ridge Finials
  const rx0 = A - 5;
  const rx1 = B + 5;
  const rz0 = C - 5;
  const rz1 = D_WALL + 5;
  const midRoofZ = (rz0 + rz1) * 0.5;
  const halfSpanZ = (rz1 - rz0) * 0.5;

  // Solid half-timber plaster gable triangles at West & East ends
  for (let z = C; z <= D_WALL; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 2));
    if (roofY > PLATE) {
      g.box(A, PLATE + 1, z, A + 3, roofY - 1, z, P.wallPlaster);
      g.box(B - 3, PLATE + 1, z, B, roofY - 1, z, P.wallPlaster);
      if ((z - C) % 10 === 0) {
        g.box(A - 1, PLATE + 1, z, A, roofY - 1, z, P.oakDarkFlat);
        g.box(B, PLATE + 1, z, B + 1, roofY - 1, z, P.oakDarkFlat);
      }
    }
  }

  // Pitched terracotta clay-tile slopes with oak bargeboards
  for (let z = rz0; z <= rz1; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 2));
    const roofBrush = Math.round(dist) % 5 === 0 ? P.terracottaDark : P.terracotta;
    g.box(rx0, roofY, z, rx1, roofY + 2, z, roofBrush);
    g.box(rx0 + 2, roofY - 1, z, rx1 - 2, roofY - 1, z, P.oakWarm);
    clampBox(g, rx0 - 1, roofY - 1, z, rx0, roofY + 2, z, P.oakDarkFlat);
    clampBox(g, rx1, roofY - 1, z, rx1 + 1, roofY + 2, z, P.oakDarkFlat);
  }
  // Terracotta ridge cap & golden wheat-sheaf finials at gable peaks
  g.box(rx0 - 1, RIDGE_Y + 2, Math.floor(midRoofZ) - 1, rx1 + 1, RIDGE_Y + 4, Math.ceil(midRoofZ) + 1, P.terracottaDark);
  for (const fx of [rx0, rx1]) {
    clampBox(g, fx - 1, RIDGE_Y + 4, Math.floor(midRoofZ) - 1, fx + 1, RIDGE_Y + 7, Math.ceil(midRoofZ) + 1, P.oakDarkFlat);
    clampBox(g, fx - 1, RIDGE_Y + 7, Math.floor(midRoofZ) - 1, fx + 1, RIDGE_Y + 9, Math.ceil(midRoofZ) + 1, P.wheatGold);
  }

  // 5. Front Open-Timber Village Market Arcade (+Z, z = 58..88), Crimson-Cream Linen Awning & Produce Counters
  for (const px of [A + 2, 44, 76, B - 2]) {
    clampBox(g, px - 2, GRADE + 1, PORCH_Z1 - 4, px + 2, GRADE + 5, PORCH_Z1, P.stoneDark);
    clampBox(g, px - 1, GRADE + 6, PORCH_Z1 - 3, px + 1, 36, PORCH_Z1 - 1, P.oakDark);
    clampBox(g, px - 2, 35, PORCH_Z1 - 4, px + 2, 36, PORCH_Z1, P.oakWarmFlat);
  }
  g.box(A, 36, PORCH_Z1 - 3, B, 38, PORCH_Z1 - 1, P.oakDark);
  g.box(A, 36, D_WALL, A + 2, 38, PORCH_Z1 - 1, P.oakDark);
  g.box(B - 2, 36, D_WALL, B, 38, PORCH_Z1 - 1, P.oakDark);

  // Sloped crimson-and-cream striped coarse-linen rain awning canopy over front market arcade
  for (let dz = 0; dz <= 33; dz += 1) {
    const z = D_WALL + dz;
    const py = 46 - Math.floor((dz / 33) * 9);
    for (let x = A - 4; x <= B + 4; x += 1) {
      const stripe = Math.floor((x - (A - 4)) / 6) % 2 === 0 ? P.crimsonCloth : P.creamLinen;
      g.box(x, py, z, x, py + 1, z, stripe);
    }
  }
  // Front timber awning fascia & swinging wheat-sign iron bracket at x = 79..81
  g.box(A - 4, 36, PORCH_Z1 + 3, B + 4, 37, PORCH_Z1 + 4, P.oakDarkFlat);
  clampBox(g, 79, 34, PORCH_Z1, 81, 35, PORCH_Z1 + 4, P.ironDark, 'metal');

  // West grain & produce oak counter (x = 20..42, z = 68..80) with flour, apples & wheat sheaves
  g.box(20, GRADE + 1, 70, 42, GRADE + 10, 79, P.oakWarm);
  g.box(19, GRADE + 11, 69, 43, GRADE + 12, 80, P.oakPlank);
  // Three wicker produce baskets on west counter (milled flour, red apples, golden wheat)
  clampBox(g, 21, GRADE + 13, 72, 26, GRADE + 15, 77, P.wickerBasket);
  clampBox(g, 22, GRADE + 15, 73, 25, GRADE + 16, 76, P.flourCream);
  clampBox(g, 28, GRADE + 13, 72, 33, GRADE + 15, 77, P.wickerBasket);
  clampBox(g, 29, GRADE + 15, 73, 32, GRADE + 16, 76, P.appleRed);
  clampBox(g, 35, GRADE + 13, 72, 40, GRADE + 15, 77, P.wickerBasket);
  clampBox(g, 36, GRADE + 15, 73, 39, GRADE + 17, 76, P.wheatGold);
  // Plump burlap grain sack & tied golden wheat sheaf beside west counter
  clampBox(g, 20, GRADE + 1, 61, 26, GRADE + 8, 67, P.burlapSack);
  clampBox(g, 35, GRADE + 1, 82, 41, GRADE + 10, 86, P.wheatGold);
  clampBox(g, 35, GRADE + 5, 82, 41, GRADE + 5, 86, P.crimsonCloth);

  // East sweet wheat-ale & market-price oak counter (x = 74..86, z = 68..80)
  g.box(74, GRADE + 1, 70, 86, GRADE + 10, 79, P.oakWarm);
  g.box(73, GRADE + 11, 69, 87, GRADE + 12, 80, P.oakPlank);
  // Sweet wheat-ale cask barrel & clay jugs on east counter
  clampBox(g, 76, GRADE + 13, 72, 81, GRADE + 17, 77, P.oakDark);
  clampBox(g, 76, GRADE + 15, 72, 81, GRADE + 15, 77, P.ironDark, 'metal');
  clampBox(g, 83, GRADE + 13, 73, 85, GRADE + 16, 76, P.aleClay);
  // Standing wooden market price board
  clampBox(g, 78, GRADE + 12, 80, 86, GRADE + 21, 81, P.oakDarkFlat);
  clampBox(g, 79, GRADE + 18, 81, 85, GRADE + 18, 81, P.flourCream);
  clampBox(g, 79, GRADE + 15, 81, 84, GRADE + 15, 81, P.flourCream);
  // Flanking wheat sheaf beside east entrance
  clampBox(g, 79, GRADE + 1, 82, 85, GRADE + 10, 86, P.wheatGold);
  clampBox(g, 79, GRADE + 5, 82, 85, GRADE + 5, 86, P.crimsonCloth);

  // 6. East Dry-Carved Fieldstone Grain-Rinse & Horse-Watering Trough (strict v2 waterLayout)
  g.box(POOL_X0 - 2, 2, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, P.stoneDark);
  g.box(POOL_X0 - 2, POOL_RIM_Y, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, P.stoneTrim);
  // Dry-carve basin cavity down to POOL_FLOOR_Y (ZERO static water voxels!)
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 4, POOL_Z1);
  // Timber rainwater eaves downspout feeding the stone watering trough
  clampBox(g, POOL_X1 + 1, 16, 68, POOL_X1 + 2, 36, 70, P.oakDark);
  clampBox(g, POOL_X1 - 2, 15, 68, POOL_X1 + 1, 16, 70, P.oakWarmFlat);

  // 7. Four Warm Village Market Lanterns (all flush-attached 3x3x3 `emissive_glow` cores!)
  clampBox(g, 43, 34, PORCH_Z1, 45, 35, PORCH_Z1 + 3, P.ironDark, 'metal');
  addVillageLantern(g, 44, 34, PORCH_Z1 + 3, P);
  clampBox(g, 75, 34, PORCH_Z1, 77, 35, PORCH_Z1 + 3, P.ironDark, 'metal');
  addVillageLantern(g, 76, 34, PORCH_Z1 + 3, P);
  clampBox(g, A - 5, 36, 22, A - 1, 37, 23, P.ironDark, 'metal');
  addVillageLantern(g, A - 5, 36, 22, P);
  clampBox(g, MID_X - 1, 38, C - 5, MID_X + 1, 39, C - 1, P.ironDark, 'metal');
  addVillageLantern(g, MID_X, 38, C - 5, P);

  // 8. Walkable Furnished Rear Moisture-Proof Granary Interior
  // Rear slatted grain-sack & ale-jug shelving (x = 22..98, z = 18..23, y = GRADE+1..32)
  g.box(22, GRADE + 1, 18, 98, 32, 22, P.oakDark);
  for (let sy = GRADE + 6; sy <= 28; sy += 7) {
    g.clearBox(24, sy - 4, 20, 96, sy - 1, 23);
    g.box(23, sy, 19, 97, sy, 23, P.oakWarm);
    for (let sx = 26; sx <= 92; sx += 8) {
      const itemColor = (sx / 8) % 3 === 0 ? P.burlapSack : (sx / 8) % 3 === 1 ? P.aleClay : P.wheatGold;
      clampBox(g, sx, sy - 4, 20, sx + 3, sy - 2, 22, itemColor);
    }
  }

  // East interior harvest ledger desk with open book & 2x2x2 warm oil lamp (x = 72..94, z = 34..44)
  clampBox(g, 72, GRADE + 1, 34, 74, GRADE + 10, 44, P.oakDarkFlat);
  clampBox(g, 92, GRADE + 1, 34, 94, GRADE + 10, 44, P.oakDarkFlat);
  clampBox(g, 71, GRADE + 11, 33, 95, GRADE + 12, 45, P.oakPlank);
  clampBox(g, 78, GRADE + 13, 37, 85, GRADE + 13, 41, P.flourCream);
  clampBox(g, 89, GRADE + 13, 37, 90, GRADE + 14, 38, P.lanternGlow, 'emissive_glow');

  // West interior oak grain-storage chest (x = 22..34, z = 36..48)
  clampBox(g, 22, GRADE + 1, 36, 34, GRADE + 9, 48, P.oakWarm);
  clampBox(g, 22, GRADE + 9, 36, 34, GRADE + 10, 48, P.oakDarkFlat);
  clampBox(g, 22, GRADE + 5, 36, 34, GRADE + 5, 48, P.ironDark, 'metal');
  clampBox(g, 34, GRADE + 5, 41, 34, GRADE + 7, 43, P.brassMid, 'metal');

  // Interior exposed oak ceiling joists at y = PLATE - 2
  for (let x = A + 10; x <= B - 10; x += 14) {
    clampBox(g, x, PLATE - 2, C + 4, x + 1, PLATE - 1, D_WALL - 4, P.oakDarkFlat);
  }

  // 9. Compute exact occupied voxel bounds for centered multi-channel alignment
  const bounds = computeOccupiedBounds(g);
  const centerX = (bounds.minX + bounds.maxX + 1) * 0.5 * VS;
  const centerZ = (bounds.minZ + bounds.maxZ + 1) * 0.5 * VS;
  const baseY = bounds.minY * VS; // 0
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
    { id: 'front_awning_valance_w', x: 31, y: 36, z: PORCH_Z1 + 4, w: 1.5, h: 0.5, rotY: 0, tint: P.crimsonCloth, phase: 0.0 },
    { id: 'front_awning_valance_e', x: 89, y: 36, z: PORCH_Z1 + 4, w: 1.5, h: 0.5, rotY: 0, tint: P.creamLinen, phase: 0.8 },
    { id: 'west_harvest_banner', x: A - 2, y: 42, z: 48, w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.crimsonCloth, phase: 1.6 },
    { id: 'east_harvest_banner', x: B + 2, y: 42, z: 48, w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.creamLinen, phase: 2.4 },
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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'wheat_village_rinse_trough',
        outlineXZ: Object.freeze([
          Object.freeze([toX(POOL_X0 + 0.5), toZ(POOL_Z0 + 0.5)]),
          Object.freeze([toX(POOL_X1 + 0.5), toZ(POOL_Z0 + 0.5)]),
          Object.freeze([toX(POOL_X1 + 0.5), toZ(POOL_Z1 + 0.5)]),
          Object.freeze([toX(POOL_X0 + 0.5), toZ(POOL_Z1 + 0.5)]),
        ]),
        bottomY: toY(POOL_FLOOR_Y),
        levelY: toY(POOL_LEVEL_Y),
        rimY: toY(POOL_RIM_Y),
        waveM: 0.014,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'timber_eaves_rinse_spout',
        kind: 'pour',
        source: Object.freeze([toX(POOL_X1 - 2), toY(15.5), toZ(69)]),
        receiver: 'wheat_village_rinse_trough',
        landingXZ: Object.freeze([toX(POOL_X1 - 4), toZ(69)]),
        widthM: 0.1,
      }),
    ]),
  });

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  // (a) Operable iron-hinged oak granary door (`actuator` + `travel: 'rotate'`)
  const doorGrid = new VoxelCraftGrid(22, 32, 2, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 21, 31, 1, P.oakWarmFlat);
  doorGrid.box(0, 0, 0, 2, 31, 1, P.oakDarkFlat);
  doorGrid.box(19, 0, 0, 21, 31, 1, P.oakDarkFlat);
  doorGrid.box(0, 4, 0, 21, 6, 1, P.ironDark);
  doorGrid.box(0, 25, 0, 21, 27, 1, P.ironDark);
  doorGrid.box(17, 13, 1, 19, 15, 1, P.brassMid);
  const doorPivot = Object.freeze([toX(DOOR_X0), toY(GRADE + 1), toZ(D_WALL - 1)]);

  // (b) Swinging golden-wheat sheaf shop sign suspended from front porch bracket (`oscillate`)
  const signGrid = new VoxelCraftGrid(12, 10, 2, { voxelSizeMeters: VS });
  signGrid.box(2, 8, 0, 2, 9, 1, P.ironDark);
  signGrid.box(9, 8, 0, 9, 9, 1, P.ironDark);
  signGrid.box(0, 0, 0, 11, 7, 1, P.oakDarkFlat);
  signGrid.box(1, 1, 0, 10, 6, 1, P.crimsonCloth);
  signGrid.box(4, 2, 0, 7, 5, 1, P.wheatGold);
  const signPivot = Object.freeze([toX(80), toY(24), toZ(PORCH_Z1 + 3)]);

  // (c) Brass village rooster weathervane atop roof ridge (`wind`)
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 9, 2, P.ironDark);
  vaneGrid.box(0, 5, 1, 11, 6, 2, P.brassMid);
  vaneGrid.box(1, 4, 1, 4, 8, 2, P.brassMid);
  vaneGrid.box(8, 6, 1, 11, 8, 2, P.crimsonCloth);
  const vanePivot = Object.freeze([toX(MID_X), toY(RIDGE_Y + 4), toZ(midRoofZ)]);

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
    waterLayout,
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
