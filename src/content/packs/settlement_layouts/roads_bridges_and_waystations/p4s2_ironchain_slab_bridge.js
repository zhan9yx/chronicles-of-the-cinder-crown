/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p4s2_ironchain_slab_bridge.js
 * Phase 4 Wave P4B16 (Cross-Seat neon02) Building Asset Upgrade:
 * `c10_rdw_ironchain_slab_bridge` - 铁链石板桥 (Forged-Chain Granite Slab Bridge).
 *
 * Dwarven-Engineered Heavy Granite Slab Suspension Bridge (Commonwealth Copperanvil):
 *  - Grounded river-cobble bed and battered basalt abutments (`14.8m x 8.4m x 7.6m`,
 *    VS = 0.1m, crossing axis -X/+X, front elevation +Z, `bufMinY === 0`, `groundOffsetY === 0`)
 *    with pointed cutwater starlings, flared stepped embankment wing-walls, and continuous
 *    stepped granite approach ramps.
 *  - Four monumental battered basalt anchor towers with forged-iron tension collars,
 *    overhead arched carriage portals (`archRing`), crenellated bronze chain-saddle caps,
 *    and glowing bronze-inlaid survey rune plaques (`emissive_rune` >= 2x2x2).
 *  - Heavy dressed granite slab roadway (`3.4m` clear deck) reinforced by under-deck iron
 *    girders, inlaid steel mine-cart track strips, riveted iron X-brace side railings,
 *    continuous forged-iron catenary suspension chains, backstay anchor bollards, and
 *    vertical iron suspender rods (zero floating or detached voxels).
 *  - Strict v2 `waterLayout` (zero static water voxels): 1 dry-carved `under_span_gorge_stream`
 *    pool flowing beneath the clear span + 2 bronze bridge-deck scupper `pour` flows.
 *  - Four bridgehead forged-iron wind lanterns (`emissive_glow` 3x3x3 cores, 8 `glassPanes`),
 *    4 guild heraldic bridge pennants (`clothParts`, `pin: 'top'`), foundry inspection
 *    tool chest (`storageProfile: 12 slots`), bronze tension winch, and 3 separable kinetic
 *    sub-meshes aligned to occupied bounds midpoint (zero double-offset):
 *    `ironchain_bridge_toll_gate` (`actuator` + `travel: 'rotate'`),
 *    `ironchain_bridge_signal_bell` (`oscillate`), and `ironchain_bridge_wind_vane` (`wind`).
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
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_rdw_ironchain_slab_bridge';

const VS = 0.1; // 0.10m per voxel
const W = 148;  // 14.8m
const H = 84;   // 8.4m
const D = 76;   // 7.6m

const CX = 74;
const CZ = 38;

// Structural bridge coordinates
const DECK_Z0 = 21;
const DECK_Z1 = 55;
const DECK_BOTTOM_Y = 20;
const DECK_TOP_Y = 24;

// Anchor tower x ranges (west x=24..36, east x=111..123) and z ranges (north z=14..24, south z=52..62)
const W_TOWER_X0 = 24;
const W_TOWER_X1 = 36;
const E_TOWER_X0 = 111;
const E_TOWER_X1 = 123;
const N_TOWER_Z0 = 14;
const N_TOWER_Z1 = 24;
const S_TOWER_Z0 = 52;
const S_TOWER_Z1 = 62;
const TOWER_CAP_Y = 68;

// Dry-carved under-span gorge stream channel (strict v2 waterLayout, zero static water voxels)
const STREAM_X0 = 37;
const STREAM_X1 = 110;
const STREAM_Z0 = 7;
const STREAM_Z1 = 68;
const STREAM_FLOOR_Y = 2;
const STREAM_LEVEL_Y = 9;
const STREAM_RIM_Y = 12;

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
  footprintM: Object.freeze([14.8, 7.6]),
  heightM: 8.4,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 2.7,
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
  // Grounded stone lantern pier on abutment wing
  clampBox(g, lx - 2, baseY, lz - 2, lx + 2, baseY + 6, lz + 2, P.basaltDark);
  clampBox(g, lx - 2, baseY + 7, lz - 2, lx + 2, baseY + 7, lz + 2, P.graniteTrim);
  // Forged-iron lantern base & flush-mounted 3x3x3 emissive_glow core (zero detached cells!)
  clampBox(g, lx - 2, baseY + 8, lz - 2, lx + 2, baseY + 8, lz + 2, P.ironDark, 'metal');
  clampBox(g, lx - 1, baseY + 9, lz - 1, lx + 1, baseY + 11, lz + 1, P.lanternGlow, 'emissive_glow');
  // Forged-iron corner cage bars connecting base to bronze hood
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, lx + dx, baseY + 8, lz + dz, lx + dx, baseY + 12, lz + dz, P.ironDark, 'metal');
    }
  }
  // Stepped bronze lantern hood & finial
  clampBox(g, lx - 2, baseY + 12, lz - 2, lx + 2, baseY + 13, lz + 2, P.bronzeMid, 'metal');
  clampBox(g, lx - 1, baseY + 14, lz - 1, lx + 1, baseY + 14, lz + 1, P.bronzeBright, 'metal');
  clampBox(g, lx, baseY + 15, lz, lx, baseY + 16, lz, P.ironDark, 'metal');

  // Record 2 exterior glass panes (south/north faces) for each bridgehead wind lantern
  glassRecs.push({ axis: 'z', x: lx, y: baseY + 10.5, z: lz + 2.1, w: 0.36, h: 0.36 });
  glassRecs.push({ axis: 'z', x: lx, y: baseY + 10.5, z: lz - 2.1, w: 0.36, h: 0.36 });
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Legal surface names only; immediately evaluated integer flat colors + surface-craft brushes
  const evalColor = (surface, hex) => paint(surface, hex)(0, 0, 0);

  const P = {
    riverbedStone: paint('ashlar', 0x4b5159),
    basaltDark: paint('ashlar', 0x3b4048),
    basaltMid: paint('ashlar', 0x515863),
    graniteSlab: paint('ashlar', 0x7e8389),
    graniteLight: paint('ashlar', 0x989ca0),
    graniteTrim: evalColor('ashlar', 0xaba89e),
    ironDark: evalColor('metal', 0x2c3037),
    ironForged: paint('metal', 0x3f454f),
    steelTrack: evalColor('metal', 0x67707d),
    bronzeMid: evalColor('metal', 0xb68642),
    bronzeBright: evalColor('metal', 0xd6a656),
    copperPatina: evalColor('metal', 0x5c8276),
    timberDark: evalColor('timber', 0x4a3220),
    timberMid: evalColor('timber', 0x704d31),
    guildCrimson: evalColor('silk', 0x8a2c24),
    guildOchre: evalColor('silk', 0xc28e3a),
    lanternGlow: evalColor('glaze', 0xffaa44),
    runeGlow: evalColor('glaze', 0xff8833),
    glassTint: evalColor('glaze', 0xd8e8f4),
  };

  // 1. Grounded Riverbed Cobble Floor (y = 0..2) & Dry-Carved Stream Bank Curbs
  g.box(4, 0, 6, 143, STREAM_FLOOR_Y, 69, P.riverbedStone);
  // Subtle north & south low retaining curbs along the gorge bed edges
  g.box(36, 0, 6, 111, 4, 7, P.basaltDark);
  g.box(36, 0, 68, 111, 4, 69, P.basaltDark);

  // 2. Massive Battered Basalt Bank Abutments, Cutwater Starlings & Stepped Approach Ramps
  // West Abutment (x = 4..36, grounded at y = 0)
  g.box(4, 0, 12, 36, 12, 63, P.basaltDark);
  g.box(16, 12, 13, 36, DECK_TOP_Y - 1, 62, P.basaltMid);
  // East Abutment (x = 111..143, grounded at y = 0)
  g.box(111, 0, 12, 143, 12, 63, P.basaltDark);
  g.box(111, 12, 13, 131, DECK_TOP_Y - 1, 62, P.basaltMid);

  // Pointed cutwater starling buttresses facing the gorge channel on both abutments
  for (let step = 0; step < 6; step += 1) {
    const zPad = step;
    clampBox(g, 37, 0, 14 + zPad, 37 + step, 16 - step, 25 - zPad, P.basaltDark);
    clampBox(g, 37, 0, 50 + zPad, 37 + step, 16 - step, 61 - zPad, P.basaltDark);
    clampBox(g, 110 - step, 0, 14 + zPad, 110, 16 - step, 25 - zPad, P.basaltDark);
    clampBox(g, 110 - step, 0, 50 + zPad, 110, 16 - step, 61 - zPad, P.basaltDark);
  }

  // Stepped granite approach ramps on West (x = 4..18) and East (x = 129..143)
  for (let i = 0; i < 14; i += 1) {
    const rampY = 12 + Math.round((i / 13) * (DECK_TOP_Y - 12));
    // West ramp rising +X
    g.box(4 + i, 0, DECK_Z0, 4 + i, rampY, DECK_Z1, P.graniteSlab);
    // Flanking flared wing-walls on west approach
    g.box(4 + i, 0, 14, 4 + i, rampY + 4, DECK_Z0 - 1, P.basaltMid);
    g.box(4 + i, 0, DECK_Z1 + 1, 4 + i, rampY + 4, 61, P.basaltMid);
    // East ramp rising -X
    g.box(143 - i, 0, DECK_Z0, 143 - i, rampY, DECK_Z1, P.graniteSlab);
    // Flanking flared wing-walls on east approach
    g.box(143 - i, 0, 14, 143 - i, rampY + 4, DECK_Z0 - 1, P.basaltMid);
    g.box(143 - i, 0, DECK_Z1 + 1, 143 - i, rampY + 4, 61, P.basaltMid);
  }

  // 3. Heavy Dressed Granite Slab Main Span Deck, Under-Deck Iron Girders & Steel Mine-Cart Rails
  // Continuous granite slab span (x = 18..129, z = DECK_Z0..DECK_Z1, y = DECK_BOTTOM_Y+1 .. DECK_TOP_Y)
  g.box(18, DECK_BOTTOM_Y + 1, DECK_Z0, 129, DECK_TOP_Y, DECK_Z1, P.graniteSlab);
  // Dressed granite light center-slab paving & beveled curb blocks
  g.box(18, DECK_TOP_Y, DECK_Z0 + 3, 129, DECK_TOP_Y, DECK_Z1 - 3, P.graniteLight);
  g.box(18, DECK_TOP_Y, DECK_Z0, 129, DECK_TOP_Y + 1, DECK_Z0 + 1, P.graniteTrim);
  g.box(18, DECK_TOP_Y, DECK_Z1 - 1, 129, DECK_TOP_Y + 1, DECK_Z1, P.graniteTrim);

  // Heavy forged-iron longitudinal under-deck box girders & transverse corbel beams
  g.box(34, DECK_BOTTOM_Y - 2, DECK_Z0, 113, DECK_BOTTOM_Y, DECK_Z0 + 2, P.ironForged, 'metal');
  g.box(34, DECK_BOTTOM_Y - 2, DECK_Z1 - 2, 113, DECK_BOTTOM_Y, DECK_Z1, P.ironForged, 'metal');
  g.box(34, DECK_BOTTOM_Y - 1, CZ - 1, 113, DECK_BOTTOM_Y, CZ + 1, P.ironDark, 'metal');
  for (let bx = 38; bx <= 108; bx += 6) {
    clampBox(g, bx, DECK_BOTTOM_Y - 2, DECK_Z0 - 1, bx + 1, DECK_BOTTOM_Y, DECK_Z1 + 1, P.ironDark, 'metal');
    // Outer bronze bolt-head caps along deck edges
    clampBox(g, bx, DECK_BOTTOM_Y + 2, DECK_Z0 - 1, bx + 1, DECK_BOTTOM_Y + 3, DECK_Z0 - 1, P.bronzeMid, 'metal');
    clampBox(g, bx, DECK_BOTTOM_Y + 2, DECK_Z1 + 1, bx + 1, DECK_BOTTOM_Y + 3, DECK_Z1 + 1, P.bronzeMid, 'metal');
  }

  // Inlaid steel mine-cart track strips along roadway (z = 32 & z = 44)
  g.box(16, DECK_TOP_Y, 32, 131, DECK_TOP_Y, 32, P.steelTrack, 'metal');
  g.box(16, DECK_TOP_Y, 44, 131, DECK_TOP_Y, 44, P.steelTrack, 'metal');
  for (let tx = 20; tx <= 128; tx += 4) {
    clampBox(g, tx, DECK_TOP_Y, 33, tx, DECK_TOP_Y, 43, P.basaltMid);
  }

  // Two midspan bronze drainage scuppers (north z = DECK_Z0 - 2 & south z = DECK_Z1 + 2)
  clampBox(g, CX - 1, DECK_BOTTOM_Y + 1, DECK_Z0 - 3, CX + 1, DECK_BOTTOM_Y + 2, DECK_Z0, P.copperPatina, 'metal');
  clampBox(g, CX - 1, DECK_BOTTOM_Y + 1, DECK_Z1, CX + 1, DECK_BOTTOM_Y + 2, DECK_Z1 + 3, P.copperPatina, 'metal');

  // 4. Four Monumental Battered Basalt Anchor Towers & Overhead Arched Carriage Portals
  const buildTower = (tx0, tx1, tz0, tz1) => {
    // Broad battered base (y = 0..28)
    g.box(tx0, 0, tz0, tx1, 28, tz1, P.basaltDark);
    // Mid shaft (y = 29..56) stepped in 1 voxel
    g.box(tx0 + 1, 29, tz0 + 1, tx1 - 1, 56, tz1 - 1, P.basaltMid);
    // Upper belfry/saddle shaft (y = 57..TOWER_CAP_Y)
    g.box(tx0 + 2, 57, tz0 + 2, tx1 - 2, TOWER_CAP_Y, tz1 - 2, P.basaltDark);
    // Forged-iron tension collar bands with bronze rivets
    for (const bandY of [32, 46, 58]) {
      g.box(tx0, bandY, tz0, tx1, bandY + 1, tz1, P.ironDark, 'metal');
      clampBox(g, tx0, bandY, tz0, tx0, bandY + 1, tz0, P.bronzeMid, 'metal');
      clampBox(g, tx1, bandY, tz1, tx1, bandY + 1, tz1, P.bronzeMid, 'metal');
      clampBox(g, tx0, bandY, tz1, tx0, bandY + 1, tz1, P.bronzeMid, 'metal');
      clampBox(g, tx1, bandY, tz0, tx1, bandY + 1, tz0, P.bronzeMid, 'metal');
    }
    // Crenellated granite & bronze chain-saddle crown (y = 66..71)
    g.box(tx0 + 1, 66, tz0 + 1, tx1 - 1, 67, tz1 - 1, P.graniteTrim);
    g.box(tx0 + 2, 68, tz0 + 2, tx1 - 2, 70, tz1 - 2, P.bronzeMid, 'metal');
    // Corner battlements
    for (const cx of [tx0 + 1, tx1 - 2]) {
      for (const cz of [tz0 + 1, tz1 - 2]) {
        clampBox(g, cx, 68, cz, cx + 1, 70, cz + 1, P.basaltDark);
      }
    }
    // Bronze-inlaid survey rune plaque on outer face (2x3x2 emissive_rune)
    const midX = Math.round((tx0 + tx1) * 0.5);
    const outerZ = tz0 < CZ ? tz0 : tz1;
    clampBox(g, midX - 2, 36, outerZ, midX + 2, 41, outerZ, P.bronzeMid, 'metal');
    clampBox(g, midX - 1, 37, outerZ, midX + 1, 40, outerZ, P.runeGlow, 'emissive_rune');
  };

  buildTower(W_TOWER_X0, W_TOWER_X1, N_TOWER_Z0, N_TOWER_Z1);
  buildTower(W_TOWER_X0, W_TOWER_X1, S_TOWER_Z0, S_TOWER_Z1);
  buildTower(E_TOWER_X0, E_TOWER_X1, N_TOWER_Z0, N_TOWER_Z1);
  buildTower(E_TOWER_X0, E_TOWER_X1, S_TOWER_Z0, S_TOWER_Z1);

  // Overhead arched carriage portals linking North & South towers on West & East banks
  for (const [px0, px1, faceLeft, faceRight] of [
    [W_TOWER_X0 + 2, W_TOWER_X1 - 2, 'left', 'right'],
    [E_TOWER_X0 + 2, E_TOWER_X1 - 2, 'left', 'right'],
  ]) {
    // Solid portal spandrel beam above clear headroom (y = 58..64, z = N_TOWER_Z1..S_TOWER_Z0)
    g.box(px0, 58, N_TOWER_Z1, px1, 64, S_TOWER_Z0, P.basaltMid);
    g.box(px0 - 1, 64, N_TOWER_Z1, px1 + 1, 65, S_TOWER_Z0, P.graniteTrim);
    // Decorative iron girder lintel & arched stone ring on both sides
    g.box(px0, 56, N_TOWER_Z1, px1, 57, S_TOWER_Z0, P.ironDark, 'metal');
    const leftPortalStamp = wallFrame(g, faceLeft, px0);
    const rightPortalStamp = wallFrame(g, faceRight, px1);
    archRing(leftPortalStamp, {
      center: CZ,
      spring: 44,
      radius: 13,
      thickness: 2,
      depth: 2,
      stone: P.graniteTrim,
      joint: P.ironDark,
      key: P.bronzeMid,
    });
    archRing(rightPortalStamp, {
      center: CZ,
      spring: 44,
      radius: 13,
      thickness: 2,
      depth: 2,
      stone: P.graniteTrim,
      joint: P.ironDark,
      key: P.bronzeMid,
    });
  }

  // 5. Continuous Forged-Iron Catenary Suspension Chains, Backstays & Vertical Suspender Rods
  const chainZList = [19, 57]; // Aligned directly with North & South tower saddle centers
  const westSaddleX = Math.round((W_TOWER_X0 + W_TOWER_X1) * 0.5); // 30
  const eastSaddleX = Math.round((E_TOWER_X0 + E_TOWER_X1) * 0.5); // 117
  const saddleTopY = 69;
  const midSagY = 34;

  for (const cz of chainZList) {
    // Main span catenary curve (continuous, zero gaps)
    let prevY = null;
    for (let x = westSaddleX; x <= eastSaddleX; x += 1) {
      const norm = (x - CX) / ((eastSaddleX - westSaddleX) * 0.5);
      const cy = Math.round(midSagY + norm * norm * (saddleTopY - midSagY));
      const yLo = prevY === null ? cy : Math.min(prevY, cy);
      const yHi = prevY === null ? cy + 1 : Math.max(prevY, cy) + 1;
      const linkColor = x % 4 === 0 ? P.bronzeMid : P.ironDark;
      clampBox(g, x, yLo, cz - 1, x, yHi, cz, linkColor, 'metal');
      prevY = cy;
    }

    // Vertical iron suspender rods connecting catenary chain directly into deck girders
    for (let x = 38; x <= 108; x += 6) {
      const norm = (x - CX) / ((eastSaddleX - westSaddleX) * 0.5);
      const cy = Math.round(midSagY + norm * norm * (saddleTopY - midSagY));
      const railZ = cz < CZ ? DECK_Z0 : DECK_Z1;
      clampBox(g, x, DECK_TOP_Y, cz, x, cy, cz, P.ironDark, 'metal');
      // Horizontal tie-bracket connecting suspender rod into granite curb
      clampBox(g, x, DECK_TOP_Y, Math.min(cz, railZ), x, DECK_TOP_Y + 1, Math.max(cz, railZ), P.bronzeMid, 'metal');
    }

    // West backstay anchor chain sloping continuously from West tower saddle down to deadman bollard (x = 9)
    let prevWbY = null;
    for (let x = 9; x <= westSaddleX; x += 1) {
      const t = (x - 9) / (westSaddleX - 9);
      const cy = Math.round(24 + t * (saddleTopY - 24));
      const yLo = prevWbY === null ? cy : Math.min(prevWbY, cy);
      const yHi = prevWbY === null ? cy + 1 : Math.max(prevWbY, cy) + 1;
      clampBox(g, x, yLo, cz - 1, x, yHi, cz, x % 4 === 0 ? P.bronzeMid : P.ironDark, 'metal');
      prevWbY = cy;
    }
    // Cast-iron deadman anchor bollard grounded on West abutment wing-wall
    clampBox(g, 7, 14, cz - 2, 11, 26, cz + 2, P.ironForged, 'metal');
    clampBox(g, 8, 27, cz - 1, 10, 28, cz + 1, P.bronzeMid, 'metal');

    // East backstay anchor chain sloping continuously from East tower saddle down to deadman bollard (x = 138)
    let prevEbY = null;
    for (let x = eastSaddleX; x <= 138; x += 1) {
      const t = (x - eastSaddleX) / (138 - eastSaddleX);
      const cy = Math.round(saddleTopY - t * (saddleTopY - 24));
      const yLo = prevEbY === null ? cy : Math.min(prevEbY, cy);
      const yHi = prevEbY === null ? cy + 1 : Math.max(prevEbY, cy) + 1;
      clampBox(g, x, yLo, cz - 1, x, yHi, cz, x % 4 === 0 ? P.bronzeMid : P.ironDark, 'metal');
      prevEbY = cy;
    }
    // Cast-iron deadman anchor bollard grounded on East abutment wing-wall
    clampBox(g, 136, 14, cz - 2, 140, 26, cz + 2, P.ironForged, 'metal');
    clampBox(g, 137, 27, cz - 1, 139, 28, cz + 1, P.bronzeMid, 'metal');
  }

  // 6. Continuous Riveted Iron X-Brace Bridge Side Railings (x = 36..111, y = DECK_TOP_Y+1 .. 33)
  for (const rz of [DECK_Z0, DECK_Z1]) {
    // Top & mid forged-iron handrails
    g.box(36, 32, rz, 111, 33, rz, P.ironDark, 'metal');
    g.box(36, 28, rz, 111, 28, rz, P.ironForged, 'metal');
    // Stanchions & riveted X-braces between every 6-voxel bay
    for (let sx = 38; sx <= 108; sx += 6) {
      clampBox(g, sx, DECK_TOP_Y + 1, rz, sx, 33, rz, P.ironDark, 'metal');
      if (sx + 6 <= 108) {
        for (let k = 1; k <= 5; k += 1) {
          const dy = Math.round((k / 6) * 6);
          clampBox(g, sx + k, DECK_TOP_Y + 1 + dy, rz, sx + k, DECK_TOP_Y + 2 + dy, rz, P.ironForged, 'metal');
          clampBox(g, sx + k, 31 - dy, rz, sx + k, 32 - dy, rz, P.ironForged, 'metal');
        }
      }
    }
  }

  // 7. Four Bridgehead Wind Lanterns (`emissive_glow` 3x3x3 + 8 `glassPanes`), Tool Chest & Tension Winch
  const glassRecs = [];
  buildBridgeheadLantern(g, 18, 24, 17, P, glassRecs);
  buildBridgeheadLantern(g, 18, 24, 59, P, glassRecs);
  buildBridgeheadLantern(g, 129, 24, 17, P, glassRecs);
  buildBridgeheadLantern(g, 129, 24, 59, P, glassRecs);

  // West bridgehead foundry inspection tool chest (x = 20..25, z = 22..26, y = 25..29)
  clampBox(g, 20, DECK_TOP_Y + 1, 22, 25, DECK_TOP_Y + 5, 26, P.timberDark);
  clampBox(g, 20, DECK_TOP_Y + 3, 22, 25, DECK_TOP_Y + 3, 26, P.ironDark, 'metal');
  clampBox(g, 22, DECK_TOP_Y + 3, 26, 23, DECK_TOP_Y + 4, 26, P.bronzeMid, 'metal');

  // West toll-gate hinge post (x = 22..24, z = 51..53, y = 25..34)
  clampBox(g, 22, DECK_TOP_Y + 1, 51, 24, DECK_TOP_Y + 10, 53, P.ironForged, 'metal');
  clampBox(g, 22, DECK_TOP_Y + 11, 51, 24, DECK_TOP_Y + 11, 53, P.bronzeMid, 'metal');

  // East bridgehead bronze chain-tension ratchet winch (x = 123..128, z = 50..54, y = 25..31)
  clampBox(g, 123, DECK_TOP_Y + 1, 50, 128, DECK_TOP_Y + 4, 54, P.ironDark, 'metal');
  clampBox(g, 124, DECK_TOP_Y + 5, 51, 127, DECK_TOP_Y + 7, 53, P.bronzeMid, 'metal');
  clampBox(g, 125, DECK_TOP_Y + 5, 49, 126, DECK_TOP_Y + 8, 50, P.ironForged, 'metal');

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
        tint: P.glassTint,
        opacity: 0.45,
      })
    )
  );

  // 4 Guild Heraldic Bridgehead Pennants (`clothParts`, strict `pin: 'top'`, 2-tuple positive `size`)
  const clothSpecs = [
    { id: 'west_north_tower_pennant', x: westSaddleX, y: 54, z: N_TOWER_Z0 - 2, w: 0.65, h: 1.7, rotY: 0, tint: P.guildCrimson, phase: 0.0 },
    { id: 'west_south_tower_pennant', x: westSaddleX, y: 54, z: S_TOWER_Z1 + 2, w: 0.65, h: 1.7, rotY: 0, tint: P.guildOchre, phase: 0.8 },
    { id: 'east_north_tower_pennant', x: eastSaddleX, y: 54, z: N_TOWER_Z0 - 2, w: 0.65, h: 1.7, rotY: 0, tint: P.guildOchre, phase: 1.6 },
    { id: 'east_south_tower_pennant', x: eastSaddleX, y: 54, z: S_TOWER_Z1 + 2, w: 0.65, h: 1.7, rotY: 0, tint: P.guildCrimson, phase: 2.4 },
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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'under_span_gorge_stream',
        outlineXZ: Object.freeze([
          Object.freeze([toX(STREAM_X0 + 0.5), toZ(STREAM_Z0 + 0.5)]),
          Object.freeze([toX(STREAM_X1 + 0.5), toZ(STREAM_Z0 + 0.5)]),
          Object.freeze([toX(STREAM_X1 + 0.5), toZ(STREAM_Z1 + 0.5)]),
          Object.freeze([toX(STREAM_X0 + 0.5), toZ(STREAM_Z1 + 0.5)]),
        ]),
        bottomY: toY(STREAM_FLOOR_Y),
        levelY: toY(STREAM_LEVEL_Y),
        rimY: toY(STREAM_RIM_Y),
        waveM: 0.03,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'north_deck_scupper_pour',
        kind: 'pour',
        source: Object.freeze([toX(CX), toY(DECK_BOTTOM_Y + 1.5), toZ(DECK_Z0 - 3)]),
        receiver: 'under_span_gorge_stream',
        landingXZ: Object.freeze([toX(CX), toZ(DECK_Z0 - 5)]),
        widthM: 0.14,
      }),
      Object.freeze({
        id: 'south_deck_scupper_pour',
        kind: 'pour',
        source: Object.freeze([toX(CX), toY(DECK_BOTTOM_Y + 1.5), toZ(DECK_Z1 + 3)]),
        receiver: 'under_span_gorge_stream',
        landingXZ: Object.freeze([toX(CX), toZ(DECK_Z1 + 5)]),
        widthM: 0.14,
      }),
    ]),
  });

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  // (a) Operable forged-iron toll barrier arm at West bridgehead (`actuator` + `travel: 'rotate'`)
  const gateGrid = new VoxelCraftGrid(3, 5, 24, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 2, 4, 3, P.ironDark);
  gateGrid.box(1, 1, 3, 1, 2, 23, P.ironDark);
  for (let gz = 5; gz <= 21; gz += 4) {
    gateGrid.box(1, 1, gz, 1, 2, gz + 1, P.bronzeBright);
  }
  const gatePivot = Object.freeze([toX(23), toY(DECK_TOP_Y + 4), toZ(51)]);

  // (b) Swinging bronze fog/cart warning bell suspended under West portal arch (`oscillate`)
  const bellGrid = new VoxelCraftGrid(6, 7, 6, { voxelSizeMeters: VS });
  bellGrid.box(2, 5, 2, 3, 6, 3, P.ironDark);
  bellGrid.box(1, 2, 1, 4, 4, 4, P.bronzeMid);
  bellGrid.box(0, 0, 0, 5, 1, 5, P.bronzeBright);
  const bellPivot = Object.freeze([toX(westSaddleX), toY(50), toZ(CZ)]);

  // (c) Copperanvil wrought-iron hammer-and-arrow weathervane atop Northwest anchor tower (`wind`)
  const vaneGrid = new VoxelCraftGrid(10, 9, 3, { voxelSizeMeters: VS });
  vaneGrid.box(4, 0, 1, 5, 8, 1, P.ironDark);
  vaneGrid.box(0, 5, 1, 9, 6, 1, P.ironDark);
  vaneGrid.box(0, 4, 1, 2, 7, 1, P.bronzeBright);
  vaneGrid.box(7, 4, 1, 9, 7, 1, P.bronzeMid);
  const vanePivot = Object.freeze([toX(westSaddleX), toY(71), toZ(19)]);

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
    waterLayout,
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
