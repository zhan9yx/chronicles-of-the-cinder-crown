/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/p4s2_drow_glowcap_waypavilion.js
 * Phase 4 Wave P4B21 (Cross-Seat neon02) Building Asset Upgrade:
 * `c7_homeb_drow_glowcap_waypavilion` - 萤蕈引路亭 (Drow Glowcap Wayfinder Pavilion).
 *
 * Subterranean Crossroads Glowcap Wayfinder Pavilion Architecture:
 *  - Grounded octagonal obsidian-basalt courtyard apron and stepped plinth (`8.96m x 8.96m x 8.96m`,
 *    VS = 0.08m, front +Z, `bufMinY === 0`, `groundOffsetY === 0`) with four cardinal approach
 *    stairs and veinsilver compass floor inlay.
 *  - Eight-column fluted obsidian and veinsilver colonnade framing four open cardinal archways
 *    and four diagonal spider-lattice balustrade bays with recessed fluorite-tinted arched glazing
 *    (`glassPanes` with positive 2-tuple size) and 4 silver-trimmed deep-violet silk eaves drapes
 *    (`clothParts`, `pin: 'top'`).
 *  - Double-tiered bioluminescent indigo-and-cyan giant glowcap fungal dome canopy with radial
 *    cyan gill ribs, flush-inlaid bioluminescent spore clusters (`emissive_rune` >= 2x2x2), and
 *    luminous clerestory neck band (`emissive_glow`).
 *  - Four cardinal hanging cyan-blue glowcap cage lanterns (`emissive_glow` 3x3x3 cores), central
 *    carved fluorite wayfinder obelisk (`emissive_rune` 3x5x3 core), southwest blackstone scout
 *    tea-hearth (`emissive_glow` 3x2x3 ember bed) & rest bench, and northwest 12-slot supply chest.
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
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_drow_glowcap_waypavilion';

const VS = 0.08; // 0.08m per voxel
const W = 112;   // 8.96m
const H = 112;   // 8.96m
const D = 112;   // 8.96m

const CX = 56;
const CZ = 56;

const GRADE = 6;   // Octagonal obsidian dais floor at y=6 (0.48m)
const PLATE = 50;  // Colonnade entablature ring-beam at y=50 (4.00m)
const DOME_TOP = 96; // Upper glowcap fungal crown peak at y=96 (7.68m)

// Northeast dry-carved subterranean drip-spring stone pool (strict v2 waterLayout)
const POOL_X0 = 66;
const POOL_X1 = 78;
const POOL_Z0 = 32;
const POOL_Z1 = 44;
const POOL_FLOOR_Y = 6;
const POOL_LEVEL_Y = 11;
const POOL_RIM_Y = 13;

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
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.veinsilver, 'metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.capIndigoFlat);
  // Flush-mounted 3x3x3 cyan bioluminescent emissive_glow core (zero detached cells!)
  clampBox(g, cx - 1, topY - 7, cz - 1, cx + 1, topY - 5, cz + 1, P.cyanGlow, 'emissive_glow');
  // Veinsilver cage ribs connecting hood to lower silver collar
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 4, cz + dz, P.veinsilver, 'metal');
    }
  }
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 8, cz + 2, P.veinsilver, 'metal');
  clampBox(g, cx, topY - 10, cz, cx, topY - 9, cz, P.gillCyan);
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Legal surface names only; immediately evaluated integer flat colors + surface-craft brushes
  const evalColor = (surface, hex) => paint(surface, hex)(0, 0, 0);

  const P = {
    apronBasalt: paint('ashlar', 0x262b38),
    obsidianDark: paint('ashlar', 0x202430),
    obsidianMid: paint('ashlar', 0x353c4f),
    obsidianLight: paint('ashlar', 0x4c556e),
    mossSlate: paint('ashlar', 0x354d5e),
    stoneTrim: evalColor('ashlar', 0x67728c),
    veinsilver: evalColor('metal', 0xb6c6dc),
    ironDark: evalColor('metal', 0x262936),
    capIndigo: paint('tile', 0x353166),
    capIndigoDark: paint('tile', 0x25214a),
    capIndigoFlat: evalColor('tile', 0x353166),
    capViolet: paint('tile', 0x4e3678),
    gillCyan: evalColor('plaster', 0x4da8bd),
    silkViolet: evalColor('silk', 0x4b2f6e),
    silkBlue: evalColor('silk', 0x355882),
    woodDark: evalColor('timber', 0x383247),
    cyanGlow: evalColor('glaze', 0x52ffea),
    runeTeal: evalColor('glaze', 0x7a6bff),
    emberTeal: evalColor('glaze', 0x48e5c2),
    glassTint: evalColor('glaze', 0x78e8f5),
  };

  // 1. Grounded Octagonal Obsidian-Basalt Courtyard Apron (y = 0..1) & Stepped Dais (y = 0..GRADE)
  fillOctagonLayer(g, 0, 1, 46, P.apronBasalt);
  fillOctagonLayer(g, 0, 3, 40, P.obsidianDark);
  fillOctagonLayer(g, 4, GRADE - 1, 38, P.obsidianMid);
  fillOctagonLayer(g, GRADE, GRADE, 38, P.stoneTrim);
  fillOctagonLayer(g, GRADE, GRADE, 35, P.obsidianLight);

  // Veinsilver cardinal compass floor inlay pointing N/S/E/W
  g.box(CX - 1, GRADE, CZ - 30, CX + 1, GRADE, CZ + 30, P.veinsilver, 'metal');
  g.box(CX - 30, GRADE, CZ - 1, CX + 30, GRADE, CZ + 1, P.veinsilver, 'metal');

  // Four cardinal stepped approach stairs (+Z, -Z, -X, +X) grounded to y = 0
  for (let step = 0; step < 3; step += 1) {
    const sy = GRADE - 1 - step * 2;
    const off = 38 + step * 3;
    g.box(CX - 11, 0, CZ + off, CX + 11, sy, CZ + off + 2, P.obsidianMid);
    g.box(CX - 11, 0, CZ - off - 2, CX + 11, sy, CZ - off, P.obsidianMid);
    g.box(CX - off - 2, 0, CZ - 11, CX - off, sy, CZ + 11, P.obsidianMid);
    g.box(CX + off, 0, CZ - 11, CX + off + 2, sy, CZ + 11, P.obsidianMid);
  }

  // 2. Eight-Column Fluted Obsidian & Veinsilver Colonnade (y = GRADE+1 .. PLATE)
  // Positioned cleanly on the octagonal perimeter framing 4 cardinal passages (width 24 voxels = 1.92m)
  const colCoords = [
    [CX - 13, CZ + 33], [CX + 13, CZ + 33], // South pair (+Z)
    [CX - 13, CZ - 33], [CX + 13, CZ - 33], // North pair (-Z)
    [CX - 33, CZ - 13], [CX - 33, CZ + 13], // West pair (-X)
    [CX + 33, CZ - 13], [CX + 33, CZ + 13], // East pair (+X)
  ];
  for (const [px, pz] of colCoords) {
    clampBox(g, px - 3, GRADE + 1, pz - 3, px + 3, GRADE + 5, pz + 3, P.obsidianDark);
    clampBox(g, px - 2, GRADE + 6, pz - 2, px + 2, PLATE, pz + 2, P.obsidianMid);
    // Veinsilver decorative shaft collars & capitals
    clampBox(g, px - 3, 20, pz - 3, px + 3, 21, pz + 3, P.veinsilver, 'metal');
    clampBox(g, px - 3, 36, pz - 3, px + 3, 37, pz + 3, P.veinsilver, 'metal');
    clampBox(g, px - 3, PLATE - 2, pz - 3, px + 3, PLATE, pz + 3, P.stoneTrim);
  }

  // Four cardinal archway lintels & carved arch rings (`archRing`) on +Z, -Z, -X, +X
  const frontStamp = wallFrame(g, 'front', CZ + 33);
  const rearStamp = wallFrame(g, 'rear', CZ - 33);
  const leftStamp = wallFrame(g, 'left', CX - 33);
  const rightStamp = wallFrame(g, 'right', CX + 33);
  for (const st of [frontStamp, rearStamp, leftStamp, rightStamp]) {
    archRing(st, {
      center: CX,
      spring: 36,
      radius: 11,
      thickness: 2,
      depth: 2,
      stone: P.stoneTrim,
      joint: P.obsidianDark,
      key: P.veinsilver,
    });
  }

  // Octagonal colonnade entablature ring-beam (y = PLATE-2 .. PLATE+2)
  fillOctagonLayer(g, PLATE - 2, PLATE + 2, 36, P.obsidianDark);
  fillOctagonLayer(g, PLATE - 2, PLATE + 2, 30, 0); // Carve open central ceiling well
  // Clear cardinal arch throats cleanly under ring-beam
  g.clearBox(CX - 10, GRADE + 1, CZ + 28, CX + 10, 42, CZ + 38);
  g.clearBox(CX - 10, GRADE + 1, CZ - 38, CX + 10, 42, CZ - 28);
  g.clearBox(CX - 38, GRADE + 1, CZ - 10, CX - 28, 42, CZ + 10);
  g.clearBox(CX + 28, GRADE + 1, CZ - 10, CX + 38, 42, CZ + 10);

  // 3. Four Diagonal Lattice Balustrade Screens & Recessed Fluorite Glazing (`glassPanes`)
  const glassRecs = [];
  const diagBays = [
    { x0: CX - 33, z0: CZ + 13, x1: CX - 13, z1: CZ + 33, axis: 'z', gx: CX - 23, gz: CZ + 23 },
    { x0: CX + 13, z0: CZ + 33, x1: CX + 33, z1: CZ + 13, axis: 'z', gx: CX + 23, gz: CZ + 23 },
    { x0: CX - 33, z0: CZ - 13, x1: CX - 13, z1: CZ - 33, axis: 'z', gx: CX - 23, gz: CZ - 23 },
    { x0: CX + 13, z0: CZ - 33, x1: CX + 33, z1: CZ - 13, axis: 'z', gx: CX + 23, gz: CZ - 23 },
  ];
  for (const bay of diagBays) {
    // 6-connected stepped obsidian & veinsilver diagonal screen wall (y = GRADE+1 .. 22)
    const steps = 20;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const bx = Math.round(bay.x0 + t * (bay.x1 - bay.x0));
      const bz = Math.round(bay.z0 + t * (bay.z1 - bay.z0));
      clampBox(g, bx - 1, GRADE + 1, bz - 1, bx + 1, 16, bz + 1, P.obsidianMid);
      clampBox(g, bx - 1, 17, bz - 1, bx + 1, 17, bz + 1, P.stoneTrim);
      // Upper lattice frieze rail (y = 38..48) connecting diagonal columns cleanly
      clampBox(g, bx - 1, 44, bz - 1, bx + 1, PLATE - 1, bz + 1, P.obsidianDark);
      if (i % 5 === 0) {
        clampBox(g, bx, 18, bz, bx, 43, bz, P.veinsilver, 'metal');
      }
    }
    glassRecs.push({
      axis: bay.axis,
      x: bay.gx,
      y: 30,
      z: bay.gz,
      w: 1.15,
      h: 1.55,
    });
  }

  // 4. Double-Tiered Bioluminescent Indigo-and-Cyan Giant Glowcap Fungal Dome Canopy (y = PLATE+2 .. DOME_TOP)
  // Lower broad glowcap umbrella (y = 52..72, radius 46 tapering smoothly to 24)
  for (let y = 52; y <= 72; y += 1) {
    const t = (y - 52) / 20;
    const rOuter = Math.round(46 - t * t * 22);
    const rInner = Math.max(16, rOuter - 5);
    const capBrush = y % 4 === 0 ? P.capViolet : (y % 2 === 0 ? P.capIndigo : P.capIndigoDark);
    fillOctagonLayer(g, y, y, rOuter, capBrush);
    if (y < 68) {
      // Hollow underside cavity lined with pale cyan gill ribs
      fillOctagonLayer(g, y, y, rInner, 0);
    }
  }
  // Underside pale cyan gill ring visible under the broad fungal eaves
  fillOctagonLayer(g, 51, 52, 43, P.gillCyan);
  fillOctagonLayer(g, 51, 52, 34, 0);

  // Flush-inlaid bioluminescent spore freckle clusters on lower glowcap canopy (emissive_rune 2x2x2)
  const sporeSpots = [
    [CX - 28, 60, CZ + 28], [CX + 28, 60, CZ + 28],
    [CX - 28, 60, CZ - 28], [CX + 28, 60, CZ - 28],
    [CX, 63, CZ + 37], [CX, 63, CZ - 37],
    [CX - 37, 63, CZ], [CX + 37, 63, CZ],
  ];
  for (const [sx, sy, sz] of sporeSpots) {
    clampBox(g, sx - 1, sy, sz - 1, sx + 1, sy + 2, sz + 1, P.runeTeal, 'emissive_rune');
  }

  // Upper luminous clerestory neck drum (y = 70..78, R = 19) with continuous emissive_glow band!
  fillOctagonLayer(g, 70, 78, 19, P.obsidianDark);
  fillOctagonLayer(g, 72, 76, 20, P.cyanGlow, 'emissive_glow');
  // 8 vertical veinsilver ribs straddling the luminous clerestory band
  for (const [dx, dz] of [
    [0, 20], [0, -20], [20, 0], [-20, 0],
    [14, 14], [-14, 14], [14, -14], [-14, -14],
  ]) {
    clampBox(g, CX + dx - 1, 70, CZ + dz - 1, CX + dx + 1, 79, CZ + dz + 1, P.veinsilver, 'metal');
  }

  // Upper secondary glowcap crown dome (y = 78..DOME_TOP, radius 29 tapering smoothly to 4)
  for (let y = 78; y <= DOME_TOP; y += 1) {
    const t = (y - 78) / (DOME_TOP - 78);
    const rOuter = Math.max(4, Math.round(29 - t * t * 25));
    const capBrush = y % 3 === 0 ? P.capViolet : P.capIndigo;
    fillOctagonLayer(g, y, y, rOuter, capBrush);
  }
  // Underside cyan gill ring of upper glowcap crown
  fillOctagonLayer(g, 77, 78, 26, P.gillCyan);
  fillOctagonLayer(g, 77, 78, 19, P.obsidianDark);
  // Veinsilver crown finial socket at DOME_TOP
  clampBox(g, CX - 2, DOME_TOP, CZ - 2, CX + 2, DOME_TOP + 2, CZ + 2, P.veinsilver, 'metal');

  // 5. Four Cardinal Hanging Cyan-Blue Glowcap Cage Lanterns (flush 3x3x3 `emissive_glow` cores!)
  clampBox(g, CX - 1, 49, CZ + 36, CX + 1, 50, CZ + 40, P.veinsilver, 'metal');
  addGlowcapLantern(g, CX, 49, CZ + 40, P);
  clampBox(g, CX - 1, 49, CZ - 40, CX + 1, 50, CZ - 36, P.veinsilver, 'metal');
  addGlowcapLantern(g, CX, 49, CZ - 40, P);
  clampBox(g, CX - 40, 49, CZ - 1, CX - 36, 50, CZ + 1, P.veinsilver, 'metal');
  addGlowcapLantern(g, CX - 40, 49, CZ, P);
  clampBox(g, CX + 36, 49, CZ - 1, CX + 40, 50, CZ + 1, P.veinsilver, 'metal');
  addGlowcapLantern(g, CX + 40, 49, CZ, P);

  // South eaves bracket for swinging spore wind-chime sign (x = CX+17, z = CZ+37..40)
  clampBox(g, CX + 16, 46, CZ + 34, CX + 18, 47, CZ + 38, P.veinsilver, 'metal');

  // 6. Central Fluorite Wayfinder Obelisk, Scout Tea-Hearth, Bench & Supply Chest
  // Central carved obsidian & fluorite wayfinder obelisk (x = 51..61, z = 51..61)
  g.box(CX - 5, GRADE + 1, CZ - 5, CX + 5, GRADE + 4, CZ + 5, P.obsidianDark);
  g.box(CX - 4, GRADE + 5, CZ - 4, CX + 4, GRADE + 6, CZ + 4, P.stoneTrim);
  g.box(CX - 3, GRADE + 7, CZ - 3, CX + 3, GRADE + 16, CZ + 3, P.obsidianMid);
  // Flush glowing cyan-violet fluorite wayfinder crystal core (`emissive_rune` 3x5x3)
  g.box(CX - 1, GRADE + 17, CZ - 1, CX + 1, GRADE + 21, CZ + 1, P.runeTeal, 'emissive_rune');
  g.box(CX, GRADE + 22, CZ, CX, GRADE + 24, CZ, P.cyanGlow, 'emissive_rune');

  // Southwest blackstone scout tea-hearth (x = 30..40, z = 64..74) + glowing ember bed + bench
  g.box(30, GRADE + 1, 64, 40, GRADE + 8, 74, P.obsidianDark);
  g.clearBox(33, GRADE + 4, 67, 37, GRADE + 8, 71);
  clampBox(g, 34, GRADE + 4, 68, 36, GRADE + 5, 70, P.emberTeal, 'emissive_glow');
  // Iron tea kettle resting solidly across hearth rim
  clampBox(g, 32, GRADE + 8, 66, 38, GRADE + 8, 72, P.ironDark, 'metal');
  clampBox(g, 33, GRADE + 9, 67, 37, GRADE + 11, 71, P.ironDark, 'metal');
  clampBox(g, 35, GRADE + 12, 69, 35, GRADE + 12, 69, P.veinsilver, 'metal');
  // Obsidian traveler rest bench facing the tea-hearth
  clampBox(g, 30, GRADE + 1, 56, 32, GRADE + 5, 60, P.obsidianDark);
  clampBox(g, 40, GRADE + 1, 56, 42, GRADE + 5, 60, P.obsidianDark);
  clampBox(g, 29, GRADE + 6, 55, 43, GRADE + 7, 61, P.stoneTrim);

  // Northwest wayfarer spore-lantern & cave-tea supply chest (x = 32..42, z = 34..44)
  clampBox(g, 32, GRADE + 1, 34, 42, GRADE + 8, 44, P.woodDark);
  clampBox(g, 32, GRADE + 5, 34, 42, GRADE + 5, 44, P.veinsilver, 'metal');
  clampBox(g, 42, GRADE + 5, 38, 42, GRADE + 7, 40, P.cyanGlow, 'emissive_glow');

  // 7. Northeast Dry-Carved Subterranean Drip-Spring Pool (strict v2 waterLayout, ZERO static water voxels!)
  g.box(POOL_X0 - 2, GRADE + 1, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, P.mossSlate);
  g.box(POOL_X0 - 2, POOL_RIM_Y, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, P.stoneTrim);
  // Dry-carve basin cavity down to POOL_FLOOR_Y
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 4, POOL_Z1);
  // Carved veinsilver stalactite drip-spout feeding the spring pool from northeast eaves column
  clampBox(g, POOL_X1 + 1, 18, 37, POOL_X1 + 2, PLATE, 39, P.veinsilver, 'metal');
  clampBox(g, POOL_X1 - 2, 17, 37, POOL_X1 + 1, 18, 39, P.veinsilver, 'metal');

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
  const clothSpecs = [
    { id: 'sw_spider_silk_drape', x: CX - 25, y: 46, z: CZ + 25, w: 0.85, h: 1.8, rotY: Math.PI * 0.25, tint: P.silkViolet, phase: 0.0 },
    { id: 'se_spider_silk_drape', x: CX + 25, y: 46, z: CZ + 25, w: 0.85, h: 1.8, rotY: -Math.PI * 0.25, tint: P.silkBlue, phase: 0.8 },
    { id: 'nw_spider_silk_drape', x: CX - 25, y: 46, z: CZ - 25, w: 0.85, h: 1.8, rotY: -Math.PI * 0.25, tint: P.silkBlue, phase: 1.6 },
    { id: 'ne_spider_silk_drape', x: CX + 25, y: 46, z: CZ - 25, w: 0.85, h: 1.8, rotY: Math.PI * 0.25, tint: P.silkViolet, phase: 2.4 },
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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'drow_pavilion_drip_spring',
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
        id: 'stalactite_veinsilver_drip',
        kind: 'pour',
        source: Object.freeze([toX(POOL_X1 - 2), toY(17.5), toZ(38)]),
        receiver: 'drow_pavilion_drip_spring',
        landingXZ: Object.freeze([toX(POOL_X1 - 4), toZ(38)]),
        widthM: 0.09,
      }),
    ]),
  });

  // 9. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, localMinY === 0)
  // (a) Operable veinsilver spider-lattice south waygate leaf (`actuator` + `travel: 'rotate'`)
  const gateGrid = new VoxelCraftGrid(20, 26, 2, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 1, 25, 1, P.ironDark);
  gateGrid.box(18, 0, 0, 19, 25, 1, P.ironDark);
  gateGrid.box(0, 0, 0, 19, 2, 1, P.ironDark);
  gateGrid.box(0, 23, 0, 19, 25, 1, P.ironDark);
  gateGrid.box(9, 2, 0, 10, 23, 1, P.veinsilver);
  gateGrid.box(2, 12, 0, 17, 13, 1, P.veinsilver);
  gateGrid.box(16, 11, 1, 17, 14, 1, P.cyanGlow);
  const gatePivot = Object.freeze([toX(CX - 10), toY(GRADE + 1), toZ(CZ + 33)]);

  // (b) Swinging bioluminescent spore wind-chime sign under south eaves (`oscillate`)
  const chimeGrid = new VoxelCraftGrid(10, 11, 2, { voxelSizeMeters: VS });
  chimeGrid.box(2, 9, 0, 2, 10, 1, P.veinsilver);
  chimeGrid.box(7, 9, 0, 7, 10, 1, P.veinsilver);
  chimeGrid.box(0, 2, 0, 9, 8, 1, P.capIndigoFlat);
  chimeGrid.box(2, 4, 0, 7, 6, 1, P.cyanGlow);
  chimeGrid.box(2, 0, 0, 2, 2, 1, P.veinsilver);
  chimeGrid.box(5, 0, 0, 5, 2, 1, P.veinsilver);
  chimeGrid.box(7, 0, 0, 7, 2, 1, P.veinsilver);
  const chimePivot = Object.freeze([toX(CX + 17), toY(35), toZ(CZ + 38)]);

  // (c) Veinsilver astral crescent weathervane atop upper glowcap dome (`wind`)
  const vaneGrid = new VoxelCraftGrid(12, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 1, 6, 9, 2, P.ironDark);
  vaneGrid.box(0, 5, 1, 11, 6, 2, P.veinsilver);
  vaneGrid.box(0, 4, 1, 2, 8, 2, P.cyanGlow);
  vaneGrid.box(9, 4, 1, 11, 8, 2, P.runeTeal);
  const vanePivot = Object.freeze([toX(CX), toY(DOME_TOP + 2), toZ(CZ)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gatePivot }),
    Object.freeze({ ...kineticParts[1], pivot: chimePivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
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
    waterLayout,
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
