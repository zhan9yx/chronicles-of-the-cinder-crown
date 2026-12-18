/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_demon_crystal_sundry_stall.js
 * Wave U1F10 Seat 1 In-Place Mastercraft Variant B Upgrade (0.0625m):
 * `c6_homeland_demon_crystal_sundry_stall` - 晶尘杂货摊 (Crystal-Dust Ravine Sundry Stall).
 *
 * Demonfolk Ravine Market Pavilion & Apothecary Sundry Stall Architecture at 0.0625m:
 *  - Grounded dark-slate flagstone apron and stepped ravine-slate plinth (`9.63m x 7.69m x 8.31m`,
 *    VS = 0.0625m, front +Z, `bufMinY === 0`, `groundOffsetY === 0`) supporting a rear enclosed
 *    stockroom & accounting pavilion and a front open-arcaded crystal-dust market porch.
 *  - Steep double-pitched plum-violet slate gable roof crowned with curved twin-horn silver-iron
 *    ridge finials, 4-face stepped slate piers (`steppedPier`), arched lancet windows (`archRing`,
 *    `glassPanes`), carved porch arcade arches, eave corbel brackets, and 4 hanging plum-and-parchment
 *    awnings & guild banners (`clothParts`, `pin: 'top'`).
 *  - Twin front L-shaped sundry counters stacked with mineral-crystal powder bowls, sealed potion
 *    vials, pickled valley mushroom barrels, and twin faceted amethyst crystal clusters (`emissive_rune`),
 *    illuminated by 4 silver-caged rune-lanterns (`emissive_glow`).
 *  - East dry-carved slate mineral-rinsing trough paired with strict v2 `waterLayout` (1 pool
 *    `crystal_mineral_rinse_trough` + 1 silver eaves spout `pour` flow, ZERO static water voxels).
 *  - Walkable furnished rear stockroom with apothecary cubby shelves, accounting ledger desk,
 *    desk crystal lamp (`emissive_glow`), and 12-slot crystal-dust storage chest.
 *  - 3 real separable kinetic sub-meshes aligned to occupied bounds midpoint (zero double-offset):
 *    operable `crystal_stall_stockroom_door` (`actuator` + `travel: 'rotate'`), swinging
 *    `crystal_stall_hanging_sign` (`oscillate`), and `crystal_stall_ridge_spinner` (`wind`).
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

export const entryId = 'c6_homeland_demon_crystal_sundry_stall';

const VS = 0.0625; // 62.5mm Variant B mastercraft voxel resolution
const W = 154;     // 9.625m
const H = 123;     // 7.6875m
const D = 133;     // 8.3125m

const MID_X = 77;

// Rear enclosed stockroom & accounting pavilion footprint
const A = 20;
const B = 133;
const C = 18;
const D_WALL = 74;

// Front open-arcaded crystal market porch extends from z = 74 to z = 113
const PORCH_Z1 = 113;

const GRADE = 6;    // Interior plank floor & plinth crown at y=6 (0.375m)
const PLATE = 59;   // Main eaves wall-plate at y=59 (3.6875m)
const RIDGE_Y = 95; // Roof ridge peak at y=95 (5.9375m)

// Central stockroom doorway (clear width = 29 * 0.0625 = 1.8125m, clear height = 42 * 0.0625 = 2.625m)
const DOOR_X0 = 63;
const DOOR_X1 = 91;

// East dry-carved slate mineral-rinsing trough (strict v2 waterLayout, zero static water voxels)
const POOL_X0 = 115;
const POOL_X1 = 133;
const POOL_Z0 = 79;
const POOL_Z1 = 95;
const POOL_FLOOR_Y = 5;
const POOL_LEVEL_Y = 12;
const POOL_RIM_Y = 14;

const DOOR_NODE = 'crystal_stall_stockroom_door';
const SIGN_NODE = 'crystal_stall_hanging_sign';
const SPINNER_NODE = 'crystal_stall_ridge_spinner';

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
  name: '晶尘杂货摊',
  nameEn: 'Crystal-Dust Ravine Sundry Stall',
  category: 'building',
  subCategory: 'demonfolk_crystal_sundry_stall',
  polityId: 'neutral_mistfen_apothecary_coven',
  buildingRole: 'homeland_market_pavilion',
  footprintM: Object.freeze([9.6, 8.32]),
  heightM: 7.68,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 1.8125,
  doorClearHeightM: 2.625,
  groundOffsetY: 0,
  style: 'demonfolk_ravine_slate_violet_crystal_pavilion',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'open_arcaded_plum_timber_market_porch_with_twin_crystal_counters_and_arched_stockroom_door',
    openings: Object.freeze(['front_market_colonnade', 'central_stockroom_arch_door']),
    ornament: Object.freeze(['amethyst_crystal_clusters', 'striped_violet_awnings', 'silver_rune_lanterns', 'hanging_crystal_sign']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'ravine_slate_rear_stockroom_wall_with_twin_lancet_windows_and_silver_eaves_lantern',
    openings: Object.freeze(['rear_lancet_window_w', 'rear_lancet_window_e']),
    ornament: Object.freeze(['stepped_slate_piers', 'plum_timber_buttresses', 'rear_eaves_rune_lantern']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_slate_and_plum_timber_gable_with_lancet_window_and_herb_banner',
    openings: Object.freeze(['west_lancet_window']),
    ornament: Object.freeze(['stepped_slate_piers', 'west_wall_rune_lantern', 'west_coven_banner']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_slate_gable_with_lancet_window_mineral_rinse_trough_and_eaves_spout',
    openings: Object.freeze(['east_lancet_window']),
    ornament: Object.freeze(['mineral_rinse_stone_trough', 'silver_eaves_spout', 'east_coven_banner']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.2]),
  zones: Object.freeze([
    Object.freeze({ id: 'front_crystal_market_arcade', floor: 0, purpose: 'mineral_powder_counters_crystal_clusters_and_potion_vials' }),
    Object.freeze({ id: 'rear_apothecary_stockroom', floor: 0, purpose: 'cubby_shelves_accounting_desk_and_supply_chest' }),
    Object.freeze({ id: 'east_mineral_rinse_bay', floor: 0, purpose: 'dry_carved_slate_crystal_rinse_trough' }),
  ]),
});

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'crystal_dust_supply_chest', slots: 12 }),
  interactionSockets: Object.freeze([
    makeSocket('stockroom_door_socket', 'door', '推开晶尘杂货摊后库木门', [0.0, 0.48, 1.3], [0.0, 1.3, 0.5], [0.0, 0.48, -0.3], DOOR_NODE),
    makeSocket('crystal_counter_socket', 'counter', '晶尘摊台选购矿晶粉与药瓶', [-1.8, 0.48, 3.0], [-1.8, 1.1, 2.2], [-1.8, 0.48, 3.2]),
    makeSocket('supply_chest_socket', 'storage', '开启紫晶货箱与药材储柜', [-2.2, 0.48, -0.8], [-2.7, 0.95, -0.8], [-2.0, 0.48, -0.8]),
    makeSocket('price_sign_socket', 'text', '查阅幽谷晶尘市价木牌', [1.9, 0.48, 3.0], [1.9, 1.35, 2.2], [1.9, 0.48, 3.2]),
    makeSocket('mineral_trough_socket', 'water', '石槽清水漂洗原矿晶簇', [3.6, 0.32, 2.0], [3.1, 0.85, 1.4], [3.8, 0.32, 2.0]),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    nodeName: DOOR_NODE,
    label: '后库门包铁紫木门扉',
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
    label: '前廊悬吊紫晶星纹招牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([1.6, 2.4, 2.9]),
    amplitude: 0.15,
    speed: 1.4,
    phase: 0.4,
  }),
  Object.freeze({
    id: SPINNER_NODE,
    node: SPINNER_NODE,
    nodeName: SPINNER_NODE,
    label: '屋脊双角银风轮',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 6.24, -1.3]),
    amplitude: 0.45,
    speed: 1.0,
    phase: 0.9,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'stockroom_door',
      kind: 'door',
      socket: 'stockroom_door_socket',
      node: DOOR_NODE,
      at: Object.freeze([0.0, 1.3, 0.5]),
    }),
    Object.freeze({
      id: 'crystal_sundry_counter',
      kind: 'counter',
      socket: 'crystal_counter_socket',
      at: Object.freeze([-1.8, 1.1, 2.2]),
    }),
    Object.freeze({
      id: 'crystal_dust_chest',
      kind: 'storage',
      socket: 'supply_chest_socket',
      at: Object.freeze([-2.7, 0.95, -0.8]),
      accepts: Object.freeze(['crystal_dust', 'potion_vial', 'pickled_shroom']),
      slots: 12,
    }),
    Object.freeze({
      id: 'price_slate_sign',
      kind: 'text',
      socket: 'price_sign_socket',
      at: Object.freeze([1.9, 1.35, 2.2]),
    }),
    Object.freeze({
      id: 'crystal_rinse_trough',
      kind: 'water',
      socket: 'mineral_trough_socket',
      at: Object.freeze([3.1, 0.85, 1.4]),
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

function addLancetWindow(g, wf, face, plane, uCenter, vBase, halfW, height, P, glassRecs) {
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

  // Carved slate jambs, projecting corbelled sill & stone arch ring hood
  stamp(u0 - 3, vBase, -2, u0 - 1, v1, 2, P.slateTrimPaint);
  stamp(u1 + 1, vBase, -2, u1 + 3, v1, 2, P.slateTrimPaint);
  stamp(u0 - 4, vBase - 3, -2, u1 + 4, vBase - 1, 4, P.slateTrimPaint);
  stamp(u0 - 3, vBase - 5, 1, u0 - 1, vBase - 4, 3, P.slateDeep);
  stamp(u1 + 1, vBase - 5, 1, u1 + 3, vBase - 4, 3, P.slateDeep);

  if (halfW >= 6) {
    archRing(wf, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW,
      thickness: 3,
      depth: 3,
      stone: P.slateTrimPaint,
      joint: P.ironDark,
      key: P.silverTrim,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -2, u1 + 3, v1 + 3, 3, P.slateTrimPaint);
  }
  stamp(u0 - 4, v1 + 4, -1, u1 + 4, v1 + 5, 5, P.violetRoof);

  // Recessed silver-iron lancet mullions
  stamp(uCenter, vBase, -1, uCenter, v1, -1, P.ironPaint, 'metal');
  stamp(u0, vBase + Math.floor(height * 0.5), -1, u1, vBase + Math.floor(height * 0.5), -1, P.ironPaint, 'metal');

  glassRecs.push({
    axis: isSide ? 'x' : 'z',
    x: isSide ? plane + sign * -1.5 : uCenter,
    y: vBase + height * 0.5,
    z: isSide ? uCenter : plane + sign * -1.5,
    w: Number(((halfW * 2 - 1) * VS).toFixed(3)),
    h: Number(((height - 1) * VS).toFixed(3)),
  });
}

function addRuneLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 3, cz, cx, topY, cz, P.ironPaint, 'metal');
  clampBox(g, cx - 3, topY - 5, cz - 3, cx + 3, topY - 4, cz + 3, P.silverPaint, 'metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 6, cz + 2, P.lampGlow, 'emissive_glow');
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      clampBox(g, cx + dx, topY - 10, cz + dz, cx + dx, topY - 5, cz + dz, P.ironPaint, 'metal');
    }
  }
  clampBox(g, cx - 3, topY - 10, cz - 3, cx + 3, topY - 10, cz + 3, P.silverPaint, 'metal');
  clampBox(g, cx, topY - 13, cz, cx, topY - 11, cz, P.amethystDeep);
}

function addCrystalCluster(g, cx, baseY, cz, P) {
  clampBox(g, cx - 4, baseY, cz - 4, cx + 4, baseY + 3, cz + 4, P.slateDeep);
  clampBox(g, cx - 3, baseY + 4, cz - 3, cx + 3, baseY + 4, cz + 3, P.silverPaint, 'metal');
  clampBox(g, cx - 2, baseY + 5, cz - 2, cx + 2, baseY + 11, cz + 2, P.amethystBright, 'emissive_rune');
  clampBox(g, cx - 1, baseY + 12, cz - 1, cx + 1, baseY + 14, cz + 1, P.lampGlow, 'emissive_rune');
  clampBox(g, cx - 3, baseY + 5, cz, cx - 3, baseY + 8, cz + 2, P.amethystBright, 'emissive_rune');
  clampBox(g, cx + 3, baseY + 5, cz - 2, cx + 3, baseY + 9, cz, P.amethystBright, 'emissive_rune');
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "crystal_mineral_rinse_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 632,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "crystal_mineral_rinse_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.0005,
          y: 0.875,
          z: 1.344,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.4,
      }),
      Object.freeze({
        id: "crystal_mineral_rinse_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.0005,
          y: 1.025,
          z: 0.994,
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
    id: "crystal_mineral_rinse_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.0005,
      y: 1.125,
      z: 1.344,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(idOrCtx = entryId, maybeCtx = {}) {
  const isObj = typeof idOrCtx === 'object' && idOrCtx !== null;
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});

  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  const evalColor = (surface, hex) => paint(surface, hex)(0, 0, 0);

  const P = {
    apronSlate: paint('ashlar', 0x454052),
    slateDeep: paint('ashlar', 0x363142),
    slateMid: paint('ashlar', 0x4e475e),
    slateLight: paint('ashlar', 0x6b627d),
    slateTrimPaint: paint('ashlar', 0x89809c),
    slateTrim: evalColor('ashlar', 0x89809c),
    wallPlaster: paint('plaster', 0xd7cedd),
    violetRoof: paint('tile', 0x4d3366),
    violetRoofDark: paint('tile', 0x342147),
    violetRoofFlat: evalColor('tile', 0x4d3366),
    woodDark: paint('timber', 0x4a3540),
    woodDarkFlat: evalColor('timber', 0x4a3540),
    woodWarm: paint('timber', 0x6f4f5a),
    woodPlank: paint('timber', 0x8a646e),
    ironPaint: paint('metal', 0x26242e),
    silverPaint: paint('metal', 0xb8bcc9),
    ironDark: evalColor('metal', 0x26242e),
    silverTrim: evalColor('metal', 0xb8bcc9),
    amethystBright: evalColor('glaze', 0xb566e8),
    amethystDeep: evalColor('glaze', 0x7a3ba8),
    cyanDust: evalColor('glaze', 0x64c2d4),
    goldDust: evalColor('glaze', 0xe3b854),
    parchmentPaint: paint('plaster', 0xe6dac2),
    parchment: evalColor('silk', 0xe6dac2),
    plumAwning: evalColor('silk', 0x5d2f75),
    deepPlumCloth: evalColor('silk', 0x3d1e52),
    lampGlow: evalColor('glaze', 0xe3b5ff),
    glassTint: evalColor('glaze', 0xdac8f0),
  };

  // 1. Grounded Ravine-Slate Courtyard Apron (y = 0..1) & Stepped Slate Plinth (y = 0..GRADE)
  g.box(8, 0, 8, 145, 1, 124, P.apronSlate);
  g.box(8, 0, 123, 145, 3, 124, P.slateDeep);
  g.box(8, 0, 8, 145, 3, 9, P.slateDeep);
  g.box(8, 0, 8, 9, 3, 124, P.slateDeep);
  g.box(144, 0, 8, 145, 3, 124, P.slateDeep);

  // Main pavilion + front porch stepped dark-slate platform (y = 0..GRADE)
  g.box(A - 3, 0, C - 3, B + 3, GRADE - 1, PORCH_Z1 + 3, P.slateDeep);
  g.box(A - 1, GRADE, C - 1, B + 1, GRADE, PORCH_Z1 + 1, P.slateTrimPaint);
  // Warm plum-wood plank floor inside stockroom & front porch deck
  g.box(A + 3, GRADE, C + 3, B - 3, GRADE, PORCH_Z1 - 3, P.woodPlank);
  // Front entry steps (+Z, x = 56..97, z = PORCH_Z1+1 .. PORCH_Z1+8)
  g.box(56, 0, PORCH_Z1 + 1, 97, 5, PORCH_Z1 + 4, P.slateMid);
  g.box(59, 0, PORCH_Z1 + 5, 95, 3, PORCH_Z1 + 8, P.slateLight);

  // 2. Rear Enclosed Stockroom & Accounting Pavilion Walls (x = A..B, z = C..D_WALL, y = GRADE+1..PLATE)
  g.box(A, GRADE + 1, C, B, 20, C + 4, P.slateMid);
  g.box(A, GRADE + 1, D_WALL - 4, B, 20, D_WALL, P.slateMid);
  g.box(A, GRADE + 1, C, A + 4, 20, D_WALL, P.slateMid);
  g.box(B - 4, GRADE + 1, C, B, 20, D_WALL, P.slateMid);
  // Molded slate belt course at y = 21..22
  g.box(A - 1, 21, C - 1, B + 1, 22, C + 4, P.slateTrimPaint);
  g.box(A - 1, 21, D_WALL - 4, B + 1, 22, D_WALL + 1, P.slateTrimPaint);
  g.box(A - 1, 21, C - 1, A + 4, 22, D_WALL + 1, P.slateTrimPaint);
  g.box(B - 4, 21, C - 1, B + 1, 22, D_WALL + 1, P.slateTrimPaint);

  // Upper lavender-tinted lime plaster walls (y = 23..PLATE)
  g.box(A, 23, C, B, PLATE, C + 4, P.wallPlaster);
  g.box(A, 23, D_WALL - 4, B, PLATE, D_WALL, P.wallPlaster);
  g.box(A, 23, C, A + 4, PLATE, D_WALL, P.wallPlaster);
  g.box(B - 4, 23, C, B, PLATE, D_WALL, P.wallPlaster);
  // Clear walkable interior
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  // 6.25cm True 3D Architectural Relief on All 4 Stockroom Facades (`wallFrame`, `steppedPier`, `archRing`)
  const rearStamp = wallFrame(g, 'rear', C);
  const frontStockStamp = wallFrame(g, 'front', D_WALL);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  for (const cx of [A + 2, MID_X, B - 2]) {
    steppedPier(rearStamp, { center: cx, base: 0, spring: 22, half: 3, stone: P.slateDeep, trim: P.slateTrimPaint });
  }
  for (const cx of [A + 2, B - 2]) {
    steppedPier(frontStockStamp, { center: cx, base: 0, spring: 22, half: 3, stone: P.slateDeep, trim: P.slateTrimPaint });
  }
  for (const cz of [C + 2, D_WALL - 2]) {
    steppedPier(leftStamp, { center: cz, base: 0, spring: 22, half: 3, stone: P.slateDeep, trim: P.slateTrimPaint });
    steppedPier(rightStamp, { center: cz, base: 0, spring: 22, half: 3, stone: P.slateDeep, trim: P.slateTrimPaint });
  }

  // Dark plum-timber corner posts, horizontal rails & carved eave corbels
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    clampBox(g, cx - 2, 23, cz - 2, cx + 2, PLATE + 1, cz + 2, P.woodDark);
  }
  for (const [wf, u0, u1] of [
    [rearStamp, A, B],
    [frontStockStamp, A, B],
    [leftStamp, C, D_WALL],
    [rightStamp, C, D_WALL],
  ]) {
    for (const ry of [23, 42, PLATE - 2]) {
      wf(u0, ry, 1, u1, ry + 2, 2, P.woodDark);
    }
    for (let u = u0 + 8; u <= u1 - 8; u += 10) {
      wf(u - 1, PLATE - 5, 1, u + 1, PLATE - 2, 3, P.woodWarm);
    }
  }

  // Central arched stockroom doorway on D_WALL (+Z)
  g.clearBox(DOOR_X0, GRADE + 1, D_WALL - 6, DOOR_X1, 48, D_WALL + 3);
  g.box(DOOR_X0 - 3, GRADE + 1, D_WALL - 4, DOOR_X0 - 1, 50, D_WALL + 2, P.woodDark);
  g.box(DOOR_X1 + 1, GRADE + 1, D_WALL - 4, DOOR_X1 + 3, 50, D_WALL + 2, P.woodDark);
  archRing(frontStockStamp, {
    center: MID_X,
    spring: 38,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: P.slateTrimPaint,
    joint: P.ironDark,
    key: P.silverTrim,
  });

  // 3. Four Recessed Arched Lancet Windows (`glassPanes`) on Rear, West & East Facades
  const glassRecs = [];
  addLancetWindow(g, rearStamp, 'rear', C, 49, 25, 8, 19, P, glassRecs);
  addLancetWindow(g, rearStamp, 'rear', C, 105, 25, 8, 19, P, glassRecs);
  addLancetWindow(g, leftStamp, 'left', A, 46, 25, 9, 19, P, glassRecs);
  addLancetWindow(g, rightStamp, 'right', B, 46, 25, 9, 19, P, glassRecs);

  // 4. Steep Double-Pitched Violet-Slate Gable Roof & Twin-Horn Silver-Iron Ridge Finials
  const rx0 = A - 8;
  const rx1 = B + 8;
  const rz0 = C - 6;
  const rz1 = D_WALL + 6;
  const midRoofZ = (rz0 + rz1) * 0.5;
  const halfSpanZ = (rz1 - rz0) * 0.5;

  for (let z = C; z <= D_WALL; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 3));
    if (roofY > PLATE) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 1, z, P.wallPlaster);
      g.box(B - 4, PLATE + 1, z, B, roofY - 1, z, P.wallPlaster);
      if ((z - C) % 12 === 0) {
        g.box(A - 1, PLATE + 1, z, A, roofY - 1, z, P.woodDark);
        g.box(B, PLATE + 1, z, B + 1, roofY - 1, z, P.woodDark);
      }
    }
  }

  for (let z = rz0; z <= rz1; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 3));
    const brush = Math.round(dist) % 6 === 0 ? P.violetRoofDark : P.violetRoof;
    g.box(rx0, roofY, z, rx1, roofY + 3, z, brush);
    g.box(rx0 + 3, roofY - 1, z, rx1 - 3, roofY - 1, z, P.woodWarm);
    clampBox(g, rx0 - 1, roofY - 1, z, rx0, roofY + 3, z, P.woodDark);
    clampBox(g, rx1, roofY - 1, z, rx1 + 1, roofY + 3, z, P.woodDark);
  }
  // Silver-trimmed ridge beam & curved twin-horn demonfolk gable finials
  g.box(rx0 - 1, RIDGE_Y + 3, Math.floor(midRoofZ) - 2, rx1 + 1, RIDGE_Y + 5, Math.ceil(midRoofZ) + 2, P.slateTrimPaint);
  for (const fx of [rx0, rx1]) {
    clampBox(g, fx - 1, RIDGE_Y + 5, Math.floor(midRoofZ) - 1, fx + 1, RIDGE_Y + 9, Math.ceil(midRoofZ) + 1, P.ironPaint, 'metal');
    clampBox(g, fx - 1, RIDGE_Y + 9, Math.floor(midRoofZ) - 4, fx + 1, RIDGE_Y + 13, Math.floor(midRoofZ) - 1, P.silverPaint, 'metal');
    clampBox(g, fx - 1, RIDGE_Y + 9, Math.ceil(midRoofZ) + 1, fx + 1, RIDGE_Y + 13, Math.ceil(midRoofZ) + 4, P.silverPaint, 'metal');
  }

  // 5. Front Open-Arcaded Market Porch (+Z, z = 74..113), Striped Canopy & Twin Sundry Counters
  const porchPosts = [A + 3, 56, 97, B - 3];
  for (const px of porchPosts) {
    clampBox(g, px - 3, GRADE + 1, PORCH_Z1 - 5, px + 3, GRADE + 5, PORCH_Z1, P.slateDeep);
    clampBox(g, px - 2, GRADE + 6, PORCH_Z1 - 4, px + 2, 46, PORCH_Z1 - 1, P.woodDark);
    clampBox(g, px - 3, 45, PORCH_Z1 - 5, px + 3, 46, PORCH_Z1, P.silverPaint, 'metal');
  }
  // Front porch lintel beam & side tie-beams
  g.box(A, 46, PORCH_Z1 - 4, B, 49, PORCH_Z1 - 1, P.woodDark);
  g.box(A, 46, D_WALL, A + 3, 49, PORCH_Z1 - 1, P.woodDark);
  g.box(B - 3, 46, D_WALL, B, 49, PORCH_Z1 - 1, P.woodDark);
  // Carved timber arcade knee arches under front porch lintel
  const frontPorchStamp = wallFrame(g, 'front', PORCH_Z1 - 2);
  archRing(frontPorchStamp, {
    center: MID_X,
    spring: 33,
    radius: 14,
    thickness: 3,
    depth: 2,
    stone: P.woodDark,
    joint: P.ironDark,
    key: P.silverTrim,
  });

  // Sloped deep-violet & parchment striped awning roof over front market porch
  for (let dz = 0; dz <= 42; dz += 1) {
    const z = D_WALL + dz;
    const py = 59 - Math.floor((dz / 42) * 12);
    for (let x = A - 5; x <= B + 5; x += 1) {
      const stripe = Math.floor((x - (A - 5)) / 8) % 2 === 0 ? P.violetRoof : P.parchmentPaint;
      g.box(x, py, z, x, py + 2, z, stripe);
    }
  }
  g.box(A - 5, 46, PORCH_Z1 + 3, B + 5, 48, PORCH_Z1 + 5, P.woodDark);
  clampBox(g, 101, 44, PORCH_Z1, 104, 45, PORCH_Z1 + 5, P.ironPaint, 'metal');

  // West L-shaped crystal-dust sundry counter
  g.box(26, GRADE + 1, 90, 54, GRADE + 13, 101, P.woodWarm);
  g.box(24, GRADE + 14, 88, 55, GRADE + 15, 102, P.slateTrimPaint);
  clampBox(g, 29, GRADE + 16, 92, 33, GRADE + 19, 96, P.cyanDust);
  clampBox(g, 37, GRADE + 16, 92, 41, GRADE + 19, 96, P.goldDust);
  clampBox(g, 45, GRADE + 16, 92, 49, GRADE + 19, 96, P.amethystDeep);
  // Pickled valley mushroom barrels beside west counter
  clampBox(g, 26, GRADE + 1, 78, 33, GRADE + 12, 86, P.woodDark);
  clampBox(g, 26, GRADE + 6, 78, 33, GRADE + 7, 86, P.ironPaint, 'metal');

  // East L-shaped apothecary & price-slate counter
  g.box(95, GRADE + 1, 90, 110, GRADE + 13, 101, P.woodWarm);
  g.box(93, GRADE + 14, 88, 111, GRADE + 15, 102, P.slateTrimPaint);
  clampBox(g, 97, GRADE + 16, 93, 101, GRADE + 20, 97, P.goldDust);
  clampBox(g, 104, GRADE + 16, 93, 108, GRADE + 19, 97, P.cyanDust);
  // Standing market price slate board on east porch post
  clampBox(g, 100, GRADE + 15, 102, 110, GRADE + 27, 104, P.slateDeep);
  clampBox(g, 101, GRADE + 23, 104, 109, GRADE + 24, 104, P.parchment);
  clampBox(g, 101, GRADE + 19, 104, 108, GRADE + 20, 104, P.parchment);

  // Twin Faceted Amethyst Crystal Display Clusters flanking the entrance
  addCrystalCluster(g, 49, GRADE + 1, 106, P);
  addCrystalCluster(g, 105, GRADE + 1, 106, P);

  // 6. East Dry-Carved Slate Mineral-Rinsing Trough (strict v2 waterLayout, ZERO static water voxels!)
  g.box(POOL_X0 - 3, 2, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, P.slateDeep);
  g.box(POOL_X0 - 3, POOL_RIM_Y, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, P.slateTrimPaint);
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 5, POOL_Z1);
  // Silver-iron eaves spout channeling rainwater into the mineral-rinsing trough
  clampBox(g, POOL_X1 + 1, 20, 86, POOL_X1 + 3, 46, 88, P.silverPaint, 'metal');
  clampBox(g, POOL_X1 - 3, 19, 86, POOL_X1 + 1, 20, 88, P.silverPaint, 'metal');

  // 7. Four Silver-Caged Rune-Lanterns
  clampBox(g, 55, 44, PORCH_Z1, 58, 45, PORCH_Z1 + 4, P.ironPaint, 'metal');
  addRuneLantern(g, 56, 44, PORCH_Z1 + 4, P);
  clampBox(g, 96, 44, PORCH_Z1, 99, 45, PORCH_Z1 + 4, P.ironPaint, 'metal');
  addRuneLantern(g, 97, 44, PORCH_Z1 + 4, P);
  clampBox(g, A - 6, 46, 28, A - 1, 47, 29, P.ironPaint, 'metal');
  addRuneLantern(g, A - 6, 46, 28, P);
  clampBox(g, MID_X - 1, 49, C - 6, MID_X + 1, 50, C - 1, P.ironPaint, 'metal');
  addRuneLantern(g, MID_X, 49, C - 6, P);

  // 8. Walkable Furnished Rear Stockroom Interior
  g.box(28, GRADE + 1, 23, 125, 41, 28, P.woodDark);
  for (let sy = GRADE + 8; sy <= 36; sy += 9) {
    g.clearBox(31, sy - 5, 26, 123, sy - 1, 29);
    g.box(29, sy, 24, 124, sy, 29, P.woodWarm);
    for (let sx = 33; sx <= 118; sx += 10) {
      const jarColor = (Math.floor(sx / 10)) % 3 === 0 ? P.cyanDust : (Math.floor(sx / 10)) % 3 === 1 ? P.goldDust : P.amethystBright;
      clampBox(g, sx, sy - 5, 26, sx + 3, sy - 2, 28, jarColor);
    }
  }

  // East interior accounting desk with parchment ledger & crystal lamp
  clampBox(g, 92, GRADE + 1, 44, 95, GRADE + 13, 56, P.woodDark);
  clampBox(g, 118, GRADE + 1, 44, 120, GRADE + 13, 56, P.woodDark);
  clampBox(g, 91, GRADE + 14, 42, 122, GRADE + 15, 58, P.woodPlank);
  clampBox(g, 100, GRADE + 16, 47, 109, GRADE + 16, 52, P.parchment);
  clampBox(g, 114, GRADE + 16, 47, 116, GRADE + 18, 49, P.lampGlow, 'emissive_glow');

  // West interior heavy iron-banded crystal-dust supply chest
  clampBox(g, 28, GRADE + 1, 46, 44, GRADE + 12, 61, P.woodWarm);
  clampBox(g, 28, GRADE + 12, 46, 44, GRADE + 13, 61, P.woodDark);
  clampBox(g, 28, GRADE + 6, 46, 44, GRADE + 7, 61, P.ironPaint, 'metal');
  clampBox(g, 44, GRADE + 6, 52, 44, GRADE + 9, 55, P.silverPaint, 'metal');

  // Interior exposed plum-timber ceiling joists at y = PLATE - 3
  for (let x = A + 13; x <= B - 13; x += 18) {
    clampBox(g, x, PLATE - 3, C + 5, x + 2, PLATE - 1, D_WALL - 5, P.woodDark);
  }

  // Re-assert clear stockroom portal & empty mineral rinse trough
  g.clearBox(DOOR_X0, GRADE + 1, D_WALL - 6, DOOR_X1, 48, D_WALL + 3);
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 5, POOL_Z1);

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
        id: `crystal_stall_window_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([rec.w, rec.h]),
        rotation: Object.freeze([0, rec.axis === 'x' ? Math.PI * 0.5 : 0, 0]),
        tint: P.glassTint,
        opacity: 0.44,
      })
    )
  );

  const clothSpecs = [
    { id: 'front_porch_valance_w', x: 40, y: 46, z: PORCH_Z1 + 5, w: 1.5, h: 0.5, rotY: 0, tint: P.plumAwning, phase: 0.0 },
    { id: 'front_porch_valance_e', x: 114, y: 46, z: PORCH_Z1 + 5, w: 1.5, h: 0.5, rotY: 0, tint: P.deepPlumCloth, phase: 0.8 },
    { id: 'west_coven_banner', x: A - 3, y: 54, z: 61, w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.plumAwning, phase: 1.6 },
    { id: 'east_coven_banner', x: B + 3, y: 54, z: 61, w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.deepPlumCloth, phase: 2.4 },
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

  // Strict v2 waterLayout (1 dry-carved slate mineral-rinsing trough + 1 silver eaves spout pour flow)
  

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  const doorGrid = new VoxelCraftGrid(28, 41, 3, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 27, 40, 2, P.woodDark);
  doorGrid.box(3, 3, 0, 24, 37, 2, P.woodWarm);
  doorGrid.box(0, 0, 0, 27, 3, 2, P.ironPaint);
  doorGrid.box(0, 18, 0, 27, 21, 2, P.ironPaint);
  doorGrid.box(0, 37, 0, 27, 40, 2, P.ironPaint);
  doorGrid.box(22, 17, 2, 24, 20, 2, P.silverPaint);
  const doorPivot = Object.freeze([toX(DOOR_X0), toY(GRADE + 1), toZ(D_WALL - 1)]);

  const signGrid = new VoxelCraftGrid(15, 13, 3, { voxelSizeMeters: VS });
  signGrid.box(3, 10, 0, 3, 12, 2, P.ironPaint);
  signGrid.box(11, 10, 0, 11, 12, 2, P.ironPaint);
  signGrid.box(0, 0, 0, 14, 9, 2, P.woodDark);
  signGrid.box(2, 2, 0, 12, 7, 2, P.plumAwning);
  signGrid.box(5, 3, 0, 9, 6, 2, P.amethystBright);
  signGrid.box(6, 4, 0, 8, 5, 2, P.silverPaint);
  const signPivot = Object.freeze([toX(102), toY(31), toZ(PORCH_Z1 + 4)]);

  const spinnerGrid = new VoxelCraftGrid(15, 13, 5, { voxelSizeMeters: VS });
  spinnerGrid.box(6, 0, 1, 8, 12, 3, P.ironPaint);
  spinnerGrid.box(0, 6, 1, 14, 8, 3, P.silverPaint);
  spinnerGrid.box(0, 5, 1, 3, 10, 3, P.amethystBright);
  spinnerGrid.box(11, 5, 1, 14, 10, 3, P.amethystBright);
  const spinnerPivot = Object.freeze([toX(MID_X), toY(RIDGE_Y + 5), toZ(midRoofZ)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: spinnerPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.75,
    metalness: 0.25,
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
  const spinnerNode = buildKineticSubNode(SPINNER_NODE, spinnerGrid, spinnerPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    doorNode,
    signNode,
    spinnerNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.625,6.875,7.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.45,"hz":2.95,"floorY":0,"ceiling":5.8438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
