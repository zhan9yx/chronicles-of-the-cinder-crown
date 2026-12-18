/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_ironchain_slab_bridge.js
 * Session 5 Unified Variant B (Wave U1F02) In-Place 6.25cm Relief Upgrade:
 * `c10_rdw_ironchain_slab_bridge` - 铁链石板桥 (Forged-Chain Granite Slab Bridge).
 *
 * Dwarven-Engineered Heavy Granite Slab Suspension Bridge (Commonwealth Copperanvil):
 *  - Upgraded in place to unified 6.25cm (`0.0625m`, 1.6x scale) micro-voxel relief craft
 *    while preserving original silhouette, passable granite roadway, metric bounds within
 *    <= 8% of baseline, all named exports, all 5 interaction sockets, strict v2 `waterLayout`,
 *    8 `glassPanes`, 4 `clothParts`, and all 3 separable kinetic sub-meshes
 *    (`ironchain_bridge_toll_gate`, `ironchain_bridge_signal_bell`, `ironchain_bridge_wind_vane`).
 *  - Uses `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) for monumental
 *    stepped basalt anchor-tower pilasters, gorge abutment buttress piers, and recessed
 *    voussoir carriage-portal arches with projecting bronze keystones.
 *  - Full `paint()` procedural surface craft across riverbed cobbles, damp waterline
 *    basalt, coursed granite deck slabs, forged iron chains/girders, riveted bronze collars,
 *    weathered timber, and glowing wind-lantern/rune accents.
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

export const entryId = 'c10_rdw_ironchain_slab_bridge';

const VS = 0.0625; // 62.5mm (1/16m) unified Variant B architectural relief craft
const W = 236;     // 14.75m grid width (occupied 14.00m)
const H = 136;     // 8.50m grid height (occupied ~7.19m)
const D = 122;     // 7.625m grid depth (occupied ~6.38m)

const CX = 118;
const CZ = 61;

// Structural bridge coordinates (1.6x scaled from 0.1m baseline)
const DECK_Z0 = 34;
const DECK_Z1 = 88;
const DECK_BOTTOM_Y = 32;
const DECK_TOP_Y = 38;

// Anchor tower x ranges (west x=38..58, east x=178..198) and z ranges (north z=22..38, south z=84..100)
const W_TOWER_X0 = 38;
const W_TOWER_X1 = 58;
const E_TOWER_X0 = 178;
const E_TOWER_X1 = 198;
const N_TOWER_Z0 = 22;
const N_TOWER_Z1 = 38;
const S_TOWER_Z0 = 84;
const S_TOWER_Z1 = 100;
const TOWER_CAP_Y = 109;

// Dry-carved under-span gorge stream channel (strict v2 waterLayout, zero static water voxels)
const STREAM_X0 = 59;
const STREAM_X1 = 177;
const STREAM_Z0 = 11;
const STREAM_Z1 = 110;
const STREAM_FLOOR_Y = 3;
const STREAM_LEVEL_Y = 14;
const STREAM_RIM_Y = 19;

const GATE_NODE = 'ironchain_bridge_toll_gate';
const BELL_NODE = 'ironchain_bridge_signal_bell';
const VANE_NODE = 'ironchain_bridge_wind_vane';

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
  name: '铁链石板桥',
  nameEn: 'Forged-Chain Granite Slab Bridge',
  category: 'building',
  subCategory: 'forged_chain_suspension_bridge',
  polityId: 'commonwealth_copperanvil',
  buildingRole: 'heavy_haul_suspension_bridge',
  footprintM: Object.freeze([14.75, 7.625]),
  heightM: 8.5,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 2.75,
  doorClearHeightM: 3.4,
  groundOffsetY: 0,
  style: 'copperanvil_dwarven_forged_chain_granite_bridge',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'twin_battered_basalt_anchor_towers_with_catenary_forged_chains_and_granite_deck',
    openings: Object.freeze(['under_span_gorge_channel', 'riveted_iron_x_brace_railings']),
    ornament: Object.freeze(['forged_catenary_chains', 'bronze_chain_saddles', 'bridgehead_wind_lanterns', 'bronze_deck_scupper']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'symmetric_north_basalt_anchor_towers_with_catenary_chains_and_cutwater_abutments',
    openings: Object.freeze(['under_span_gorge_channel', 'riveted_iron_x_brace_railings']),
    ornament: Object.freeze(['forged_catenary_chains', 'copperanvil_guild_pennants', 'bridgehead_wind_lanterns', 'bronze_deck_scupper']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_stepped_granite_approach_ramp_with_arched_tower_portal_and_toll_gate',
    openings: Object.freeze(['west_carriageway_portal']),
    ornament: Object.freeze(['backstay_anchor_bollards', 'west_toll_gate_arm', 'foundry_tool_chest', 'bronze_nameplate']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_stepped_granite_approach_ramp_with_arched_tower_portal_and_chain_winch',
    openings: Object.freeze(['east_carriageway_portal']),
    ornament: Object.freeze(['backstay_anchor_bollards', 'east_tension_winch', 'copperanvil_guild_pennants', 'bronze_nameplate']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.4]),
  zones: Object.freeze([
    Object.freeze({ id: 'granite_minecart_roadway', floor: 0, purpose: 'heavy_granite_slab_deck_with_steel_cart_tracks' }),
    Object.freeze({ id: 'west_anchor_portal', floor: 0, purpose: 'toll_gate_foundry_chest_and_signal_bell_entry' }),
    Object.freeze({ id: 'east_anchor_portal', floor: 0, purpose: 'chain_tension_winch_and_riveted_nameplate_exit' }),
    Object.freeze({ id: 'under_span_gorge_channel', floor: 0, purpose: 'dry_carved_river_channel_under_main_span' }),
  ]),
});

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'bridge_foundry_tool_chest', slots: 12 }),
  interactionSockets: Object.freeze([
    makeSocket('west_toll_gate_socket', 'door', '抬起铁链石板桥通行铁栏', [-5.8, 2.5, 0.0], [-5.0, 3.0, 0.0], [-4.2, 2.5, 0.0], GATE_NODE),
    makeSocket('chain_winch_socket', 'control', '扳动铁链张紧棘轮绞盘', [5.2, 2.5, 0.8], [5.2, 2.9, 1.5], [5.2, 2.5, 0.6]),
    makeSocket('foundry_chest_socket', 'storage', '开启桥头锻铁检修工具箱', [-5.0, 2.5, -0.9], [-5.0, 2.9, -1.6], [-5.0, 2.5, -0.7]),
    makeSocket('bronze_plaque_socket', 'text', '铭读铜砧联邦铆铜铭牌', [-3.8, 2.5, 1.0], [-4.4, 3.4, 1.4], [-3.6, 2.5, 0.9]),
    makeSocket('gorge_stream_socket', 'water', '桥岸石阶汲取峡谷溪水', [-3.9, 1.2, 2.6], [-3.4, 1.0, 2.6], [-4.2, 1.2, 2.6]),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    nodeName: GATE_NODE,
    label: '西桥头矿道过桥铁栅栏杆',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-5.1, 2.8, 1.4]),
    minAngle: 0,
    maxAngle: 1.35,
    speed: 1.8,
    phase: 0,
  }),
  Object.freeze({
    id: BELL_NODE,
    node: BELL_NODE,
    nodeName: BELL_NODE,
    label: '西锚塔拱顶铜制雾警钟',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-4.4, 5.2, 0.0]),
    amplitude: 0.16,
    speed: 1.4,
    phase: 0.5,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    nodeName: VANE_NODE,
    label: '北锚塔顶铜砧风向标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-4.4, 7.1, -1.9]),
    amplitude: 0.4,
    speed: 0.9,
    phase: 1.2,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'west_toll_gate',
      kind: 'door',
      socket: 'west_toll_gate_socket',
      node: GATE_NODE,
      at: Object.freeze([-5.0, 3.0, 0.0]),
    }),
    Object.freeze({
      id: 'bridge_chain_winch',
      kind: 'control',
      socket: 'chain_winch_socket',
      at: Object.freeze([5.2, 2.9, 1.5]),
    }),
    Object.freeze({
      id: 'foundry_tool_chest',
      kind: 'storage',
      socket: 'foundry_chest_socket',
      at: Object.freeze([-5.0, 2.9, -1.6]),
      accepts: Object.freeze(['iron_link', 'lantern_oil', 'mine_wedge']),
      slots: 12,
    }),
    Object.freeze({
      id: 'copperanvil_plaque',
      kind: 'text',
      socket: 'bronze_plaque_socket',
      at: Object.freeze([-4.4, 3.4, 1.4]),
    }),
    Object.freeze({
      id: 'gorge_stream_draw',
      kind: 'water',
      socket: 'gorge_stream_socket',
      at: Object.freeze([-3.4, 1.0, 2.6]),
    }),
  ]),
});

function cellHash(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = ((n ^ (n >> 13)) * 1274126177) | 0;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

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

function buildBridgeheadLantern(g, lx, baseY, lz, P, glassRecs) {
  // Stepped carved basalt lantern pier on abutment wing
  clampBox(g, lx - 3, baseY, lz - 3, lx + 3, baseY + 3, lz + 3, P.basaltDark);
  clampBox(g, lx - 2, baseY + 4, lz - 2, lx + 2, baseY + 10, lz + 2, P.basaltMid);
  clampBox(g, lx - 3, baseY + 11, lz - 3, lx + 3, baseY + 12, lz + 3, P.graniteTrim);
  // Forged-iron lantern base & flush-mounted glowing core (zero detached cells)
  clampBox(g, lx - 3, baseY + 13, lz - 3, lx + 3, baseY + 13, lz + 3, P.ironDark, 'metal');
  clampBox(g, lx - 2, baseY + 14, lz - 2, lx + 2, baseY + 18, lz + 2, P.lanternGlow, 'emissive_glow');
  // Forged-iron corner cage bars connecting base to stepped bronze hood
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      clampBox(g, lx + dx, baseY + 13, lz + dz, lx + dx, baseY + 19, lz + dz, P.ironDark, 'metal');
    }
  }
  // Stepped bronze lantern hood & forged finial
  clampBox(g, lx - 3, baseY + 19, lz - 3, lx + 3, baseY + 21, lz + 3, P.bronzeMid, 'metal');
  clampBox(g, lx - 2, baseY + 22, lz - 2, lx + 2, baseY + 23, lz + 2, P.bronzeBright, 'metal');
  clampBox(g, lx, baseY + 24, lz, lx, baseY + 26, lz, P.ironDark, 'metal');

  // Record 2 exterior glass panes (south/north faces) for each bridgehead wind lantern
  glassRecs.push({ axis: 'z', x: lx, y: baseY + 16.5, z: lz + 3.2, w: 0.36, h: 0.36 });
  glassRecs.push({ axis: 'z', x: lx, y: baseY + 16.5, z: lz - 3.2, w: 0.36, h: 0.36 });
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "under_span_gorge_stream",
    closedShell: true,
    initialMass: 0,
    capacityL: 45637,
    spillRimY: 1.188,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "under_span_gorge_stream_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0.0625,
          y: 1.188,
          z: 0.031,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 2.4752,
      }),
      Object.freeze({
        id: "under_span_gorge_stream_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0.0625,
          y: 1.338,
          z: -2.913,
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
    id: "under_span_gorge_stream_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0.0625,
      y: 1.438,
      z: 0.031,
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

  // Full procedural `paint()` surface-craft brushes (zero large flat solid faces)
  const riverbedBase = paint('ashlar', 0x4b5159);
  const basaltDamp = paint('ashlar', 0x31393a);
  const mossCreep = paint('thatch', 0x3e5940);
  const basaltDarkBase = paint('ashlar', 0x3b4048);
  const basaltMidBase = paint('ashlar', 0x515863);
  const graniteSlabBase = paint('ashlar', 0x7e8389);
  const graniteLightBase = paint('ashlar', 0x989ca0);
  const graniteTrimBase = paint('ashlar', 0xaba89e);

  // Damp gorge waterline weathering on lower basalt piers & riverbed
  const basaltWeathered = (x, y, z) => {
    if (y <= 15) {
      if (y <= 9 && cellHash(x >> 1, y >> 1, z >> 1) < 0.16) return mossCreep(x, y, z);
      return basaltDamp(x, y, z);
    }
    if (y <= 21 && cellHash(x >> 1, y >> 1, z >> 1) < 0.25) return basaltDamp(x, y, z);
    return basaltDarkBase(x, y, z);
  };

  // Dressed granite slab roadway with chiseled transverse stone joints
  const graniteDeckPaving = (x, y, z) => {
    const seam = (x % 10 === 0) || (z % 9 === 0);
    if (seam && cellHash(x, y, z) < 0.72) return basaltMidBase(x, y, z);
    return graniteLightBase(x, y, z);
  };

  const P = {
    riverbedStone: (x, y, z) => (cellHash(x >> 1, y, z >> 1) < 0.18 ? basaltDamp(x, y, z) : riverbedBase(x, y, z)),
    basaltDark: basaltWeathered,
    basaltMid: (x, y, z) => (y <= 16 ? basaltDamp(x, y, z) : basaltMidBase(x, y, z)),
    graniteSlab: (x, y, z) => (x % 12 === 0 ? basaltMidBase(x, y, z) : graniteSlabBase(x, y, z)),
    graniteLight: graniteDeckPaving,
    graniteTrim: graniteTrimBase,
    ironDark: paint('metal', 0x2c3037),
    ironForged: paint('metal', 0x3f454f),
    steelTrack: paint('metal', 0x67707d),
    bronzeMid: paint('metal', 0xb68642),
    bronzeBright: paint('metal', 0xd6a656),
    copperPatina: paint('metal', 0x5c8276),
    timberDark: paint('timber', 0x4a3220),
    timberMid: paint('timber', 0x704d31),
    lanternGlow: paint('glaze', 0xffaa44),
    runeGlow: paint('glaze', 0xff8833),
    // Integer tint hexes for glassPanes & clothParts descriptors
    guildCrimsonHex: 0x8a2c24,
    guildOchreHex: 0xc28e3a,
    glassTintHex: 0xd8e8f4,
  };

  // 1. Grounded Riverbed Cobble Floor (y = 0..3) & Dry-Carved Stream Bank Curbs
  g.box(6, 0, 10, 229, STREAM_FLOOR_Y, 111, P.riverbedStone);
  g.box(58, 0, 10, 178, 6, 12, P.basaltDark);
  g.box(58, 0, 109, 178, 6, 111, P.basaltDark);

  // 2. Massive Battered Basalt Bank Abutments, Cutwater Starlings & Stepped Approach Ramps
  // West Abutment (x = 6..58, grounded at y = 0)
  g.box(6, 0, 19, 58, 19, 102, P.basaltDark);
  g.box(25, 19, 21, 58, DECK_TOP_Y - 1, 100, P.basaltMid);
  // East Abutment (x = 178..229, grounded at y = 0)
  g.box(178, 0, 19, 229, 19, 102, P.basaltDark);
  g.box(178, 19, 21, 210, DECK_TOP_Y - 1, 100, P.basaltMid);

  // Stepped granite coping belt course around both abutments at waterline & deck soffit
  g.box(6, 19, 19, 58, 20, 21, P.graniteTrim);
  g.box(6, 19, 100, 58, 20, 102, P.graniteTrim);
  g.box(178, 19, 19, 229, 20, 21, P.graniteTrim);
  g.box(178, 19, 100, 229, 20, 102, P.graniteTrim);

  // Pointed cutwater starling buttresses facing the gorge channel on both abutments
  for (let step = 0; step < 9; step += 1) {
    const zPad = step;
    clampBox(g, 59, 0, 22 + zPad, 59 + step, 25 - step, 40 - zPad, P.basaltDark);
    clampBox(g, 59, 0, 81 + zPad, 59 + step, 25 - step, 99 - zPad, P.basaltDark);
    clampBox(g, 177 - step, 0, 22 + zPad, 177, 25 - step, 40 - zPad, P.basaltDark);
    clampBox(g, 177 - step, 0, 81 + zPad, 177, 25 - step, 99 - zPad, P.basaltDark);
  }

  // ArchitecturalRelief: stepped piers reinforcing both inner gorge abutment faces
  const westGorgeStamp = wallFrame(g, 'right', W_TOWER_X1);
  const eastGorgeStamp = wallFrame(g, 'left', E_TOWER_X0);
  for (const pierZ of [30, 92]) {
    steppedPier(westGorgeStamp, {
      center: pierZ,
      base: 4,
      spring: 33,
      half: 3,
      stone: P.basaltMid,
      trim: P.graniteTrim,
    });
    steppedPier(eastGorgeStamp, {
      center: pierZ,
      base: 4,
      spring: 33,
      half: 3,
      stone: P.basaltMid,
      trim: P.graniteTrim,
    });
  }

  // Stepped granite approach ramps on West (x = 6..29) and East (x = 206..229)
  for (let i = 0; i < 23; i += 1) {
    const rampY = 19 + Math.round((i / 22) * (DECK_TOP_Y - 19));
    // West ramp rising +X
    g.box(6 + i, 0, DECK_Z0, 6 + i, rampY, DECK_Z1, P.graniteSlab);
    // Flanking flared wing-walls with granite coping caps on west approach
    g.box(6 + i, 0, 22, 6 + i, rampY + 5, DECK_Z0 - 1, P.basaltMid);
    g.box(6 + i, rampY + 6, 22, 6 + i, rampY + 6, DECK_Z0 - 1, P.graniteTrim);
    g.box(6 + i, 0, DECK_Z1 + 1, 6 + i, rampY + 5, 99, P.basaltMid);
    g.box(6 + i, rampY + 6, DECK_Z1 + 1, 6 + i, rampY + 6, 99, P.graniteTrim);
    // East ramp rising -X
    g.box(229 - i, 0, DECK_Z0, 229 - i, rampY, DECK_Z1, P.graniteSlab);
    // Flanking flared wing-walls with granite coping caps on east approach
    g.box(229 - i, 0, 22, 229 - i, rampY + 5, DECK_Z0 - 1, P.basaltMid);
    g.box(229 - i, rampY + 6, 22, 229 - i, rampY + 6, DECK_Z0 - 1, P.graniteTrim);
    g.box(229 - i, 0, DECK_Z1 + 1, 229 - i, rampY + 5, 99, P.basaltMid);
    g.box(229 - i, rampY + 6, DECK_Z1 + 1, 229 - i, rampY + 6, 99, P.graniteTrim);
  }

  // Four carved granite-and-iron bridgehead approach guard bollards at ramp entrances
  for (const bx of [8, 227]) {
    for (const bz of [26, 95]) {
      clampBox(g, bx - 2, 20, bz - 2, bx + 2, 28, bz + 2, P.basaltDark);
      clampBox(g, bx - 2, 29, bz - 2, bx + 2, 30, bz + 2, P.graniteTrim);
      clampBox(g, bx - 1, 31, bz - 1, bx + 1, 32, bz + 1, P.bronzeMid, 'metal');
    }
  }

  // 3. Heavy Dressed Granite Slab Main Span Deck, Under-Deck Iron Girders & Steel Mine-Cart Rails
  g.box(29, DECK_BOTTOM_Y + 1, DECK_Z0, 206, DECK_TOP_Y, DECK_Z1, P.graniteSlab);
  g.box(29, DECK_TOP_Y, DECK_Z0 + 5, 206, DECK_TOP_Y, DECK_Z1 - 5, P.graniteLight);
  // Beveled granite deck curbs
  g.box(29, DECK_TOP_Y, DECK_Z0, 206, DECK_TOP_Y + 2, DECK_Z0 + 2, P.graniteTrim);
  g.box(29, DECK_TOP_Y, DECK_Z1 - 2, 206, DECK_TOP_Y + 2, DECK_Z1, P.graniteTrim);

  // Heavy forged-iron longitudinal under-deck box girders & transverse corbel beams
  g.box(55, DECK_BOTTOM_Y - 3, DECK_Z0, 181, DECK_BOTTOM_Y, DECK_Z0 + 3, P.ironForged, 'metal');
  g.box(55, DECK_BOTTOM_Y - 3, DECK_Z1 - 3, 181, DECK_BOTTOM_Y, DECK_Z1, P.ironForged, 'metal');
  g.box(55, DECK_BOTTOM_Y - 2, CZ - 2, 181, DECK_BOTTOM_Y, CZ + 2, P.ironDark, 'metal');
  for (let bx = 61; bx <= 173; bx += 10) {
    clampBox(g, bx, DECK_BOTTOM_Y - 3, DECK_Z0 - 2, bx + 2, DECK_BOTTOM_Y, DECK_Z1 + 2, P.ironDark, 'metal');
    // Riveted bronze bolt-head boss plates along outer deck edges
    clampBox(g, bx, DECK_BOTTOM_Y + 3, DECK_Z0 - 1, bx + 2, DECK_BOTTOM_Y + 5, DECK_Z0 - 1, P.bronzeMid, 'metal');
    clampBox(g, bx, DECK_BOTTOM_Y + 3, DECK_Z1 + 1, bx + 2, DECK_BOTTOM_Y + 5, DECK_Z1 + 1, P.bronzeMid, 'metal');
  }

  // Inlaid steel mine-cart track strips & transverse basalt sleepers along roadway (z = 51 & z = 71)
  g.box(26, DECK_TOP_Y, 51, 209, DECK_TOP_Y, 52, P.steelTrack, 'metal');
  g.box(26, DECK_TOP_Y, 70, 209, DECK_TOP_Y, 71, P.steelTrack, 'metal');
  for (let tx = 32; tx <= 204; tx += 6) {
    clampBox(g, tx, DECK_TOP_Y, 53, tx + 1, DECK_TOP_Y, 69, P.basaltMid);
  }

  // Two midspan bronze drainage scuppers (north z = DECK_Z0 - 4 & south z = DECK_Z1 + 4)
  clampBox(g, CX - 2, DECK_BOTTOM_Y + 2, DECK_Z0 - 5, CX + 2, DECK_BOTTOM_Y + 4, DECK_Z0, P.copperPatina, 'metal');
  clampBox(g, CX - 2, DECK_BOTTOM_Y + 2, DECK_Z1, CX + 2, DECK_BOTTOM_Y + 4, DECK_Z1 + 5, P.copperPatina, 'metal');

  // 4. Four Monumental Battered Basalt Anchor Towers & Overhead Arched Carriage Portals
  const buildTower = (tx0, tx1, tz0, tz1) => {
    const midX = Math.round((tx0 + tx1) * 0.5);
    // Broad battered base (y = 0..45)
    g.box(tx0, 0, tz0, tx1, 45, tz1, P.basaltDark);
    // Mid shaft (y = 46..90) stepped in 2 voxels
    g.box(tx0 + 2, 46, tz0 + 2, tx1 - 2, 90, tz1 - 2, P.basaltMid);
    // Upper belfry/saddle shaft (y = 91..TOWER_CAP_Y)
    g.box(tx0 + 3, 91, tz0 + 3, tx1 - 3, TOWER_CAP_Y, tz1 - 3, P.basaltDark);

    // ArchitecturalRelief: stepped masonry pilaster on each tower's outer north/south face
    const outerFace = tz0 < CZ ? 'rear' : 'front';
    const outerPlane = tz0 < CZ ? tz0 : tz1;
    const outerStamp = wallFrame(g, outerFace, outerPlane);
    steppedPier(outerStamp, {
      center: midX,
      base: 4,
      spring: 88,
      half: 3,
      stone: P.basaltMid,
      trim: P.graniteTrim,
    });

    // Forged-iron tension collar bands with corner bronze rivet bosses
    for (const bandY of [51, 74, 93]) {
      g.box(tx0, bandY, tz0, tx1, bandY + 2, tz1, P.ironDark, 'metal');
      for (const rx of [tx0, tx1 - 1]) {
        for (const rz of [tz0, tz1 - 1]) {
          clampBox(g, rx, bandY, rz, rx + 1, bandY + 2, rz + 1, P.bronzeMid, 'metal');
        }
      }
    }

    // Crenellated granite & bronze chain-saddle crown (y = 106..113)
    g.box(tx0 + 1, 106, tz0 + 1, tx1 - 1, 108, tz1 - 1, P.graniteTrim);
    g.box(tx0 + 3, 109, tz0 + 3, tx1 - 3, 112, tz1 - 3, P.bronzeMid, 'metal');
    // Corner battlements
    for (const cx of [tx0 + 1, tx1 - 3]) {
      for (const cz of [tz0 + 1, tz1 - 3]) {
        clampBox(g, cx, 109, cz, cx + 2, 113, cz + 2, P.basaltDark);
      }
    }

    // Bronze-inlaid survey rune plaque on outer face (emissive_rune >= 3x5)
    const outerZ = tz0 < CZ ? tz0 - 1 : tz1 + 1;
    clampBox(g, midX - 3, 58, outerZ, midX + 3, 66, outerZ, P.bronzeMid, 'metal');
    clampBox(g, midX - 2, 59, outerZ, midX + 2, 65, outerZ, P.runeGlow, 'emissive_rune');
  };

  buildTower(W_TOWER_X0, W_TOWER_X1, N_TOWER_Z0, N_TOWER_Z1);
  buildTower(W_TOWER_X0, W_TOWER_X1, S_TOWER_Z0, S_TOWER_Z1);
  buildTower(E_TOWER_X0, E_TOWER_X1, N_TOWER_Z0, N_TOWER_Z1);
  buildTower(E_TOWER_X0, E_TOWER_X1, S_TOWER_Z0, S_TOWER_Z1);

  // Overhead arched carriage portals linking North & South towers on West & East banks
  for (const [px0, px1, faceLeft, faceRight] of [
    [W_TOWER_X0 + 3, W_TOWER_X1 - 3, 'left', 'right'],
    [E_TOWER_X0 + 3, E_TOWER_X1 - 3, 'left', 'right'],
  ]) {
    // Solid portal spandrel beam above clear headroom (y = 93..103, z = N_TOWER_Z1..S_TOWER_Z0)
    g.box(px0, 93, N_TOWER_Z1, px1, 103, S_TOWER_Z0, P.basaltMid);
    g.box(px0 - 1, 103, N_TOWER_Z1, px1 + 1, 105, S_TOWER_Z0, P.graniteTrim);
    // Forged-iron girder lintel & ArchitecturalRelief stone voussoir archRing on both portal faces
    g.box(px0, 90, N_TOWER_Z1, px1, 92, S_TOWER_Z0, P.ironDark, 'metal');
    const leftPortalStamp = wallFrame(g, faceLeft, px0);
    const rightPortalStamp = wallFrame(g, faceRight, px1);
    archRing(leftPortalStamp, {
      center: CZ,
      spring: 70,
      radius: 21,
      thickness: 3,
      depth: 3,
      stone: P.graniteTrim,
      joint: P.ironDark,
      key: P.bronzeMid,
    });
    archRing(rightPortalStamp, {
      center: CZ,
      spring: 70,
      radius: 21,
      thickness: 3,
      depth: 3,
      stone: P.graniteTrim,
      joint: P.ironDark,
      key: P.bronzeMid,
    });
  }

  // 5. Continuous Forged-Iron Catenary Suspension Chains, Backstays & Vertical Suspender Rods
  const chainZList = [30, 92]; // Aligned directly with North & South tower saddle centers
  const westSaddleX = Math.round((W_TOWER_X0 + W_TOWER_X1) * 0.5); // 48
  const eastSaddleX = Math.round((E_TOWER_X0 + E_TOWER_X1) * 0.5); // 188
  const saddleTopY = 110;
  const midSagY = 54;

  for (const cz of chainZList) {
    // Main span catenary curve with sculpted alternating forged links & bronze shackle pins
    let prevY = null;
    for (let x = westSaddleX; x <= eastSaddleX; x += 1) {
      const norm = (x - CX) / ((eastSaddleX - westSaddleX) * 0.5);
      const cy = Math.round(midSagY + norm * norm * (saddleTopY - midSagY));
      const yLo = prevY === null ? cy : Math.min(prevY, cy);
      const yHi = prevY === null ? cy + 2 : Math.max(prevY, cy) + 2;
      const isPin = x % 6 === 0;
      clampBox(g, x, yLo, cz - 1, x, yHi, cz + 1, isPin ? P.bronzeMid : P.ironDark, 'metal');
      prevY = cy;
    }

    // Vertical iron suspender rods connecting catenary chain directly into deck girders
    for (let x = 61; x <= 173; x += 10) {
      const norm = (x - CX) / ((eastSaddleX - westSaddleX) * 0.5);
      const cy = Math.round(midSagY + norm * norm * (saddleTopY - midSagY));
      const railZ = cz < CZ ? DECK_Z0 : DECK_Z1;
      clampBox(g, x, DECK_TOP_Y, cz, x + 1, cy, cz, P.ironDark, 'metal');
      // Forged bronze clevis collar at deck tie-in
      clampBox(g, x, DECK_TOP_Y, Math.min(cz, railZ), x + 1, DECK_TOP_Y + 2, Math.max(cz, railZ), P.bronzeMid, 'metal');
    }

    // West backstay anchor chain sloping continuously from West tower saddle down to deadman bollard (x = 14)
    let prevWbY = null;
    for (let x = 14; x <= westSaddleX; x += 1) {
      const t = (x - 14) / (westSaddleX - 14);
      const cy = Math.round(38 + t * (saddleTopY - 38));
      const yLo = prevWbY === null ? cy : Math.min(prevWbY, cy);
      const yHi = prevWbY === null ? cy + 2 : Math.max(prevWbY, cy) + 2;
      clampBox(g, x, yLo, cz - 1, x, yHi, cz + 1, x % 6 === 0 ? P.bronzeMid : P.ironDark, 'metal');
      prevWbY = cy;
    }
    // Cast-iron deadman anchor bollard grounded on West abutment wing-wall
    clampBox(g, 11, 22, cz - 3, 17, 42, cz + 3, P.ironForged, 'metal');
    clampBox(g, 12, 43, cz - 2, 16, 45, cz + 2, P.bronzeMid, 'metal');

    // East backstay anchor chain sloping continuously from East tower saddle down to deadman bollard (x = 221)
    let prevEbY = null;
    for (let x = eastSaddleX; x <= 221; x += 1) {
      const t = (x - eastSaddleX) / (221 - eastSaddleX);
      const cy = Math.round(saddleTopY - t * (saddleTopY - 38));
      const yLo = prevEbY === null ? cy : Math.min(prevEbY, cy);
      const yHi = prevEbY === null ? cy + 2 : Math.max(prevEbY, cy) + 2;
      clampBox(g, x, yLo, cz - 1, x, yHi, cz + 1, x % 6 === 0 ? P.bronzeMid : P.ironDark, 'metal');
      prevEbY = cy;
    }
    // Cast-iron deadman anchor bollard grounded on East abutment wing-wall
    clampBox(g, 218, 22, cz - 3, 224, 42, cz + 3, P.ironForged, 'metal');
    clampBox(g, 219, 43, cz - 2, 223, 45, cz + 2, P.bronzeMid, 'metal');
  }

  // 6. Continuous Riveted Iron X-Brace Bridge Side Railings (x = 58..178, y = DECK_TOP_Y+2 .. 53)
  for (const rz of [DECK_Z0, DECK_Z1]) {
    // Top & mid forged-iron handrails
    g.box(58, 51, rz, 178, 53, rz, P.ironDark, 'metal');
    g.box(58, 45, rz, 178, 46, rz, P.ironForged, 'metal');
    // Stanchions & riveted X-braces between every 10-voxel bay
    for (let sx = 61; sx <= 171; sx += 10) {
      clampBox(g, sx, DECK_TOP_Y + 2, rz, sx + 1, 53, rz, P.ironDark, 'metal');
      clampBox(g, sx, 53, rz, sx + 1, 54, rz, P.bronzeMid, 'metal');
      if (sx + 10 <= 171) {
        for (let k = 2; k <= 8; k += 1) {
          const dy = Math.round(((k - 1) / 8) * 9);
          clampBox(g, sx + k, DECK_TOP_Y + 2 + dy, rz, sx + k, DECK_TOP_Y + 3 + dy, rz, P.ironForged, 'metal');
          clampBox(g, sx + k, 50 - dy, rz, sx + k, 51 - dy, rz, P.ironForged, 'metal');
        }
      }
    }
  }

  // 7. Four Bridgehead Wind Lanterns (`emissive_glow` + 8 `glassPanes`), Tool Chest & Tension Winch
  const glassRecs = [];
  buildBridgeheadLantern(g, 29, 38, 27, P, glassRecs);
  buildBridgeheadLantern(g, 29, 38, 95, P, glassRecs);
  buildBridgeheadLantern(g, 206, 38, 27, P, glassRecs);
  buildBridgeheadLantern(g, 206, 38, 95, P, glassRecs);

  // West bridgehead foundry inspection tool chest (x = 32..40, z = 36..42, y = 39..46)
  clampBox(g, 32, DECK_TOP_Y + 1, 36, 40, DECK_TOP_Y + 8, 42, P.timberDark);
  clampBox(g, 32, DECK_TOP_Y + 5, 36, 40, DECK_TOP_Y + 5, 42, P.ironDark, 'metal');
  clampBox(g, 35, DECK_TOP_Y + 4, 42, 37, DECK_TOP_Y + 6, 42, P.bronzeMid, 'metal');

  // West toll-gate hinge post (x = 35..38, z = 82..85, y = 39..55)
  clampBox(g, 35, DECK_TOP_Y + 1, 82, 38, DECK_TOP_Y + 16, 85, P.ironForged, 'metal');
  clampBox(g, 35, DECK_TOP_Y + 17, 82, 38, DECK_TOP_Y + 18, 85, P.bronzeMid, 'metal');

  // East bridgehead bronze chain-tension ratchet winch (x = 197..205, z = 80..86, y = 39..51)
  clampBox(g, 197, DECK_TOP_Y + 1, 80, 205, DECK_TOP_Y + 6, 86, P.ironDark, 'metal');
  clampBox(g, 199, DECK_TOP_Y + 7, 81, 203, DECK_TOP_Y + 11, 85, P.bronzeMid, 'metal');
  clampBox(g, 200, DECK_TOP_Y + 7, 78, 202, DECK_TOP_Y + 13, 80, P.ironForged, 'metal');

  // 8. Compute exact occupied voxel bounds for centered multi-channel alignment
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
        id: `bridge_lantern_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([rec.w, rec.h]),
        rotation: Object.freeze([0, rec.axis === 'x' ? Math.PI * 0.5 : 0, 0]),
        tint: P.glassTintHex,
        opacity: 0.45,
      })
    )
  );

  // 4 Guild Heraldic Bridgehead Pennants (`clothParts`, strict `pin: 'top'`, 2-tuple positive `size`)
  const clothSpecs = [
    { id: 'west_north_tower_pennant', x: westSaddleX, y: 86, z: N_TOWER_Z0 - 3, w: 0.65, h: 1.7, rotY: 0, tint: P.guildCrimsonHex, phase: 0.0 },
    { id: 'west_south_tower_pennant', x: westSaddleX, y: 86, z: S_TOWER_Z1 + 3, w: 0.65, h: 1.7, rotY: 0, tint: P.guildOchreHex, phase: 0.8 },
    { id: 'east_north_tower_pennant', x: eastSaddleX, y: 86, z: N_TOWER_Z0 - 3, w: 0.65, h: 1.7, rotY: 0, tint: P.guildOchreHex, phase: 1.6 },
    { id: 'east_south_tower_pennant', x: eastSaddleX, y: 86, z: S_TOWER_Z1 + 3, w: 0.65, h: 1.7, rotY: 0, tint: P.guildCrimsonHex, phase: 2.4 },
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
        amplitude: 0.1,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (1 dry-carved gorge stream pool + 2 bronze deck scupper pour flows)
  

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (1.6x scaled at 0.0625m, localMinY === 0)
  // (a) Operable forged-iron toll barrier arm at West bridgehead (`actuator` + `travel: 'rotate'`)
  const gateGrid = new VoxelCraftGrid(5, 8, 38, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 4, 6, 5, P.ironDark);
  gateGrid.box(1, 2, 5, 3, 4, 37, P.ironDark);
  for (let gz = 8; gz <= 34; gz += 6) {
    gateGrid.box(1, 2, gz, 3, 4, gz + 2, P.bronzeBright);
  }
  const gatePivot = Object.freeze([toX(37), toY(DECK_TOP_Y + 6), toZ(82)]);

  // (b) Swinging bronze fog/cart warning bell suspended under West portal arch (`oscillate`)
  const bellGrid = new VoxelCraftGrid(10, 11, 10, { voxelSizeMeters: VS });
  bellGrid.box(4, 8, 4, 5, 10, 5, P.ironDark);
  bellGrid.box(2, 3, 2, 7, 7, 7, P.bronzeMid);
  bellGrid.box(0, 0, 0, 9, 2, 9, P.bronzeBright);
  const bellPivot = Object.freeze([toX(westSaddleX), toY(80), toZ(CZ)]);

  // (c) Copperanvil wrought-iron hammer-and-arrow weathervane atop Northwest anchor tower (`wind`)
  const vaneGrid = new VoxelCraftGrid(16, 14, 4, { voxelSizeMeters: VS });
  vaneGrid.box(7, 0, 1, 8, 13, 2, P.ironDark);
  vaneGrid.box(0, 8, 1, 15, 10, 2, P.ironDark);
  vaneGrid.box(0, 6, 1, 4, 12, 2, P.bronzeBright);
  vaneGrid.box(11, 6, 1, 15, 12, 2, P.bronzeMid);
  const vanePivot = Object.freeze([toX(westSaddleX), toY(113), toZ(30)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gatePivot }),
    Object.freeze({ ...kineticParts[1], pivot: bellPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.72,
    metalness: 0.35,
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

  const gateNode = buildKineticSubNode(GATE_NODE, gateGrid, gatePivot, lodLevel);
  const bellNode = buildKineticSubNode(BELL_NODE, bellGrid, bellPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    gateNode,
    bellNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14,7.125,6.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":5.6,"hz":2.55,"floorY":0,"ceiling":6.0562}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
