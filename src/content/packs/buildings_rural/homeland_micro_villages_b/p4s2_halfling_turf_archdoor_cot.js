/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_halfling_turf_archdoor_cot.js
 * Phase 4 Wave P4B22 (Cross-Seat neon04) Building Asset Upgrade:
 * `c7_homeb_halfling_turf_archdoor_cot` - 坡顶圆门屋 (Halfling Turf-Roof Archdoor Cot).
 *
 * Pastoral River-Vale Hillside Turf-Mound Cottage Architecture:
 *  - Grounded cobblestone garden terrace and mossy-stone plinth (`10.24m x 7.68m x 8.32m`,
 *    VS = 0.08m, front +Z, `bufMinY === 0`, `groundOffsetY === 0`) with front stone steps,
 *    low timber picket garden fence, daisy flowerboxes, and garden pumpkins.
 *  - Creamy half-timbered lime-plaster cottage walls with stepped stone corner piers (`steppedPier`),
 *    carved front round-arch doorway (`archRing`), 6 recessed mullioned cottage windows with
 *    pine-green wooden shutters (`glassPanes` with positive 2-tuple size), and 4 pine-green &
 *    cream striped window awnings & garden banners (`clothParts`, `pin: 'top'`).
 *  - Sweeping vaulted green meadow-turf dome roof dotted with daisies and wild blossoms, pierced
 *    by a warm red-brick hearth chimney with a TRUE unobstructed hollow vertical flue
 *    (`interiorMeta.flueChannels`, zero static smoke voxels).
 *  - Four hanging brass-caged garden & porch lanterns (`emissive_glow` 3x3x3 cores), interior
 *    red-brick fireplace ember bed (`emissive_glow` 4x3x4), round oak tea-table with warm brass
 *    lamp (`emissive_glow` 2x2x2), hearth chairs, pantry larder shelves, and 12-slot jam chest.
 *  - Front-east dry-carved mossy-stone garden rainwater pond paired with strict v2 `waterLayout`
 *    (1 pool `halfling_garden_rain_basin` + 1 carved oak eaves spout `pour` flow, ZERO static water).
 *  - 3 real separable kinetic sub-meshes aligned to occupied bounds midpoint (zero double-offset):
 *    operable `halfling_cot_round_door` (`actuator` + `travel: 'rotate'`), swinging
 *    `halfling_cot_garden_sign` (`oscillate`), and `halfling_cot_chimney_vane` (`wind`).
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

export const entryId = 'c7_homeb_halfling_turf_archdoor_cot';

const VS = 0.08; // 0.08m per voxel
const W = 128;   // 10.24m
const H = 96;    // 7.68m
const D = 104;   // 8.32m

const MID_X = 64;

// Main cottage outer walls
const A = 18;
const B = 110;
const C = 16;
const D_WALL = 74;

const GRADE = 5;        // Oak interior floor & plinth crown at y=5 (0.40m)
const PLATE = 42;       // Meadow-turf vaulted roof spring plate at y=42 (3.36m)
const CROWN_Y = 66;     // Grassy vaulted dome crest at y=66 (5.28m)
const CHIMNEY_TOP = 84; // Red-brick chimney crown at y=84 (6.72m)

// Central round-arch doorway (clear width = 23 * 0.08 = 1.84m, clear height = 2.48m)
const DOOR_X0 = 53;
const DOOR_X1 = 75;

// Front-east dry-carved mossy-stone garden rainwater basin (strict v2 waterLayout)
const POOL_X0 = 92;
const POOL_X1 = 108;
const POOL_Z0 = 78;
const POOL_Z1 = 88;
const POOL_FLOOR_Y = 3;
const POOL_LEVEL_Y = 7;
const POOL_RIM_Y = 9;

const DOOR_NODE = 'halfling_cot_round_door';
const SIGN_NODE = 'halfling_cot_garden_sign';
const VANE_NODE = 'halfling_cot_chimney_vane';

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
  name: '坡顶圆门屋',
  nameEn: 'Halfling Turf-Roof Archdoor Cot',
  category: 'building',
  subCategory: 'halfling_turf_archdoor_cot',
  polityId: 'kingdom_morningstar',
  buildingRole: 'halfling_pastoral_cottage',
  footprintM: Object.freeze([10.24, 8.32]),
  heightM: 7.68,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 1.84,
  doorClearHeightM: 2.48,
  groundOffsetY: 0,
  style: 'halfling_rivervale_turf_mound_archdoor_cottage',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'pine_green_round_arch_oak_door_flanked_by_shuttered_windows_flowerboxes_and_picket_garden',
    openings: Object.freeze(['south_round_arch_door', 'front_cottage_window_w', 'front_cottage_window_e']),
    ornament: Object.freeze(['carved_stone_arch_ring', 'striped_window_awnings', 'twin_porch_lanterns', 'garden_rain_basin']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'north_red_brick_chimney_breast_with_hollow_flue_and_twin_shuttered_cottage_windows',
    openings: Object.freeze(['rear_cottage_window_w', 'rear_cottage_window_e']),
    ornament: Object.freeze(['stepped_brick_chimney', 'meadow_turf_eaves', 'rear_garden_lantern']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_half_timber_gable_under_vaulted_turf_dome_with_shuttered_window_and_lantern',
    openings: Object.freeze(['west_cottage_window']),
    ornament: Object.freeze(['stepped_stone_piers', 'west_eaves_lantern', 'west_garden_banner']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_half_timber_gable_with_shuttered_window_oak_eaves_spout_and_garden_banner',
    openings: Object.freeze(['east_cottage_window']),
    ornament: Object.freeze(['stepped_stone_piers', 'oak_rainwater_spout', 'east_garden_banner']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.0]),
  zones: Object.freeze([
    Object.freeze({ id: 'cozy_hearth_parlor', floor: 0, purpose: 'red_brick_fireplace_round_tea_table_and_hearth_chairs' }),
    Object.freeze({ id: 'northeast_pantry_larder', floor: 0, purpose: 'jam_jar_shelves_and_oak_pantry_chest' }),
    Object.freeze({ id: 'front_picket_garden', floor: 0, purpose: 'flowerboxes_pumpkins_and_mossy_rainwater_basin' }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'northwest_brick_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 26, x1: 44, y0: GRADE + 1, y1: 26, z0: 20, z1: 31 }),
      boundsVoxels: Object.freeze({ x0: 33, x1: 37, y0: 14, y1: CHIMNEY_TOP, z0: 15, z1: 19 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'halfling_pantry_jam_chest', slots: 12 }),
  interactionSockets: Object.freeze([
    makeSocket('round_door_socket', 'door', '推开松绿圆拱橡木门', [0.0, 0.48, 2.6], [0.0, 1.3, 1.8], [0.0, 0.48, 1.0], DOOR_NODE),
    makeSocket('hearth_chair_socket', 'seat', '壁炉圆茶桌旁安坐品茶', [-0.6, 0.48, 0.4], [-0.8, 0.85, -0.3], [-0.4, 0.48, 0.6]),
    makeSocket('pantry_chest_socket', 'storage', '开启储藏间果酱与蜂蜜糕箱', [2.0, 0.48, -0.6], [2.6, 0.95, -0.6], [1.8, 0.48, -0.6]),
    makeSocket('fireplace_hearth_socket', 'light', '添柴拨旺红砖壁炉暖火', [-2.2, 0.48, -1.4], [-2.2, 1.0, -2.1], [-2.2, 0.48, -1.2]),
    makeSocket('garden_basin_socket', 'water', '花园石水池舀水浇花', [2.9, 0.32, 3.3], [2.9, 0.72, 2.6], [2.9, 0.32, 3.5]),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    nodeName: DOOR_NODE,
    label: '半身人松绿圆拱橡木门扉',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.9, 0.48, 1.8]),
    minAngle: 0,
    maxAngle: 1.5,
    speed: 2.0,
    phase: 0,
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    nodeName: SIGN_NODE,
    label: '花园篱笆悬吊茶壶木招牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-1.4, 1.6, 3.2]),
    amplitude: 0.14,
    speed: 1.35,
    phase: 0.4,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    nodeName: VANE_NODE,
    label: '草皮丘顶铜制风车风标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 5.44, -0.5]),
    amplitude: 0.42,
    speed: 0.95,
    phase: 1.0,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'front_round_door',
      kind: 'door',
      socket: 'round_door_socket',
      node: DOOR_NODE,
      at: Object.freeze([0.0, 1.3, 1.8]),
    }),
    Object.freeze({
      id: 'hearth_tea_chair',
      kind: 'seat',
      socket: 'hearth_chair_socket',
      at: Object.freeze([-0.8, 0.85, -0.3]),
    }),
    Object.freeze({
      id: 'pantry_jam_chest',
      kind: 'storage',
      socket: 'pantry_chest_socket',
      at: Object.freeze([2.6, 0.95, -0.6]),
      accepts: Object.freeze(['berry_jam', 'honey_cake', 'herb_tea']),
      slots: 12,
    }),
    Object.freeze({
      id: 'fireplace_hearth',
      kind: 'light',
      socket: 'fireplace_hearth_socket',
      at: Object.freeze([-2.2, 1.0, -2.1]),
    }),
    Object.freeze({
      id: 'garden_rain_basin',
      kind: 'water',
      socket: 'garden_basin_socket',
      at: Object.freeze([2.9, 0.72, 2.6]),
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

function addHalflingWindow(g, face, plane, uCenter, vBase, halfW, height, P, glassRecs, withFlowerbox = false) {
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

  // Dark-oak window casing, stone sill, and overhanging mossy-timber brow
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.timberDarkFlat);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.timberDarkFlat);
  stamp(u0 - 2, v1 + 1, -2, u1 + 2, v1 + 2, 2, P.timberDarkFlat);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.stoneTrim);
  // Recessed timber cross mullions
  stamp(uCenter, vBase, -1, uCenter, v1, -1, P.timberLightFlat);
  stamp(u0, vBase + Math.floor(height * 0.5), -1, u1, vBase + Math.floor(height * 0.5), -1, P.timberLightFlat);

  // Flanking painted pine-green wooden shutters
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 5 : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 5;
    stamp(su0, vBase, 1, su1, v1, 2, P.doorGreen);
  }

  // Optional wooden flowerbox under front cottage windows
  if (withFlowerbox) {
    stamp(u0 - 2, vBase - 5, 1, u1 + 2, vBase - 3, 4, P.timberLightFlat);
    stamp(u0 - 1, vBase - 2, 2, u1 + 1, vBase - 2, 3, P.turfMainFlat);
    stamp(uCenter - 2, vBase - 1, 2, uCenter - 1, vBase - 1, 3, P.blossomPink);
    stamp(uCenter + 1, vBase - 1, 2, uCenter + 2, vBase - 1, 3, P.daisyWhite);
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

function addGardenLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.ironDark, 'metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.brassMid, 'metal');
  // Flush-mounted 3x3x3 emissive_glow warm cottage lantern core (zero detached cells!)
  clampBox(g, cx - 1, topY - 7, cz - 1, cx + 1, topY - 5, cz + 1, P.lanternGlow, 'emissive_glow');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 4, cz + dz, P.ironDark, 'metal');
    }
  }
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 8, cz + 2, P.brassMid, 'metal');
  clampBox(g, cx, topY - 10, cz, cx, topY - 9, cz, P.doorGreen);
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Legal surface names only; immediately evaluated integer flat colors + surface-craft brushes
  const evalColor = (surface, hex) => paint(surface, hex)(0, 0, 0);

  const P = {
    apronCobble: paint('ashlar', 0x676359),
    stoneDark: paint('ashlar', 0x524e47),
    stoneMid: paint('ashlar', 0x6f6b62),
    mossStone: paint('ashlar', 0x567346),
    stoneTrim: evalColor('ashlar', 0x948e81),
    wallPlaster: paint('plaster', 0xebe3cf),
    timberDark: paint('timber', 0x5d4027),
    timberDarkFlat: evalColor('timber', 0x5d4027),
    timberLight: paint('timber', 0x855e3d),
    timberLightFlat: evalColor('timber', 0x855e3d),
    oakPlank: paint('timber', 0xb69367),
    turfMain: paint('thatch', 0x4c7d3b),
    turfAlt: paint('thatch', 0x5e944a),
    turfMainFlat: evalColor('thatch', 0x4c7d3b),
    earthRidge: paint('ashlar', 0x736148),
    brickWarm: paint('tile', 0xa64e3d),
    brickDark: evalColor('tile', 0x853b2d),
    doorGreen: evalColor('timber', 0x3f704d),
    awningGreen: evalColor('silk', 0x497d52),
    awningCream: evalColor('silk', 0xf2ebd9),
    ironDark: evalColor('metal', 0x34312d),
    brassMid: evalColor('metal', 0xd6a53e),
    copperKettle: evalColor('metal', 0xb86d42),
    pumpkinOrange: evalColor('glaze', 0xe68a35),
    blossomPink: evalColor('silk', 0xf06e85),
    daisyWhite: evalColor('plaster', 0xf7f4e8),
    jamRed: evalColor('glaze', 0xb53445),
    lanternGlow: evalColor('glaze', 0xffc854),
    emberGlow: evalColor('glaze', 0xff7029),
    glassTint: evalColor('glaze', 0xe2eef5),
  };

  // 1. Grounded Cobblestone Garden Terrace (y = 0..1) & Mossy Fieldstone Cottage Plinth (y = 0..GRADE)
  g.box(6, 0, 6, 121, 1, 97, P.apronCobble);
  // Grassy garden beds flanking the front entry path
  g.box(8, 1, 76, 48, 2, 92, P.turfMain);
  g.box(80, 1, 76, 118, 2, 92, P.turfMain);
  // Perimeter cobblestone garden curb
  g.box(6, 0, 96, 121, 2, 97, P.stoneDark);
  g.box(6, 0, 6, 121, 2, 7, P.stoneDark);
  g.box(6, 0, 6, 7, 2, 97, P.stoneDark);
  g.box(120, 0, 6, 121, 2, 97, P.stoneDark);

  // Main cottage stepped mossy-stone plinth & oak floor at y = GRADE
  g.box(A - 2, 0, C - 2, B + 2, GRADE - 1, D_WALL + 2, P.stoneDark);
  g.box(A - 1, GRADE, C - 1, B + 1, GRADE, D_WALL + 1, P.stoneTrim);
  g.box(A + 2, GRADE, C + 2, B - 2, GRADE, D_WALL - 2, P.oakPlank);
  // Front cobblestone entry stoop steps (+Z, x = 50..78, z = D_WALL+1 .. D_WALL+10)
  g.box(50, 0, D_WALL + 1, 78, GRADE, D_WALL + 5, P.stoneMid);
  g.box(52, 0, D_WALL + 6, 76, 3, D_WALL + 8, P.stoneMid);
  g.box(54, 0, D_WALL + 9, 74, 2, D_WALL + 11, P.stoneTrim);

  // Low timber picket garden fence along front garden edge (z = 91..92) + garden sign post
  for (let fx = 10; fx <= 46; fx += 4) {
    clampBox(g, fx, 2, 91, fx + 1, 10, 92, P.timberLightFlat);
  }
  clampBox(g, 10, 5, 91, 46, 6, 92, P.timberDarkFlat);
  clampBox(g, 10, 8, 91, 46, 9, 92, P.timberDarkFlat);
  // Taller garden sign post at x = 45..46, z = 90..92
  clampBox(g, 45, 2, 90, 46, 22, 92, P.timberDark);
  clampBox(g, 42, 20, 91, 47, 21, 92, P.ironDark, 'metal');

  for (let fx = 82; fx <= 116; fx += 4) {
    clampBox(g, fx, 2, 91, fx + 1, 10, 92, P.timberLightFlat);
  }
  clampBox(g, 82, 5, 91, 116, 6, 92, P.timberDarkFlat);
  clampBox(g, 82, 8, 91, 116, 9, 92, P.timberDarkFlat);

  // Plump garden pumpkins & daisy clusters in the west front garden bed
  clampBox(g, 20, 3, 82, 24, 6, 86, P.pumpkinOrange);
  clampBox(g, 22, 7, 84, 22, 7, 84, P.turfMainFlat);
  clampBox(g, 28, 3, 84, 31, 5, 87, P.pumpkinOrange);
  clampBox(g, 36, 3, 81, 39, 4, 84, P.blossomPink);
  clampBox(g, 40, 3, 83, 42, 4, 85, P.daisyWhite);

  // 2. Creamy Half-Timbered Cottage Walls (x = A..B, z = C..D_WALL, y = GRADE+1..PLATE)
  g.box(A, GRADE + 1, C, B, 14, C + 3, P.mossStone);
  g.box(A, GRADE + 1, D_WALL - 3, B, 14, D_WALL, P.mossStone);
  g.box(A, GRADE + 1, C, A + 3, 14, D_WALL, P.mossStone);
  g.box(B - 3, GRADE + 1, C, B, 14, D_WALL, P.mossStone);
  // Molded stone belt course at y = 15
  g.box(A - 1, 15, C - 1, B + 1, 15, C + 3, P.stoneTrim);
  g.box(A - 1, 15, D_WALL - 3, B + 1, 15, D_WALL + 1, P.stoneTrim);
  g.box(A - 1, 15, C - 1, A + 3, 15, D_WALL + 1, P.stoneTrim);
  g.box(B - 3, 15, C - 1, B + 1, 15, D_WALL + 1, P.stoneTrim);

  // Creamy lime-plaster upper cottage walls (y = 16..PLATE)
  g.box(A, 16, C, B, PLATE, C + 3, P.wallPlaster);
  g.box(A, 16, D_WALL - 3, B, PLATE, D_WALL, P.wallPlaster);
  g.box(A, 16, C, A + 3, PLATE, D_WALL, P.wallPlaster);
  g.box(B - 3, 16, C, B, PLATE, D_WALL, P.wallPlaster);
  // Clear cozy walkable interior
  g.clearBox(A + 4, GRADE + 1, C + 4, B - 4, PLATE - 1, D_WALL - 4);

  // Stepped corner stone piers (`steppedPier`) & dark-oak timber beams
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  steppedPier(frontStamp, { center: A, base: 0, spring: 15, half: 2, stone: P.stoneDark, trim: P.stoneTrim });
  steppedPier(frontStamp, { center: B, base: 0, spring: 15, half: 2, stone: P.stoneDark, trim: P.stoneTrim });
  steppedPier(rearStamp, { center: A, base: 0, spring: 15, half: 2, stone: P.stoneDark, trim: P.stoneTrim });
  steppedPier(rearStamp, { center: B, base: 0, spring: 15, half: 2, stone: P.stoneDark, trim: P.stoneTrim });

  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    clampBox(g, cx - 1, 16, cz - 1, cx + 1, PLATE + 1, cz + 1, P.timberDark);
  }
  for (const ry of [16, PLATE - 1]) {
    clampBox(g, A - 1, ry, C - 1, B + 1, ry + 1, C + 1, P.timberDark);
    clampBox(g, A - 1, ry, D_WALL - 1, B + 1, ry + 1, D_WALL + 1, P.timberDark);
    clampBox(g, A - 1, ry, C - 1, A + 1, ry + 1, D_WALL + 1, P.timberDark);
    clampBox(g, B - 1, ry, C - 1, B + 1, ry + 1, D_WALL + 1, P.timberDark);
  }

  // Iconic Round-Arch Front Doorway (+Z, x = DOOR_X0..DOOR_X1, carved stone & oak arch ring)
  g.clearBox(DOOR_X0, GRADE + 1, D_WALL - 5, DOOR_X1, 36, D_WALL + 2);
  g.box(DOOR_X0 - 2, GRADE + 1, D_WALL - 3, DOOR_X0 - 1, 35, D_WALL + 1, P.timberDark);
  g.box(DOOR_X1 + 1, GRADE + 1, D_WALL - 3, DOOR_X1 + 2, 35, D_WALL + 1, P.timberDark);
  archRing(frontStamp, {
    center: MID_X,
    spring: 26,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: P.stoneTrim,
    joint: P.timberDarkFlat,
    key: P.doorGreen,
  });

  // 3. Six Recessed Shuttered Cottage Windows (`glassPanes`) on All 4 Facades
  const glassRecs = [];
  addHalflingWindow(g, 'front', D_WALL, 34, 18, 6, 13, P, glassRecs, true);
  addHalflingWindow(g, 'front', D_WALL, 94, 18, 6, 13, P, glassRecs, true);
  addHalflingWindow(g, 'rear', C, 56, 18, 6, 13, P, glassRecs, false);
  addHalflingWindow(g, 'rear', C, 92, 18, 6, 13, P, glassRecs, false);
  addHalflingWindow(g, 'left', A, 45, 18, 7, 13, P, glassRecs, false);
  addHalflingWindow(g, 'right', B, 45, 18, 7, 13, P, glassRecs, false);

  // 4. Sweeping Lush Meadow-Turf Vaulted Hill Roof (y = PLATE .. CROWN_Y) with Daisies & Blossoms
  const rx0 = A - 6;
  const rx1 = B + 6;
  const rz0 = C - 5;
  const rz1 = D_WALL + 5;
  const midRoofZ = (rz0 + rz1) * 0.5;
  const halfSpanZ = (rz1 - rz0) * 0.5;

  // Solid creamy plaster gable ends under the vaulted turf dome
  for (let z = C; z <= D_WALL; z += 1) {
    const norm = Math.abs(z - midRoofZ) / halfSpanZ;
    const archY = Math.round(CROWN_Y - norm * norm * (CROWN_Y - PLATE + 2));
    if (archY > PLATE) {
      g.box(A, PLATE + 1, z, A + 3, archY - 1, z, P.wallPlaster);
      g.box(B - 3, PLATE + 1, z, B, archY - 1, z, P.wallPlaster);
      if ((z - C) % 10 === 0) {
        g.box(A - 1, PLATE + 1, z, A, archY - 1, z, P.timberDarkFlat);
        g.box(B, PLATE + 1, z, B + 1, archY - 1, z, P.timberDarkFlat);
      }
    }
  }

  // Vaulted green meadow-turf roof canopy with earth eaves lip & dark-oak timber rafters
  for (let z = rz0; z <= rz1; z += 1) {
    const norm = Math.abs(z - midRoofZ) / halfSpanZ;
    const archY = Math.round(CROWN_Y - norm * norm * (CROWN_Y - PLATE + 2));
    const turfBrush = z % 4 === 0 ? P.turfAlt : P.turfMain;
    // Earth bed & dark-oak sheathing underneath turf layer
    g.box(rx0, archY - 1, z, rx1, archY, z, P.earthRidge);
    // Lush green meadow-turf blanket (2 voxels thick)
    g.box(rx0, archY + 1, z, rx1, archY + 2, z, turfBrush);
    // Carved dark-oak gable bargeboards
    clampBox(g, rx0 - 1, archY - 1, z, rx0, archY + 2, z, P.timberDarkFlat);
    clampBox(g, rx1, archY - 1, z, rx1 + 1, archY + 2, z, P.timberDarkFlat);
  }
  // Flush-attached meadow daisies & wild blossoms scattered across the grassy roof crest
  for (const [fx, fz, col] of [
    [28, 36, P.daisyWhite], [44, 52, P.blossomPink], [58, 42, P.daisyWhite],
    [76, 48, P.blossomPink], [90, 38, P.daisyWhite], [100, 50, P.blossomPink],
  ]) {
    const norm = Math.abs(fz - midRoofZ) / halfSpanZ;
    const fy = Math.round(CROWN_Y - norm * norm * (CROWN_Y - PLATE + 2)) + 3;
    clampBox(g, fx, fy, fz, fx + 1, fy, fz + 1, col);
  }
  // Oak ridge socket for the rooftop wind-vane at MID_X
  clampBox(g, MID_X - 2, CROWN_Y + 2, Math.floor(midRoofZ) - 2, MID_X + 2, CROWN_Y + 3, Math.ceil(midRoofZ) + 2, P.timberDarkFlat);

  // 5. Northwest Red-Brick Hearth Chimney with TRUE Hollow Unobstructed Flue (Zero static smoke!)
  g.box(28, 0, 12, 42, 34, 21, P.stoneDark);
  g.box(29, 15, 12, 41, CHIMNEY_TOP - 3, 21, P.brickWarm);
  g.box(28, CHIMNEY_TOP - 2, 11, 42, CHIMNEY_TOP - 1, 22, P.stoneTrim);
  g.box(29, CHIMNEY_TOP, 12, 41, CHIMNEY_TOP + 1, 21, P.brickDark);
  // Carve TRUE unobstructed hollow flue from fireplace throat (y=14) out the chimney crown
  g.clearBox(33, 14, 15, 37, CHIMNEY_TOP + 2, 19);

  // 6. Front-East Dry-Carved Mossy-Stone Garden Rainwater Basin (strict v2 waterLayout, ZERO static water!)
  g.box(POOL_X0 - 2, 1, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, P.mossStone);
  g.box(POOL_X0 - 2, POOL_RIM_Y, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, P.stoneTrim);
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 4, POOL_Z1);
  // Carved oak rainwater eaves downspout channeling roof water into the garden basin
  clampBox(g, POOL_X1 + 1, 14, 78, POOL_X1 + 2, PLATE, 80, P.timberDark);
  clampBox(g, POOL_X1 - 3, 13, 78, POOL_X1 + 1, 14, 80, P.timberLightFlat);

  // 7. Four Hanging Brass-Caged Garden & Porch Lanterns (flush 3x3x3 `emissive_glow` cores!)
  clampBox(g, 49, 34, D_WALL + 1, 51, 35, D_WALL + 5, P.ironDark, 'metal');
  addGardenLantern(g, 50, 34, D_WALL + 5, P);
  clampBox(g, 77, 34, D_WALL + 1, 79, 35, D_WALL + 5, P.ironDark, 'metal');
  addGardenLantern(g, 78, 34, D_WALL + 5, P);
  clampBox(g, A - 5, 34, 30, A - 1, 35, 31, P.ironDark, 'metal');
  addGardenLantern(g, A - 5, 34, 30, P);
  clampBox(g, 74, 34, C - 5, 75, 35, C - 1, P.ironDark, 'metal');
  addGardenLantern(g, 74, 34, C - 5, P);

  // 8. Walkable Cozy Furnished Halfling Interior
  // Northwest red-brick fireplace hearth (x = 26..44, z = 20..31) + 4x3x4 glowing ember bed + kettle
  g.box(26, GRADE + 1, 20, 44, 24, 30, P.brickWarm);
  g.box(25, 25, 20, 45, 26, 31, P.timberDark);
  g.clearBox(31, GRADE + 3, 23, 39, 16, 31);
  clampBox(g, 33, GRADE + 3, 25, 36, GRADE + 5, 28, P.emberGlow, 'emissive_glow');
  clampBox(g, 34, 27, 24, 37, 30, 27, P.copperKettle, 'metal');

  // Central round oak tea-table (x = 57..71, z = 40..54) with teapot & 2x2x2 brass tea lamp + 2 chairs
  clampBox(g, 62, GRADE + 1, 45, 66, GRADE + 8, 49, P.timberDarkFlat);
  clampBox(g, 58, GRADE + 9, 41, 70, GRADE + 10, 53, P.timberLight);
  clampBox(g, 62, GRADE + 11, 46, 64, GRADE + 13, 48, P.daisyWhite);
  clampBox(g, 66, GRADE + 11, 46, 67, GRADE + 12, 47, P.lanternGlow, 'emissive_glow');
  // Two cozy hearth chairs flanking the tea table
  for (const [cx, cz] of [[52, 46], [74, 46]]) {
    clampBox(g, cx, GRADE + 1, cz, cx + 4, GRADE + 6, cz + 4, P.timberDarkFlat);
    clampBox(g, cx, GRADE + 7, cz, cx + 4, GRADE + 12, cz + 1, P.timberLightFlat);
  }

  // Northeast pantry larder shelves stocked with jam jars (x = 76..104, z = 20..25)
  g.box(76, GRADE + 1, 20, 104, 30, 24, P.timberDark);
  for (let sy = GRADE + 6; sy <= 26; sy += 7) {
    g.clearBox(78, sy - 4, 22, 102, sy - 1, 25);
    g.box(77, sy, 21, 103, sy, 25, P.timberLight);
    for (let sx = 80; sx <= 100; sx += 5) {
      clampBox(g, sx, sy - 4, 22, sx + 2, sy - 2, 24, sx % 10 === 0 ? P.jamRed : P.pumpkinOrange);
    }
  }
  // Oak pantry jam & honey-cake storage chest (x = 92..104, z = 36..48)
  clampBox(g, 92, GRADE + 1, 36, 104, GRADE + 9, 48, P.timberLight);
  clampBox(g, 92, GRADE + 9, 36, 104, GRADE + 10, 48, P.timberDarkFlat);
  clampBox(g, 92, GRADE + 5, 41, 92, GRADE + 7, 43, P.brassMid, 'metal');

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
        id: `halfling_cot_window_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([rec.w, rec.h]),
        rotation: Object.freeze([0, rec.axis === 'x' ? Math.PI * 0.5 : 0, 0]),
        tint: P.glassTint,
        opacity: 0.44,
      })
    )
  );

  // 4 Pine-Green & Cream Pastoral Window Awnings & Garden Banners (`clothParts`, strict `pin: 'top'`)
  const clothSpecs = [
    { id: 'front_window_awning_w', x: 34, y: 34, z: D_WALL + 4, w: 1.45, h: 0.55, rotY: 0, tint: P.awningGreen, phase: 0.0 },
    { id: 'front_window_awning_e', x: 94, y: 34, z: D_WALL + 4, w: 1.45, h: 0.55, rotY: 0, tint: P.awningCream, phase: 0.8 },
    { id: 'west_garden_banner', x: A - 2, y: 38, z: 60, w: 0.65, h: 1.5, rotY: Math.PI * 0.5, tint: P.awningGreen, phase: 1.6 },
    { id: 'east_garden_banner', x: B + 2, y: 38, z: 60, w: 0.65, h: 1.5, rotY: Math.PI * 0.5, tint: P.awningCream, phase: 2.4 },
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

  // Strict v2 waterLayout (1 dry-carved mossy garden rainwater basin + 1 carved oak eaves spout pour flow)
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'halfling_garden_rain_basin',
        outlineXZ: Object.freeze([
          Object.freeze([toX(POOL_X0 + 0.5), toZ(POOL_Z0 + 0.5)]),
          Object.freeze([toX(POOL_X1 + 0.5), toZ(POOL_Z0 + 0.5)]),
          Object.freeze([toX(POOL_X1 + 0.5), toZ(POOL_Z1 + 0.5)]),
          Object.freeze([toX(POOL_X0 + 0.5), toZ(POOL_Z1 + 0.5)]),
        ]),
        bottomY: toY(POOL_FLOOR_Y),
        levelY: toY(POOL_LEVEL_Y),
        rimY: toY(POOL_RIM_Y),
        waveM: 0.012,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'oak_eaves_garden_spout',
        kind: 'pour',
        source: Object.freeze([toX(POOL_X1 - 3), toY(13.5), toZ(79)]),
        receiver: 'halfling_garden_rain_basin',
        landingXZ: Object.freeze([toX(POOL_X1 - 5), toZ(81)]),
        widthM: 0.09,
      }),
    ]),
  });

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to hinge pivot, localMinY === 0)
  // (a) Operable pine-green round-arch oak door leaf (`actuator` + `travel: 'rotate'`)
  const doorGrid = new VoxelCraftGrid(22, 30, 2, { voxelSizeMeters: VS });
  for (let y = 0; y < 30; y += 1) {
    for (let x = 0; x < 22; x += 1) {
      // Round top arch above y = 19 (center x=10.5, y=19, r=11)
      if (y > 19) {
        const dx = x - 10.5;
        const dy = y - 19;
        if (dx * dx + dy * dy > 11.2 * 11.2) continue;
      }
      const isBorder = x <= 1 || x >= 20 || y <= 1;
      doorGrid.box(x, y, 0, x, y, 1, isBorder ? P.timberDarkFlat : P.doorGreen);
    }
  }
  // Forged-iron hinge straps & central gleaming brass round doorknob
  doorGrid.box(0, 6, 1, 7, 7, 1, P.ironDark);
  doorGrid.box(0, 17, 1, 7, 18, 1, P.ironDark);
  doorGrid.box(10, 12, 1, 11, 13, 1, P.brassMid);
  const doorPivot = Object.freeze([toX(DOOR_X0), toY(GRADE + 1), toZ(D_WALL - 1)]);

  // (b) Swinging carved teapot wooden garden sign on front picket post (`oscillate`)
  const signGrid = new VoxelCraftGrid(10, 9, 2, { voxelSizeMeters: VS });
  signGrid.box(2, 7, 0, 2, 8, 1, P.ironDark);
  signGrid.box(7, 7, 0, 7, 8, 1, P.ironDark);
  signGrid.box(0, 0, 0, 9, 6, 1, P.timberDarkFlat);
  signGrid.box(1, 1, 0, 8, 5, 1, P.awningCream);
  signGrid.box(3, 2, 0, 6, 4, 1, P.doorGreen);
  const signPivot = Object.freeze([toX(42), toY(11), toZ(91)]);

  // (c) Brass pinwheel weathervane atop the vaulted meadow-turf roof crest (`wind`)
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 9, 2, P.ironDark);
  vaneGrid.box(0, 5, 1, 11, 6, 2, P.brassMid);
  vaneGrid.box(1, 3, 1, 3, 8, 2, P.doorGreen);
  vaneGrid.box(8, 3, 1, 10, 8, 2, P.pumpkinOrange);
  const vanePivot = Object.freeze([toX(MID_X), toY(CROWN_Y + 4), toZ(midRoofZ)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.82,
    metalness: 0.16,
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
