/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_dwarf_ore_market_stall.js
 * Phase 4 Wave P4B18 (Cross-Seat neon03) Building Asset Upgrade:
 * `c6_homeland_dwarf_ore_market_stall` - 矿石货摊 (Mountain Ore Assay Market Stall).
 *
 * Dwarven Mountain Ore Assay Pavilion & Ironclad Storage Vault Architecture:
 *  - Grounded basalt-and-granite ashlar apron and stepped stone plinth (`9.60m x 7.36m x 8.32m`,
 *    VS = 0.08m, front +Z, `bufMinY === 0`, `groundOffsetY === 0`) supporting a rear iron-banded
 *    granite ore storage vault and a front heavy-oak trading & assay arcade.
 *  - Pitched slate-and-riveted-copper gable roof with stepped dwarven stone gables, stepped corner
 *    piers (`steppedPier`), arched vault portal (`archRing`), 4 recessed iron-mullioned inspection
 *    windows (`glassPanes`), and 4 ochre-and-slate woven guild awning valances & banners (`clothParts`).
 *  - Twin front thick-oak assay counters displaying compartmentalized chalcopyrite ore, dark flint,
 *    pale whetstones, brass assay balance scale, copper ingots, and twin glowing raw crystal-ore
 *    specimens (`emissive_rune` >= 3x4x3), lit by 4 miner's lanterns (`emissive_glow` 3x3x3 cores).
 *  - East dry-carved granite ore-washing panning trough paired with strict v2 `waterLayout` (1 pool
 *    `dwarf_ore_washing_trough` + 1 riveted copper flume spout `pour` flow, ZERO static water voxels).
 *  - Walkable furnished rear ore vault with reinforced ore-crate racks, assay ledger desk with
 *    miner's lamp (`emissive_glow` 2x2x2), and 12-slot ironclad strongbox.
 *  - 3 real separable kinetic sub-meshes aligned to occupied bounds midpoint (zero double-offset):
 *    operable `ore_stall_vault_door` (`actuator` + `travel: 'rotate'`), swinging
 *    `ore_stall_assay_sign` (`oscillate`), and `ore_stall_ridge_vane` (`wind`).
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

export const entryId = 'c6_homeland_dwarf_ore_market_stall';

const VS = 0.08; // 0.08m per voxel
const W = 120;   // 9.60m
const H = 92;    // 7.36m
const D = 104;   // 8.32m

const MID_X = 60;

// Rear ironclad granite ore vault footprint
const A = 16;
const B = 104;
const C = 14;
const D_WALL = 58;

// Front open-timber ore assay trading arcade extends z = 58..88
const PORCH_Z1 = 88;

const GRADE = 5;    // Interior stone floor & plinth crown at y=5 (0.40m)
const PLATE = 46;   // Main eaves wall-plate at y=46 (3.68m)
const RIDGE_Y = 72; // Roof ridge peak at y=72 (5.76m)

// Central ironclad vault doorway (clear width = 23 * 0.08 = 1.84m, clear height = 33 * 0.08 = 2.64m)
const DOOR_X0 = 49;
const DOOR_X1 = 71;

// East dry-carved granite ore-washing panning trough (strict v2 waterLayout, zero static water voxels)
const POOL_X0 = 90;
const POOL_X1 = 104;
const POOL_Z0 = 62;
const POOL_Z1 = 76;
const POOL_FLOOR_Y = 4;
const POOL_LEVEL_Y = 9;
const POOL_RIM_Y = 11;

const DOOR_NODE = 'ore_stall_vault_door';
const SIGN_NODE = 'ore_stall_assay_sign';
const VANE_NODE = 'ore_stall_ridge_vane';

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
  name: '矿石货摊',
  nameEn: 'Mountain Ore Assay Market Stall',
  category: 'building',
  subCategory: 'dwarf_ore_market_stall',
  polityId: 'commonwealth_copperanvil',
  buildingRole: 'homeland_market_pavilion',
  footprintM: Object.freeze([9.6, 8.32]),
  heightM: 7.36,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 1.84,
  doorClearHeightM: 2.64,
  groundOffsetY: 0,
  style: 'copperanvil_dwarf_granite_copper_ore_stall',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'heavy_oak_ore_assay_arcade_with_compartmentalized_ore_counters_and_arched_vault_door',
    openings: Object.freeze(['front_trading_colonnade', 'central_vault_arch_door']),
    ornament: Object.freeze(['brass_assay_scale', 'glowing_ore_specimens', 'miner_lanterns', 'hanging_anvil_sign']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'iron_banded_granite_ore_vault_rear_wall_with_twin_inspection_windows_and_eaves_lantern',
    openings: Object.freeze(['rear_vault_window_w', 'rear_vault_window_e']),
    ornament: Object.freeze(['stepped_basalt_piers', 'riveted_iron_straps', 'rear_miner_lantern']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_stepped_stone_gable_with_inspection_window_iron_bands_and_guild_banner',
    openings: Object.freeze(['west_vault_window']),
    ornament: Object.freeze(['stepped_basalt_piers', 'west_miner_lantern', 'west_copperanvil_banner']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_stepped_stone_gable_with_inspection_window_ore_washing_trough_and_copper_flume',
    openings: Object.freeze(['east_vault_window']),
    ornament: Object.freeze(['granite_ore_washing_trough', 'copper_eaves_flume', 'east_copperanvil_banner']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.2]),
  zones: Object.freeze([
    Object.freeze({ id: 'front_ore_assay_arcade', floor: 0, purpose: 'oak_assay_counters_brass_balance_scale_and_ore_bins' }),
    Object.freeze({ id: 'rear_ironclad_ore_vault', floor: 0, purpose: 'ore_crate_racks_assay_ledger_desk_and_strongbox' }),
    Object.freeze({ id: 'east_ore_washing_bay', floor: 0, purpose: 'dry_carved_granite_panning_and_rinse_trough' }),
  ]),
});

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'dwarf_ore_strongbox', slots: 12 }),
  interactionSockets: Object.freeze([
    makeSocket('vault_door_socket', 'door', '推开铁皮储矿间铆铁橡木门', [0.0, 0.48, 1.3], [0.0, 1.3, 0.5], [0.0, 0.48, -0.3], DOOR_NODE),
    makeSocket('ore_counter_socket', 'counter', '铜天平矿摊选购黄铜矿砂与油石', [-1.8, 0.48, 3.0], [-1.8, 1.1, 2.2], [-1.8, 0.48, 3.2]),
    makeSocket('ore_strongbox_socket', 'storage', '开启储矿间铁箍原矿货箱', [-2.2, 0.48, -0.8], [-2.7, 0.95, -0.8], [-2.0, 0.48, -0.8]),
    makeSocket('assay_board_socket', 'text', '查阅矿村原石品级价目石板', [1.9, 0.48, 3.0], [1.9, 1.35, 2.2], [1.9, 0.48, 3.2]),
    makeSocket('ore_trough_socket', 'water', '花岗石槽淘洗原矿碎砂', [3.6, 0.32, 2.0], [3.1, 0.85, 1.5], [3.8, 0.32, 2.0]),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    nodeName: DOOR_NODE,
    label: '铁皮储矿间铆铁橡木门扉',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.9, 0.48, 0.5]),
    minAngle: 0,
    maxAngle: 1.5,
    speed: 1.9,
    phase: 0,
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    nodeName: SIGN_NODE,
    label: '矿石货摊悬吊铜砧天平招牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([1.6, 2.4, 2.9]),
    amplitude: 0.14,
    speed: 1.35,
    phase: 0.45,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    nodeName: VANE_NODE,
    label: '屋脊矮人矿镐青铜风标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 6.08, -1.3]),
    amplitude: 0.4,
    speed: 0.95,
    phase: 1.0,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'vault_door',
      kind: 'door',
      socket: 'vault_door_socket',
      node: DOOR_NODE,
      at: Object.freeze([0.0, 1.3, 0.5]),
    }),
    Object.freeze({
      id: 'ore_assay_counter',
      kind: 'counter',
      socket: 'ore_counter_socket',
      at: Object.freeze([-1.8, 1.1, 2.2]),
    }),
    Object.freeze({
      id: 'ore_strongbox',
      kind: 'storage',
      socket: 'ore_strongbox_socket',
      at: Object.freeze([-2.7, 0.95, -0.8]),
      accepts: Object.freeze(['chalcopyrite_ore', 'flint_shard', 'whetstone']),
      slots: 12,
    }),
    Object.freeze({
      id: 'assay_price_board',
      kind: 'text',
      socket: 'assay_board_socket',
      at: Object.freeze([1.9, 1.35, 2.2]),
    }),
    Object.freeze({
      id: 'ore_washing_trough',
      kind: 'water',
      socket: 'ore_trough_socket',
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

function addVaultWindow(g, face, plane, uCenter, vBase, halfW, height, P, glassRecs) {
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

  // Dressed granite jambs, sill, and riveted copper rain hood
  stamp(u0 - 2, vBase, -2, u0 - 1, v1, 2, P.graniteTrim);
  stamp(u1 + 1, vBase, -2, u1 + 2, v1, 2, P.graniteTrim);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.graniteTrim);
  stamp(u0 - 2, v1 + 1, -2, u1 + 2, v1 + 2, 2, P.ironDark, 'metal');
  stamp(u0 - 3, v1 + 3, -1, u1 + 3, v1 + 4, 4, P.copperRoofFlat, 'metal');
  // Recessed forged-iron security bars
  stamp(uCenter - 2, vBase, -1, uCenter - 2, v1, -1, P.ironDark, 'metal');
  stamp(uCenter + 2, vBase, -1, uCenter + 2, v1, -1, P.ironDark, 'metal');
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

function addMinerLantern(g, cx, topY, cz, P) {
  // Forged-iron wall hook & riveted brass hood
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.ironDark, 'metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.brassMid, 'metal');
  // Flush-mounted 3x3x3 emissive_glow warm miner lantern core (zero detached cells!)
  clampBox(g, cx - 1, topY - 7, cz - 1, cx + 1, topY - 5, cz + 1, P.lanternGlow, 'emissive_glow');
  // Forged-iron protective cage bars connecting hood to lower brass collar
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 4, cz + dz, P.ironDark, 'metal');
    }
  }
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 8, cz + 2, P.brassMid, 'metal');
  clampBox(g, cx, topY - 10, cz, cx, topY - 9, cz, P.copperBright, 'metal');
}

function addOreCrystalSpecimen(g, cx, baseY, cz, P) {
  // Grounded basalt assay pedestal
  clampBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 2, cz + 3, P.basaltDark);
  clampBox(g, cx - 2, baseY + 3, cz - 2, cx + 2, baseY + 3, cz + 2, P.brassMid, 'metal');
  // Flush-mounted glowing amber-gold crystal-ore cluster (3x4x3 emissive_rune)
  clampBox(g, cx - 1, baseY + 4, cz - 1, cx + 1, baseY + 7, cz + 1, P.oreRuneGlow, 'emissive_rune');
  clampBox(g, cx, baseY + 8, cz, cx, baseY + 10, cz, P.lanternGlow, 'emissive_rune');
  clampBox(g, cx - 2, baseY + 4, cz, cx - 2, baseY + 6, cz + 1, P.oreRuneGlow, 'emissive_rune');
  clampBox(g, cx + 2, baseY + 4, cz - 1, cx + 2, baseY + 6, cz, P.oreRuneGlow, 'emissive_rune');
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Legal surface names only; immediately evaluated integer flat colors + surface-craft brushes
  const evalColor = (surface, hex) => paint(surface, hex)(0, 0, 0);

  const P = {
    apronCobble: paint('ashlar', 0x5c6066),
    basaltDark: paint('ashlar', 0x3b4048),
    graniteMid: paint('ashlar', 0x676d75),
    graniteLight: paint('ashlar', 0x84898f),
    graniteTrim: evalColor('ashlar', 0xa4a29a),
    roofSlate: paint('tile', 0x434b56),
    copperRoof: paint('metal', 0x8c563a),
    copperRoofFlat: evalColor('metal', 0x8c563a),
    copperPatina: evalColor('metal', 0x5d8276),
    copperBright: evalColor('metal', 0xb86d42),
    ironDark: evalColor('metal', 0x2c3037),
    ironStrap: paint('metal', 0x3c424b),
    brassMid: evalColor('metal', 0xc4953b),
    oakDark: paint('timber', 0x4b3320),
    oakDarkFlat: evalColor('timber', 0x4b3320),
    oakWarm: paint('timber', 0x734e30),
    oakPlank: paint('timber', 0x916842),
    chalcopyrite: evalColor('metal', 0xd9a838),
    flintDark: evalColor('ashlar', 0x3e444c),
    whetstone: evalColor('ashlar', 0xbcb6a8),
    guildOchre: evalColor('silk', 0xc28a38),
    guildSlate: evalColor('silk', 0x3a4654),
    parchment: evalColor('plaster', 0xe5dcc8),
    lanternGlow: evalColor('glaze', 0xffb347),
    oreRuneGlow: evalColor('glaze', 0xff8c2b),
    glassTint: evalColor('glaze', 0xd8e8f2),
  };

  // 1. Grounded Granite-Cobble Courtyard Apron (y = 0..1) & Stepped Basalt Plinth (y = 0..GRADE)
  g.box(6, 0, 6, 113, 1, 97, P.apronCobble);
  g.box(6, 0, 96, 113, 2, 97, P.basaltDark);
  g.box(6, 0, 6, 113, 2, 7, P.basaltDark);
  g.box(6, 0, 6, 7, 2, 97, P.basaltDark);
  g.box(112, 0, 6, 113, 2, 97, P.basaltDark);

  // Main vault + front assay arcade stepped basalt-and-granite platform (y = 0..GRADE)
  g.box(A - 2, 0, C - 2, B + 2, GRADE - 1, PORCH_Z1 + 2, P.basaltDark);
  g.box(A - 1, GRADE, C - 1, B + 1, GRADE, PORCH_Z1 + 1, P.graniteTrim);
  g.box(A + 2, GRADE, C + 2, B - 2, GRADE, PORCH_Z1 - 2, P.graniteLight);
  // Front stepped stone approach (+Z, x = 44..76, z = PORCH_Z1+1 .. PORCH_Z1+6)
  g.box(44, 0, PORCH_Z1 + 1, 76, 4, PORCH_Z1 + 3, P.graniteMid);
  g.box(46, 0, PORCH_Z1 + 4, 74, 2, PORCH_Z1 + 6, P.graniteLight);

  // 2. Rear Ironclad Granite Ore Storage Vault Walls (x = A..B, z = C..D_WALL, y = GRADE+1..PLATE)
  g.box(A, GRADE + 1, C, B, 17, C + 3, P.basaltDark);
  g.box(A, GRADE + 1, D_WALL - 3, B, 17, D_WALL, P.basaltDark);
  g.box(A, GRADE + 1, C, A + 3, 17, D_WALL, P.basaltDark);
  g.box(B - 3, GRADE + 1, C, B, 17, D_WALL, P.basaltDark);
  // Molded granite belt course at y = 18
  g.box(A - 1, 18, C - 1, B + 1, 18, C + 3, P.graniteTrim);
  g.box(A - 1, 18, D_WALL - 3, B + 1, 18, D_WALL + 1, P.graniteTrim);
  g.box(A - 1, 18, C - 1, A + 3, 18, D_WALL + 1, P.graniteTrim);
  g.box(B - 3, 18, C - 1, B + 1, 18, D_WALL + 1, P.graniteTrim);

  // Upper dressed granite ashlar vault walls (y = 19..PLATE)
  g.box(A, 19, C, B, PLATE, C + 3, P.graniteMid);
  g.box(A, 19, D_WALL - 3, B, PLATE, D_WALL, P.graniteMid);
  g.box(A, 19, C, A + 3, PLATE, D_WALL, P.graniteMid);
  g.box(B - 3, 19, C, B, PLATE, D_WALL, P.graniteMid);
  // Clear walkable interior
  g.clearBox(A + 4, GRADE + 1, C + 4, B - 4, PLATE - 1, D_WALL - 4);

  // Stepped corner basalt piers (`steppedPier`) & riveted forged-iron vault tension bands
  const rearStamp = wallFrame(g, 'rear', C);
  const frontVaultStamp = wallFrame(g, 'front', D_WALL);
  steppedPier(rearStamp, { center: A, base: 0, spring: 18, half: 2, stone: P.basaltDark, trim: P.graniteTrim });
  steppedPier(rearStamp, { center: B, base: 0, spring: 18, half: 2, stone: P.basaltDark, trim: P.graniteTrim });
  steppedPier(frontVaultStamp, { center: A, base: 0, spring: 18, half: 2, stone: P.basaltDark, trim: P.graniteTrim });
  steppedPier(frontVaultStamp, { center: B, base: 0, spring: 18, half: 2, stone: P.basaltDark, trim: P.graniteTrim });

  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    clampBox(g, cx - 1, 19, cz - 1, cx + 1, PLATE + 1, cz + 1, P.ironStrap, 'metal');
    clampBox(g, cx, 24, cz, cx, 25, cz, P.brassMid, 'metal');
    clampBox(g, cx, 38, cz, cx, 39, cz, P.brassMid, 'metal');
  }
  for (const ry of [32, PLATE - 1]) {
    clampBox(g, A - 1, ry, C - 1, B + 1, ry + 1, C + 1, P.ironDark, 'metal');
    clampBox(g, A - 1, ry, D_WALL - 1, B + 1, ry + 1, D_WALL + 1, P.ironDark, 'metal');
    clampBox(g, A - 1, ry, C - 1, A + 1, ry + 1, D_WALL + 1, P.ironDark, 'metal');
    clampBox(g, B - 1, ry, C - 1, B + 1, ry + 1, D_WALL + 1, P.ironDark, 'metal');
  }

  // Central arched ironclad vault doorway on D_WALL (+Z)
  g.clearBox(DOOR_X0, GRADE + 1, D_WALL - 5, DOOR_X1, 38, D_WALL + 2);
  g.box(DOOR_X0 - 2, GRADE + 1, D_WALL - 3, DOOR_X0 - 1, 39, D_WALL + 1, P.ironDark, 'metal');
  g.box(DOOR_X1 + 1, GRADE + 1, D_WALL - 3, DOOR_X1 + 2, 39, D_WALL + 1, P.ironDark, 'metal');
  archRing(frontVaultStamp, {
    center: MID_X,
    spring: 30,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: P.graniteTrim,
    joint: P.ironDark,
    key: P.brassMid,
  });

  // 3. Four Recessed Iron-Mullioned Vault Windows (`glassPanes`) on Rear, West & East Facades
  const glassRecs = [];
  addVaultWindow(g, 'rear', C, 38, 20, 6, 14, P, glassRecs);
  addVaultWindow(g, 'rear', C, 82, 20, 6, 14, P, glassRecs);
  addVaultWindow(g, 'left', A, 36, 20, 7, 14, P, glassRecs);
  addVaultWindow(g, 'right', B, 36, 20, 7, 14, P, glassRecs);

  // 4. Pitched Slate-and-Riveted-Copper Gable Roof with Dwarven Stepped Stone Gables
  const rx0 = A - 5;
  const rx1 = B + 5;
  const rz0 = C - 5;
  const rz1 = D_WALL + 5;
  const midRoofZ = (rz0 + rz1) * 0.5;
  const halfSpanZ = (rz1 - rz0) * 0.5;

  // Solid stepped granite gable ends at West (x = A..A+3) and East (x = B-3..B)
  for (let z = C; z <= D_WALL; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 2));
    if (roofY > PLATE) {
      g.box(A, PLATE + 1, z, A + 3, roofY - 1, z, P.graniteMid);
      g.box(B - 3, PLATE + 1, z, B, roofY - 1, z, P.graniteMid);
      if ((z - C) % 10 === 0) {
        g.box(A - 1, PLATE + 1, z, A, roofY - 1, z, P.ironDark, 'metal');
        g.box(B, PLATE + 1, z, B + 1, roofY - 1, z, P.ironDark, 'metal');
      }
    }
  }

  // Pitched slate roof slopes ribbed with riveted copper seams & heavy iron bargeboards
  for (let z = rz0; z <= rz1; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 2));
    const isCopperSeam = Math.round(dist) % 5 === 0;
    const roofBrush = isCopperSeam ? P.copperRoof : P.roofSlate;
    g.box(rx0, roofY, z, rx1, roofY + 2, z, roofBrush);
    g.box(rx0 + 2, roofY - 1, z, rx1 - 2, roofY - 1, z, P.oakWarm);
    clampBox(g, rx0 - 1, roofY - 1, z, rx0, roofY + 2, z, P.ironDark, 'metal');
    clampBox(g, rx1, roofY - 1, z, rx1 + 1, roofY + 2, z, P.ironDark, 'metal');
  }
  // Copper-clad ridge beam & cast-iron anvil ridge finials
  g.box(rx0 - 1, RIDGE_Y + 2, Math.floor(midRoofZ) - 1, rx1 + 1, RIDGE_Y + 4, Math.ceil(midRoofZ) + 1, P.copperBright, 'metal');
  for (const fx of [rx0, rx1]) {
    clampBox(g, fx - 1, RIDGE_Y + 4, Math.floor(midRoofZ) - 1, fx + 1, RIDGE_Y + 7, Math.ceil(midRoofZ) + 1, P.ironDark, 'metal');
    clampBox(g, fx - 2, RIDGE_Y + 7, Math.floor(midRoofZ) - 1, fx + 2, RIDGE_Y + 8, Math.ceil(midRoofZ) + 1, P.brassMid, 'metal');
  }

  // 5. Front Heavy-Oak Ore Assay Arcade (+Z, z = 58..88), Lean-To Canopy & Assay Counters
  for (const px of [A + 2, 44, 76, B - 2]) {
    clampBox(g, px - 2, GRADE + 1, PORCH_Z1 - 4, px + 2, GRADE + 5, PORCH_Z1, P.basaltDark);
    clampBox(g, px - 1, GRADE + 6, PORCH_Z1 - 3, px + 1, 36, PORCH_Z1 - 1, P.oakDark);
    clampBox(g, px - 2, 35, PORCH_Z1 - 4, px + 2, 36, PORCH_Z1, P.ironDark, 'metal');
  }
  // Heavy oak lintel beam & side tie-beams
  g.box(A, 36, PORCH_Z1 - 3, B, 38, PORCH_Z1 - 1, P.oakDark);
  g.box(A, 36, D_WALL, A + 2, 38, PORCH_Z1 - 1, P.oakDark);
  g.box(B - 2, 36, D_WALL, B, 38, PORCH_Z1 - 1, P.oakDark);

  // Sloped slate & riveted-copper lean-to awning canopy over front trading arcade
  for (let dz = 0; dz <= 33; dz += 1) {
    const z = D_WALL + dz;
    const py = 46 - Math.floor((dz / 33) * 9);
    for (let x = A - 4; x <= B + 4; x += 1) {
      const seam = (x - (A - 4)) % 8 === 0 ? P.copperRoof : P.roofSlate;
      g.box(x, py, z, x, py + 1, z, seam);
    }
  }
  // Front iron-trimmed fascia & swinging sign bracket at x = 79..81
  g.box(A - 4, 36, PORCH_Z1 + 3, B + 4, 37, PORCH_Z1 + 4, P.ironDark, 'metal');
  clampBox(g, 79, 34, PORCH_Z1, 81, 35, PORCH_Z1 + 4, P.ironDark, 'metal');

  // West thick-oak ore assay counter (x = 20..42, z = 68..80) with chalcopyrite, flint, whetstone & brass scale
  g.box(20, GRADE + 1, 70, 42, GRADE + 10, 79, P.oakWarm);
  g.box(19, GRADE + 11, 69, 43, GRADE + 12, 80, P.oakPlank);
  // Compartmentalized ore display trays on west counter
  clampBox(g, 21, GRADE + 13, 72, 26, GRADE + 15, 77, P.chalcopyrite, 'metal');
  clampBox(g, 28, GRADE + 13, 72, 32, GRADE + 15, 77, P.flintDark);
  clampBox(g, 34, GRADE + 13, 72, 38, GRADE + 15, 77, P.whetstone);
  // Brass assay balance scale standing at east end of west counter (x = 40..42)
  clampBox(g, 40, GRADE + 13, 74, 41, GRADE + 19, 75, P.brassMid, 'metal');
  clampBox(g, 38, GRADE + 18, 74, 42, GRADE + 18, 75, P.brassMid, 'metal');
  clampBox(g, 38, GRADE + 16, 74, 38, GRADE + 17, 75, P.copperBright, 'metal');
  clampBox(g, 42, GRADE + 16, 74, 42, GRADE + 17, 75, P.copperBright, 'metal');
  // Iron-banded raw ore barrel beside west counter
  clampBox(g, 20, GRADE + 1, 61, 26, GRADE + 9, 67, P.oakDark);
  clampBox(g, 20, GRADE + 5, 61, 26, GRADE + 5, 67, P.ironDark, 'metal');

  // East sample & assay price counter (x = 74..86, z = 68..80)
  g.box(74, GRADE + 1, 70, 86, GRADE + 10, 79, P.oakWarm);
  g.box(73, GRADE + 11, 69, 87, GRADE + 12, 80, P.oakPlank);
  clampBox(g, 76, GRADE + 13, 73, 79, GRADE + 15, 76, P.copperBright, 'metal');
  clampBox(g, 81, GRADE + 13, 73, 84, GRADE + 15, 76, P.chalcopyrite, 'metal');
  // Standing granite assay tariff board
  clampBox(g, 78, GRADE + 12, 80, 86, GRADE + 21, 81, P.basaltDark);
  clampBox(g, 79, GRADE + 18, 81, 85, GRADE + 18, 81, P.parchment);
  clampBox(g, 79, GRADE + 15, 81, 84, GRADE + 15, 81, P.parchment);

  // Twin Glowing Raw Crystal-Ore Assay Specimens flanking the entrance (`emissive_rune` >= 3x4x3)
  addOreCrystalSpecimen(g, 38, GRADE + 1, 83, P);
  addOreCrystalSpecimen(g, 82, GRADE + 1, 83, P);

  // 6. East Dry-Carved Granite Ore-Washing Panning Trough (strict v2 waterLayout, ZERO static water voxels!)
  g.box(POOL_X0 - 2, 2, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, P.basaltDark);
  g.box(POOL_X0 - 2, POOL_RIM_Y, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, P.graniteTrim);
  // Dry-carve basin cavity down to POOL_FLOOR_Y
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 4, POOL_Z1);
  // Riveted copper eaves-and-flume spout pouring rinse water into the panning trough
  clampBox(g, POOL_X1 + 1, 16, 68, POOL_X1 + 2, 36, 70, P.copperPatina, 'metal');
  clampBox(g, POOL_X1 - 2, 15, 68, POOL_X1 + 1, 16, 70, P.copperBright, 'metal');

  // 7. Four Forged-Iron Miner's Lanterns (all flush-attached 3x3x3 `emissive_glow` cores!)
  clampBox(g, 43, 34, PORCH_Z1, 45, 35, PORCH_Z1 + 3, P.ironDark, 'metal');
  addMinerLantern(g, 44, 34, PORCH_Z1 + 3, P);
  clampBox(g, 75, 34, PORCH_Z1, 77, 35, PORCH_Z1 + 3, P.ironDark, 'metal');
  addMinerLantern(g, 76, 34, PORCH_Z1 + 3, P);
  clampBox(g, A - 5, 36, 22, A - 1, 37, 23, P.ironDark, 'metal');
  addMinerLantern(g, A - 5, 36, 22, P);
  clampBox(g, MID_X - 1, 38, C - 5, MID_X + 1, 39, C - 1, P.ironDark, 'metal');
  addMinerLantern(g, MID_X, 38, C - 5, P);

  // 8. Walkable Furnished Rear Ironclad Ore Vault Interior
  // Reinforced rear ore-crate racks (x = 22..98, z = 18..23, y = GRADE+1..32)
  g.box(22, GRADE + 1, 18, 98, 32, 22, P.oakDark);
  for (let sy = GRADE + 6; sy <= 28; sy += 7) {
    g.clearBox(24, sy - 4, 20, 96, sy - 1, 23);
    g.box(23, sy, 19, 97, sy, 23, P.oakWarm);
    for (let sx = 26; sx <= 92; sx += 8) {
      const oreColor = (sx / 8) % 3 === 0 ? P.chalcopyrite : (sx / 8) % 3 === 1 ? P.copperBright : P.whetstone;
      clampBox(g, sx, sy - 4, 20, sx + 3, sy - 2, 22, oreColor);
    }
  }

  // East interior assay ledger & crucible desk with 2x2x2 warm miner's lamp (x = 72..94, z = 34..44)
  clampBox(g, 72, GRADE + 1, 34, 74, GRADE + 10, 44, P.oakDarkFlat);
  clampBox(g, 92, GRADE + 1, 34, 94, GRADE + 10, 44, P.oakDarkFlat);
  clampBox(g, 71, GRADE + 11, 33, 95, GRADE + 12, 45, P.oakPlank);
  clampBox(g, 78, GRADE + 13, 37, 85, GRADE + 13, 41, P.parchment);
  clampBox(g, 89, GRADE + 13, 37, 90, GRADE + 14, 38, P.lanternGlow, 'emissive_glow');

  // West interior heavy ironclad ore strongbox (x = 22..34, z = 36..48)
  clampBox(g, 22, GRADE + 1, 36, 34, GRADE + 9, 48, P.ironStrap, 'metal');
  clampBox(g, 22, GRADE + 9, 36, 34, GRADE + 10, 48, P.ironDark, 'metal');
  clampBox(g, 34, GRADE + 5, 41, 34, GRADE + 7, 43, P.brassMid, 'metal');

  // Interior exposed heavy oak ceiling joists at y = PLATE - 2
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
        id: `ore_vault_window_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([rec.w, rec.h]),
        rotation: Object.freeze([0, rec.axis === 'x' ? Math.PI * 0.5 : 0, 0]),
        tint: P.glassTint,
        opacity: 0.44,
      })
    )
  );

  // 4 Woven Copperanvil Guild Valances & Side Banners (`clothParts`, strict `pin: 'top'`)
  const clothSpecs = [
    { id: 'front_arcade_valance_w', x: 31, y: 36, z: PORCH_Z1 + 4, w: 1.5, h: 0.5, rotY: 0, tint: P.guildOchre, phase: 0.0 },
    { id: 'front_arcade_valance_e', x: 89, y: 36, z: PORCH_Z1 + 4, w: 1.5, h: 0.5, rotY: 0, tint: P.guildSlate, phase: 0.8 },
    { id: 'west_copperanvil_banner', x: A - 2, y: 42, z: 48, w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.guildOchre, phase: 1.6 },
    { id: 'east_copperanvil_banner', x: B + 2, y: 42, z: 48, w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.guildSlate, phase: 2.4 },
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

  // Strict v2 waterLayout (1 dry-carved granite ore-washing panning trough + 1 copper flume pour flow)
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'dwarf_ore_washing_trough',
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
        id: 'copper_ore_flume_spout',
        kind: 'pour',
        source: Object.freeze([toX(POOL_X1 - 2), toY(15.5), toZ(69)]),
        receiver: 'dwarf_ore_washing_trough',
        landingXZ: Object.freeze([toX(POOL_X1 - 4), toZ(69)]),
        widthM: 0.1,
      }),
    ]),
  });

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  // (a) Operable riveted iron-and-oak ore vault door (`actuator` + `travel: 'rotate'`)
  const doorGrid = new VoxelCraftGrid(22, 32, 2, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 21, 31, 1, P.oakDarkFlat);
  doorGrid.box(2, 2, 0, 19, 29, 1, evalColor('timber', 0x734e30));
  doorGrid.box(0, 0, 0, 21, 3, 1, P.ironDark);
  doorGrid.box(0, 14, 0, 21, 17, 1, P.ironDark);
  doorGrid.box(0, 28, 0, 21, 31, 1, P.ironDark);
  doorGrid.box(17, 13, 1, 19, 15, 1, P.brassMid);
  const doorPivot = Object.freeze([toX(DOOR_X0), toY(GRADE + 1), toZ(D_WALL - 1)]);

  // (b) Swinging brass anvil-and-scale assay shop sign (`oscillate`)
  const signGrid = new VoxelCraftGrid(12, 10, 2, { voxelSizeMeters: VS });
  signGrid.box(2, 8, 0, 2, 9, 1, P.ironDark);
  signGrid.box(9, 8, 0, 9, 9, 1, P.ironDark);
  signGrid.box(0, 0, 0, 11, 7, 1, P.ironDark);
  signGrid.box(1, 1, 0, 10, 6, 1, P.guildSlate);
  signGrid.box(3, 2, 0, 8, 5, 1, P.brassMid);
  signGrid.box(4, 3, 0, 7, 4, 1, P.copperBright);
  const signPivot = Object.freeze([toX(80), toY(24), toZ(PORCH_Z1 + 3)]);

  // (c) Dwarven pickaxe-and-anvil bronze ridge weathervane (`wind`)
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 9, 2, P.ironDark);
  vaneGrid.box(0, 5, 1, 11, 6, 2, P.brassMid);
  vaneGrid.box(0, 4, 1, 2, 8, 2, P.copperBright);
  vaneGrid.box(9, 4, 1, 11, 8, 2, P.copperBright);
  const vanePivot = Object.freeze([toX(MID_X), toY(RIDGE_Y + 4), toZ(midRoofZ)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: signPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.74,
    metalness: 0.3,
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
