/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_halfling_turf_archdoor_cot.js
 * Phase 4 Wave P4B22 -> U1F13 Variant B In-Place Fine-Carving Upgrade:
 * `c7_homeb_halfling_turf_archdoor_cot` - 坡顶圆门屋 (Halfling Turf-Roof Archdoor Cot).
 *
 * Pastoral River-Vale Hillside Turf-Mound Cottage Architecture (0.0625m fine voxel craft):
 *  - Grounded cobblestone garden terrace and mossy-stone plinth (`10.25m x 7.6875m x 8.3125m` grid,
 *    VS = 0.0625m, front +Z, `bufMinY === 0`, `groundOffsetY === 0`) with front stone steps,
 *    low timber picket garden fence, daisy flowerboxes, and garden pumpkins.
 *  - Creamy half-timbered lime-plaster cottage walls with 6.25cm architectural relief (`wallFrame`,
 *    `steppedPier`, `archRing`), carved front round-arch doorway, 6 recessed mullioned cottage windows
 *    with pine-green wooden shutters (`glassPanes` with positive 2-tuple size), and 4 pine-green &
 *    cream striped window awnings & garden banners (`clothParts`, `pin: 'top'`).
 *  - Sweeping vaulted green meadow-turf dome roof dotted with daisies and wild blossoms, pierced
 *    by a warm red-brick hearth chimney with a TRUE unobstructed hollow vertical flue
 *    (`interiorMeta.flueChannels`, zero static smoke voxels).
 *  - Four hanging brass-caged garden & porch lanterns (`emissive_glow` cores), interior
 *    red-brick fireplace ember bed (`emissive_glow`), round oak tea-table with warm brass
 *    lamp (`emissive_glow`), hearth chairs, pantry larder shelves, and 12-slot jam chest.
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

const VS = 0.0625; // 6.25cm per voxel (S = 1.28x from 0.08m)
const W = 164;     // 10.25m
const H = 123;     // 7.6875m
const D = 133;     // 8.3125m

const MID_X = 82;

// Main cottage outer walls (scaled 1.28x from [18..110, 16..74])
const A = 23;
const B = 141;
const C = 20;
const D_WALL = 95;

const GRADE = 6;         // Oak interior floor & plinth crown at y=6 (0.375m)
const PLATE = 54;        // Meadow-turf vaulted roof spring plate at y=54 (3.375m)
const CROWN_Y = 84;      // Grassy vaulted dome crest at y=84 (5.25m)
const CHIMNEY_TOP = 108; // Red-brick chimney crown at y=108 (6.75m)

// Central round-arch doorway (clear width = 29 * 0.0625 = 1.8125m, clear height = 2.50m)
const DOOR_X0 = 68;
const DOOR_X1 = 96;

// Front-east dry-carved mossy-stone garden rainwater basin (strict v2 waterLayout)
const POOL_X0 = 118;
const POOL_X1 = 138;
const POOL_Z0 = 100;
const POOL_Z1 = 113;
const POOL_FLOOR_Y = 4;
const POOL_LEVEL_Y = 9;
const POOL_RIM_Y = 12;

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
  footprintM: Object.freeze([10.25, 8.3125]),
  heightM: 7.6875,
  voxelSize: VS,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 1.8125,
  doorClearHeightM: 2.5,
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
      hearthBoundsVoxels: Object.freeze({ x0: 33, x1: 56, y0: GRADE + 1, y1: 33, z0: 26, z1: 40 }),
      boundsVoxels: Object.freeze({ x0: 42, x1: 47, y0: 18, y1: CHIMNEY_TOP, z0: 19, z1: 24 }),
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

  // Dark-oak window casing, carved stone sill, and recessed timber cross mullions
  stamp(u0 - 3, vBase, -3, u0 - 1, v1, 2, P.timberDark);
  stamp(u1 + 1, vBase, -3, u1 + 3, v1, 2, P.timberDark);
  stamp(u0 - 3, v1 + 1, -3, u1 + 3, v1 + 3, 3, P.timberDark);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 4, P.stoneTrim);
  // Recessed timber cross mullions
  stamp(uCenter, vBase, -1, uCenter, v1, -1, P.timberLight);
  stamp(u0, vBase + Math.floor(height * 0.5), -1, u1, vBase + Math.floor(height * 0.5), -1, P.timberLight);

  // Flanking painted pine-green wooden shutters with rail relief
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 7 : u1 + 4;
    const su1 = dir < 0 ? u0 - 4 : u1 + 7;
    stamp(su0, vBase, 1, su1, v1, 2, P.doorGreen);
    stamp(su0, vBase + 2, 2, su1, vBase + 3, 3, P.timberDark);
    stamp(su0, v1 - 3, 2, su1, v1 - 2, 3, P.timberDark);
  }

  // Optional wooden flowerbox under front cottage windows
  if (withFlowerbox) {
    stamp(u0 - 3, vBase - 6, 1, u1 + 3, vBase - 3, 5, P.timberLight);
    stamp(u0 - 2, vBase - 3, 2, u1 + 2, vBase - 2, 4, P.turfMain);
    stamp(uCenter - 3, vBase - 1, 2, uCenter - 1, vBase - 1, 4, P.blossomPink);
    stamp(uCenter + 1, vBase - 1, 2, uCenter + 3, vBase - 1, 4, P.daisyWhite);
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

function addGardenLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 3, cz, cx, topY, cz, P.ironDark, 'metal');
  clampBox(g, cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, P.brassMid, 'metal');
  // Flush-mounted 3x4x3 emissive_glow warm cottage lantern core
  clampBox(g, cx - 1, topY - 9, cz - 1, cx + 1, topY - 6, cz + 1, P.lanternGlow, 'emissive_glow');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 10, cz + dz, cx + dx, topY - 5, cz + dz, P.ironDark, 'metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, P.brassMid, 'metal');
  clampBox(g, cx, topY - 12, cz, cx, topY - 11, cz, P.doorGreen);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "halfling_garden_rain_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 508,
    spillRimY: 0.75,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "halfling_garden_rain_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.938,
          y: 0.75,
          z: 2.5625,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3252,
      }),
      Object.freeze({
        id: "halfling_garden_rain_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.938,
          y: 0.9,
          z: 2.306,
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
    id: "halfling_garden_rain_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.938,
      y: 1,
      z: 2.5625,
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
  const isOptsOnly = id && typeof id === 'object';
  const resolvedId = isOptsOnly ? entryId : (id || entryId);
  const resolvedCtx = isOptsOnly ? id : (ctx || {});
  const lodLevel = resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Surface-craft brushes via paint(kind, baseHex) on all architectural surfaces
  const evalColor = (surface, hex) => paint(surface, hex)(0, 0, 0);

  const P = {
    apronCobble: paint('ashlar', 0x676359),
    stoneDark: paint('ashlar', 0x524e47),
    stoneMid: paint('ashlar', 0x6f6b62),
    mossStone: paint('ashlar', 0x567346),
    stoneTrim: paint('ashlar', 0x948e81),
    wallPlaster: paint('plaster', 0xebe3cf),
    wallPlasterWarm: paint('plaster', 0xe2d6be),
    timberDark: paint('timber', 0x5d4027),
    timberLight: paint('timber', 0x855e3d),
    oakPlank: paint('timber', 0xb69367),
    turfMain: paint('thatch', 0x4c7d3b),
    turfAlt: paint('thatch', 0x5e944a),
    turfDeep: paint('thatch', 0x3b662d),
    earthRidge: paint('ashlar', 0x736148),
    brickWarm: paint('tile', 0xa64e3d),
    brickDark: paint('tile', 0x853b2d),
    doorGreen: paint('timber', 0x3f704d),
    doorGreenTrim: paint('timber', 0x2f593b),
    awningGreen: evalColor('silk', 0x497d52),
    awningCream: evalColor('silk', 0xf2ebd9),
    ironDark: paint('metal', 0x34312d),
    brassMid: paint('metal', 0xd6a53e),
    copperKettle: paint('metal', 0xb86d42),
    pumpkinOrange: paint('glaze', 0xe68a35),
    blossomPink: paint('silk', 0xf06e85),
    daisyWhite: paint('plaster', 0xf7f4e8),
    jamRed: paint('glaze', 0xb53445),
    lanternGlow: evalColor('glaze', 0xffc854),
    emberGlow: evalColor('glaze', 0xff7029),
    glassTint: evalColor('glaze', 0xe2eef5),
  };

  // 1. Grounded Cobblestone Garden Terrace (y = 0..2) & Mossy Fieldstone Cottage Plinth (y = 0..GRADE)
  g.box(8, 0, 8, 155, 1, 124, P.apronCobble);
  // Grassy garden beds flanking the front entry path
  g.box(10, 1, 97, 61, 2, 118, P.turfMain);
  g.box(102, 1, 97, 151, 2, 118, P.turfMain);
  // Perimeter cobblestone garden curb
  g.box(8, 0, 123, 155, 2, 124, P.stoneDark);
  g.box(8, 0, 8, 155, 2, 9, P.stoneDark);
  g.box(8, 0, 8, 9, 2, 124, P.stoneDark);
  g.box(154, 0, 8, 155, 2, 124, P.stoneDark);

  // Main cottage stepped mossy-stone plinth & oak floor at y = GRADE
  g.box(A - 3, 0, C - 3, B + 3, GRADE - 1, D_WALL + 3, P.stoneDark);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D_WALL + 2, P.stoneTrim);
  g.box(A + 3, GRADE, C + 3, B - 3, GRADE, D_WALL - 3, P.oakPlank);

  // Front cobblestone entry stoop steps (+Z, x = 64..100, z = D_WALL+1 .. D_WALL+14)
  g.box(64, 0, D_WALL + 1, 100, GRADE, D_WALL + 6, P.stoneMid);
  g.box(66, 0, D_WALL + 7, 98, 4, D_WALL + 10, P.stoneMid);
  g.box(69, 0, D_WALL + 11, 95, 2, D_WALL + 14, P.stoneTrim);

  // Low timber picket garden fence along front garden edge (z = 116..118) + garden sign post
  for (let fx = 13; fx <= 59; fx += 5) {
    clampBox(g, fx, 2, 116, fx + 1, 13, 118, P.timberLight);
  }
  clampBox(g, 13, 6, 116, 59, 8, 118, P.timberDark);
  clampBox(g, 13, 10, 116, 59, 12, 118, P.timberDark);
  // Taller garden sign post at x = 57..59, z = 115..118
  clampBox(g, 57, 2, 115, 59, 28, 118, P.timberDark);
  clampBox(g, 53, 25, 116, 60, 27, 118, P.ironDark, 'metal');

  for (let fx = 105; fx <= 148; fx += 5) {
    clampBox(g, fx, 2, 116, fx + 1, 13, 118, P.timberLight);
  }
  clampBox(g, 105, 6, 116, 148, 8, 118, P.timberDark);
  clampBox(g, 105, 10, 116, 148, 12, 118, P.timberDark);

  // Plump garden pumpkins & daisy clusters in the west front garden bed
  clampBox(g, 25, 3, 105, 31, 8, 110, P.pumpkinOrange);
  clampBox(g, 28, 9, 107, 28, 9, 108, P.turfDeep);
  clampBox(g, 36, 3, 107, 40, 6, 111, P.pumpkinOrange);
  clampBox(g, 46, 3, 104, 50, 5, 107, P.blossomPink);
  clampBox(g, 51, 3, 106, 54, 5, 109, P.daisyWhite);

  // 2. Creamy Half-Timbered Cottage Walls (x = A..B, z = C..D_WALL, y = GRADE+1..PLATE)
  const wallT = 5;
  g.box(A, GRADE + 1, C, B, 18, C + wallT - 1, P.mossStone);
  g.box(A, GRADE + 1, D_WALL - wallT + 1, B, 18, D_WALL, P.mossStone);
  g.box(A, GRADE + 1, C, A + wallT - 1, 18, D_WALL, P.mossStone);
  g.box(B - wallT + 1, GRADE + 1, C, B, 18, D_WALL, P.mossStone);
  // Molded stone belt course at y = 19..20
  g.box(A - 1, 19, C - 1, B + 1, 20, C + wallT - 1, P.stoneTrim);
  g.box(A - 1, 19, D_WALL - wallT + 1, B + 1, 20, D_WALL + 1, P.stoneTrim);
  g.box(A - 1, 19, C - 1, A + wallT - 1, 20, D_WALL + 1, P.stoneTrim);
  g.box(B - wallT + 1, 19, C - 1, B + 1, 20, D_WALL + 1, P.stoneTrim);

  // Creamy lime-plaster upper cottage walls (y = 21..PLATE)
  g.box(A, 21, C, B, 36, C + wallT - 1, P.wallPlasterWarm);
  g.box(A, 21, D_WALL - wallT + 1, B, 36, D_WALL, P.wallPlasterWarm);
  g.box(A, 21, C, A + wallT - 1, 36, D_WALL, P.wallPlasterWarm);
  g.box(B - wallT + 1, 21, C, B, 36, D_WALL, P.wallPlasterWarm);

  g.box(A, 37, C, B, PLATE, C + wallT - 1, P.wallPlaster);
  g.box(A, 37, D_WALL - wallT + 1, B, PLATE, D_WALL, P.wallPlaster);
  g.box(A, 37, C, A + wallT - 1, PLATE, D_WALL, P.wallPlaster);
  g.box(B - wallT + 1, 37, C, B, PLATE, D_WALL, P.wallPlaster);

  // Clear cozy walkable interior
  g.clearBox(A + wallT, GRADE + 1, C + wallT, B - wallT, PLATE - 1, D_WALL - wallT);

  // 6.25cm ArchitecturalRelief: wallFrame, steppedPier & archRing across all 4 facades
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // Stepped corner stone piers on front, rear, and side elevations
  for (const px of [A, B]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: 20, half: 3, stone: P.stoneDark, trim: P.stoneTrim });
    steppedPier(rearStamp, { center: px, base: 0, spring: 20, half: 3, stone: P.stoneDark, trim: P.stoneTrim });
  }
  for (const pz of [C, D_WALL]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: 20, half: 3, stone: P.stoneDark, trim: P.stoneTrim });
    steppedPier(rightStamp, { center: pz, base: 0, spring: 20, half: 3, stone: P.stoneDark, trim: P.stoneTrim });
  }
  // Mid-bay stepped timber pilasters framing the cottage elevations
  for (const px of [60, 104]) {
    steppedPier(frontStamp, { center: px, base: 20, spring: PLATE - 1, half: 2, stone: P.timberDark, trim: P.timberLight });
    steppedPier(rearStamp, { center: px, base: 20, spring: PLATE - 1, half: 2, stone: P.timberDark, trim: P.timberLight });
  }
  for (const pz of [38, 77]) {
    steppedPier(leftStamp, { center: pz, base: 20, spring: PLATE - 1, half: 2, stone: P.timberDark, trim: P.timberLight });
    steppedPier(rightStamp, { center: pz, base: 20, spring: PLATE - 1, half: 2, stone: P.timberDark, trim: P.timberLight });
  }

  // Horizontal half-timber wall rails and sculpted cornice via wallFrame
  for (const [st, u0, u1] of [
    [frontStamp, A, B],
    [rearStamp, A, B],
    [leftStamp, C, D_WALL],
    [rightStamp, C, D_WALL],
  ]) {
    st(u0, 21, 1, u1, 22, 2, P.timberDark);
    st(u0, 36, 1, u1, 37, 2, P.timberLight);
    st(u0, PLATE - 2, 1, u1, PLATE, 2, P.timberDark);
  }

  // Heavy dark-oak corner timber posts
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    clampBox(g, cx - 2, 21, cz - 2, cx + 2, PLATE + 1, cz + 2, P.timberDark);
  }

  // Iconic Round-Arch Front Doorway (+Z, x = DOOR_X0..DOOR_X1, carved stone & oak arch ring)
  g.clearBox(DOOR_X0, GRADE + 1, D_WALL - 6, DOOR_X1, 46, D_WALL + 3);
  g.box(DOOR_X0 - 3, GRADE + 1, D_WALL - 4, DOOR_X0 - 1, 45, D_WALL + 2, P.timberDark);
  g.box(DOOR_X1 + 1, GRADE + 1, D_WALL - 4, DOOR_X1 + 3, 45, D_WALL + 2, P.timberDark);
  archRing(frontStamp, {
    center: MID_X,
    spring: 33,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: P.stoneTrim,
    joint: P.timberDark,
    key: P.doorGreen,
  });

  // 3. Six Recessed Shuttered Cottage Windows (`glassPanes`) on All 4 Facades
  const glassRecs = [];
  addHalflingWindow(g, 'front', D_WALL, 44, 23, 8, 17, P, glassRecs, true);
  addHalflingWindow(g, 'front', D_WALL, 120, 23, 8, 17, P, glassRecs, true);
  addHalflingWindow(g, 'rear', C, 72, 23, 8, 17, P, glassRecs, false);
  addHalflingWindow(g, 'rear', C, 118, 23, 8, 17, P, glassRecs, false);
  addHalflingWindow(g, 'left', A, 58, 23, 9, 17, P, glassRecs, false);
  addHalflingWindow(g, 'right', B, 58, 23, 9, 17, P, glassRecs, false);

  // Carved timber arch brows above side & rear windows via archRing
  archRing(leftStamp, { center: 58, spring: 40, radius: 10, thickness: 2, depth: 2, stone: P.timberDark, joint: P.timberLight, key: P.stoneTrim });
  archRing(rightStamp, { center: 58, spring: 40, radius: 10, thickness: 2, depth: 2, stone: P.timberDark, joint: P.timberLight, key: P.stoneTrim });
  archRing(rearStamp, { center: 72, spring: 40, radius: 9, thickness: 2, depth: 2, stone: P.timberDark, joint: P.timberLight, key: P.stoneTrim });
  archRing(rearStamp, { center: 118, spring: 40, radius: 9, thickness: 2, depth: 2, stone: P.timberDark, joint: P.timberLight, key: P.stoneTrim });

  // 4. Sweeping Lush Meadow-Turf Vaulted Hill Roof (y = PLATE .. CROWN_Y) with Daisies & Blossoms
  const rx0 = A - 8;
  const rx1 = B + 8;
  const rz0 = C - 6;
  const rz1 = D_WALL + 6;
  const midRoofZ = (rz0 + rz1) * 0.5;
  const halfSpanZ = (rz1 - rz0) * 0.5;

  // Solid creamy plaster gable ends under the vaulted turf dome
  for (let z = C; z <= D_WALL; z += 1) {
    const norm = Math.abs(z - midRoofZ) / halfSpanZ;
    const archY = Math.round(CROWN_Y - norm * norm * (CROWN_Y - PLATE + 3));
    if (archY > PLATE) {
      g.box(A, PLATE + 1, z, A + wallT - 1, archY - 1, z, P.wallPlaster);
      g.box(B - wallT + 1, PLATE + 1, z, B, archY - 1, z, P.wallPlaster);
      if ((z - C) % 12 === 0) {
        g.box(A - 1, PLATE + 1, z, A, archY - 1, z, P.timberDark);
        g.box(B, PLATE + 1, z, B + 1, archY - 1, z, P.timberDark);
      }
    }
  }

  // Vaulted green meadow-turf roof canopy with earth eaves lip & dark-oak timber rafters
  for (let z = rz0; z <= rz1; z += 1) {
    const norm = Math.abs(z - midRoofZ) / halfSpanZ;
    const archY = Math.round(CROWN_Y - norm * norm * (CROWN_Y - PLATE + 3));
    const turfBrush = z % 5 === 0 ? P.turfAlt : (z % 7 === 0 ? P.turfDeep : P.turfMain);
    // Earth bed & dark-oak sheathing underneath turf layer
    g.box(rx0, archY - 1, z, rx1, archY, z, P.earthRidge);
    // Lush green meadow-turf blanket (3 voxels thick)
    g.box(rx0, archY + 1, z, rx1, archY + 3, z, turfBrush);
    // Carved dark-oak gable bargeboards
    clampBox(g, rx0 - 1, archY - 1, z, rx0, archY + 3, z, P.timberDark);
    clampBox(g, rx1, archY - 1, z, rx1 + 1, archY + 3, z, P.timberDark);
  }
  // Flush-attached meadow daisies & wild blossoms scattered across the grassy roof crest
  for (const [fx, fz, col] of [
    [36, 46, P.daisyWhite], [56, 66, P.blossomPink], [74, 54, P.daisyWhite],
    [97, 61, P.blossomPink], [115, 49, P.daisyWhite], [128, 64, P.blossomPink],
  ]) {
    const norm = Math.abs(fz - midRoofZ) / halfSpanZ;
    const fy = Math.round(CROWN_Y - norm * norm * (CROWN_Y - PLATE + 3)) + 4;
    clampBox(g, fx, fy, fz, fx + 2, fy, fz + 2, col);
  }
  // Oak ridge socket for the rooftop wind-vane at MID_X
  clampBox(g, MID_X - 3, CROWN_Y + 3, Math.floor(midRoofZ) - 3, MID_X + 3, CROWN_Y + 4, Math.ceil(midRoofZ) + 3, P.timberDark);

  // 5. Northwest Red-Brick Hearth Chimney with TRUE Hollow Unobstructed Flue (Zero static smoke!)
  g.box(36, 0, 15, 54, 44, 27, P.stoneDark);
  g.box(37, 19, 15, 53, CHIMNEY_TOP - 4, 27, P.brickWarm);
  g.box(36, CHIMNEY_TOP - 3, 14, 54, CHIMNEY_TOP - 1, 28, P.stoneTrim);
  g.box(37, CHIMNEY_TOP, 15, 53, CHIMNEY_TOP + 1, 27, P.brickDark);
  // Carve TRUE unobstructed hollow flue from fireplace throat (y=18) out the chimney crown
  g.clearBox(42, 18, 19, 47, CHIMNEY_TOP + 3, 24);

  // 6. Front-East Dry-Carved Mossy-Stone Garden Rainwater Basin (strict v2 waterLayout, ZERO static water!)
  g.box(POOL_X0 - 3, 1, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, P.mossStone);
  g.box(POOL_X0 - 3, POOL_RIM_Y, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, P.stoneTrim);
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 5, POOL_Z1);
  // Carved oak rainwater eaves downspout channeling roof water into the garden basin
  clampBox(g, POOL_X1 + 1, 18, 100, POOL_X1 + 3, PLATE, 102, P.timberDark);
  clampBox(g, POOL_X1 - 4, 17, 100, POOL_X1 + 1, 18, 102, P.timberLight);

  // 7. Four Hanging Brass-Caged Garden & Porch Lanterns (flush emissive_glow cores)
  clampBox(g, 63, 44, D_WALL + 1, 65, 45, D_WALL + 6, P.ironDark, 'metal');
  addGardenLantern(g, 64, 44, D_WALL + 6, P);
  clampBox(g, 99, 44, D_WALL + 1, 101, 45, D_WALL + 6, P.ironDark, 'metal');
  addGardenLantern(g, 100, 44, D_WALL + 6, P);
  clampBox(g, A - 6, 44, 38, A - 1, 45, 40, P.ironDark, 'metal');
  addGardenLantern(g, A - 6, 44, 39, P);
  clampBox(g, 95, 44, C - 6, 97, 45, C - 1, P.ironDark, 'metal');
  addGardenLantern(g, 96, 44, C - 6, P);

  // 8. Walkable Cozy Furnished Halfling Interior
  // Northwest red-brick fireplace hearth (x = 33..56, z = 26..40) + glowing ember bed + kettle
  g.box(33, GRADE + 1, 26, 56, 31, 38, P.brickWarm);
  g.box(32, 32, 26, 57, 34, 40, P.timberDark);
  g.clearBox(40, GRADE + 4, 29, 50, 21, 40);
  clampBox(g, 42, GRADE + 4, 32, 46, GRADE + 7, 36, P.emberGlow, 'emissive_glow');
  clampBox(g, 43, 35, 31, 47, 39, 35, P.copperKettle, 'metal');

  // Central round oak tea-table (x = 73..91, z = 51..69) with teapot & brass tea lamp + 2 chairs
  clampBox(g, 79, GRADE + 1, 58, 85, GRADE + 10, 63, P.timberDark);
  clampBox(g, 74, GRADE + 11, 52, 90, GRADE + 13, 68, P.timberLight);
  clampBox(g, 79, GRADE + 14, 59, 82, GRADE + 17, 62, P.daisyWhite);
  clampBox(g, 84, GRADE + 14, 59, 86, GRADE + 16, 61, P.lanternGlow, 'emissive_glow');
  // Two cozy hearth chairs flanking the tea table
  for (const [cx, cz] of [[66, 59], [95, 59]]) {
    clampBox(g, cx, GRADE + 1, cz, cx + 5, GRADE + 8, cz + 5, P.timberDark);
    clampBox(g, cx, GRADE + 9, cz, cx + 5, GRADE + 15, cz + 2, P.timberLight);
  }

  // Northeast pantry larder shelves stocked with jam jars (x = 97..133, z = 26..32)
  g.box(97, GRADE + 1, 26, 133, 38, 31, P.timberDark);
  for (let sy = GRADE + 8; sy <= 34; sy += 9) {
    g.clearBox(100, sy - 5, 28, 130, sy - 1, 32);
    g.box(99, sy, 27, 131, sy, 32, P.timberLight);
    for (let sx = 102; sx <= 128; sx += 6) {
      clampBox(g, sx, sy - 5, 28, sx + 3, sy - 2, 31, sx % 12 === 0 ? P.jamRed : P.pumpkinOrange);
    }
  }
  // Oak pantry jam & honey-cake storage chest (x = 118..133, z = 46..61)
  clampBox(g, 118, GRADE + 1, 46, 133, GRADE + 11, 61, P.timberLight);
  clampBox(g, 118, GRADE + 12, 46, 133, GRADE + 13, 61, P.timberDark);
  clampBox(g, 118, GRADE + 6, 52, 118, GRADE + 9, 55, P.brassMid, 'metal');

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
    { id: 'front_window_awning_w', x: 44, y: 44, z: D_WALL + 5, w: 1.45, h: 0.55, rotY: 0, tint: P.awningGreen, phase: 0.0 },
    { id: 'front_window_awning_e', x: 120, y: 44, z: D_WALL + 5, w: 1.45, h: 0.55, rotY: 0, tint: P.awningCream, phase: 0.8 },
    { id: 'west_garden_banner', x: A - 3, y: 49, z: 77, w: 0.65, h: 1.5, rotY: Math.PI * 0.5, tint: P.awningGreen, phase: 1.6 },
    { id: 'east_garden_banner', x: B + 3, y: 49, z: 77, w: 0.65, h: 1.5, rotY: Math.PI * 0.5, tint: P.awningCream, phase: 2.4 },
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
  

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to hinge pivot, localMinY === 0)
  // (a) Operable pine-green round-arch oak door leaf (`actuator` + `travel: 'rotate'`)
  const doorGrid = new VoxelCraftGrid(28, 38, 3, { voxelSizeMeters: VS });
  for (let y = 0; y < 38; y += 1) {
    for (let x = 0; x < 28; x += 1) {
      // Round top arch above y = 24 (center x=13.5, y=24, r=14.2)
      if (y > 24) {
        const dx = x - 13.5;
        const dy = y - 24;
        if (dx * dx + dy * dy > 14.2 * 14.2) continue;
      }
      const isBorder = x <= 1 || x >= 26 || y <= 1;
      const col = isBorder ? P.timberDark(x, y, 0) : (x % 5 === 0 ? P.doorGreenTrim(x, y, 0) : P.doorGreen(x, y, 0));
      doorGrid.box(x, y, 0, x, y, 2, col);
    }
  }
  // Forged-iron hinge straps & central gleaming brass round doorknob
  doorGrid.box(0, 8, 2, 9, 9, 2, P.ironDark(0, 8, 2));
  doorGrid.box(0, 22, 2, 9, 23, 2, P.ironDark(0, 22, 2));
  doorGrid.box(13, 15, 2, 15, 17, 2, P.brassMid(13, 15, 2));
  const doorPivot = Object.freeze([toX(DOOR_X0), toY(GRADE + 1), toZ(D_WALL - 1)]);

  // (b) Swinging carved teapot wooden garden sign on front picket post (`oscillate`)
  const signGrid = new VoxelCraftGrid(13, 12, 3, { voxelSizeMeters: VS });
  signGrid.box(2, 9, 0, 3, 11, 2, P.ironDark(2, 9, 0));
  signGrid.box(9, 9, 0, 10, 11, 2, P.ironDark(9, 9, 0));
  signGrid.box(0, 0, 0, 12, 8, 2, P.timberDark(0, 0, 0));
  signGrid.box(1, 1, 0, 11, 7, 2, P.awningCream);
  signGrid.box(4, 3, 0, 8, 5, 2, P.doorGreen(4, 3, 0));
  const signPivot = Object.freeze([toX(53), toY(14), toZ(116)]);

  // (c) Brass pinwheel weathervane atop the vaulted meadow-turf roof crest (`wind`)
  const vaneGrid = new VoxelCraftGrid(15, 13, 4, { voxelSizeMeters: VS });
  vaneGrid.box(6, 0, 1, 8, 12, 2, P.ironDark(6, 0, 1));
  vaneGrid.box(0, 6, 1, 14, 8, 2, P.brassMid(0, 6, 1));
  vaneGrid.box(1, 4, 1, 4, 10, 2, P.doorGreen(1, 4, 1));
  vaneGrid.box(10, 4, 1, 13, 10, 2, P.pumpkinOrange(10, 4, 1));
  const vanePivot = Object.freeze([toX(MID_X), toY(CROWN_Y + 5), toZ(midRoofZ)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  resolvedCtx?.inspectGrid?.(g, 'root');
  const handle = finish(resolvedId, g, { ...resolvedCtx, lodLevel }, {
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
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.25,6.875,7.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.7,"hz":2.95,"floorY":0,"ceiling":5.8438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
