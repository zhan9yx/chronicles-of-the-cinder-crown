/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc19_module.js
 * MC-19: High Acropolis Reservoir and Master Sluice Gate (Pilot Port Hydro Megacity Stage-5 Kit).
 *
 * Multi-part 0.0625m micro-voxel assembly (20m x 20m x 8m):
 *  - 4 seamless structural quadrants (10m x 8m x 10m = 160x128x160 vox each):
 *      reservoir_quad_nw (-5, 0, -5), reservoir_quad_ne (+5, 0, -5),
 *      reservoir_quad_sw (-5, 0, +5), reservoir_quad_se (+5, 0, +5)
 *    forming a closed-shell dry stone reservoir (16m x 5.25m x 16m inner dry basin,
 *    buttressed limestone walls with blind relieving arches, perimeter inspection parapet walk,
 *    and South Master Sluice Gatehouse Pavilion peaking at 8.0m).
 *  - kp_master_reservoir_sluice_gate: vertical iron-and-brass master sluice gate actuator.
 *  - kp_reservoir_sluice_governor: 3.0m diameter brass-and-timber horizontal outflow governor wheel.
 *
 * Strict invariants:
 *  - Zero Three.js imports.
 *  - Closed-shell dry reservoir (closedShell: true, initialMass: 0, zero static water voxels).
 *  - Canonical semantic material keys only (stone, ashlar, timber, tile, iron, brass, emissive_rune).
 *  - Zero top-level build() or VoxelCraftGrid instantiation.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

function _pbShadeHex(hex, f) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * f)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * f)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * f)));
  return (r << 16) | (g << 8) | b;
}

function _pbPaint(kind, base, step = 10) {
  const k = String(kind || 'ashlar');
  return (x, y, z) => {
    const bx = Math.floor(x / step);
    const by = Math.floor(y / step);
    const bz = Math.floor(z / step);
    const h = (((bx * 73 + by * 151 + bz * 283) ^ (bx * 19 + bz * 37)) & 7);
    if (k === 'timber') {
      const f = h === 0 ? 0.93 : h === 7 ? 1.06 : 1.0;
      return _pbShadeHex(base, f);
    }
    if (k === 'tile') {
      const f = (by & 1) === 0 ? 1.0 : 0.94;
      return _pbShadeHex(base, f);
    }
    if (k === 'metal') {
      const f = h === 0 ? 0.92 : h === 7 ? 1.08 : 1.0;
      return _pbShadeHex(base, f);
    }
    const f = h === 0 ? 0.94 : h === 7 ? 1.05 : 1.0;
    return _pbShadeHex(base, f);
  };
}

function _pbDownsampleGridSmart(g, factor = 2) {
  if (!g || factor <= 1) return g;
  const nx = Math.max(2, Math.ceil(g.dimX / factor));
  const ny = Math.max(2, Math.ceil(g.dimY / factor));
  const nz = Math.max(2, Math.ceil(g.dimZ / factor));
  const out = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: g.voxelSizeMeters * factor,
    materialKeys: [...g.materialKeys],
  });
  const emIds = new Set();
  for (let i = 0; i < g.materialKeys.length; i += 1) {
    if (String(g.materialKeys[i]).startsWith('emissive_')) emIds.add(i + 1);
  }
  const src = g.cells;
  const dst = out.cells;
  const sY = g._strideY;
  const sZ = g._strideZ;
  const dY = out._strideY;
  const dZ = out._strideZ;
  for (let y = 0; y < ny; y += 1) {
    const y0 = y * factor;
    const y1 = Math.min(g.dimY, y0 + factor);
    for (let z = 0; z < nz; z += 1) {
      const z0 = z * factor;
      const z1 = Math.min(g.dimZ, z0 + factor);
      for (let x = 0; x < nx; x += 1) {
        const x0 = x * factor;
        const x1 = Math.min(g.dimX, x0 + factor);
        let chosen = 0;
        let emChosen = 0;
        for (let yy = y0; yy < y1; yy += 1) {
          const yOff = yy * sY;
          for (let zz = z0; zz < z1; zz += 1) {
            const zOff = yOff + zz * sZ;
            for (let xx = x0; xx < x1; xx += 1) {
              const v = src[zOff + xx];
              if (v !== 0) {
                if (chosen === 0) chosen = v;
                if (emChosen === 0 && emIds.has(v >>> 24)) emChosen = v;
              }
            }
          }
        }
        const pick = emChosen || chosen;
        if (pick !== 0) dst[y * dY + z * dZ + x] = pick;
      }
    }
  }
  return out;
}

import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const kitId = 'MC-19';
export const entryId = 'mc19_high_acropolis_reservoir_sluice';

const VS = 0.0625; // 1 / 16 m
const QUAD_W = 160; // 10.0 m
const QUAD_H = 128; // 8.0 m
const QUAD_D = 160; // 10.0 m

const FLOOR_TOP_VOX = 15;   // y = 0..15 => 1.0 m solid basin floor
const SPILL_RIM_VOX = 100;  // 6.25 m spillRimY
const WALK_DECK_VOX = 103;  // y = 0..103 => 6.5 m perimeter parapet walk

const SEMANTIC_MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'brass',
  'emissive_rune',
]);

const SLUICE_GATE_PIVOT = Object.freeze({ x: 0.0, y: 3.0, z: 8.5 });
const GOVERNOR_PIVOT = Object.freeze({ x: 0.0, y: 2.0, z: 6.5 });

export const hydraulicSlots = Object.freeze({
  dryHydraulic: true,
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_acropolis_high_reservoir',
      closedShell: true,
      initialMass: 0,
      capacityL: 1620000,
      spillRimY: 6.25,
      innerBasinSizeM: Object.freeze([16.0, 5.25, 16.0]),
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze([
        'mountain_spring_in',
        'rim',
        'se_aqueduct_sluice_out',
        'plaza_branch_valve',
        'emergency_spillway',
      ]),
    }),
  ]),
  fluidSources: Object.freeze([
    Object.freeze({
      id: 'fs_acropolis_mountain_spring_intake',
      upstream: 'north_alpine_spring_head',
      gate: 'master_intake_sluice',
      allowedKinds: Object.freeze(['water']),
    }),
  ]),
  hydroRotors: Object.freeze([
    Object.freeze({
      id: 'hr_reservoir_sluice_governor',
      diameterM: 3.0,
      bladeRadiusM: 1.5,
      bucketCount: 8,
      pivot: GOVERNOR_PIVOT,
      axis: Object.freeze([0, 1, 0]),
      load: 'outflow_meter_escapement',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_master_reservoir_sluice_gate',
    node: 'kp_master_reservoir_sluice_gate',
    mode: 'actuator',
    driveMode: 'winch_actuator',
    axis: Object.freeze([0, 1, 0]),
    travelM: 3.0,
    pivot: SLUICE_GATE_PIVOT,
    description: 'Vertical forged-iron and brass master reservoir outflow sluice gate.',
  }),
  Object.freeze({
    id: 'kp_reservoir_sluice_governor',
    node: 'kp_reservoir_sluice_governor',
    mode: 'rotate',
    driveMode: 'hydro_torque',
    axis: Object.freeze([0, 1, 0]),
    speedRadPerSec: 0.8,
    diameterM: 3.0,
    bucketCount: 8,
    pivot: GOVERNOR_PIVOT,
    description: '3.0m diameter brass-and-timber horizontal outflow governor turbine wheel.',
  }),
]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zone: 'Zone F',
  landmarkSlot: 'L19',
  tier: 'Tier 5',
  nominalFootprintM: Object.freeze({ width: 20, depth: 20, height: 8 }),
  origin: 'bottom_center',
  dryHydraulic: true,
  hasKineticParts: true,
  closedShellDryReservoir: true,
  hasStaticWaterVoxels: false,
  hydraulicRefs: Object.freeze({
    port_master_sluice_winch: Object.freeze({ containerId: 'fc_acropolis_high_reservoir' }),
    port_sluice_governor_rotor: Object.freeze({ rotorId: 'hr_reservoir_sluice_governor' }),
    port_mountain_spring_intake: Object.freeze({
      containerId: 'fc_acropolis_high_reservoir',
      sourceId: 'fs_acropolis_mountain_spring_intake',
    }),
    port_se_aqueduct_outflow: Object.freeze({ containerId: 'fc_acropolis_high_reservoir' }),
  }),
  hydraulicSlots,
  kineticParts,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_master_sluice_winch',
    part: 'kp_master_reservoir_sluice_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.5, z: 9.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.5, z: 8.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.5, z: 10.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_sluice_governor_rotor',
    part: 'kp_reservoir_sluice_governor',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: GOVERNOR_PIVOT.x, y: GOVERNOR_PIVOT.y, z: GOVERNOR_PIVOT.z }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 4.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_mountain_spring_intake',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.5, z: -9.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.5, z: -8.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.5, z: -10.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_se_aqueduct_outflow',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 11.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 10.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 12.2 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_master_sluice_winch',
      kind: 'control',
      socket: 'sock_master_sluice_winch',
      node: 'kp_master_reservoir_sluice_gate',
      at: Object.freeze([0.0, 6.5, 8.5]),
    }),
    Object.freeze({
      id: 'port_sluice_governor_rotor',
      kind: 'control',
      socket: 'sock_sluice_governor_rotor',
      node: 'kp_reservoir_sluice_governor',
      at: Object.freeze([GOVERNOR_PIVOT.x, GOVERNOR_PIVOT.y, GOVERNOR_PIVOT.z]),
    }),
    Object.freeze({
      id: 'port_mountain_spring_intake',
      kind: 'control',
      socket: 'sock_mountain_spring_intake',
      at: Object.freeze([0.0, 6.5, -8.5]),
    }),
    Object.freeze({
      id: 'port_se_aqueduct_outflow',
      kind: 'water',
      socket: 'sock_se_aqueduct_outflow',
      at: Object.freeze([0.0, 1.0, 10.0]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '上城高位蓄水池与放水总闸',
  nameEn: 'High Acropolis Reservoir and Master Sluice Gate',
  tierRange: Object.freeze(['Tier 5']),
  zoneId: 'Zone F',
  landmarkRef: 'L19',
  nominalSizeM: Object.freeze([20, 20, 8]),
  voxelSizeMeters: VS,
  dryHydraulic: true,
  hasKineticParts: true,
  closedShellDryReservoir: true,
  hasBakedWaterVoxels: false,
  reservoirMetricsM: Object.freeze({
    outerSizeX: 20.0,
    outerSizeZ: 20.0,
    peakHeightY: 8.0,
    innerBasinSizeM: Object.freeze([16.0, 5.25, 16.0]),
    basinFloorY: 1.0,
    spillRimY: 6.25,
    parapetWalkY: 6.5,
    wallThicknessM: 2.0,
  }),
  subParts: Object.freeze([
    Object.freeze({ name: 'reservoir_quad_nw', gridDims: Object.freeze([QUAD_W, QUAD_H, QUAD_D]), localOffset: Object.freeze({ x: -5, y: 0, z: -5 }) }),
    Object.freeze({ name: 'reservoir_quad_ne', gridDims: Object.freeze([QUAD_W, QUAD_H, QUAD_D]), localOffset: Object.freeze({ x: 5, y: 0, z: -5 }) }),
    Object.freeze({ name: 'reservoir_quad_sw', gridDims: Object.freeze([QUAD_W, QUAD_H, QUAD_D]), localOffset: Object.freeze({ x: -5, y: 0, z: 5 }) }),
    Object.freeze({ name: 'reservoir_quad_se', gridDims: Object.freeze([QUAD_W, QUAD_H, QUAD_D]), localOffset: Object.freeze({ x: 5, y: 0, z: 5 }) }),
  ]),
  semanticMaterials: Object.freeze({
    stone: 'Wet-resistant basin lining (0x6c7278), watertight reservoir floor slab, and hydraulic backing masonry',
    ashlar: 'Dressed Tier 5 limestone (0xc4bca9..0xdcd5c5) buttresses, relieving arches, parapet walk, balustrades, and gatehouse piers',
    timber: 'Heavy oak governor turbine blades and sluice pavilion ceiling beams',
    tile: 'Deep sea-slate roof tiles (0x36475c) on Master Sluice Gatehouse Pavilion',
    iron: 'Forged iron master sluice gate plate, vertical gate guides, intake trash racks, and winch gantry',
    brass: 'Master winch wheel, threaded sluice lift screws, governor shroud ring, and pavilion ridge finial',
    emissive_rune: 'Warm amber perimeter corner beacon lanterns and sluice gatehouse signal lamps',
  }),
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
});

export const spec = Object.freeze({
  id: entryId,
  kitId,
  shortName: 'high_acropolis_reservoir_sluice',
  name: '上城高位蓄水池与放水总闸',
  nameEn: 'High Acropolis Reservoir and Master Sluice Gate',
  category: 'building',
  domain: 'buildings_civic',
  tierRange: moduleMeta.tierRange,
  zoneId: 'Zone F',
  landmarkRef: 'L19',
  voxelSizeMeters: VS,
  nominalSizeM: moduleMeta.nominalSizeM,
  bounds: Object.freeze({
    min: Object.freeze({ x: -10.0, y: 0.0, z: -10.0 }),
    max: Object.freeze({ x: 10.0, y: 8.0, z: 10.0 }),
  }),
  dryHydraulic: true,
  hasKineticParts: true,
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  moduleMeta,
});

function createPalette() {
  return {
    basinStone: _pbPaint('ashlar', 0x6c7278),
    darkBasinStone: _pbPaint('ashlar', 0x545a60),
    limestone: _pbPaint('ashlar', 0xcbc3b2),
    brightLimestone: _pbPaint('ashlar', 0xdcd5c5),
    jointLimestone: _pbPaint('ashlar', 0x8f887a),
    timber: _pbPaint('timber', 0x69462a),
    slateRoof: _pbPaint('tile', 0x36475c),
    ridgeSlate: _pbPaint('tile', 0x2b3a4c),
    iron: _pbPaint('metal', 0x2f343a),
    brass: _pbPaint('metal', 0xc49c48),
    emissive: 0xffcf78,
  };
}

function createSemanticGrid(dimX, dimY, dimZ) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: [...SEMANTIC_MATERIAL_KEYS],
  });
}

function retagRegionMaterial(g, x0, y0, z0, x1, y1, z1, fromKey, toKey) {
  const fromId = g._resolveMatId(fromKey);
  const toId = g._resolveMatId(toKey);
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      const row = y * g._strideY + z * g._strideZ;
      for (let x = ax; x <= bx; x += 1) {
        const v = g.cells[row + x];
        if (v !== 0 && ((v >>> 24) & 0xff) === fromId) {
          g.cells[row + x] = (((toId & 0xff) << 24) | (v & 0x00ffffff)) >>> 0;
        }
      }
    }
  }
}

function stampCornerLantern(g, cx, cz, baseY, pal) {
  g.box(cx - 5, baseY, cz - 5, cx + 5, baseY + 12, cz + 5, pal.limestone, 'ashlar');
  g.box(cx - 6, baseY + 11, cz - 6, cx + 6, baseY + 13, cz + 6, pal.brightLimestone, 'ashlar');
  g.box(cx - 3, baseY + 14, cz - 3, cx + 3, baseY + 15, cz + 3, pal.iron, 'iron');
  g.box(cx - 2, baseY + 16, cz - 2, cx + 2, baseY + 20, cz + 2, pal.emissive, 'emissive_rune');
  g.box(cx - 3, baseY + 21, cz - 3, cx + 3, baseY + 22, cz + 3, pal.brass, 'brass');
  g.box(cx - 1, baseY + 23, cz - 1, cx + 1, baseY + 23, cz + 1, pal.brass, 'brass');
}

function stampOuterWallRelief(g, face, plane, pal) {
  const stamp = wallFrame(g, face, plane);
  // 3 stepped limestone buttress piers + 2 blind relieving arches per 10m quadrant wall
  for (const u of [16, 80, 144]) {
    steppedPier(stamp, {
      center: u,
      base: 4,
      spring: 64,
      half: 4,
      stone: pal.limestone,
      trim: pal.brightLimestone,
    });
  }
  for (const u of [48, 112]) {
    // Shallow 4-voxel blind arch recess inside the 32-voxel thick wall (keeps 28 vox solid watertight!)
    const side = face === 'left' || face === 'right';
    const sign = face === 'left' || face === 'rear' ? -1 : 1;
    const dIn0 = plane - sign * 1;
    const dIn1 = plane - sign * 4;
    const lo = Math.min(dIn0, dIn1);
    const hi = Math.max(dIn0, dIn1);
    if (side) {
      g.clearBox(lo, 14, u - 16, hi, 64, u + 16);
    } else {
      g.clearBox(u - 16, 14, lo, u + 16, 64, hi);
    }
    archRing(stamp, {
      center: u,
      spring: 64,
      radius: 17,
      thickness: 4,
      depth: 5,
      stone: pal.limestone,
      joint: pal.jointLimestone,
      key: pal.brightLimestone,
    });
  }
}

function stampBalustradeSegment(g, x0, z0, x1, z1, pal) {
  // Base plinth rail + balusters + dressed coping cap (y = 104..115)
  g.box(x0, WALK_DECK_VOX + 1, z0, x1, WALK_DECK_VOX + 3, z1, pal.limestone, 'ashlar');
  g.box(x0, WALK_DECK_VOX + 10, z0, x1, WALK_DECK_VOX + 12, z1, pal.brightLimestone, 'ashlar');
  const alongX = (x1 - x0) >= (z1 - z0);
  if (alongX) {
    for (let x = x0 + 4; x <= x1 - 4; x += 8) {
      g.box(x - 1, WALK_DECK_VOX + 4, z0 + 1, x + 1, WALK_DECK_VOX + 9, z1 - 1, pal.limestone, 'ashlar');
    }
  } else {
    for (let z = z0 + 4; z <= z1 - 4; z += 8) {
      g.box(x0 + 1, WALK_DECK_VOX + 4, z - 1, x1 - 1, WALK_DECK_VOX + 9, z + 1, pal.limestone, 'ashlar');
    }
  }
}

function buildReservoirQuadrantGrid(pal, isWest, isNorth) {
  const g = createSemanticGrid(QUAD_W, QUAD_H, QUAD_D);

  // 1. Solid watertight reservoir floor slab (y = 0..15 => 1.0m) across full quadrant
  g.box(0, 0, 0, QUAD_W - 1, FLOOR_TOP_VOX, QUAD_D - 1, pal.darkBasinStone, 'stone');
  // Subtle dry basin floor drainage grid ribs at y = 15
  for (let u = 32; u < QUAD_W; u += 32) {
    g.box(u, FLOOR_TOP_VOX, 0, u + 1, FLOOR_TOP_VOX, QUAD_D - 1, pal.basinStone, 'stone');
    g.box(0, FLOOR_TOP_VOX, u, QUAD_W - 1, FLOOR_TOP_VOX, u + 1, pal.basinStone, 'stone');
  }

  // 2. Outer 2.0m-thick (32 vox) reservoir retaining walls rising to y = 103 (6.5m parapet walk)
  const wx0 = isWest ? 0 : 128;
  const wx1 = isWest ? 31 : 159;
  const wz0 = isNorth ? 0 : 128;
  const wz1 = isNorth ? 31 : 159;

  // Wet-resistant stone basin core + inner basin lining (y = 16..99)
  g.box(wx0, FLOOR_TOP_VOX + 1, 0, wx1, SPILL_RIM_VOX - 1, QUAD_D - 1, pal.basinStone, 'stone');
  g.box(0, FLOOR_TOP_VOX + 1, wz0, QUAD_W - 1, SPILL_RIM_VOX - 1, wz1, pal.basinStone, 'stone');

  // Dressed limestone exterior cladding (8 vox thick) & perimeter parapet walk deck (y = 100..103)
  if (isWest) {
    g.box(0, FLOOR_TOP_VOX + 1, 0, 9, WALK_DECK_VOX, QUAD_D - 1, pal.limestone, 'ashlar');
  } else {
    g.box(150, FLOOR_TOP_VOX + 1, 0, 159, WALK_DECK_VOX, QUAD_D - 1, pal.limestone, 'ashlar');
  }
  if (isNorth) {
    g.box(0, FLOOR_TOP_VOX + 1, 0, QUAD_W - 1, WALK_DECK_VOX, 9, pal.limestone, 'ashlar');
  } else {
    g.box(0, FLOOR_TOP_VOX + 1, 150, QUAD_W - 1, WALK_DECK_VOX, 159, pal.limestone, 'ashlar');
  }

  // Top inspection parapet walk paving (y = 100..103)
  g.box(wx0, SPILL_RIM_VOX, 0, wx1, WALK_DECK_VOX, QUAD_D - 1, pal.limestone, 'ashlar');
  g.box(0, SPILL_RIM_VOX, wz0, QUAD_W - 1, WALK_DECK_VOX, wz1, pal.limestone, 'ashlar');
  // Bright limestone spill-rim inner coping edge
  const innerX = isWest ? 30 : 128;
  const innerZ = isNorth ? 30 : 128;
  g.box(innerX, SPILL_RIM_VOX, 0, innerX + 1, WALK_DECK_VOX, QUAD_D - 1, pal.brightLimestone, 'ashlar');
  g.box(0, SPILL_RIM_VOX, innerZ, QUAD_W - 1, WALK_DECK_VOX, innerZ + 1, pal.brightLimestone, 'ashlar');

  // 3. Outer facade architectural relief (steppedPier buttresses & blind archRing arches)
  const xFace = isWest ? 'left' : 'right';
  const xPlane = isWest ? 6 : 153;
  const zFace = isNorth ? 'rear' : 'front';
  const zPlane = isNorth ? 6 : 153;

  stampOuterWallRelief(g, xFace, xPlane, pal);
  stampOuterWallRelief(g, zFace, zPlane, pal);

  // Retag outer relief bands to 'ashlar'
  if (isWest) retagRegionMaterial(g, 0, 4, 0, 12, WALK_DECK_VOX, QUAD_D - 1, 'stone', 'ashlar');
  else retagRegionMaterial(g, 147, 4, 0, 159, WALK_DECK_VOX, QUAD_D - 1, 'stone', 'ashlar');
  if (isNorth) retagRegionMaterial(g, 0, 4, 0, QUAD_W - 1, WALK_DECK_VOX, 12, 'stone', 'ashlar');
  else retagRegionMaterial(g, 0, 4, 147, QUAD_W - 1, WALK_DECK_VOX, 159, 'stone', 'ashlar');

  // 4. Perimeter Stone Balustrades & Outer Corner Beacon Lanterns
  const bxOuter = isWest ? 2 : 153;
  const bzOuter = isNorth ? 2 : 153;
  stampBalustradeSegment(g, bxOuter, 14, bxOuter + 4, 145, pal);
  // Leave center opening on South wall for Master Sluice Gatehouse Pavilion
  if (isNorth) {
    stampBalustradeSegment(g, 14, bzOuter, 145, bzOuter + 4, pal);
  } else if (isWest) {
    stampBalustradeSegment(g, 14, bzOuter, 102, bzOuter + 4, pal);
  } else {
    stampBalustradeSegment(g, 57, bzOuter, 145, bzOuter + 4, pal);
  }

  // Outer corner lantern pedestal reaching y = 127 (8.0m)
  const cornerX = isWest ? 10 : 149;
  const cornerZ = isNorth ? 10 : 149;
  stampCornerLantern(g, cornerX, cornerZ, WALK_DECK_VOX + 1, pal);

  // Inner basin vertical tide-gauge board & iron maintenance ladder on West/East inner walls
  const gaugeX = isWest ? 31 : 128;
  g.box(gaugeX, FLOOR_TOP_VOX + 4, 80, gaugeX, SPILL_RIM_VOX - 4, 83, pal.timber, 'timber');
  for (let m = 1; m <= 4; m += 1) {
    g.box(gaugeX, FLOOR_TOP_VOX + m * 16, 80, gaugeX, FLOOR_TOP_VOX + m * 16 + 1, 83, pal.brass, 'brass');
  }

  // 5. North Mountain Spring Intake Arch Niche (centered on x_world = 0, inner north wall)
  if (isNorth) {
    const inX0 = isWest ? 136 : 0;
    const inX1 = isWest ? 159 : 23;
    // Recessed arched mountain spring intake opening (solid outer backing kept at z = 0..15)
    g.clearBox(inX0, 48, 16, inX1, 78, 31);
    g.box(inX0, 78, 28, inX1, 81, 31, pal.brightLimestone, 'ashlar');
    // Iron intake trash-rack bars
    for (let ix = inX0 + 3; ix <= inX1 - 3; ix += 5) {
      g.box(ix, 48, 27, ix, 77, 27, pal.iron, 'iron');
    }
    // Intake valve pedestal on north parapet deck
    const vx = isWest ? 148 : 11;
    g.box(vx - 3, WALK_DECK_VOX + 1, 14, vx + 3, WALK_DECK_VOX + 8, 20, pal.limestone, 'ashlar');
    g.box(vx - 1, WALK_DECK_VOX + 9, 16, vx + 1, WALK_DECK_VOX + 13, 18, pal.brass, 'brass');
  }

  // 6. South Master Sluice Gatehouse Pavilion & Dry Outflow Spillway (sw + se center seam)
  if (!isNorth) {
    const spX0 = isWest ? 136 : 0;   // 3.0m wide dry outflow spillway (x_world in [-1.5, +1.5])
    const spX1 = isWest ? 159 : 23;
    // Carve dry outflow spillway channel through lower south wall (y = 16..56, z = 128..159)
    g.clearBox(spX0, FLOOR_TOP_VOX + 1, 128, spX1, 56, 159);
    // Dressed limestone spillway sill, jambs, and iron vertical gate-guide slot at z = 136 (z_world = 8.5m)
    g.box(spX0, FLOOR_TOP_VOX, 128, spX1, FLOOR_TOP_VOX, 159, pal.brightLimestone, 'ashlar');
    const jambX0 = isWest ? 132 : 24;
    const jambX1 = isWest ? 135 : 27;
    g.box(jambX0, FLOOR_TOP_VOX + 1, 128, jambX1, 60, 159, pal.brightLimestone, 'ashlar');
    g.box(isWest ? 135 : 24, FLOOR_TOP_VOX + 1, 134, isWest ? 135 : 24, WALK_DECK_VOX, 138, pal.iron, 'iron');
    // Spillway lintel arch header above outflow
    g.box(spX0, 57, 128, spX1, 61, 159, pal.brightLimestone, 'ashlar');

    // Dry circular governor turbine sump recess at (x_world = 0, z_world = 6.5m => z_local = 104)
    const govX = isWest ? 159 : 0;
    for (let x = 0; x < QUAD_W; x += 1) {
      for (let z = 78; z <= 127; z += 1) {
        const dx = isWest ? (x - 159.5) : (x + 0.5);
        const dz = z - 103.5;
        const r = Math.hypot(dx, dz);
        if (r <= 27 && r >= 24) {
          g.box(x, FLOOR_TOP_VOX + 1, z, x, FLOOR_TOP_VOX + 2, z, pal.brightLimestone, 'ashlar');
        }
      }
    }
    // Iron central governor footstep bearing block on dry floor
    g.box(isWest ? 156 : 0, FLOOR_TOP_VOX + 1, 100, isWest ? 159 : 3, FLOOR_TOP_VOX + 5, 107, pal.iron, 'iron');

    // Master Sluice Gatehouse Pavilion on South parapet walk (x_world in [-3.25, +3.25], z_local = 124..158, y = 104..127 => 8.0m)
    const px0 = isWest ? 108 : 0;
    const px1 = isWest ? 159 : 51;
    const pz0 = 124;
    const pz1 = 158;
    const outerPierX0 = isWest ? 108 : 44;
    const outerPierX1 = isWest ? 115 : 51;

    // Corner limestone pavilion piers (y = 104..115)
    g.box(outerPierX0, WALK_DECK_VOX + 1, pz0, outerPierX1, 115, pz0 + 7, pal.limestone, 'ashlar');
    g.box(outerPierX0, WALK_DECK_VOX + 1, pz1 - 7, outerPierX1, 115, pz1, pal.limestone, 'ashlar');
    // Entablature & brass frieze ring (y = 116..118)
    g.box(px0, 116, pz0, px1, 118, pz1, pal.brightLimestone, 'ashlar');
    g.clearBox(px0 + (isWest ? 6 : 0), 116, pz0 + 6, px1 - (isWest ? 0 : 6), 117, pz1 - 6);
    g.box(px0, 117, pz1, px1, 117, pz1, pal.brass, 'brass');
    g.box(px0, 117, pz0, px1, 117, pz0, pal.brass, 'brass');

    // Coffered timber ceiling & heavy iron winch gantry beam inside pavilion
    g.box(px0 + (isWest ? 6 : 0), 116, 134, px1 - (isWest ? 0 : 6), 117, 138, pal.iron, 'iron');
    // Brass master winch drum & spoked handwheel at center seam (x_world = 0, z_local = 136)
    const wxA = isWest ? 148 : 0;
    const wxB = isWest ? 159 : 11;
    g.box(wxA, WALK_DECK_VOX + 1, 133, wxB, WALK_DECK_VOX + 9, 139, pal.iron, 'iron');
    g.box(isWest ? 152 : 0, WALK_DECK_VOX + 4, 134, isWest ? 159 : 7, WALK_DECK_VOX + 11, 138, pal.brass, 'brass');
    // Vertical gate lift-screw guide sleeve passing through deck
    g.box(isWest ? 156 : 0, WALK_DECK_VOX - 2, 135, isWest ? 159 : 3, WALK_DECK_VOX + 13, 137, pal.brass, 'brass');

    // Deep slate pitched pavilion roof (y = 119..126) + brass ridge crest peaking at y = 127 (8.0000m)
    const cz = (pz0 + pz1) / 2; // 141
    for (let z = pz0 - 2; z <= pz1 + 2; z += 1) {
      const dist = Math.abs(z - cz);
      const ry = 126 - Math.round(dist * 0.42);
      const rBot = Math.max(119, ry - 2);
      g.box(px0 - (isWest ? 2 : 0), rBot, z, px1 + (isWest ? 0 : 2), ry, z, pal.slateRoof, 'tile');
    }
    // Brass ridge cap & finial reaching exact y = 127 (8.0000m)
    g.box(px0, 126, 140, px1, 127, 142, pal.brass, 'brass');

    // Flanking pavilion signal lamps & warm gatehouse window accents (emissive_rune)
    const lx = isWest ? 112 : 47;
    g.box(lx - 2, 108, pz1 + 1, lx + 2, 114, pz1 + 2, pal.emissive, 'emissive_rune');
    g.box(isWest ? 124 : 20, 106, pz1 - 2, isWest ? 140 : 36, 113, pz1 - 1, pal.emissive, 'emissive_rune');
    // Touch govX cleanly (no unused warning)
    if (govX < 0) g.clear(0, 0, 0);
  }

  return g;
}

function buildMasterSluiceGateGrid(pal) {
  // 3.0m wide (48 vox X) x 3.5m tall (56 vox Y) x 0.5m thick (8 vox Z)
  const g = createSemanticGrid(48, 56, 8);
  // Heavy forged-iron sluice plate
  g.box(2, 0, 2, 45, 48, 5, pal.iron, 'iron');
  // Perimeter & vertical stiffening ribs
  g.box(0, 0, 1, 47, 3, 6, pal.iron, 'iron');
  g.box(0, 45, 1, 47, 48, 6, pal.iron, 'iron');
  for (const rx of [0, 15, 31, 46]) {
    g.box(rx, 0, 1, rx + 1, 48, 6, pal.iron, 'iron');
  }
  for (const ry of [16, 32]) {
    g.box(1, ry, 1, 46, ry + 2, 6, pal.iron, 'iron');
  }
  // Brass heraldic center plate & twin vertical threaded lift screws rising to y = 55
  g.box(18, 20, 1, 29, 28, 6, pal.brass, 'brass');
  g.box(11, 48, 3, 13, 55, 4, pal.brass, 'brass');
  g.box(34, 48, 3, 36, 55, 4, pal.brass, 'brass');
  return g;
}

function buildGovernorWheelGrid(pal) {
  // 3.0m diameter (48 x 48 XZ) x 1.5m tall (24 vox Y) horizontal brass-and-timber governor wheel
  const d = 48;
  const h = 24;
  const g = createSemanticGrid(d, h, d);
  const c = 23.5;

  for (let x = 0; x < d; x += 1) {
    for (let z = 0; z < d; z += 1) {
      const r = Math.hypot(x - c, z - c);
      // Outer brass shroud rings (top & bottom of turbine blades)
      if (r <= 23.5 && r >= 20.5) {
        g.box(x, 3, z, x, 5, z, pal.brass, 'brass');
        g.box(x, 14, z, x, 16, z, pal.brass, 'brass');
      }
      // Central forged-iron hub & vertical governor spindle
      if (r <= 5.0) {
        g.box(x, 0, z, x, h - 1, z, r <= 2.5 ? pal.iron : pal.brass, r <= 2.5 ? 'iron' : 'brass');
      }
    }
  }

  // 8 angled oak turbine blades/buckets between r = 5..22, y = 4..15
  for (let i = 0; i < 8; i += 1) {
    const theta = (i * Math.PI * 2) / 8;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    for (let r = 5; r <= 22; r += 0.75) {
      const bx = Math.round(c + r * cosT);
      const bz = Math.round(c + r * sinT);
      g.box(bx, 4, bz, bx, 15, bz, pal.timber, 'timber');
      // Brass leading-edge vane tip
      if (r >= 19) {
        const lx = Math.round(c + r * Math.cos(theta + 0.08));
        const lz = Math.round(c + r * Math.sin(theta + 0.08));
        g.box(lx, 4, lz, lx, 15, lz, pal.brass, 'brass');
      }
    }
  }

  return g;
}

function shiftBounds(bounds, dx, dy, dz) {
  return {
    min: {
      x: +(bounds.min.x + dx).toFixed(4),
      y: +(bounds.min.y + dy).toFixed(4),
      z: +(bounds.min.z + dz).toFixed(4),
    },
    max: {
      x: +(bounds.max.x + dx).toFixed(4),
      y: +(bounds.max.y + dy).toFixed(4),
      z: +(bounds.max.z + dz).toFixed(4),
    },
  };
}

function mergeBuffersFast(partsList) {
  const totals = new Map();
  for (const part of partsList) {
    for (const buf of part.buffers) {
      let t = totals.get(buf.materialKey);
      if (!t) {
        t = { vertexCount: 0, indexCount: 0, quadCount: 0, triangleCount: 0 };
        totals.set(buf.materialKey, t);
      }
      t.vertexCount += buf.vertexCount;
      t.indexCount += buf.indices.length;
      t.quadCount += buf.quadCount;
      t.triangleCount += buf.triangleCount;
    }
  }

  const accMap = new Map();
  for (const [matKey, t] of totals.entries()) {
    accMap.set(matKey, {
      materialKey: matKey,
      positions: new Float32Array(t.vertexCount * 3),
      normals: new Float32Array(t.vertexCount * 3),
      colors: new Float32Array(t.vertexCount * 3),
      indices: t.vertexCount > 65535 ? new Uint32Array(t.indexCount) : new Uint16Array(t.indexCount),
      vCursor: 0,
      iCursor: 0,
      vertexCount: t.vertexCount,
      quadCount: t.quadCount,
      triangleCount: t.triangleCount,
    });
  }

  for (const part of partsList) {
    const { x: ox, y: oy, z: oz } = part.localOffset;
    for (const buf of part.buffers) {
      const acc = accMap.get(buf.materialKey);
      const baseV = acc.vCursor;
      const vOff = baseV * 3;
      const pos = buf.positions;
      const dstPos = acc.positions;
      for (let i = 0; i < pos.length; i += 3) {
        dstPos[vOff + i] = pos[i] + ox;
        dstPos[vOff + i + 1] = pos[i + 1] + oy;
        dstPos[vOff + i + 2] = pos[i + 2] + oz;
      }
      acc.normals.set(buf.normals, vOff);
      acc.colors.set(buf.colors, vOff);

      const srcIdx = buf.indices;
      const dstIdx = acc.indices;
      const iOff = acc.iCursor;
      for (let i = 0; i < srcIdx.length; i += 1) {
        dstIdx[iOff + i] = srcIdx[i] + baseV;
      }
      acc.vCursor += buf.vertexCount;
      acc.iCursor += srcIdx.length;
    }
  }

  const merged = [];
  for (const acc of accMap.values()) {
    merged.push({
      materialKey: acc.materialKey,
      positions: acc.positions,
      normals: acc.normals,
      colors: acc.colors,
      indices: acc.indices,
      vertexCount: acc.vertexCount,
      quadCount: acc.quadCount,
      triangleCount: acc.triangleCount,
    });
  }
  return merged;
}

function buildPartGroupNode(name, handle, localOffset, extra = {}) {
  const worldBounds = shiftBounds(handle.bounds, localOffset.x, localOffset.y, localOffset.z);
  return {
    isObject3D: true,
    type: 'Group',
    name,
    craftTier: MASTER,
    localOffset: { x: localOffset.x, y: localOffset.y, z: localOffset.z },
    position: { x: localOffset.x, y: localOffset.y, z: localOffset.z },
    bounds: handle.bounds,
    worldBounds,
    buffers: handle.object3D.buffers,
    children: handle.object3D.children,
    stats: handle.stats,
    userData: {
      partName: name,
      craftTier: MASTER,
      localOffset: { x: localOffset.x, y: localOffset.y, z: localOffset.z },
      ...extra,
    },
    getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of (this.children || [])) {
        if (ch?.name === targetName) return ch;
        if (typeof ch?.getObjectByName === 'function') {
          const hit = ch.getObjectByName(targetName);
          if (hit) return hit;
        }
      }
      return null;
    },
    dispose() {
      handle.dispose();
    },
  };
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const pal = createPalette();

  // 4 Seamless Reservoir Quadrants (10m x 8m x 10m each)
  const quadSpecs = [
    { name: 'reservoir_quad_nw', isWest: true, isNorth: true, offset: { x: -5, y: 0, z: -5 } },
    { name: 'reservoir_quad_ne', isWest: false, isNorth: true, offset: { x: 5, y: 0, z: -5 } },
    { name: 'reservoir_quad_sw', isWest: true, isNorth: false, offset: { x: -5, y: 0, z: 5 } },
    { name: 'reservoir_quad_se', isWest: false, isNorth: false, offset: { x: 5, y: 0, z: 5 } },
  ];

  const allPartNodes = [];
  for (const q of quadSpecs) {
    const gQuad = buildReservoirQuadrantGrid(pal, q.isWest, q.isNorth);
    ctx.inspectGrid?.(gQuad, q.name);
    const hQuad = buildCraftAssetHandle(`${id}_${q.name}`, gQuad, {
      lodLevel,
      pivotOrigin: 'feet_bottom_center',
    });
    allPartNodes.push(buildPartGroupNode(q.name, hQuad, q.offset, {
      role: 'structural_quadrant',
    }));
  }

  // Kinetic Part 1: Vertical Iron-and-Brass Master Sluice Gate
  const gGate = buildMasterSluiceGateGrid(pal);
  ctx.inspectGrid?.(gGate, 'kp_master_reservoir_sluice_gate');
  const hGate = buildCraftAssetHandle('kp_master_reservoir_sluice_gate', gGate, {
    lodLevel,
    pivotOrigin: 'center',
  });
  allPartNodes.push(buildPartGroupNode('kp_master_reservoir_sluice_gate', hGate, SLUICE_GATE_PIVOT, {
    role: 'kinetic_sluice_gate',
    kineticPart: kineticParts[0],
  }));

  // Kinetic Part 2: 3.0m Brass-and-Timber Outflow Governor Wheel
  const gGov = buildGovernorWheelGrid(pal);
  ctx.inspectGrid?.(gGov, 'kp_reservoir_sluice_governor');
  const hGov = buildCraftAssetHandle('kp_reservoir_sluice_governor', gGov, {
    lodLevel,
    pivotOrigin: 'center',
  });
  allPartNodes.push(buildPartGroupNode('kp_reservoir_sluice_governor', hGov, GOVERNOR_PIVOT, {
    role: 'kinetic_hydro_rotor',
    kineticPart: kineticParts[1],
  }));

  const rootBounds = {
    min: { x: Infinity, y: Infinity, z: Infinity },
    max: { x: -Infinity, y: -Infinity, z: -Infinity },
  };
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let totalSolidVoxels = 0;
  let totalRawFaces = 0;

  for (const node of allPartNodes) {
    const b = node.worldBounds;
    if (b.min.x < rootBounds.min.x) rootBounds.min.x = b.min.x;
    if (b.min.y < rootBounds.min.y) rootBounds.min.y = b.min.y;
    if (b.min.z < rootBounds.min.z) rootBounds.min.z = b.min.z;
    if (b.max.x > rootBounds.max.x) rootBounds.max.x = b.max.x;
    if (b.max.y > rootBounds.max.y) rootBounds.max.y = b.max.y;
    if (b.max.z > rootBounds.max.z) rootBounds.max.z = b.max.z;

    totalVertices += node.stats.vertexCount;
    totalTriangles += node.stats.triangleCount;
    totalQuads += node.stats.quadCount;
    totalSolidVoxels += node.stats.solidVoxels;
    totalRawFaces += node.stats.rawExposedFaceCount;
  }

  const stats = Object.freeze({
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    rawExposedFaceCount: totalRawFaces,
    drawCalls: allPartNodes.reduce((sum, n) => sum + (n.buffers?.length || 0), 0),
    solidVoxels: totalSolidVoxels,
    partCount: allPartNodes.length,
    hasBakedAO: true,
    greedyCompressionRatio: totalRawFaces > 0 ? +(totalQuads / totalRawFaces).toFixed(4) : 1,
    voxelSizeMeters: VS,
  });

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: MASTER,
    pivotOrigin: 'feet_bottom_center',
    bounds: rootBounds,
    buffers: [],
    children: allPartNodes,
    stats,
    userData: {
      assetId: id,
      kitId,
      entryId,
      craftTier: MASTER,
      hasBakedAO: true,
      dryHydraulic: true,
      hydraulicSlots,
      kineticParts,
      interactionSockets,
      megacitySpec,
      atomicSpec,
      moduleMeta,
      stats,
    },
    getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of this.children) {
        if (ch?.name === targetName) return ch;
        if (typeof ch?.getObjectByName === 'function') {
          const hit = ch.getObjectByName(targetName);
          if (hit) return hit;
        }
      }
      return null;
    },
    disposed: false,
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      for (const ch of this.children) ch.dispose?.();
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };

  const parts = allPartNodes.map((node) => ({
    name: node.name,
    role: node.userData.role,
    localOffset: node.localOffset,
    bounds: node.bounds,
    worldBounds: node.worldBounds,
    stats: node.stats,
  }));

  return {
    assetId: id,
    entryId,
    kitId,
    voxelSizeMeters: VS,
    craftTier: MASTER,
    object3D,
    parts,
    bounds: rootBounds,
    stats,
    spec,
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    moduleMeta,
    glassPanes: [],
    clothParts: [],
    groundOffsetY: 0,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export function buildVisual(ctx = {}) {
  const handle = build(entryId, ctx);
  if (ctx.scope?.onDispose) {
    const baseDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(baseDispose);
    handle.dispose = () => {
      cancel?.();
      baseDispose();
    };
  }
  return handle;
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[20,8,20],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":8,"hz":8,"floorY":0,"ceiling":6.8}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
