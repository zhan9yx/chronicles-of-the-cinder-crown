/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_dwarf_ore_market_stall.js
 * Phase 4 Wave P4B18 + Unified Variant B 0.0625m In-Place Sculpting Upgrade:
 * `c6_homeland_dwarf_ore_market_stall_varb` (Variant B of `c6_homeland_dwarf_ore_market_stall`)
 * - 矿石货摊 (Mountain Ore Assay Market Stall - Variant B).
 *
 * Dwarven Mountain Ore Assay Pavilion & Ironclad Storage Vault Architecture:
 *  - Grounded basalt-and-granite ashlar apron and stepped stone plinth (`VS = 0.0625m`,
 *    front +Z, `bufMinY === 0`, `groundOffsetY === 0`) supporting a rear iron-banded
 *    granite ore storage vault and a front heavy-oak trading & assay arcade.
 *  - Pitched slate-and-riveted-copper gable roof with stepped dwarven stone gables,
 *    exposed eave rafters, stepped corner & mid-wall piers (`steppedPier`), arched vault
 *    portal and window voussoir hoods (`archRing`), 4 recessed iron-mullioned inspection
 *    windows (`glassPanes`), and 4 ochre-and-slate woven guild awning valances & banners (`clothParts`).
 *  - Twin front thick-oak assay counters displaying compartmentalized chalcopyrite ore, dark flint,
 *    pale whetstones, brass assay balance scale, copper ingots, and twin glowing raw crystal-ore
 *    specimens (`emissive_rune`), lit by 4 miner's lanterns (`emissive_glow`).
 *  - East dry-carved granite ore-washing panning trough paired with strict v2 `waterLayout` (1 pool
 *    `dwarf_ore_washing_trough` + 1 riveted copper flume spout `pour` flow, ZERO static water voxels).
 *  - Walkable furnished rear ore vault with reinforced ore-crate racks, assay ledger desk with
 *    miner's lamp (`emissive_glow`), and 12-slot ironclad strongbox.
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

export const entryId = 'c6_homeland_dwarf_ore_market_stall_varb';

const S = 1.28;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 1/16m (6.25cm) per voxel
const W = 154;     // 9.625m
const H = 118;     // 7.375m
const D = 134;     // 8.375m

const MID_X = 77;

// Rear ironclad granite ore vault footprint (scaled by S=1.28)
const A = 20;
const B = 133;
const C = 18;
const D_WALL = 74;

// Front open-timber ore assay trading arcade extends z = 74..113
const PORCH_Z1 = 113;

const GRADE = 6;    // Interior stone floor & plinth crown at y=6 (0.375m)
const PLATE = 59;   // Main eaves wall-plate at y=59 (3.6875m)
const RIDGE_Y = 92; // Roof ridge peak at y=92 (5.75m)

// Central ironclad vault doorway (clear width = 29 * 0.0625 = 1.8125m, clear height = 43 * 0.0625 = 2.6875m)
const DOOR_X0 = 63;
const DOOR_X1 = 91;

// East dry-carved granite ore-washing panning trough (strict v2 waterLayout, zero static water voxels)
const POOL_X0 = 115;
const POOL_X1 = 133;
const POOL_Z0 = 79;
const POOL_Z1 = 97;
const POOL_FLOOR_Y = 5;
const POOL_LEVEL_Y = 12;
const POOL_RIM_Y = 14;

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
  baseEntryId: 'c6_homeland_dwarf_ore_market_stall',
  variant: 'B',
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

  // Deeply dressed granite jambs, projecting stone sill with corbels, iron lintel & riveted copper rain hood
  stamp(u0 - 3, vBase, -3, u0 - 1, v1, 2, P.graniteTrimPaint);
  stamp(u1 + 1, vBase, -3, u1 + 3, v1, 2, P.graniteTrimPaint);
  stamp(u0 - 4, vBase - 2, -3, u1 + 4, vBase - 1, 4, P.graniteTrimPaint);
  // Sill bracket corbels
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 3, P.basaltDark);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 3, P.basaltDark);
  // Forged-iron header lintel & riveted copper hood
  stamp(u0 - 3, v1 + 1, -3, u1 + 3, v1 + 3, 3, P.ironDarkPaint, 'metal');
  stamp(u0 - 4, v1 + 4, -1, u1 + 4, v1 + 5, 5, P.copperRoof, 'metal');
  // Recessed forged-iron security bars & transom
  stamp(uCenter - 3, vBase, -1, uCenter - 3, v1, -1, P.ironDarkPaint, 'metal');
  stamp(uCenter + 3, vBase, -1, uCenter + 3, v1, -1, P.ironDarkPaint, 'metal');
  stamp(u0, vBase + Math.floor(height * 0.5), -1, u1, vBase + Math.floor(height * 0.5), -1, P.ironDarkPaint, 'metal');

  // Stone voussoir arch hood above the lintel
  const winStamp = wallFrame(g, face, plane);
  archRing(winStamp, {
    center: uCenter,
    spring: v1 - 2,
    radius: Math.max(5, halfW + 1),
    thickness: 2,
    depth: 2,
    stone: P.graniteTrimPaint,
    joint: P.ironDarkPaint,
    key: P.brassMidPaint,
  });

  glassRecs.push({
    axis: isSide ? 'x' : 'z',
    x: isSide ? plane + sign * -1.5 : uCenter,
    y: vBase + height * 0.5,
    z: isSide ? uCenter : plane + sign * -1.5,
    w: Number(((halfW * 2 - 1) * VS).toFixed(3)),
    h: Number(((height - 1) * VS).toFixed(3)),
  });
}

function addMinerLantern(g, cx, topY, cz, P) {
  // Forged-iron wall hook & riveted brass hood
  clampBox(g, cx, topY - 3, cz, cx, topY, cz, P.ironDarkPaint, 'metal');
  clampBox(g, cx - 2, topY - 5, cz - 2, cx + 2, topY - 4, cz + 2, P.brassMidPaint, 'metal');
  // Flush-mounted emissive_glow warm miner lantern core
  clampBox(g, cx - 1, topY - 9, cz - 1, cx + 1, topY - 6, cz + 1, P.lanternGlow, 'emissive_glow');
  // Forged-iron protective cage bars connecting hood to lower brass collar
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 10, cz + dz, cx + dx, topY - 5, cz + dz, P.ironDarkPaint, 'metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, P.brassMidPaint, 'metal');
  clampBox(g, cx, topY - 13, cz, cx, topY - 11, cz, P.copperBrightPaint, 'metal');
}

function addOreCrystalSpecimen(g, cx, baseY, cz, P) {
  // Grounded basalt assay pedestal
  clampBox(g, cx - 4, baseY, cz - 4, cx + 4, baseY + 3, cz + 4, P.basaltDark);
  clampBox(g, cx - 3, baseY + 4, cz - 3, cx + 3, baseY + 4, cz + 3, P.brassMidPaint, 'metal');
  // Flush-mounted glowing amber-gold crystal-ore cluster (emissive_rune)
  clampBox(g, cx - 1, baseY + 5, cz - 1, cx + 1, baseY + 9, cz + 1, P.oreRuneGlow, 'emissive_rune');
  clampBox(g, cx, baseY + 10, cz, cx, baseY + 13, cz, P.lanternGlow, 'emissive_rune');
  clampBox(g, cx - 3, baseY + 5, cz, cx - 2, baseY + 8, cz + 1, P.oreRuneGlow, 'emissive_rune');
  clampBox(g, cx + 2, baseY + 5, cz - 1, cx + 3, baseY + 8, cz, P.oreRuneGlow, 'emissive_rune');
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "dwarf_ore_washing_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 711,
    spillRimY: 0.875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "dwarf_ore_washing_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.0005,
          y: 0.875,
          z: 1.4065,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.45,
      }),
      Object.freeze({
        id: "dwarf_ore_washing_trough_inlet",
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
    id: "dwarf_ore_washing_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.0005,
      y: 1.125,
      z: 1.4065,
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
  const qPaint = (surface, hex) => {
    const fn = paint(surface, hex);
    return (x, y, z) => fn(x >> 1, y >> 1, z >> 1);
  };

  const P = {
    apronCobble: qPaint('ashlar', 0x5c6066),
    basaltDark: paint('ashlar', 0x3b4048),
    graniteMid: paint('ashlar', 0x676d75),
    graniteLight: qPaint('ashlar', 0x84898f),
    graniteTrim: evalColor('ashlar', 0xa4a29a),
    graniteTrimPaint: paint('ashlar', 0xa4a29a),
    roofSlate: qPaint('tile', 0x434b56),
    copperRoof: paint('metal', 0x8c563a),
    copperRoofFlat: evalColor('metal', 0x8c563a),
    copperPatina: paint('metal', 0x5d8276),
    copperBright: evalColor('metal', 0xb86d42),
    copperBrightPaint: paint('metal', 0xb86d42),
    ironDark: evalColor('metal', 0x2c3037),
    ironDarkPaint: paint('metal', 0x2c3037),
    ironStrap: paint('metal', 0x3c424b),
    brassMid: evalColor('metal', 0xc4953b),
    brassMidPaint: paint('metal', 0xc4953b),
    oakDark: paint('timber', 0x4b3320),
    oakDarkFlat: evalColor('timber', 0x4b3320),
    oakWarm: paint('timber', 0x734e30),
    oakPlank: paint('timber', 0x916842),
    chalcopyrite: paint('metal', 0xd9a838),
    flintDark: paint('ashlar', 0x3e444c),
    whetstone: paint('ashlar', 0xbcb6a8),
    guildOchre: evalColor('silk', 0xc28a38),
    guildSlate: evalColor('silk', 0x3a4654),
    parchment: paint('plaster', 0xe5dcc8),
    lanternGlow: evalColor('glaze', 0xffb347),
    oreRuneGlow: evalColor('glaze', 0xff8c2b),
    glassTint: evalColor('glaze', 0xd8e8f2),
  };

  // 1. Grounded Granite-Cobble Courtyard Apron (y = 0..2) & Stepped Basalt Plinth (y = 0..GRADE)
  g.box(8, 0, 8, 145, 1, 124, P.apronCobble);
  g.box(8, 0, 123, 145, 3, 124, P.basaltDark);
  g.box(8, 0, 8, 145, 3, 9, P.basaltDark);
  g.box(8, 0, 8, 9, 3, 124, P.basaltDark);
  g.box(144, 0, 8, 145, 3, 124, P.basaltDark);

  // Main vault + front assay arcade stepped basalt-and-granite platform (y = 0..GRADE)
  g.box(A - 3, 0, C - 3, B + 3, GRADE - 1, PORCH_Z1 + 3, P.basaltDark);
  g.box(A - 1, GRADE, C - 1, B + 1, GRADE, PORCH_Z1 + 1, P.graniteTrimPaint);
  g.box(A + 3, GRADE, C + 3, B - 3, GRADE, PORCH_Z1 - 3, P.graniteLight);
  // Front stepped stone approach (+Z, x = 56..97, z = PORCH_Z1+2 .. PORCH_Z1+8)
  g.box(sc(44), 0, PORCH_Z1 + 2, sc(76), 5, PORCH_Z1 + 4, P.graniteMid);
  g.box(sc(46), 0, PORCH_Z1 + 5, sc(74), 3, PORCH_Z1 + 8, P.graniteLight);

  // 2. Rear Ironclad Granite Ore Storage Vault Walls (x = A..B, z = C..D_WALL, y = GRADE+1..PLATE)
  const DADO_Y = sc(17); // 22
  const BELT_Y = sc(18); // 23
  g.box(A, GRADE + 1, C, B, DADO_Y, C + 4, P.basaltDark);
  g.box(A, GRADE + 1, D_WALL - 4, B, DADO_Y, D_WALL, P.basaltDark);
  g.box(A, GRADE + 1, C, A + 4, DADO_Y, D_WALL, P.basaltDark);
  g.box(B - 4, GRADE + 1, C, B, DADO_Y, D_WALL, P.basaltDark);
  // Molded granite belt course at y = BELT_Y..BELT_Y+1
  g.box(A - 1, BELT_Y, C - 1, B + 1, BELT_Y + 1, C + 4, P.graniteTrimPaint);
  g.box(A - 1, BELT_Y, D_WALL - 4, B + 1, BELT_Y + 1, D_WALL + 1, P.graniteTrimPaint);
  g.box(A - 1, BELT_Y, C - 1, A + 4, BELT_Y + 1, D_WALL + 1, P.graniteTrimPaint);
  g.box(B - 4, BELT_Y, C - 1, B + 1, BELT_Y + 1, D_WALL + 1, P.graniteTrimPaint);

  // Upper dressed granite ashlar vault walls (y = BELT_Y+2..PLATE)
  g.box(A, BELT_Y + 2, C, B, PLATE, C + 4, P.graniteMid);
  g.box(A, BELT_Y + 2, D_WALL - 4, B, PLATE, D_WALL, P.graniteMid);
  g.box(A, BELT_Y + 2, C, A + 4, PLATE, D_WALL, P.graniteMid);
  g.box(B - 4, BELT_Y + 2, C, B, PLATE, D_WALL, P.graniteMid);
  // Clear walkable interior
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  // Stepped corner & mid-bay basalt piers (`steppedPier`) on all 4 facades
  const rearStamp = wallFrame(g, 'rear', C);
  const frontVaultStamp = wallFrame(g, 'front', D_WALL);
  const westStamp = wallFrame(g, 'left', A);
  const eastStamp = wallFrame(g, 'right', B);
  steppedPier(rearStamp, { center: A, base: 0, spring: BELT_Y, half: 3, stone: P.basaltDark, trim: P.graniteTrimPaint });
  steppedPier(rearStamp, { center: B, base: 0, spring: BELT_Y, half: 3, stone: P.basaltDark, trim: P.graniteTrimPaint });
  steppedPier(rearStamp, { center: MID_X, base: 0, spring: BELT_Y, half: 2, stone: P.basaltDark, trim: P.graniteTrimPaint });
  steppedPier(frontVaultStamp, { center: A, base: 0, spring: BELT_Y, half: 3, stone: P.basaltDark, trim: P.graniteTrimPaint });
  steppedPier(frontVaultStamp, { center: B, base: 0, spring: BELT_Y, half: 3, stone: P.basaltDark, trim: P.graniteTrimPaint });
  steppedPier(westStamp, { center: C + 12, base: 0, spring: BELT_Y, half: 2, stone: P.basaltDark, trim: P.graniteTrimPaint });
  steppedPier(westStamp, { center: D_WALL - 12, base: 0, spring: BELT_Y, half: 2, stone: P.basaltDark, trim: P.graniteTrimPaint });
  steppedPier(eastStamp, { center: C + 12, base: 0, spring: BELT_Y, half: 2, stone: P.basaltDark, trim: P.graniteTrimPaint });
  steppedPier(eastStamp, { center: D_WALL - 12, base: 0, spring: BELT_Y, half: 2, stone: P.basaltDark, trim: P.graniteTrimPaint });

  // Alternating corner quoins & riveted forged-iron vault tension bands
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    clampBox(g, cx - 1, BELT_Y + 2, cz - 1, cx + 1, PLATE + 1, cz + 1, P.ironStrap, 'metal');
    for (let qy = BELT_Y + 4; qy <= PLATE - 4; qy += 6) {
      clampBox(g, cx - 2, qy, cz - 2, cx + 2, qy + 2, cz + 2, P.graniteTrimPaint);
    }
    clampBox(g, cx, sc(24), cz, cx, sc(25), cz, P.brassMidPaint, 'metal');
    clampBox(g, cx, sc(38), cz, cx, sc(39), cz, P.brassMidPaint, 'metal');
  }
  for (const ry of [sc(32), PLATE - 2]) {
    clampBox(g, A - 1, ry, C - 1, B + 1, ry + 1, C + 1, P.ironDarkPaint, 'metal');
    clampBox(g, A - 1, ry, D_WALL - 1, B + 1, ry + 1, D_WALL + 1, P.ironDarkPaint, 'metal');
    clampBox(g, A - 1, ry, C - 1, A + 1, ry + 1, D_WALL + 1, P.ironDarkPaint, 'metal');
    clampBox(g, B - 1, ry, C - 1, B + 1, ry + 1, D_WALL + 1, P.ironDarkPaint, 'metal');
  }
  // Eaves cornice molding & stone dentils around vault top
  g.box(A - 2, PLATE, C - 2, B + 2, PLATE, C + 1, P.graniteTrimPaint);
  g.box(A - 2, PLATE, D_WALL - 1, B + 2, PLATE, D_WALL + 2, P.graniteTrimPaint);
  for (let dx = A + 2; dx <= B - 2; dx += 6) {
    clampBox(g, dx, PLATE - 2, C - 2, dx + 2, PLATE - 1, C - 1, P.graniteTrimPaint);
  }

  // Central arched ironclad vault doorway on D_WALL (+Z)
  g.clearBox(DOOR_X0, GRADE + 1, D_WALL - 6, DOOR_X1, sc(38), D_WALL + 3);
  g.box(DOOR_X0 - 3, GRADE + 1, D_WALL - 4, DOOR_X0 - 1, sc(39), D_WALL + 2, P.ironDarkPaint, 'metal');
  g.box(DOOR_X1 + 1, GRADE + 1, D_WALL - 4, DOOR_X1 + 3, sc(39), D_WALL + 2, P.ironDarkPaint, 'metal');
  archRing(frontVaultStamp, {
    center: MID_X,
    spring: sc(30),
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: P.graniteTrimPaint,
    joint: P.ironDarkPaint,
    key: P.brassMidPaint,
  });

  // 3. Four Recessed Iron-Mullioned Vault Windows (`glassPanes`) on Rear, West & East Facades
  const glassRecs = [];
  addVaultWindow(g, 'rear', C, sc(38), sc(20), 8, 18, P, glassRecs);
  addVaultWindow(g, 'rear', C, sc(82), sc(20), 8, 18, P, glassRecs);
  addVaultWindow(g, 'left', A, sc(36), sc(20), 9, 18, P, glassRecs);
  addVaultWindow(g, 'right', B, sc(36), sc(20), 9, 18, P, glassRecs);

  // 4. Pitched Slate-and-Riveted-Copper Gable Roof with Dwarven Stepped Stone Gables
  const rx0 = A - 6;
  const rx1 = B + 6;
  const rz0 = C - 6;
  const rz1 = D_WALL + 6;
  const midRoofZ = (rz0 + rz1) * 0.5;
  const halfSpanZ = (rz1 - rz0) * 0.5;

  // Solid stepped granite gable ends at West (x = A..A+4) and East (x = B-4..B)
  for (let z = C; z <= D_WALL; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 2));
    if (roofY > PLATE) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 1, z, P.graniteMid);
      g.box(B - 4, PLATE + 1, z, B, roofY - 1, z, P.graniteMid);
      if ((z - C) % 12 === 0) {
        g.box(A - 1, PLATE + 1, z, A, roofY - 1, z, P.ironDarkPaint, 'metal');
        g.box(B, PLATE + 1, z, B + 1, roofY - 1, z, P.ironDarkPaint, 'metal');
      }
    }
  }

  // Pitched slate roof slopes ribbed with riveted copper seams & heavy iron bargeboards
  for (let z = rz0; z <= rz1; z += 1) {
    const dist = Math.abs(z - midRoofZ);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * (RIDGE_Y - PLATE + 2));
    const isCopperSeam = Math.round(dist) % 6 === 0;
    const roofBrush = isCopperSeam ? P.copperRoof : P.roofSlate;
    g.box(rx0, roofY, z, rx1, roofY + 2, z, roofBrush);
    g.box(rx0 + 2, roofY - 1, z, rx1 - 2, roofY - 1, z, P.oakWarm);
    clampBox(g, rx0 - 1, roofY - 1, z, rx0, roofY + 2, z, P.ironDarkPaint, 'metal');
    clampBox(g, rx1, roofY - 1, z, rx1 + 1, roofY + 2, z, P.ironDarkPaint, 'metal');
  }
  // Exposed oak eave rafter tails along north & south main roof eaves
  for (let x = rx0 + 4; x <= rx1 - 4; x += 8) {
    clampBox(g, x, PLATE - 2, rz0, x + 1, PLATE - 1, rz0 + 4, P.oakDark);
    clampBox(g, x, PLATE - 2, rz1 - 4, x + 1, PLATE - 1, rz1, P.oakDark);
  }
  // Copper-clad ridge beam & cast-iron anvil ridge finials
  g.box(rx0 - 1, RIDGE_Y + 2, Math.floor(midRoofZ) - 1, rx1 + 1, RIDGE_Y + 5, Math.ceil(midRoofZ) + 1, P.copperBrightPaint, 'metal');
  for (const fx of [rx0, rx1]) {
    clampBox(g, fx - 1, RIDGE_Y + 5, Math.floor(midRoofZ) - 1, fx + 1, RIDGE_Y + 9, Math.ceil(midRoofZ) + 1, P.ironDarkPaint, 'metal');
    clampBox(g, fx - 3, RIDGE_Y + 9, Math.floor(midRoofZ) - 1, fx + 3, RIDGE_Y + 10, Math.ceil(midRoofZ) + 1, P.brassMidPaint, 'metal');
  }

  // 5. Front Heavy-Oak Ore Assay Arcade (+Z, z = 74..113), Lean-To Canopy & Assay Counters
  const ARCADE_Y = sc(36); // 46
  for (const px of [A + 3, sc(44), sc(76), B - 3]) {
    clampBox(g, px - 3, GRADE + 1, PORCH_Z1 - 5, px + 3, GRADE + 6, PORCH_Z1, P.basaltDark);
    clampBox(g, px - 2, GRADE + 7, PORCH_Z1 - 4, px + 2, GRADE + 7, PORCH_Z1 - 1, P.graniteTrimPaint);
    clampBox(g, px - 1, GRADE + 8, PORCH_Z1 - 4, px + 1, ARCADE_Y, PORCH_Z1 - 1, P.oakDark);
    clampBox(g, px - 3, ARCADE_Y - 2, PORCH_Z1 - 5, px + 3, ARCADE_Y, PORCH_Z1, P.ironDarkPaint, 'metal');
    // Diagonal timber knee braces at column capitals
    clampBox(g, px - 4, ARCADE_Y - 5, PORCH_Z1 - 3, px - 2, ARCADE_Y - 2, PORCH_Z1 - 2, P.oakWarm);
    clampBox(g, px + 2, ARCADE_Y - 5, PORCH_Z1 - 3, px + 4, ARCADE_Y - 2, PORCH_Z1 - 2, P.oakWarm);
  }
  // Heavy oak lintel beam & side tie-beams
  g.box(A, ARCADE_Y, PORCH_Z1 - 4, B, ARCADE_Y + 3, PORCH_Z1 - 1, P.oakDark);
  g.box(A, ARCADE_Y, D_WALL, A + 3, ARCADE_Y + 3, PORCH_Z1 - 1, P.oakDark);
  g.box(B - 3, ARCADE_Y, D_WALL, B, ARCADE_Y + 3, PORCH_Z1 - 1, P.oakDark);

  // Sloped slate & riveted-copper lean-to awning canopy over front trading arcade
  const canopySteps = PORCH_Z1 + 4 - D_WALL; // 43
  for (let dz = 0; dz <= canopySteps; dz += 1) {
    const z = D_WALL + dz;
    const py = PLATE - Math.floor((dz / canopySteps) * 12);
    for (let x = A - 5; x <= B + 5; x += 1) {
      const seam = (x - (A - 5)) % 10 === 0 ? P.copperRoof : P.roofSlate;
      g.box(x, py, z, x, py + 1, z, seam);
    }
  }
  // Exposed eave rafters under front arcade canopy
  for (let x = A; x <= B; x += 10) {
    clampBox(g, x, ARCADE_Y - 1, PORCH_Z1 - 1, x + 1, ARCADE_Y, PORCH_Z1 + 4, P.oakWarm);
  }
  // Front iron-trimmed fascia, sculpted dwarven frieze & swinging sign bracket
  g.box(A - 5, ARCADE_Y, PORCH_Z1 + 4, B + 5, ARCADE_Y + 2, PORCH_Z1 + 5, P.ironDarkPaint, 'metal');
  // Sculpted Copperanvil architectural relief pass along canopy fascia (strictly within apron XZ bounds)
  const fasciaStamp = wallFrame(g, 'front', PORCH_Z1 + 5);
  // Riveted copper crest band, stepped brass anvil dentils, and underside eave drop brackets
  fasciaStamp(A - 4, ARCADE_Y + 1, 0, B + 4, ARCADE_Y + 1, 1, P.copperRoof, 'metal');
  fasciaStamp(A - 5, ARCADE_Y + 3, -1, B + 5, ARCADE_Y + 3, 0, P.graniteTrimPaint);
  for (let fx = A - 2; fx <= B + 2; fx += 8) {
    fasciaStamp(fx, ARCADE_Y + 1, 1, fx + 2, ARCADE_Y + 2, 1, P.brassMidPaint, 'metal');
    fasciaStamp(fx + 4, ARCADE_Y + 3, 0, fx + 5, ARCADE_Y + 4, 1, P.ironDarkPaint, 'metal');
    clampBox(g, fx, ARCADE_Y - 2, PORCH_Z1 + 3, fx + 1, ARCADE_Y - 1, PORCH_Z1 + 4, P.ironStrap, 'metal');
  }
  // Forged-iron & brass rosette bosses crowning each arcade column bay
  for (const px of [A + 3, sc(44), sc(76), B - 3]) {
    fasciaStamp(px - 2, ARCADE_Y - 1, 0, px + 2, ARCADE_Y + 3, 1, P.ironStrap, 'metal');
    fasciaStamp(px - 1, ARCADE_Y, 1, px + 1, ARCADE_Y + 2, 1, P.brassMidPaint, 'metal');
  }
  // Stepped dwarven granite & brass anvil pediment medallion centered over the main entrance bay
  fasciaStamp(MID_X - 11, ARCADE_Y + 3, -1, MID_X + 11, ARCADE_Y + 5, 1, P.basaltDark);
  fasciaStamp(MID_X - 8, ARCADE_Y + 6, -1, MID_X + 8, ARCADE_Y + 8, 1, P.graniteTrimPaint);
  fasciaStamp(MID_X - 4, ARCADE_Y + 9, -1, MID_X + 4, ARCADE_Y + 10, 1, P.basaltDark);
  fasciaStamp(MID_X - 6, ARCADE_Y + 4, 1, MID_X + 6, ARCADE_Y + 4, 1, P.ironDarkPaint, 'metal');
  fasciaStamp(MID_X - 4, ARCADE_Y + 5, 1, MID_X + 4, ARCADE_Y + 7, 1, P.copperBrightPaint, 'metal');
  fasciaStamp(MID_X - 6, ARCADE_Y + 7, 1, MID_X + 6, ARCADE_Y + 7, 1, P.brassMidPaint, 'metal');
  // Flanking relief pilaster capitals & brass inlay medallions on the front vault arcade facade
  for (const sx of [DOOR_X0 - 7, DOOR_X1 + 5]) {
    frontVaultStamp(sx, GRADE + 10, 0, sx + 2, sc(34), 2, P.graniteTrimPaint);
    frontVaultStamp(sx - 1, sc(35), 0, sx + 3, sc(36), 2, P.basaltDark);
    frontVaultStamp(sx + 1, sc(24), 2, sx + 1, sc(27), 2, P.brassMidPaint, 'metal');
  }
  clampBox(g, sc(79), sc(34), PORCH_Z1, sc(81), sc(35), PORCH_Z1 + 5, P.ironDarkPaint, 'metal');

  // West thick-oak ore assay counter (scaled) with chalcopyrite, flint, whetstone & brass scale
  g.box(sc(20), GRADE + 1, sc(70), sc(42), GRADE + 13, sc(79), P.oakWarm);
  g.box(sc(19), GRADE + 14, sc(69), sc(43), GRADE + 15, sc(80), P.oakPlank);
  // Compartmentalized ore display trays on west counter
  clampBox(g, sc(21), GRADE + 16, sc(72), sc(26), GRADE + 19, sc(77), P.chalcopyrite, 'metal');
  clampBox(g, sc(28), GRADE + 16, sc(72), sc(32), GRADE + 19, sc(77), P.flintDark);
  clampBox(g, sc(34), GRADE + 16, sc(72), sc(38), GRADE + 19, sc(77), P.whetstone);
  // Brass assay balance scale standing at east end of west counter
  clampBox(g, sc(40), GRADE + 16, sc(74), sc(41), GRADE + 24, sc(75), P.brassMidPaint, 'metal');
  clampBox(g, sc(38), GRADE + 23, sc(74), sc(42), GRADE + 23, sc(75), P.brassMidPaint, 'metal');
  clampBox(g, sc(38), GRADE + 20, sc(74), sc(38), GRADE + 22, sc(75), P.copperBrightPaint, 'metal');
  clampBox(g, sc(42), GRADE + 20, sc(74), sc(42), GRADE + 22, sc(75), P.copperBrightPaint, 'metal');
  // Iron-banded raw ore barrel beside west counter
  clampBox(g, sc(20), GRADE + 1, sc(61), sc(26), GRADE + 12, sc(67), P.oakDark);
  clampBox(g, sc(20), GRADE + 6, sc(61), sc(26), GRADE + 7, sc(67), P.ironDarkPaint, 'metal');

  // East sample & assay price counter
  g.box(sc(74), GRADE + 1, sc(70), sc(86), GRADE + 13, sc(79), P.oakWarm);
  g.box(sc(73), GRADE + 14, sc(69), sc(87), GRADE + 15, sc(80), P.oakPlank);
  clampBox(g, sc(76), GRADE + 16, sc(73), sc(79), GRADE + 19, sc(76), P.copperBrightPaint, 'metal');
  clampBox(g, sc(81), GRADE + 16, sc(73), sc(84), GRADE + 19, sc(76), P.chalcopyrite, 'metal');
  // Standing granite assay tariff board
  clampBox(g, sc(78), GRADE + 15, sc(80), sc(86), GRADE + 27, sc(81), P.basaltDark);
  clampBox(g, sc(79), GRADE + 23, sc(81), sc(85), GRADE + 23, sc(81), P.parchment);
  clampBox(g, sc(79), GRADE + 19, sc(81), sc(84), GRADE + 19, sc(81), P.parchment);

  // Twin Glowing Raw Crystal-Ore Assay Specimens flanking the entrance (`emissive_rune`)
  addOreCrystalSpecimen(g, sc(38), GRADE + 1, sc(83), P);
  addOreCrystalSpecimen(g, sc(82), GRADE + 1, sc(83), P);

  // 6. East Dry-Carved Granite Ore-Washing Panning Trough (strict v2 waterLayout, ZERO static water voxels!)
  g.box(POOL_X0 - 3, 2, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, P.basaltDark);
  g.box(POOL_X0 - 3, POOL_RIM_Y, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, P.graniteTrimPaint);
  // Dry-carve basin cavity down to POOL_FLOOR_Y
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 5, POOL_Z1);
  // Riveted copper eaves-and-flume spout pouring rinse water into the panning trough
  clampBox(g, POOL_X1 + 1, sc(16), sc(68), POOL_X1 + 3, ARCADE_Y, sc(70), P.copperPatina, 'metal');
  clampBox(g, POOL_X1 - 3, sc(15), sc(68), POOL_X1 + 1, sc(16), sc(70), P.copperBrightPaint, 'metal');

  // 7. Four Forged-Iron Miner's Lanterns (all flush-attached `emissive_glow` cores!)
  clampBox(g, sc(43), sc(34), PORCH_Z1, sc(45), sc(35), PORCH_Z1 + 4, P.ironDarkPaint, 'metal');
  addMinerLantern(g, sc(44), sc(34), PORCH_Z1 + 4, P);
  clampBox(g, sc(75), sc(34), PORCH_Z1, sc(77), sc(35), PORCH_Z1 + 4, P.ironDarkPaint, 'metal');
  addMinerLantern(g, sc(76), sc(34), PORCH_Z1 + 4, P);
  clampBox(g, A - 6, sc(36), sc(22), A - 1, sc(37), sc(23), P.ironDarkPaint, 'metal');
  addMinerLantern(g, A - 6, sc(36), sc(22), P);
  clampBox(g, MID_X - 1, sc(38), C - 6, MID_X + 1, sc(39), C - 1, P.ironDarkPaint, 'metal');
  addMinerLantern(g, MID_X, sc(38), C - 6, P);

  // 8. Walkable Furnished Rear Ironclad Ore Vault Interior
  // Reinforced rear ore-crate racks
  g.box(sc(22), GRADE + 1, sc(18), sc(98), sc(32), sc(22), P.oakDark);
  for (let sy = GRADE + 8; sy <= sc(28); sy += 9) {
    g.clearBox(sc(24), sy - 5, sc(20), sc(96), sy - 1, sc(23));
    g.box(sc(23), sy, sc(19), sc(97), sy, sc(23), P.oakWarm);
    for (let sx = sc(26); sx <= sc(92); sx += 10) {
      const oreColor = Math.floor(sx / 10) % 3 === 0 ? P.chalcopyrite : Math.floor(sx / 10) % 3 === 1 ? P.copperBrightPaint : P.whetstone;
      clampBox(g, sx, sy - 5, sc(20), sx + 4, sy - 2, sc(22), oreColor);
    }
  }

  // East interior assay ledger & crucible desk with warm miner's lamp
  clampBox(g, sc(72), GRADE + 1, sc(34), sc(74), GRADE + 13, sc(44), P.oakDark);
  clampBox(g, sc(92), GRADE + 1, sc(34), sc(94), GRADE + 13, sc(44), P.oakDark);
  clampBox(g, sc(71), GRADE + 14, sc(33), sc(95), GRADE + 15, sc(45), P.oakPlank);
  clampBox(g, sc(78), GRADE + 16, sc(37), sc(85), GRADE + 16, sc(41), P.parchment);
  clampBox(g, sc(89), GRADE + 16, sc(37), sc(90), GRADE + 18, sc(38), P.lanternGlow, 'emissive_glow');

  // West interior heavy ironclad ore strongbox
  clampBox(g, sc(22), GRADE + 1, sc(36), sc(34), GRADE + 12, sc(48), P.ironStrap, 'metal');
  clampBox(g, sc(22), GRADE + 12, sc(36), sc(34), GRADE + 13, sc(48), P.ironDarkPaint, 'metal');
  clampBox(g, sc(34), GRADE + 6, sc(41), sc(34), GRADE + 9, sc(43), P.brassMidPaint, 'metal');

  // Interior exposed heavy oak ceiling joists at y = PLATE - 3
  for (let x = A + 12; x <= B - 12; x += 18) {
    clampBox(g, x, PLATE - 3, C + 5, x + 2, PLATE - 1, D_WALL - 5, P.oakDark);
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
    { id: 'front_arcade_valance_w', x: sc(31), y: ARCADE_Y, z: PORCH_Z1 + 5, w: 1.5, h: 0.5, rotY: 0, tint: P.guildOchre, phase: 0.0 },
    { id: 'front_arcade_valance_e', x: sc(89), y: ARCADE_Y, z: PORCH_Z1 + 5, w: 1.5, h: 0.5, rotY: 0, tint: P.guildSlate, phase: 0.8 },
    { id: 'west_copperanvil_banner', x: A - 2, y: sc(42), z: sc(48), w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.guildOchre, phase: 1.6 },
    { id: 'east_copperanvil_banner', x: B + 2, y: sc(42), z: sc(48), w: 0.65, h: 1.65, rotY: Math.PI * 0.5, tint: P.guildSlate, phase: 2.4 },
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
  

  // 10. Build 3 Real Separable Kinetic Sub-Meshes (scaled to 0.0625m, localMinY === 0)
  // (a) Operable riveted iron-and-oak ore vault door (`actuator` + `travel: 'rotate'`)
  const doorGrid = new VoxelCraftGrid(28, 41, 3, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 27, 40, 2, P.oakDark);
  doorGrid.box(3, 3, 0, 24, 37, 2, P.oakWarm);
  doorGrid.box(0, 0, 0, 27, 4, 2, P.ironDarkPaint);
  doorGrid.box(0, 18, 0, 27, 22, 2, P.ironDarkPaint);
  doorGrid.box(0, 36, 0, 27, 40, 2, P.ironDarkPaint);
  doorGrid.box(22, 16, 2, 24, 19, 2, P.brassMidPaint);
  const doorPivot = Object.freeze([toX(DOOR_X0), toY(GRADE + 1), toZ(D_WALL - 1)]);

  // (b) Swinging brass anvil-and-scale assay shop sign (`oscillate`)
  const signGrid = new VoxelCraftGrid(15, 13, 3, { voxelSizeMeters: VS });
  signGrid.box(3, 10, 1, 3, 12, 1, P.ironDarkPaint);
  signGrid.box(11, 10, 1, 11, 12, 1, P.ironDarkPaint);
  signGrid.box(0, 0, 0, 14, 9, 2, P.ironDarkPaint);
  signGrid.box(1, 1, 0, 13, 8, 2, P.guildSlate);
  signGrid.box(4, 3, 0, 10, 6, 2, P.brassMidPaint);
  signGrid.box(5, 4, 0, 9, 5, 2, P.copperBrightPaint);
  const signPivot = Object.freeze([toX(sc(80)), toY(sc(24)), toZ(PORCH_Z1 + 4)]);

  // (c) Dwarven pickaxe-and-anvil bronze ridge weathervane (`wind`)
  const vaneGrid = new VoxelCraftGrid(15, 13, 5, { voxelSizeMeters: VS });
  vaneGrid.box(6, 0, 1, 8, 12, 3, P.ironDarkPaint);
  vaneGrid.box(0, 6, 1, 14, 8, 3, P.brassMidPaint);
  vaneGrid.box(0, 5, 1, 3, 10, 3, P.copperBrightPaint);
  vaneGrid.box(11, 5, 1, 14, 10, 3, P.copperBrightPaint);
  const vanePivot = Object.freeze([toX(MID_X), toY(RIDGE_Y + 5), toZ(midRoofZ)]);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.625,6.5,7.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.45,"hz":2.95,"floorY":0,"ceiling":5.525}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
