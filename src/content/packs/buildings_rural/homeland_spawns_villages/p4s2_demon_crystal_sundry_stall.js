/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_demon_crystal_sundry_stall.js
 * Phase 4 Wave P4B17 (Cross-Seat neon02) Building Asset Upgrade:
 * `c6_homeland_demon_crystal_sundry_stall` - 晶尘杂货摊 (Crystal-Dust Ravine Sundry Stall).
 *
 * Demonfolk Ravine Market Pavilion & Apothecary Sundry Stall Architecture:
 *  - Grounded dark-slate flagstone apron and stepped ravine-slate plinth (`9.60m x 7.68m x 8.32m`,
 *    VS = 0.08m, front +Z, `bufMinY === 0`, `groundOffsetY === 0`) supporting a rear enclosed
 *    stockroom & accounting pavilion and a front open-arcaded crystal-dust market porch.
 *  - Steep double-pitched plum-violet slate gable roof crowned with curved twin-horn silver-iron
 *    ridge finials, stepped slate corner piers (`steppedPier`), recessed lancet windows (`glassPanes`),
 *    and 4 hanging plum-and-parchment striped awnings & guild banners (`clothParts`, `pin: 'top'`).
 *  - Twin front L-shaped sundry counters stacked with mineral-crystal powder bowls, sealed potion
 *    vials, pickled valley mushroom barrels, and twin faceted amethyst crystal clusters (`emissive_rune`
 *    >= 3x4x3), illuminated by 4 silver-caged rune-lanterns (`emissive_glow` 3x3x3 cores).
 *  - East dry-carved slate mineral-rinsing trough paired with strict v2 `waterLayout` (1 pool
 *    `crystal_mineral_rinse_trough` + 1 silver eaves spout `pour` flow, ZERO static water voxels).
 *  - Walkable furnished rear stockroom with apothecary cubby shelves, accounting ledger desk,
 *    desk crystal lamp (`emissive_glow` 2x2x2), and 12-slot crystal-dust storage chest.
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

const VS = 0.08; // 0.08m per voxel
const W = 120;   // 9.60m
const H = 96;    // 7.68m
const D = 104;   // 8.32m

const MID_X = 60;

// Rear enclosed stockroom & accounting pavilion footprint
const A = 16;
const B = 104;
const C = 14;
const D_WALL = 58;

// Front open-arcaded crystal market porch extends from z = 58 to z = 88
const PORCH_Z1 = 88;

const GRADE = 5;    // Interior plank floor & plinth crown at y=5 (0.40m)
const PLATE = 46;   // Main eaves wall-plate at y=46 (3.68m)
const RIDGE_Y = 74; // Roof ridge peak at y=74 (5.92m)

// Central stockroom doorway (clear width = 23 * 0.08 = 1.84m, clear height = 33 * 0.08 = 2.64m)
const DOOR_X0 = 49;
const DOOR_X1 = 71;

// East dry-carved slate mineral-rinsing trough (strict v2 waterLayout, zero static water voxels)
const POOL_X0 = 90;
const POOL_X1 = 104;
const POOL_Z0 = 62;
const POOL_Z1 = 74;
const POOL_FLOOR_Y = 4;
const POOL_LEVEL_Y = 9;
const POOL_RIM_Y = 11;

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
  doorClearWidthM: 1.84,
  doorClearHeightM: 2.64,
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

function addLancetWindow(g, face, plane, uCenter, vBase, halfW, height, P, glassRecs) {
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

  // Carved slate jambs, stepped lancet crown, sill, and violet-slate rain hood
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.slateTrim);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.slateTrim);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.slateTrim);
  stamp(u0 - 2, v1 + 1, -2, u1 + 2, v1 + 2, 2, P.slateTrim);
  stamp(u0 - 3, v1 + 3, -1, u1 + 3, v1 + 4, 4, P.violetRoofFlat);
  // Recessed silver-iron lancet mullions
  stamp(uCenter, vBase, -1, uCenter, v1, -1, P.ironDark, 'metal');
  stamp(u0, vBase + Math.floor(height * 0.5), -1, u1, vBase + Math.floor(height * 0.5), -1, P.ironDark, 'metal');

  glassRecs.push({
    axis: isSide ? 'x' : 'z',
    x: isSide ? plane + sign * -1.2 : uCenter,
    y: vBase + height * 0.5,
    z: isSide ? uCenter : plane + sign * -1.2,
    w: Number(((halfW * 2 - 1) * VS).toFixed(3)),
    h: Number(((height - 1) * VS).toFixed(3)),
  });
}

function addRuneLantern(g, cx, topY, cz, P) {
  // Forged-iron suspension bracket & tarnished silver hood
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.ironDark, 'metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.silverTrim, 'metal');
  // Flush-mounted 3x3x3 emissive_glow rune-lantern core (zero detached cells!)
  clampBox(g, cx - 1, topY - 7, cz - 1, cx + 1, topY - 5, cz + 1, P.lampGlow, 'emissive_glow');
  // Forged-iron corner cage bars connecting hood to lower silver rim
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 4, cz + dz, P.ironDark, 'metal');
    }
  }
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 8, cz + 2, P.silverTrim, 'metal');
  clampBox(g, cx, topY - 10, cz, cx, topY - 9, cz, P.amethystDeep);
}

function addCrystalCluster(g, cx, baseY, cz, P) {
  // Grounded slate display pedestal
  clampBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 2, cz + 3, P.slateDeep);
  clampBox(g, cx - 2, baseY + 3, cz - 2, cx + 2, baseY + 3, cz + 2, P.silverTrim, 'metal');
  // Primary central faceted amethyst spire (3x5x3 emissive_rune, flush on pedestal!)
  clampBox(g, cx - 1, baseY + 4, cz - 1, cx + 1, baseY + 8, cz + 1, P.amethystBright, 'emissive_rune');
  clampBox(g, cx, baseY + 9, cz, cx, baseY + 11, cz, P.lampGlow, 'emissive_rune');
  // Secondary flanking crystal points flush-attached to central spire
  clampBox(g, cx - 2, baseY + 4, cz, cx - 2, baseY + 6, cz + 1, P.amethystBright, 'emissive_rune');
  clampBox(g, cx + 2, baseY + 4, cz - 1, cx + 2, baseY + 7, cz, P.amethystBright, 'emissive_rune');
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Legal surface names only; immediately evaluated integer flat colors + surface-craft brushes
  const evalColor = (surface, hex) => paint(surface, hex)(0, 0, 0);

  const P = {
    apronSlate: paint('ashlar', 0x454052),
    slateDeep: paint('ashlar', 0x363142),
    slateMid: paint('ashlar', 0x4e475e),
    slateLight: paint('ashlar', 0x6b627d),
    slateTrim: evalColor('ashlar', 0x89809c),
    wallPlaster: paint('plaster', 0xd7cedd),
    violetRoof: paint('tile', 0x4d3366),
    violetRoofDark: paint('tile', 0x342147),
    violetRoofFlat: evalColor('tile', 0x4d3366),
    woodDark: paint('timber', 0x4a3540),
    woodDarkFlat: evalColor('timber', 0x4a3540),
    woodWarm: paint('timber', 0x6f4f5a),
    woodPlank: paint('timber', 0x8a646e),
    ironDark: evalColor('metal', 0x26242e),
    silverTrim: evalColor('metal', 0xb8bcc9),
    amethystBright: evalColor('glaze', 0xb566e8),
    amethystDeep: evalColor('glaze', 0x7a3ba8),
    cyanDust: evalColor('glaze', 0x64c2d4),
    goldDust: evalColor('glaze', 0xe3b854),
    parchment: evalColor('silk', 0xe6dac2),
    plumAwning: evalColor('silk', 0x5d2f75),
    deepPlumCloth: evalColor('silk', 0x3d1e52),
    lampGlow: evalColor('glaze', 0xe3b5ff),
    glassTint: evalColor('glaze', 0xdac8f0),
  };

  // 1. Grounded Ravine-Slate Courtyard Apron (y = 0..1) & Stepped Slate Plinth (y = 0..GRADE)
  g.box(6, 0, 6, 113, 1, 97, P.apronSlate);
  // Subtle perimeter slate curb framing the market stall pad
  g.box(6, 0, 96, 113, 2, 97, P.slateDeep);
  g.box(6, 0, 6, 113, 2, 7, P.slateDeep);
  g.box(6, 0, 6, 7, 2, 97, P.slateDeep);
  g.box(112, 0, 6, 113, 2, 97, P.slateDeep);

  // Main pavilion + front porch stepped dark-slate platform (y = 0..GRADE)
  g.box(A - 2, 0, C - 2, B + 2, GRADE - 1, PORCH_Z1 + 2, P.slateDeep);
  g.box(A - 1, GRADE, C - 1, B + 1, GRADE, PORCH_Z1 + 1, P.slateTrim);
  // Warm plum-wood plank floor inside stockroom & front porch deck
  g.box(A + 2, GRADE, C + 2, B - 2, GRADE, PORCH_Z1 - 2, P.woodPlank);
  // Front entry steps (+Z, x = 44..76, z = PORCH_Z1+1 .. PORCH_Z1+7)
  g.box(44, 0, PORCH_Z1 + 1, 76, 4, PORCH_Z1 + 3, P.slateMid);
  g.box(46, 0, PORCH_Z1 + 4, 74, 2, PORCH_Z1 + 6, P.slateLight);

  // 2. Rear Enclosed Stockroom & Accounting Pavilion Walls (x = A..B, z = C..D_WALL, y = GRADE+1..PLATE)
  // Lower ravine-slate dado course (y = 6..16)
  g.box(A, GRADE + 1, C, B, 16, C + 3, P.slateMid);
  g.box(A, GRADE + 1, D_WALL - 3, B, 16, D_WALL, P.slateMid);
  g.box(A, GRADE + 1, C, A + 3, 16, D_WALL, P.slateMid);
  g.box(B - 3, GRADE + 1, C, B, 16, D_WALL, P.slateMid);
  // Molded slate belt course at y = 17
  g.box(A - 1, 17, C - 1, B + 1, 17, C + 3, P.slateTrim);
  g.box(A - 1, 17, D_WALL - 3, B + 1, 17, D_WALL + 1, P.slateTrim);
  g.box(A - 1, 17, C - 1, A + 3, 17, D_WALL + 1, P.slateTrim);
  g.box(B - 3, 17, C - 1, B + 1, 17, D_WALL + 1, P.slateTrim);

  // Upper lavender-tinted lime plaster walls (y = 18..PLATE)
  g.box(A, 18, C, B, PLATE, C + 3, P.wallPlaster);
  g.box(A, 18, D_WALL - 3, B, PLATE, D_WALL, P.wallPlaster);
  g.box(A, 18, C, A + 3, PLATE, D_WALL, P.wallPlaster);
  g.box(B - 3, 18, C, B, PLATE, D_WALL, P.wallPlaster);
  // Clear walkable interior
  g.clearBox(A + 4, GRADE + 1, C + 4, B - 4, PLATE - 1, D_WALL - 4);

  // Stepped corner slate piers (`steppedPier`) & dark plum-timber corner posts/rails
  const rearStamp = wallFrame(g, 'rear', C);
  const frontStockStamp = wallFrame(g, 'front', D_WALL);
  steppedPier(rearStamp, { center: A, base: 0, spring: 17, half: 2, stone: P.slateDeep, trim: P.slateTrim });
  steppedPier(rearStamp, { center: B, base: 0, spring: 17, half: 2, stone: P.slateDeep, trim: P.slateTrim });
  steppedPier(frontStockStamp, { center: A, base: 0, spring: 17, half: 2, stone: P.slateDeep, trim: P.slateTrim });
  steppedPier(frontStockStamp, { center: B, base: 0, spring: 17, half: 2, stone: P.slateDeep, trim: P.slateTrim });

  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    clampBox(g, cx - 1, 18, cz - 1, cx + 1, PLATE + 1, cz + 1, P.woodDark);
  }
  for (const ry of [18, 33, PLATE - 1]) {
    clampBox(g, A - 1, ry, C - 1, B + 1, ry + 1, C + 1, P.woodDark);
    clampBox(g, A - 1, ry, D_WALL - 1, B + 1, ry + 1, D_WALL + 1, P.woodDark);
    clampBox(g, A - 1, ry, C - 1, A + 1, ry + 1, D_WALL + 1, P.woodDark);
    clampBox(g, B - 1, ry, C - 1, B + 1, ry + 1, D_WALL + 1, P.woodDark);
  }

  // Central arched stockroom doorway on D_WALL (+Z)
  g.clearBox(DOOR_X0, GRADE + 1, D_WALL - 5, DOOR_X1, 38, D_WALL + 2);
  g.box(DOOR_X0 - 2, GRADE + 1, D_WALL - 3, DOOR_X0 - 1, 39, D_WALL + 1, P.woodDark);
  g.box(DOOR_X1 + 1, GRADE + 1, D_WALL - 3, DOOR_X1 + 2, 39, D_WALL + 1, P.woodDark);
  archRing(frontStockStamp, {
    center: MID_X,
    spring: 30,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: P.slateTrim,
    joint: P.ironDark,
    key: P.silverTrim,
  });

  // 3. Four Recessed Lancet Windows (`glassPanes`) on Rear, West & East Facades
  const glassRecs = [];
  addLancetWindow(g, 'rear', C, 38, 20, 6, 15, P, glassRecs);
  addLancetWindow(g, 'rear', C, 82, 20, 6, 15, P, glassRecs);
  addLancetWindow(g, 'left', A, 36, 20, 7, 15, P, glassRecs);
  addLancetWindow(g, 'right', B, 36, 20, 7, 15, P, glassRecs);

  // 4. Steep Double-Pitched Violet-Slate Gable Roof & Twin-Horn Silver-Iron Ridge Finials
  const rx0 = A - 6;
  const rx1 = B + 6;
  const rz0 = C - 5;
  const rz1 = D_WALL + 5;
  const midRoofZ = (rz0 + rz1) * 0.5;
  const halfSpanZ = (rz1 - rz0) * 0.5;

  // Solid gable triangles at West (x = A..A+3) and East (x = B-3..B)
  for (let z = C; z <= D_WALL; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 2));
    if (roofY > PLATE) {
      g.box(A, PLATE + 1, z, A + 3, roofY - 1, z, P.wallPlaster);
      g.box(B - 3, PLATE + 1, z, B, roofY - 1, z, P.wallPlaster);
      if ((z - C) % 10 === 0) {
        g.box(A - 1, PLATE + 1, z, A, roofY - 1, z, P.woodDarkFlat);
        g.box(B, PLATE + 1, z, B + 1, roofY - 1, z, P.woodDarkFlat);
      }
    }
  }

  // Pitched violet-slate roof slopes with alternating dark plum bands & silver-tipped bargeboards
  for (let z = rz0; z <= rz1; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 2));
    const brush = Math.round(dist) % 5 === 0 ? P.violetRoofDark : P.violetRoof;
    g.box(rx0, roofY, z, rx1, roofY + 2, z, brush);
    g.box(rx0 + 2, roofY - 1, z, rx1 - 2, roofY - 1, z, P.woodWarm);
    clampBox(g, rx0 - 1, roofY - 1, z, rx0, roofY + 2, z, P.woodDarkFlat);
    clampBox(g, rx1, roofY - 1, z, rx1 + 1, roofY + 2, z, P.woodDarkFlat);
  }
  // Silver-trimmed ridge beam & curved twin-horn demonfolk gable finials (west & east peaks)
  g.box(rx0 - 1, RIDGE_Y + 2, Math.floor(midRoofZ) - 1, rx1 + 1, RIDGE_Y + 4, Math.ceil(midRoofZ) + 1, P.slateTrim);
  for (const fx of [rx0, rx1]) {
    clampBox(g, fx - 1, RIDGE_Y + 4, Math.floor(midRoofZ) - 1, fx + 1, RIDGE_Y + 7, Math.ceil(midRoofZ) + 1, P.ironDark, 'metal');
    clampBox(g, fx - 1, RIDGE_Y + 7, Math.floor(midRoofZ) - 3, fx + 1, RIDGE_Y + 10, Math.floor(midRoofZ) - 1, P.silverTrim, 'metal');
    clampBox(g, fx - 1, RIDGE_Y + 7, Math.ceil(midRoofZ) + 1, fx + 1, RIDGE_Y + 10, Math.ceil(midRoofZ) + 3, P.silverTrim, 'metal');
  }

  // 5. Front Open-Arcaded Market Porch (+Z, z = 58..88), Striped Canopy & Twin Sundry Counters
  // Front arcade timber posts (4 piers along z = PORCH_Z1 - 2)
  for (const px of [A + 2, 44, 76, B - 2]) {
    clampBox(g, px - 2, GRADE + 1, PORCH_Z1 - 4, px + 2, GRADE + 4, PORCH_Z1, P.slateDeep);
    clampBox(g, px - 1, GRADE + 5, PORCH_Z1 - 3, px + 1, 36, PORCH_Z1 - 1, P.woodDark);
    clampBox(g, px - 2, 35, PORCH_Z1 - 4, px + 2, 36, PORCH_Z1, P.silverTrim, 'metal');
  }
  // Front porch lintel beam & side tie-beams
  g.box(A, 36, PORCH_Z1 - 3, B, 38, PORCH_Z1 - 1, P.woodDark);
  g.box(A, 36, D_WALL, A + 2, 38, PORCH_Z1 - 1, P.woodDark);
  g.box(B - 2, 36, D_WALL, B, 38, PORCH_Z1 - 1, P.woodDark);

  // Sloped deep-violet & parchment striped awning roof over front market porch (z = D_WALL..PORCH_Z1+3)
  for (let dz = 0; dz <= 33; dz += 1) {
    const z = D_WALL + dz;
    const py = 46 - Math.floor((dz / 33) * 9);
    for (let x = A - 4; x <= B + 4; x += 1) {
      const stripe = Math.floor((x - (A - 4)) / 6) % 2 === 0 ? P.violetRoof : P.parchment;
      g.box(x, py, z, x, py + 1, z, stripe);
    }
  }
  // Front eave timber fascia & swinging sign iron bracket at x = 78..82
  g.box(A - 4, 36, PORCH_Z1 + 3, B + 4, 37, PORCH_Z1 + 4, P.woodDarkFlat);
  clampBox(g, 79, 34, PORCH_Z1, 81, 35, PORCH_Z1 + 4, P.ironDark, 'metal');

  // West L-shaped crystal-dust sundry counter (x = 20..42, z = 68..80)
  g.box(20, GRADE + 1, 70, 42, GRADE + 10, 79, P.woodWarm);
  g.box(19, GRADE + 11, 69, 43, GRADE + 12, 80, P.slateTrim);
  // Crystal powder mortar bowls & glowing cyan/gold/amethyst vials on west counter
  clampBox(g, 23, GRADE + 13, 72, 26, GRADE + 15, 75, P.cyanDust);
  clampBox(g, 29, GRADE + 13, 72, 32, GRADE + 15, 75, P.goldDust);
  clampBox(g, 35, GRADE + 13, 72, 38, GRADE + 15, 75, P.amethystDeep);
  // Pickled valley mushroom barrels beside west counter
  clampBox(g, 20, GRADE + 1, 61, 26, GRADE + 9, 67, P.woodDark);
  clampBox(g, 20, GRADE + 5, 61, 26, GRADE + 5, 67, P.ironDark, 'metal');

  // East L-shaped apothecary & price-slate counter (x = 74..86, z = 68..80)
  g.box(74, GRADE + 1, 70, 86, GRADE + 10, 79, P.woodWarm);
  g.box(73, GRADE + 11, 69, 87, GRADE + 12, 80, P.slateTrim);
  clampBox(g, 76, GRADE + 13, 73, 79, GRADE + 16, 76, P.goldDust);
  clampBox(g, 81, GRADE + 13, 73, 84, GRADE + 15, 76, P.cyanDust);
  // Standing market price slate board on east porch post (x = 76)
  clampBox(g, 78, GRADE + 12, 80, 86, GRADE + 21, 81, P.slateDeep);
  clampBox(g, 79, GRADE + 18, 81, 85, GRADE + 18, 81, P.parchment);
  clampBox(g, 79, GRADE + 15, 81, 84, GRADE + 15, 81, P.parchment);

  // Twin Faceted Amethyst Crystal Display Clusters flanking the entrance (`emissive_rune` >= 3x4x3)
  addCrystalCluster(g, 38, GRADE + 1, 83, P);
  addCrystalCluster(g, 82, GRADE + 1, 83, P);

  // 6. East Dry-Carved Slate Mineral-Rinsing Trough (strict v2 waterLayout, ZERO static water voxels!)
  g.box(POOL_X0 - 2, 2, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, P.slateDeep);
  g.box(POOL_X0 - 2, POOL_RIM_Y, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, P.slateTrim);
  // Dry-carve basin cavity down to POOL_FLOOR_Y
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 4, POOL_Z1);
  // Silver-iron eaves spout channeling rainwater into the mineral-rinsing trough
  clampBox(g, POOL_X1 + 1, 16, 67, POOL_X1 + 2, 36, 69, P.silverTrim, 'metal');
  clampBox(g, POOL_X1 - 2, 15, 67, POOL_X1 + 1, 16, 69, P.silverTrim, 'metal');

  // 7. Four Silver-Caged Rune-Lanterns (all flush-attached 3x3x3 `emissive_glow` cores!)
  // Front twin porch lanterns
  clampBox(g, 43, 34, PORCH_Z1, 45, 35, PORCH_Z1 + 3, P.ironDark, 'metal');
  addRuneLantern(g, 44, 34, PORCH_Z1 + 3, P);
  clampBox(g, 75, 34, PORCH_Z1, 77, 35, PORCH_Z1 + 3, P.ironDark, 'metal');
  addRuneLantern(g, 76, 34, PORCH_Z1 + 3, P);
  // West wall bracket lantern
  clampBox(g, A - 5, 36, 22, A - 1, 37, 23, P.ironDark, 'metal');
  addRuneLantern(g, A - 5, 36, 22, P);
  // Rear north eaves rune-lantern
  clampBox(g, MID_X - 1, 38, C - 5, MID_X + 1, 39, C - 1, P.ironDark, 'metal');
  addRuneLantern(g, MID_X, 38, C - 5, P);

  // 8. Walkable Furnished Rear Stockroom Interior
  // Rear wall apothecary cubby-hole shelving (x = 22..98, z = 18..23, y = GRADE+1..32)
  g.box(22, GRADE + 1, 18, 98, 32, 22, P.woodDark);
  for (let sy = GRADE + 6; sy <= 28; sy += 7) {
    g.clearBox(24, sy - 4, 20, 96, sy - 1, 23);
    g.box(23, sy, 19, 97, sy, 23, P.woodWarm);
    // Colored mineral-dust & potion jars on each shelf
    for (let sx = 26; sx <= 92; sx += 8) {
      const jarColor = (sx / 8) % 3 === 0 ? P.cyanDust : (sx / 8) % 3 === 1 ? P.goldDust : P.amethystBright;
      clampBox(g, sx, sy - 4, 20, sx + 2, sy - 2, 22, jarColor);
    }
  }

  // East interior accounting desk with parchment ledger & 2x2x2 crystal lamp (x = 72..94, z = 34..44)
  clampBox(g, 72, GRADE + 1, 34, 74, GRADE + 10, 44, P.woodDarkFlat);
  clampBox(g, 92, GRADE + 1, 34, 94, GRADE + 10, 44, P.woodDarkFlat);
  clampBox(g, 71, GRADE + 11, 33, 95, GRADE + 12, 45, P.woodPlank);
  clampBox(g, 78, GRADE + 13, 37, 85, GRADE + 13, 41, P.parchment);
  clampBox(g, 89, GRADE + 13, 37, 90, GRADE + 14, 38, P.lampGlow, 'emissive_glow');

  // West interior heavy iron-banded crystal-dust supply chest (x = 22..34, z = 36..48)
  clampBox(g, 22, GRADE + 1, 36, 34, GRADE + 9, 48, P.woodWarm);
  clampBox(g, 22, GRADE + 9, 36, 34, GRADE + 10, 48, P.woodDarkFlat);
  clampBox(g, 22, GRADE + 5, 36, 34, GRADE + 5, 48, P.ironDark, 'metal');
  clampBox(g, 34, GRADE + 5, 41, 34, GRADE + 7, 43, P.silverTrim, 'metal');

  // Interior exposed plum-timber ceiling joists at y = PLATE - 2
  for (let x = A + 10; x <= B - 10; x += 14) {
    clampBox(g, x, PLATE - 2, C + 4, x + 1, PLATE - 1, D_WALL - 4, P.woodDarkFlat);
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
        id: `crystal_stall_window_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([rec.w, rec.h]),
        rotation: Object.freeze([0, rec.axis === 'x' ? Math.PI * 0.5 : 0, 0]),
        tint: P.glassTint,
        opacity: 0.44,
      })
    )
  );

  // 4 Plum-and-Parchment Awning Valances & Apothecary Coven Banners (`clothParts`, strict `pin: 'top'`)
  const clothSpecs = [
    { id: 'front_porch_valance_w', x: 31, y: 36, z: PORCH_Z1 + 4, w: 1.5, h: 0.5, rotY: 0, tint: P.plumAwning, phase: 0.0 },
    { id: 'front_porch_valance_e', x: 89, y: 36, z: PORCH_Z1 + 4, w: 1.5, h: 0.5, rotY: 0, tint: P.deepPlumCloth, phase: 0.8 },
    { id: 'west_coven_banner', x: A - 2, y: 42, z: 48, w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.plumAwning, phase: 1.6 },
    { id: 'east_coven_banner', x: B + 2, y: 42, z: 48, w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.deepPlumCloth, phase: 2.4 },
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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'crystal_mineral_rinse_trough',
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
        id: 'silver_eaves_rinse_spout',
        kind: 'pour',
        source: Object.freeze([toX(POOL_X1 - 2), toY(15.5), toZ(68)]),
        receiver: 'crystal_mineral_rinse_trough',
        landingXZ: Object.freeze([toX(POOL_X1 - 4), toZ(68)]),
        widthM: 0.1,
      }),
    ]),
  });

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  // (a) Operable iron-strapped plum-wood stockroom door (`actuator` + `travel: 'rotate'`)
  const doorGrid = new VoxelCraftGrid(22, 32, 2, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 21, 31, 1, P.woodDarkFlat);
  doorGrid.box(2, 2, 0, 19, 29, 1, evalColor('timber', 0x6f4f5a));
  doorGrid.box(0, 0, 0, 21, 2, 1, P.ironDark);
  doorGrid.box(0, 14, 0, 21, 16, 1, P.ironDark);
  doorGrid.box(0, 29, 0, 21, 31, 1, P.ironDark);
  doorGrid.box(17, 13, 1, 19, 15, 1, P.silverTrim);
  const doorPivot = Object.freeze([toX(DOOR_X0), toY(GRADE + 1), toZ(D_WALL - 1)]);

  // (b) Swinging carved crystal-star shop sign suspended from front porch bracket (`oscillate`)
  const signGrid = new VoxelCraftGrid(12, 10, 2, { voxelSizeMeters: VS });
  signGrid.box(2, 8, 0, 2, 9, 1, P.ironDark);
  signGrid.box(9, 8, 0, 9, 9, 1, P.ironDark);
  signGrid.box(0, 0, 0, 11, 7, 1, P.woodDarkFlat);
  signGrid.box(1, 1, 0, 10, 6, 1, P.plumAwning);
  signGrid.box(4, 2, 0, 7, 5, 1, P.amethystBright);
  signGrid.box(5, 3, 0, 6, 4, 1, P.silverTrim);
  const signPivot = Object.freeze([toX(80), toY(24), toZ(PORCH_Z1 + 3)]);

  // (c) Twin-horned silver-iron roof ridge wind spinner (`wind`)
  const spinnerGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  spinnerGrid.box(5, 0, 1, 6, 9, 2, P.ironDark);
  spinnerGrid.box(0, 5, 1, 11, 6, 2, P.silverTrim);
  spinnerGrid.box(0, 4, 1, 2, 8, 2, P.amethystBright);
  spinnerGrid.box(9, 4, 1, 11, 8, 2, P.amethystBright);
  const spinnerPivot = Object.freeze([toX(MID_X), toY(RIDGE_Y + 4), toZ(midRoofZ)]);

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
    waterLayout,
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
