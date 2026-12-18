/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_drow_glowcap_waypavilion.js
 * Phase 4 Wave P4B21 -> U1F12 Variant B In-Place 0.0625m Precision Upgrade:
 * `c7_homeb_drow_glowcap_waypavilion` - 萤蕈引路亭 (Drow Glowcap Wayfinder Pavilion).
 *
 * Subterranean Crossroads Glowcap Wayfinder Pavilion Architecture (6.25cm micro-voxel grade):
 *  - Grounded octagonal obsidian-basalt courtyard apron and stepped plinth (`VS = 0.0625m`,
 *    front +Z, `bufMinY === 0`, `groundOffsetY === 0`) with four cardinal approach stairs and
 *    veinsilver compass floor inlay.
 *  - Eight-column fluted obsidian and veinsilver colonnade enhanced with ArchitecturalRelief
 *    `steppedPier` pilasters and `archRing` cardinal pointed-arch voussoirs framing four open
 *    cardinal archways and four diagonal spider-lattice balustrade bays with recessed fluorite-tinted
 *    arched glazing (`glassPanes` with positive 2-tuple size) and 4 silver-trimmed deep-violet silk
 *    eaves drapes (`clothParts`, `pin: 'top'`).
 *  - Double-tiered bioluminescent indigo-and-cyan giant glowcap fungal dome canopy with radial
 *    cyan gill ribs, flush-inlaid bioluminescent spore clusters (`emissive_rune` >= 3x3x3), and
 *    luminous clerestory neck band (`emissive_glow`).
 *  - Four cardinal hanging cyan-blue glowcap cage lanterns (`emissive_glow`), central carved
 *    fluorite wayfinder obelisk (`emissive_rune`), southwest blackstone scout tea-hearth
 *    (`emissive_glow`) & rest bench, and northwest 12-slot supply chest.
 *  - Northeast dry-carved subterranean drip-spring stone pool paired with strict v2 `waterLayout`
 *    (1 pool `drow_pavilion_drip_spring` + 1 veinsilver stalactite drip-spout `pour` flow, ZERO
 *    static water voxels).
 *  - 3 real separable kinetic sub-meshes aligned to occupied bounds midpoint (zero double-offset):
 *    operable `drow_pavilion_waygate_leaf` (`actuator` + `travel: 'rotate'`), swinging
 *    `drow_pavilion_spore_chime` (`oscillate`), and `drow_pavilion_astral_vane` (`wind`).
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

export const entryId = 'c7_homeb_drow_glowcap_waypavilion';

const VS = 0.0625; // 0.0625m per voxel (S = 1.28x from 0.08m) -> ~7.44m x 8.64m x 7.44m
const S = 1.28;
const sc = (v) => Math.round(v * S);

const W = 144; // 9.00m grid
const H = 144; // 9.00m grid
const D = 144; // 9.00m grid

const CX = 72;
const CZ = 72;

const GRADE = sc(6); // 8 -> Octagonal obsidian dais floor at y=8 (0.50m)
const PLATE = sc(50); // 64 -> Colonnade entablature ring-beam at y=64 (4.00m)
const DOME_TOP = sc(96); // 123 -> Upper glowcap fungal crown peak at y=123 (7.6875m)

// Northeast dry-carved subterranean drip-spring stone pool (strict v2 waterLayout)
const POOL_X0 = sc(66); // 84
const POOL_X1 = sc(78); // 100
const POOL_Z0 = sc(32); // 41
const POOL_Z1 = sc(44); // 56
const POOL_FLOOR_Y = sc(6); // 8
const POOL_LEVEL_Y = sc(11); // 14
const POOL_RIM_Y = sc(13); // 17

const GATE_NODE = 'drow_pavilion_waygate_leaf';
const CHIME_NODE = 'drow_pavilion_spore_chime';
const VANE_NODE = 'drow_pavilion_astral_vane';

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
  name: '萤蕈引路亭',
  nameEn: 'Drow Glowcap Wayfinder Pavilion',
  category: 'building',
  subCategory: 'drow_glowcap_waypavilion',
  polityId: 'neutral_astral_monastic_order',
  buildingRole: 'drow_wayfinder_pavilion',
  footprintM: Object.freeze([8.96, 8.96]),
  heightM: 8.96,
  voxelSizeMeters: VS,
  stories: 2,
  frontDir: '+Z',
  doorClearWidthM: 1.92,
  doorClearHeightM: 2.88,
  groundOffsetY: 0,
  style: 'drow_underdark_obsidian_glowcap_wayfinder_pavilion',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'south_obsidian_pointed_archway_with_silver_waygate_glowcap_lantern_and_cardinal_steps',
    openings: Object.freeze(['south_main_wayfinder_arch']),
    ornament: Object.freeze(['double_tier_glowcap_canopy', 'cyan_glowcap_cage_lantern', 'silver_spider_waygate', 'spore_chime_sign']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'north_obsidian_cardinal_archway_with_glowcap_lantern_and_spider_silk_drapes',
    openings: Object.freeze(['north_wayfinder_arch']),
    ornament: Object.freeze(['double_tier_glowcap_canopy', 'cyan_glowcap_cage_lantern', 'violet_silk_drapes']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'west_obsidian_cardinal_archway_flanked_by_lattice_bays_and_glowcap_lantern',
    openings: Object.freeze(['west_wayfinder_arch', 'west_lattice_bays']),
    ornament: Object.freeze(['veinsilver_fluted_columns', 'cyan_glowcap_cage_lantern', 'violet_silk_drapes']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'east_obsidian_cardinal_archway_flanked_by_drip_spring_alcove_and_glowcap_lantern',
    openings: Object.freeze(['east_wayfinder_arch', 'east_lattice_bays']),
    ornament: Object.freeze(['drip_spring_stone_pool', 'cyan_glowcap_cage_lantern', 'violet_silk_drapes']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 2,
  clearHeadroomM: Object.freeze([3.5, 2.0]),
  zones: Object.freeze([
    Object.freeze({ id: 'central_fluorite_beacon_dais', floor: 0, purpose: 'carved_fluorite_wayfinder_obelisk_and_compass_floor' }),
    Object.freeze({ id: 'southwest_scout_tea_hearth', floor: 0, purpose: 'blackstone_tea_stove_kettle_and_traveler_rest_bench' }),
    Object.freeze({ id: 'northeast_drip_spring_alcove', floor: 0, purpose: 'dry_carved_subterranean_drip_spring_pool' }),
    Object.freeze({ id: 'northwest_wayfarer_cache', floor: 0, purpose: 'spore_lantern_and_cave_tea_supply_chest' }),
  ]),
});

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'drow_wayfarer_supply_chest', slots: 12 }),
  interactionSockets: Object.freeze([
    makeSocket('south_waygate_socket', 'door', '推开萤蕈引路亭银丝栅门', [0.0, 0.56, 3.6], [0.0, 1.35, 2.7], [0.0, 0.56, 1.8], GATE_NODE),
    makeSocket('scout_bench_socket', 'seat', '黑石茶灶旁石凳歇脚取暖', [-1.4, 0.56, 0.8], [-1.6, 0.95, 0.3], [-1.2, 0.56, 0.8]),
    makeSocket('wayfarer_chest_socket', 'storage', '开启斥候荧光孢子补给箱', [-1.1, 0.56, -1.4], [-1.7, 0.95, -1.4], [-0.9, 0.56, -1.4]),
    makeSocket('wayfinder_obelisk_socket', 'text', '辨读中央萤石路标铭文柱', [0.0, 0.56, 1.1], [0.0, 1.4, 0.4], [0.0, 0.56, 1.3]),
    makeSocket('drip_spring_socket', 'water', '暗泉石池掬饮清冽岩滴水', [1.1, 0.56, -1.0], [1.3, 0.95, -1.4], [0.9, 0.56, -0.8]),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    nodeName: GATE_NODE,
    label: '萤蕈路亭南向银丝蛛纹栅门',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([-0.96, 0.56, 2.72]),
    minAngle: 0,
    maxAngle: 1.5,
    speed: 2.0,
    phase: 0,
  }),
  Object.freeze({
    id: CHIME_NODE,
    node: CHIME_NODE,
    nodeName: CHIME_NODE,
    label: '南檐悬吊荧光孢子风铃牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([1.4, 2.8, 3.1]),
    amplitude: 0.16,
    speed: 1.35,
    phase: 0.4,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    nodeName: VANE_NODE,
    label: '萤蕈穹顶星象银风标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 7.76, 0.0]),
    amplitude: 0.45,
    speed: 0.9,
    phase: 1.0,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'south_waygate',
      kind: 'door',
      socket: 'south_waygate_socket',
      node: GATE_NODE,
      at: Object.freeze([0.0, 1.35, 2.7]),
    }),
    Object.freeze({
      id: 'scout_tea_bench',
      kind: 'seat',
      socket: 'scout_bench_socket',
      at: Object.freeze([-1.6, 0.95, 0.3]),
    }),
    Object.freeze({
      id: 'wayfarer_supply_chest',
      kind: 'storage',
      socket: 'wayfarer_chest_socket',
      at: Object.freeze([-1.7, 0.95, -1.4]),
      accepts: Object.freeze(['glow_spore', 'cave_tea', 'silk_cloak']),
      slots: 12,
    }),
    Object.freeze({
      id: 'wayfinder_rune_obelisk',
      kind: 'text',
      socket: 'wayfinder_obelisk_socket',
      at: Object.freeze([0.0, 1.4, 0.4]),
    }),
    Object.freeze({
      id: 'drip_spring_pool',
      kind: 'water',
      socket: 'drip_spring_socket',
      at: Object.freeze([1.3, 0.95, -1.4]),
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
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
  } else if (mat !== undefined) {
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

function fillOctagonLayer(g, y0, y1, radius, color, mat = undefined) {
  const cut = Math.round(radius * 1.414);
  for (let z = CZ - radius; z <= CZ + radius; z += 1) {
    const dz = Math.abs(z - CZ);
    const maxDx = Math.min(radius, cut - dz);
    if (maxDx < 0) continue;
    clampBox(g, CX - maxDx, y0, z, CX + maxDx, y1, z, color, mat);
  }
}

function addGlowcapLantern(g, cx, topY, cz, P) {
  // Veinsilver suspension bracket & dark fungal cap hood
  clampBox(g, cx, topY - 3, cz, cx, topY, cz, P.veinsilver, 'metal');
  clampBox(g, cx - 3, topY - 5, cz - 3, cx + 3, topY - 4, cz + 3, P.capIndigo);
  clampBox(g, cx - 2, topY - 3, cz - 2, cx + 2, topY - 3, cz + 2, P.capViolet);
  // Flush-mounted 3x4x3 cyan bioluminescent emissive_glow core (zero detached cells!)
  clampBox(g, cx - 1, topY - 9, cz - 1, cx + 1, topY - 6, cz + 1, P.cyanGlow, 'emissive_glow');
  // Veinsilver cage ribs connecting hood to lower silver collar
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 10, cz + dz, cx + dx, topY - 5, cz + dz, P.veinsilver, 'metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, P.veinsilver, 'metal');
  clampBox(g, cx, topY - 12, cz, cx, topY - 11, cz, P.gillCyan);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "drow_pavilion_drip_spring",
    closedShell: true,
    initialMass: 0,
    capacityL: 528,
    spillRimY: 1.063,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "drow_pavilion_drip_spring_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 1.281,
          y: 1.063,
          z: -1.4375,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.3748,
      }),
      Object.freeze({
        id: "drow_pavilion_drip_spring_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 1.281,
          y: 1.213,
          z: -1.756,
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
    id: "drow_pavilion_drip_spring_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 1.281,
      y: 1.313,
      z: -1.4375,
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
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const rawCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Surface-craft brushes via paint(kind, baseHex) for full 6.25cm texture richness
  const evalColor = (surface, hex) => paint(surface, hex)(0, 0, 0);

  const P = {
    apronBasalt: paint('ashlar', 0x262b38),
    obsidianDark: paint('ashlar', 0x202430),
    obsidianMid: paint('ashlar', 0x353c4f),
    obsidianLight: paint('ashlar', 0x4c556e),
    mossSlate: paint('ashlar', 0x354d5e),
    stoneTrim: paint('ashlar', 0x67728c),
    veinsilver: paint('metal', 0xb6c6dc),
    ironDark: paint('metal', 0x262936),
    capIndigo: paint('tile', 0x353166),
    capIndigoDark: paint('tile', 0x25214a),
    capViolet: paint('tile', 0x4e3678),
    capTealRim: paint('tile', 0x2c4b66),
    gillCyan: paint('plaster', 0x4da8bd),
    woodDark: paint('timber', 0x383247),
    cyanGlow: paint('glaze', 0x52ffea),
    runeTeal: paint('glaze', 0x7a6bff),
    emberTeal: paint('glaze', 0x48e5c2),
    silkViolet: evalColor('silk', 0x4b2f6e),
    silkBlue: evalColor('silk', 0x355882),
    glassTint: evalColor('glaze', 0x78e8f5),
  };

  // 1. Grounded Octagonal Obsidian-Basalt Courtyard Apron (y = 0..1) & Stepped Dais (y = 0..GRADE)
  fillOctagonLayer(g, 0, 1, sc(46), P.apronBasalt);
  fillOctagonLayer(g, 0, 4, sc(40), P.obsidianDark);
  fillOctagonLayer(g, 5, GRADE - 1, sc(38), P.obsidianMid);
  fillOctagonLayer(g, GRADE, GRADE, sc(38), P.stoneTrim);
  fillOctagonLayer(g, GRADE, GRADE, sc(35), P.obsidianLight);

  // Veinsilver cardinal compass floor inlay pointing N/S/E/W + inner octagonal ring
  const compR = sc(30);
  g.box(CX - 1, GRADE, CZ - compR, CX + 1, GRADE, CZ + compR, P.veinsilver, 'metal');
  g.box(CX - compR, GRADE, CZ - 1, CX + compR, GRADE, CZ + 1, P.veinsilver, 'metal');

  // Four cardinal stepped approach stairs (+Z, -Z, -X, +X) grounded to y = 0
  const stairHalf = sc(11); // 14
  for (let step = 0; step < 3; step += 1) {
    const sy = Math.max(1, GRADE - 2 - step * 2);
    const off = sc(38) + step * 4;
    g.box(CX - stairHalf, 0, CZ + off, CX + stairHalf, sy, CZ + off + 3, P.obsidianMid);
    g.box(CX - stairHalf, 0, CZ - off - 3, CX + stairHalf, sy, CZ - off, P.obsidianMid);
    g.box(CX - off - 3, 0, CZ - stairHalf, CX - off, sy, CZ + stairHalf, P.obsidianMid);
    g.box(CX + off, 0, CZ - stairHalf, CX + off + 3, sy, CZ + stairHalf, P.obsidianMid);
    // Silver nosing strip on each step
    g.box(CX - stairHalf, sy, CZ + off + 3, CX + stairHalf, sy, CZ + off + 3, P.stoneTrim);
    g.box(CX - stairHalf, sy, CZ - off - 3, CX + stairHalf, sy, CZ - off - 3, P.stoneTrim);
    g.box(CX - off - 3, sy, CZ - stairHalf, CX - off - 3, sy, CZ + stairHalf, P.stoneTrim);
    g.box(CX + off + 3, sy, CZ - stairHalf, CX + off + 3, sy, CZ + stairHalf, P.stoneTrim);
  }

  // 2. Eight-Column Fluted Obsidian & Veinsilver Colonnade (y = GRADE+1 .. PLATE)
  // Positioned cleanly on the octagonal perimeter framing 4 cardinal passages (width 1.92m+)
  const colOffA = sc(13); // 17
  const colOffB = sc(33); // 42
  const colCoords = [
    [CX - colOffA, CZ + colOffB], [CX + colOffA, CZ + colOffB], // South pair (+Z)
    [CX - colOffA, CZ - colOffB], [CX + colOffA, CZ - colOffB], // North pair (-Z)
    [CX - colOffB, CZ - colOffA], [CX - colOffB, CZ + colOffA], // West pair (-X)
    [CX + colOffB, CZ - colOffA], [CX + colOffB, CZ + colOffA], // East pair (+X)
  ];
  for (const [px, pz] of colCoords) {
    clampBox(g, px - 4, GRADE + 1, pz - 4, px + 4, GRADE + 6, pz + 4, P.obsidianDark);
    clampBox(g, px - 3, GRADE + 7, pz - 3, px + 3, PLATE, pz + 3, P.obsidianMid);
    // Veinsilver decorative shaft collars & stepped stone capitals
    clampBox(g, px - 4, sc(20), pz - 4, px + 4, sc(20) + 1, pz + 4, P.veinsilver, 'metal');
    clampBox(g, px - 4, sc(36), pz - 4, px + 4, sc(36) + 1, pz + 4, P.veinsilver, 'metal');
    clampBox(g, px - 4, PLATE - 3, pz - 4, px + 4, PLATE, pz + 4, P.stoneTrim);
  }

  // Four cardinal archway lintels, steppedPier pilasters & carved archRing voussoirs on +Z, -Z, -X, +X
  const frontStamp = wallFrame(g, 'front', CZ + colOffB);
  const rearStamp = wallFrame(g, 'rear', CZ - colOffB);
  const leftStamp = wallFrame(g, 'left', CX - colOffB);
  const rightStamp = wallFrame(g, 'right', CX + colOffB);
  for (const st of [frontStamp, rearStamp, leftStamp, rightStamp]) {
    steppedPier(st, {
      center: CX - colOffA,
      base: GRADE + 1,
      spring: sc(36),
      half: 2,
      stone: P.stoneTrim,
      trim: P.obsidianDark,
    });
    steppedPier(st, {
      center: CX + colOffA,
      base: GRADE + 1,
      spring: sc(36),
      half: 2,
      stone: P.stoneTrim,
      trim: P.obsidianDark,
    });
    archRing(st, {
      center: CX,
      spring: sc(36),
      radius: sc(11),
      thickness: 3,
      depth: 3,
      stone: P.stoneTrim,
      joint: P.obsidianDark,
      key: P.veinsilver,
    });
  }

  // Octagonal colonnade entablature ring-beam (y = PLATE-3 .. PLATE+3)
  fillOctagonLayer(g, PLATE - 3, PLATE + 3, sc(36), P.obsidianDark);
  fillOctagonLayer(g, PLATE, PLATE + 1, sc(36) + 1, P.stoneTrim);
  fillOctagonLayer(g, PLATE - 3, PLATE + 3, sc(30), 0); // Carve open central ceiling well
  // Clear cardinal arch throats cleanly under ring-beam
  const throatHalf = sc(10); // 13
  const throatTop = sc(42); // 54
  g.clearBox(CX - throatHalf, GRADE + 1, CZ + sc(28), CX + throatHalf, throatTop, CZ + sc(38));
  g.clearBox(CX - throatHalf, GRADE + 1, CZ - sc(38), CX + throatHalf, throatTop, CZ - sc(28));
  g.clearBox(CX - sc(38), GRADE + 1, CZ - throatHalf, CX - sc(28), throatTop, CZ + throatHalf);
  g.clearBox(CX + sc(28), GRADE + 1, CZ - throatHalf, CX + sc(38), throatTop, CZ + throatHalf);

  // 3. Four Diagonal Lattice Balustrade Screens & Recessed Fluorite Glazing (`glassPanes`)
  const glassRecs = [];
  const diagBays = [
    { x0: CX - colOffB, z0: CZ + colOffA, x1: CX - colOffA, z1: CZ + colOffB, axis: 'z', gx: CX - sc(23), gz: CZ + sc(23) },
    { x0: CX + colOffA, z0: CZ + colOffB, x1: CX + colOffB, z1: CZ + colOffA, axis: 'z', gx: CX + sc(23), gz: CZ + sc(23) },
    { x0: CX - colOffB, z0: CZ - colOffA, x1: CX - colOffA, z1: CZ - colOffB, axis: 'z', gx: CX - sc(23), gz: CZ - sc(23) },
    { x0: CX + colOffA, z0: CZ - colOffB, x1: CX + colOffB, z1: CZ - colOffA, axis: 'z', gx: CX + sc(23), gz: CZ - sc(23) },
  ];
  for (const bay of diagBays) {
    // 6-connected stepped obsidian & veinsilver diagonal screen wall
    const steps = 26;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const bx = Math.round(bay.x0 + t * (bay.x1 - bay.x0));
      const bz = Math.round(bay.z0 + t * (bay.z1 - bay.z0));
      clampBox(g, bx - 1, GRADE + 1, bz - 1, bx + 1, sc(16), bz + 1, P.obsidianMid);
      clampBox(g, bx - 1, sc(16) + 1, bz - 1, bx + 1, sc(17), bz + 1, P.stoneTrim);
      // Upper lattice frieze rail connecting diagonal columns cleanly
      clampBox(g, bx - 1, sc(44), bz - 1, bx + 1, PLATE - 1, bz + 1, P.obsidianDark);
      if (i % 6 === 0) {
        clampBox(g, bx, sc(17) + 1, bz, bx, sc(44) - 1, bz, P.veinsilver, 'metal');
      }
    }
    glassRecs.push({
      axis: bay.axis,
      x: bay.gx,
      y: sc(30),
      z: bay.gz,
      w: 1.15,
      h: 1.55,
    });
  }

  // 4. Double-Tiered Bioluminescent Indigo-and-Cyan Giant Glowcap Fungal Dome Canopy (y = PLATE+3 .. DOME_TOP)
  const lowY0 = sc(52); // 67
  const lowY1 = sc(72); // 92
  const lowSpan = lowY1 - lowY0;
  for (let y = lowY0; y <= lowY1; y += 1) {
    const t = (y - lowY0) / lowSpan;
    const rOuter = Math.round(sc(46) - t * t * sc(22));
    const rInner = Math.max(sc(16), rOuter - 6);
    const capBrush = y % 5 === 0 ? P.capViolet : (y % 5 === 2 ? P.capTealRim : (y % 2 === 0 ? P.capIndigo : P.capIndigoDark));
    fillOctagonLayer(g, y, y, rOuter, capBrush);
    if (y < sc(68)) {
      fillOctagonLayer(g, y, y, rInner, 0);
    }
  }
  // Underside pale cyan gill ring visible under the broad fungal eaves
  fillOctagonLayer(g, sc(51), lowY0, sc(43), P.gillCyan);
  fillOctagonLayer(g, sc(51), lowY0, sc(34), 0);

  // Flush-inlaid bioluminescent spore freckle clusters on lower glowcap canopy (emissive_rune 3x3x3)
  const sporeSpots = [
    [CX - sc(28), sc(60), CZ + sc(28)], [CX + sc(28), sc(60), CZ + sc(28)],
    [CX - sc(28), sc(60), CZ - sc(28)], [CX + sc(28), sc(60), CZ - sc(28)],
    [CX, sc(63), CZ + sc(37)], [CX, sc(63), CZ - sc(37)],
    [CX - sc(37), sc(63), CZ], [CX + sc(37), sc(63), CZ],
  ];
  for (const [sx, sy, sz] of sporeSpots) {
    clampBox(g, sx - 1, sy, sz - 1, sx + 1, sy + 2, sz + 1, P.runeTeal, 'emissive_rune');
  }

  // Upper luminous clerestory neck drum (y = sc(70)..sc(78), R = sc(19)) with continuous emissive_glow band!
  fillOctagonLayer(g, sc(70), sc(78), sc(19), P.obsidianDark);
  fillOctagonLayer(g, sc(72), sc(76), sc(20), P.cyanGlow, 'emissive_glow');
  // 8 vertical veinsilver ribs straddling the luminous clerestory band
  const neckR = sc(20); // 26
  const neckDiag = sc(14); // 18
  for (const [dx, dz] of [
    [0, neckR], [0, -neckR], [neckR, 0], [-neckR, 0],
    [neckDiag, neckDiag], [-neckDiag, neckDiag], [neckDiag, -neckDiag], [-neckDiag, -neckDiag],
  ]) {
    clampBox(g, CX + dx - 1, sc(70), CZ + dz - 1, CX + dx + 1, sc(79), CZ + dz + 1, P.veinsilver, 'metal');
  }

  // Upper secondary glowcap crown dome (y = sc(78)..DOME_TOP, radius sc(29) tapering smoothly to 5)
  const upY0 = sc(78); // 100
  const upSpan = DOME_TOP - upY0;
  for (let y = upY0; y <= DOME_TOP; y += 1) {
    const t = (y - upY0) / upSpan;
    const rOuter = Math.max(5, Math.round(sc(29) - t * t * sc(25)));
    const capBrush = y % 4 === 0 ? P.capViolet : (y % 4 === 2 ? P.capIndigoDark : P.capIndigo);
    fillOctagonLayer(g, y, y, rOuter, capBrush);
  }
  // Underside cyan gill ring of upper glowcap crown
  fillOctagonLayer(g, sc(77), upY0, sc(26), P.gillCyan);
  fillOctagonLayer(g, sc(77), upY0, sc(19), P.obsidianDark);
  // Veinsilver crown finial socket at DOME_TOP
  clampBox(g, CX - 3, DOME_TOP, CZ - 3, CX + 3, DOME_TOP + 3, CZ + 3, P.veinsilver, 'metal');

  // 5. Four Cardinal Hanging Cyan-Blue Glowcap Cage Lanterns (flush `emissive_glow` cores!)
  const lanOff = sc(40); // 51
  const lanIn = sc(36); // 46
  const lanY = sc(49); // 63
  clampBox(g, CX - 1, lanY, CZ + lanIn, CX + 1, lanY + 1, CZ + lanOff, P.veinsilver, 'metal');
  addGlowcapLantern(g, CX, lanY, CZ + lanOff, P);
  clampBox(g, CX - 1, lanY, CZ - lanOff, CX + 1, lanY + 1, CZ - lanIn, P.veinsilver, 'metal');
  addGlowcapLantern(g, CX, lanY, CZ - lanOff, P);
  clampBox(g, CX - lanOff, lanY, CZ - 1, CX - lanIn, lanY + 1, CZ + 1, P.veinsilver, 'metal');
  addGlowcapLantern(g, CX - lanOff, lanY, CZ, P);
  clampBox(g, CX + lanIn, lanY, CZ - 1, CX + lanOff, lanY + 1, CZ + 1, P.veinsilver, 'metal');
  addGlowcapLantern(g, CX + lanOff, lanY, CZ, P);

  // South eaves bracket for swinging spore wind-chime sign
  clampBox(g, CX + sc(16), sc(46), CZ + sc(34), CX + sc(18), sc(47) + 1, CZ + sc(38), P.veinsilver, 'metal');

  // 6. Central Fluorite Wayfinder Obelisk, Scout Tea-Hearth, Bench & Supply Chest
  // Central carved obsidian & fluorite wayfinder obelisk
  g.box(CX - sc(5), GRADE + 1, CZ - sc(5), CX + sc(5), GRADE + sc(4), CZ + sc(5), P.obsidianDark);
  g.box(CX - sc(4), GRADE + sc(5), CZ - sc(4), CX + sc(4), GRADE + sc(6), CZ + sc(4), P.stoneTrim);
  g.box(CX - sc(3), GRADE + sc(7), CZ - sc(3), CX + sc(3), GRADE + sc(16), CZ + sc(3), P.obsidianMid);
  // Flush glowing cyan-violet fluorite wayfinder crystal core (`emissive_rune`)
  g.box(CX - 2, GRADE + sc(17), CZ - 2, CX + 2, GRADE + sc(21), CZ + 2, P.runeTeal, 'emissive_rune');
  g.box(CX - 1, GRADE + sc(22), CZ - 1, CX + 1, GRADE + sc(24), CZ + 1, P.cyanGlow, 'emissive_rune');

  // Southwest blackstone scout tea-hearth + glowing ember bed + bench
  g.box(sc(30), GRADE + 1, sc(64), sc(40), GRADE + sc(8), sc(74), P.obsidianDark);
  g.clearBox(sc(33), GRADE + sc(4), sc(67), sc(37), GRADE + sc(8), sc(71));
  clampBox(g, sc(34), GRADE + sc(4), sc(68), sc(36), GRADE + sc(5), sc(70), P.emberTeal, 'emissive_glow');
  // Iron tea kettle resting solidly across hearth rim
  clampBox(g, sc(32), GRADE + sc(8), sc(66), sc(38), GRADE + sc(8) + 1, sc(72), P.ironDark, 'metal');
  clampBox(g, sc(33), GRADE + sc(9), sc(67), sc(37), GRADE + sc(11), sc(71), P.ironDark, 'metal');
  clampBox(g, sc(35), GRADE + sc(12), sc(69), sc(35) + 1, GRADE + sc(12) + 1, sc(69) + 1, P.veinsilver, 'metal');
  // Obsidian traveler rest bench facing the tea-hearth
  clampBox(g, sc(30), GRADE + 1, sc(56), sc(32), GRADE + sc(5), sc(60), P.obsidianDark);
  clampBox(g, sc(40), GRADE + 1, sc(56), sc(42), GRADE + sc(5), sc(60), P.obsidianDark);
  clampBox(g, sc(29), GRADE + sc(6), sc(55), sc(43), GRADE + sc(7), sc(61), P.stoneTrim);

  // Northwest wayfarer spore-lantern & cave-tea supply chest
  clampBox(g, sc(32), GRADE + 1, sc(34), sc(42), GRADE + sc(8), sc(44), P.woodDark);
  clampBox(g, sc(32), GRADE + sc(5), sc(34), sc(42), GRADE + sc(5) + 1, sc(44), P.veinsilver, 'metal');
  clampBox(g, sc(42), GRADE + sc(5), sc(38), sc(42), GRADE + sc(7), sc(40), P.cyanGlow, 'emissive_glow');

  // 7. Northeast Dry-Carved Subterranean Drip-Spring Pool (strict v2 waterLayout, ZERO static water voxels!)
  g.box(POOL_X0 - 3, GRADE + 1, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, P.mossSlate);
  g.box(POOL_X0 - 3, POOL_RIM_Y, POOL_Z0 - 3, POOL_X1 + 3, POOL_RIM_Y, POOL_Z1 + 3, P.stoneTrim);
  // Dry-carve basin cavity down to POOL_FLOOR_Y
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 5, POOL_Z1);
  // Carved veinsilver stalactite drip-spout feeding the spring pool from northeast eaves column
  clampBox(g, POOL_X1 + 1, sc(18), sc(37), POOL_X1 + 3, PLATE, sc(39), P.veinsilver, 'metal');
  clampBox(g, POOL_X1 - 3, sc(17), sc(37), POOL_X1 + 1, sc(18), sc(39), P.veinsilver, 'metal');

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
        id: `drow_pavilion_lattice_glass_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([rec.w, rec.h]),
        rotation: Object.freeze([0, idx % 2 === 0 ? Math.PI * 0.25 : -Math.PI * 0.25, 0]),
        tint: P.glassTint,
        opacity: 0.42,
      })
    )
  );

  // 4 Silver-Trimmed Deep-Violet Spider-Silk Drapes (`clothParts`, strict `pin: 'top'`)
  const clothOff = sc(25); // 32
  const clothY = sc(46); // 59
  const clothSpecs = [
    { id: 'sw_spider_silk_drape', x: CX - clothOff, y: clothY, z: CZ + clothOff, w: 0.85, h: 1.8, rotY: Math.PI * 0.25, tint: P.silkViolet, phase: 0.0 },
    { id: 'se_spider_silk_drape', x: CX + clothOff, y: clothY, z: CZ + clothOff, w: 0.85, h: 1.8, rotY: -Math.PI * 0.25, tint: P.silkBlue, phase: 0.8 },
    { id: 'nw_spider_silk_drape', x: CX - clothOff, y: clothY, z: CZ - clothOff, w: 0.85, h: 1.8, rotY: -Math.PI * 0.25, tint: P.silkBlue, phase: 1.6 },
    { id: 'ne_spider_silk_drape', x: CX + clothOff, y: clothY, z: CZ - clothOff, w: 0.85, h: 1.8, rotY: Math.PI * 0.25, tint: P.silkViolet, phase: 2.4 },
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

  // Strict v2 waterLayout (1 dry-carved subterranean drip-spring pool + 1 stalactite spout pour flow)
  

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (scaled 1.28x to 0.0625m, localMinY === 0)
  // (a) Operable veinsilver spider-lattice south waygate leaf (`actuator` + `travel: 'rotate'`)
  const gateGrid = new VoxelCraftGrid(26, 34, 3, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 2, 33, 2, P.ironDark, 'metal');
  gateGrid.box(23, 0, 0, 25, 33, 2, P.ironDark, 'metal');
  gateGrid.box(0, 0, 0, 25, 2, 2, P.ironDark, 'metal');
  gateGrid.box(0, 31, 0, 25, 33, 2, P.ironDark, 'metal');
  gateGrid.box(12, 3, 0, 13, 30, 2, P.veinsilver, 'metal');
  gateGrid.box(3, 16, 0, 22, 17, 2, P.veinsilver, 'metal');
  gateGrid.box(20, 14, 1, 22, 19, 2, P.cyanGlow, 'emissive_glow');
  const gatePivot = Object.freeze([toX(CX - sc(10)), toY(GRADE + 1), toZ(CZ + colOffB)]);

  // (b) Swinging bioluminescent spore wind-chime sign under south eaves (`oscillate`)
  const chimeGrid = new VoxelCraftGrid(13, 15, 3, { voxelSizeMeters: VS });
  chimeGrid.box(3, 12, 0, 3, 14, 2, P.veinsilver, 'metal');
  chimeGrid.box(9, 12, 0, 9, 14, 2, P.veinsilver, 'metal');
  chimeGrid.box(0, 3, 0, 12, 11, 2, P.capIndigo);
  chimeGrid.box(3, 5, 0, 9, 8, 2, P.cyanGlow, 'emissive_glow');
  chimeGrid.box(3, 0, 0, 3, 2, 2, P.veinsilver, 'metal');
  chimeGrid.box(6, 0, 0, 6, 2, 2, P.veinsilver, 'metal');
  chimeGrid.box(9, 0, 0, 9, 2, 2, P.veinsilver, 'metal');
  const chimePivot = Object.freeze([toX(CX + sc(17)), toY(sc(35)), toZ(CZ + sc(38))]);

  // (c) Veinsilver astral crescent weathervane atop upper glowcap dome (`wind`)
  const vaneGrid = new VoxelCraftGrid(16, 13, 5, { voxelSizeMeters: VS });
  vaneGrid.box(7, 0, 1, 8, 12, 3, P.ironDark, 'metal');
  vaneGrid.box(0, 6, 1, 15, 8, 3, P.veinsilver, 'metal');
  vaneGrid.box(0, 5, 1, 3, 10, 3, P.cyanGlow, 'emissive_glow');
  vaneGrid.box(12, 5, 1, 15, 10, 3, P.runeTeal, 'emissive_rune');
  const vanePivot = Object.freeze([toX(CX), toY(DOME_TOP + 3), toZ(CZ)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gatePivot }),
    Object.freeze({ ...kineticParts[1], pivot: chimePivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  rawCtx?.inspectGrid?.(g, 'root');
  const handle = finish(effectiveId, g, { ...rawCtx, lodLevel }, {
    roughness: 0.72,
    metalness: 0.28,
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
  const chimeNode = buildKineticSubNode(CHIME_NODE, chimeGrid, chimePivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    gateNode,
    chimeNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[7.625,8,7.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"chamber","x":0,"z":0,"hx":3.05,"hz":3.05,"floorY":0,"ceiling":6.8}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
