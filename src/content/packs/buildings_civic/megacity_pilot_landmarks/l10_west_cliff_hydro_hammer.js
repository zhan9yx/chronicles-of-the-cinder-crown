/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l10_west_cliff_hydro_hammer.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L10
 * West Cliff Hydro-Hammer Forge and Foundry (西崖水力锻炉与铸造行会).
 *
 * Zone C / Tier 2, center (-648, 44, 688), envelope 64m x 40m x 18m, peak 62m.
 * Kits: MC-07, MC-08. Complex refs: []. FULL_INTERIOR, viewpoint anchor V4.
 * Dry stone wheel pit (fc_west_forge_wheel_pit), dry water quench trough
 * (fc_west_forge_quench_water), dry oil quench vat (fc_west_forge_quench_oil),
 * fed by upper falls millrace inlet (fs_upper_falls_millrace_inlet).
 * Two overshot hydro-rotors (9m, 6m) and oscillating hydro trip-hammer (kp_forge_trip_hammer).
 * Zero static water voxels.
 *
 * Strictly zero `three` imports, zero top-level sync builds, VS = 0.0625m everywhere.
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

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l10_west_cliff_hydro_hammer';
export const entryId = id;
export const category = 'building';

const VS = 0.0625; // 16 voxels/m
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'iron',
  'brass',
  'emissive_rune',
]);

// Tier 2 Hydro-Forge & Foundry Material Profile
const PAL = Object.freeze({
  ashlarDark: 0x7a7060,
  ashlarBase: 0x9c8e78,
  ashlarLight: 0xb5a68e,
  mortarDark: 0x5c5345,
  plasterBase: 0xd8ccb8,
  plasterSoot: 0xc4b7a2,
  timberDark: 0x483322,
  timberMid: 0x624731,
  timberLight: 0x7c5d42,
  tileBase: 0xa84f38,
  tileBright: 0xc26346,
  tileRidge: 0x873b28,
  ironDark: 0x2a2f35,
  forgedMetal: 0x3e444c,
  brassGold: 0xbd9142,
  forgeGlow: 0xff6e24,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -32.0, y: 0.0, z: -20.0 }),
  max: Object.freeze({ x: 32.0, y: 18.0, z: 20.0 }),
});

export const megacity = Object.freeze({
  landmarkId: 'L10',
  zoneId: 'Zone C',
  tierId: 'Tier 2',
  centerCoordM: Object.freeze({ x: -648.0, y: 44.0, z: 688.0 }),
  envelopeM: Object.freeze({ w: 64.0, d: 40.0, h: 18.0 }),
  peakElevationYM: 62.0,
  interiorDepth: 'FULL_INTERIOR',
  kits: Object.freeze(['MC-07', 'MC-08']),
  complexPrototypeRefs: Object.freeze([]),
  viewpointAnchors: Object.freeze(['V4']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  landmarkId: 'L10',
  name: 'West Cliff Hydro-Hammer Forge and Foundry',
  nameEn: 'West Cliff Hydro-Hammer Forge and Foundry',
  nameZh: '西崖水力锻炉与铸造行会',
  category,
  zoneId: 'Zone C',
  tierId: 'Tier 2',
  interiorDepth: 'FULL_INTERIOR',
  stories: 2,
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  envelopeM: megacity.envelopeM,
  footprintM: Object.freeze({ width: 64.0, depth: 40.0, height: 18.0 }),
  floors: Object.freeze([
    Object.freeze({ floorId: 0, name: 'Hydro-Hammer Forge & Foundry Floor', elevationM: 0.0, clearHeightM: 6.0 }),
    Object.freeze({ floorId: 1, name: 'Foundry Master Catwalk & Assay Loft', elevationM: 6.25, clearHeightM: 4.0 }),
  ]),
  kits: megacity.kits,
  complexPrototypeRefs: megacity.complexPrototypeRefs,
  hasStaticWaterVoxels: false,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_west_forge_wheel_pit',
    closedShell: true,
    initialMass: 0,
    capacityL: 128000,
    spillRimY: 2.5,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'overshot_flume_in',
        kind: 'inlet',
        localPos: Object.freeze({ x: -24.0, y: 10.5, z: -19.5 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.875,
      }),
      Object.freeze({
        id: 'gorge_tailrace_out',
        kind: 'outlet',
        localPos: Object.freeze({ x: -24.0, y: 0.75, z: 19.5 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 1.25,
      }),
      Object.freeze({
        id: 'wheel_pit_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -24.0, y: 2.5, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 2.0,
      }),
    ]),
  }),
  Object.freeze({
    id: 'fc_west_forge_quench_water',
    closedShell: true,
    initialMass: 0,
    capacityL: 1800,
    spillRimY: 1.125,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: -4.0, y: 1.125, z: 4.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.875,
      }),
      Object.freeze({
        id: 'drain_plug',
        kind: 'outlet',
        localPos: Object.freeze({ x: -4.0, y: 0.25, z: 4.0 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
  Object.freeze({
    id: 'fc_west_forge_quench_oil',
    closedShell: true,
    initialMass: 0,
    capacityL: 960,
    spillRimY: 1.125,
    allowedKinds: Object.freeze(['oil']),
    ports: Object.freeze([
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: 4.0, y: 1.125, z: 4.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.625,
      }),
      Object.freeze({
        id: 'drain_plug',
        kind: 'outlet',
        localPos: Object.freeze({ x: 4.0, y: 0.25, z: 4.0 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_upper_falls_millrace_inlet',
    upstream: 'west_gorge_upper_falls',
    gate: 'iron_sluice_plate',
    allowedKinds: Object.freeze(['water']),
    localPos: Object.freeze({ x: -24.0, y: 10.5, z: -20.0 }),
  }),
]);

export const hydroRotors = Object.freeze([
  Object.freeze({
    id: 'hr_west_forge_overshot_a',
    pivot: Object.freeze({ x: -24.0, y: 5.0, z: -6.0 }),
    axis: Object.freeze([1, 0, 0]),
    bladeRadiusM: 4.5,
    diameterM: 9.0,
    bucketCount: 16,
    load: 'trip_hammer_camshaft',
  }),
  Object.freeze({
    id: 'hr_west_forge_overshot_b',
    pivot: Object.freeze({ x: -24.0, y: 3.5, z: 10.0 }),
    axis: Object.freeze([1, 0, 0]),
    bladeRadiusM: 3.0,
    diameterM: 6.0,
    bucketCount: 12,
    load: 'twin_furnace_bellows',
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_forge_trip_hammer',
    node: 'kp_forge_trip_hammer',
    mode: 'oscillate',
    driveMode: 'hydro_camshaft',
    coupledRotorId: 'hr_west_forge_overshot_a',
    axis: Object.freeze([0, 0, 1]),
    amplitudeRad: 0.32,
    pivot: Object.freeze({ x: -10.0, y: 2.25, z: -6.0 }),
    description: 'Iron-shod oak helve trip-hammer driven by the 9m overshot waterwheel camshaft.',
  }),
]);

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan_shell', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [64, 18, 40], options: ['hydro_forge_plan'] },
    { id: 'stair_forge_catwalk', kind: 'stair', at: [14, 0, -10], yaw: 0, sizeM: [4, 6.25, 12], options: ['forge_iron_stair'] },
    { id: 'door_east_foundry_gate', kind: 'door', at: [30, 0, 0], yaw: Math.PI / 2, sizeM: [4, 4.25, 1], options: ['foundry_wagon_gate'] },
    { id: 'floor_forge_main', kind: 'floor', at: [0, 0, 0], yaw: 0, sizeM: [30, 0.25, 28], options: ['flagstone_forge_floor'] },
    { id: 'sign_foundry_guild', kind: 'sign', at: [29.75, 4.5, 0], yaw: Math.PI / 2, sizeM: [3, 0.75, 0.25], options: ['hammer_anvil_emblem'] },
  ],
  variants: [
    {
      id: 'hydro_forge_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        {
          roomId: 'hydro_hammer_hall',
          floorId: 0,
          floorY: 0,
          ceiling: 6.0,
          kind: 'forge',
          x: 0,
          z: 0,
          hx: 15,
          hz: 14,
        },
        {
          roomId: 'east_casting_arcade',
          floorId: 0,
          floorY: 0,
          ceiling: 6.0,
          kind: 'foundry',
          x: 22.5,
          z: 0,
          hx: 7.5,
          hz: 14,
          doors: [{ x: 29.5, z: 0, hx: 0.5, hz: 2.0 }],
        },
        {
          roomId: 'foundry_assay_catwalk',
          floorId: 1,
          floorY: 6.25,
          ceiling: 4.0,
          kind: 'catwalk',
          x: 16,
          z: -4,
          hx: 12,
          hz: 12,
        },
      ],
      connectors: [
        { id: 'pass_forge_to_casting', kind: 'door', from: 'hydro_hammer_hall', to: 'east_casting_arcade', points: [[14.5, 0, 0], [15.5, 0, 0]] },
        { id: 'stair_forge_catwalk', kind: 'stair', from: 'hydro_hammer_hall', to: 'foundry_assay_catwalk' },
      ],
      targets: [
        { id: 'tgt_trip_hammer_anvil', kind: 'forge', at: [-8, 0, -6] },
        { id: 'tgt_ingot_molds', kind: 'foundry', at: [22, 0, 0] },
        { id: 'tgt_assay_desk', kind: 'assay', at: [16, 6.25, -4] },
      ],
      parts: [
        { id: 'door_east_foundry_gate', roomId: 'east_casting_arcade' },
        { id: 'floor_forge_main', roomId: 'hydro_hammer_hall' },
        { id: 'sign_foundry_guild', roomId: 'east_casting_arcade' },
      ],
    },
    { id: 'forge_iron_stair', kind: 'stair', widthM: 1.75, points: [[0, 0, 4.5], [0, 6.25, -4.5]] },
    { id: 'foundry_wagon_gate', kind: 'door', frame: 'ashlar_arch', sizeM: [3.5, 4.0, 0.75] },
    { id: 'flagstone_forge_floor', kind: 'floor', material: 'ashlar' },
    { id: 'hammer_anvil_emblem', kind: 'sign', material: 'iron', motif: 'anvil_and_hammer' },
  ],
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'east_foundry_gate_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 32.0, y: 0.0, z: 0.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 30.0, y: 0.0, z: 0.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 28.0, y: 0.0, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'foundry_guild_sign_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 31.75, y: 0.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 30.5, y: 1.6, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 31.75, y: 0.0, z: 0.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'trip_hammer_sock',
    part: 'kp_forge_trip_hammer',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 0.0, z: -4.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 1.0, z: -5.4 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 0.0, z: -4.2 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'quench_water_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 0.0, z: 5.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 1.125, z: 4.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 0.0, z: 5.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'quench_oil_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.0, z: 5.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 1.125, z: 4.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.0, z: 5.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'ingot_mold_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 22.0, y: 0.0, z: 1.6 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 22.0, y: 0.85, z: 0.6 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 22.0, y: 0.0, z: 1.6 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'assay_desk_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 16.0, y: 6.25, z: -2.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 16.0, y: 7.05, z: -3.4 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 16.0, y: 6.25, z: -2.4 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'east_foundry_gate',
      kind: 'door',
      socket: 'east_foundry_gate_sock',
      at: Object.freeze([30.0, 0.0, 0.0]),
    }),
    Object.freeze({
      id: 'foundry_guild_sign',
      kind: 'text',
      socket: 'foundry_guild_sign_sock',
      at: Object.freeze([29.75, 4.5, 0.0]),
    }),
    Object.freeze({
      id: 'trip_hammer_station',
      kind: 'station',
      domain: 'blacksmithing',
      socket: 'trip_hammer_sock',
      node: 'kp_forge_trip_hammer',
      at: Object.freeze([-8.0, 0.0, -6.0]),
    }),
    Object.freeze({
      id: 'quench_water_trough',
      kind: 'water',
      socket: 'quench_water_sock',
      at: Object.freeze([-4.0, 1.125, 4.0]),
    }),
    Object.freeze({
      id: 'quench_oil_vat',
      kind: 'fuel',
      accepts: Object.freeze(['oil']),
      slots: 4,
      socket: 'quench_oil_sock',
      at: Object.freeze([4.0, 1.125, 4.0]),
    }),
    Object.freeze({
      id: 'ingot_mold_surface',
      kind: 'surface',
      accepts: Object.freeze(['ingot', 'metal', 'tool']),
      clearanceM: Object.freeze([1.2, 0.8, 0.8]),
      socket: 'ingot_mold_sock',
      at: Object.freeze([22.0, 0.85, 0.0]),
    }),
    Object.freeze({
      id: 'assay_desk_station',
      kind: 'station',
      domain: 'metallurgy',
      socket: 'assay_desk_sock',
      at: Object.freeze([16.0, 6.25, -4.0]),
    }),
  ]),
});

const coursePaint = (kind, hex) => {
  const fn = _pbPaint(kind, hex);
  return (_x, y, _z) => fn(0, (y >> 3) << 3, 0);
};

function makePainters() {
  return {
    ashlarDark: coursePaint('ashlar', PAL.ashlarDark),
    ashlarBase: coursePaint('ashlar', PAL.ashlarBase),
    ashlarLight: coursePaint('ashlar', PAL.ashlarLight),
    plasterBase: coursePaint('plaster', PAL.plasterBase),
    plasterSoot: coursePaint('plaster', PAL.plasterSoot),
    timberDark: coursePaint('timber', PAL.timberDark),
    timberMid: coursePaint('timber', PAL.timberMid),
    timberLight: coursePaint('timber', PAL.timberLight),
    tileBase: coursePaint('tile', PAL.tileBase),
    tileBright: coursePaint('tile', PAL.tileBright),
    tileRidge: coursePaint('tile', PAL.tileRidge),
    ironDark: coursePaint('metal', PAL.ironDark),
    forgedMetal: coursePaint('metal', PAL.forgedMetal),
    brassGold: coursePaint('metal', PAL.brassGold),
  };
}

function cloneHandle(srcHandle, newAssetId, mirrorX = false, mirrorZ = false) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const flipWinding = (mirrorX ? 1 : 0) ^ (mirrorZ ? 1 : 0);
  const buffers = [];
  const children = [];

  for (const buf of srcBuffers) {
    if (!buf || !buf.positions || !buf.positions.length) { buffers.push({ ...buf }); continue; }
    const positions = (mirrorX || mirrorZ) ? new Float32Array(buf.positions) : buf.positions;
    const normals = (buf.normals && buf.normals.length) ? ((mirrorX || mirrorZ) ? new Float32Array(buf.normals) : buf.normals) : buf.normals;
    const colors = buf.colors;
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = flipWinding ? new IndexCtor(buf.indices) : buf.indices;

    if (mirrorX || mirrorZ) {
      for (let i = 0; i < positions.length; i += 3) {
        if (mirrorX) {
          positions[i] = -positions[i];
          normals[i] = -normals[i];
        }
        if (mirrorZ) {
          positions[i + 2] = -positions[i + 2];
          normals[i + 2] = -normals[i + 2];
        }
      }
    }
    if (flipWinding) {
      if (indices && indices.length) for (let i = 0; i < indices.length; i += 3) {
        const tmp = indices[i + 1];
        indices[i + 1] = indices[i + 2];
        indices[i + 2] = tmp;
      }
    }

    buffers.push({
      materialKey: buf.materialKey,
      positions,
      normals,
      colors,
      indices,
      vertexCount: buf.vertexCount,
      quadCount: buf.quadCount,
      triangleCount: buf.triangleCount,
    });
    children.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `voxel_craft_${buf.materialKey}`,
      materialKey: buf.materialKey,
      sharedMaterialKey: buf.materialKey,
      geometry: {
        attributes: {
          position: { array: positions, itemSize: 3, count: buf.vertexCount },
          normal: { array: normals, itemSize: 3, count: buf.vertexCount },
          color: { array: colors, itemSize: 3, count: buf.vertexCount },
        },
        index: indices ? { array: indices, count: indices.length } : null,
        vertexCount: buf.vertexCount,
        quadCount: buf.quadCount,
        dispose() {},
      },
      castShadow: true,
      receiveShadow: true,
    });
  }

  const sb = srcHandle.bounds;
  const boundsOut = {
    min: {
      x: mirrorX ? -sb.max.x : sb.min.x,
      y: sb.min.y,
      z: mirrorZ ? -sb.max.z : sb.min.z,
    },
    max: {
      x: mirrorX ? -sb.min.x : sb.max.x,
      y: sb.max.y,
      z: mirrorZ ? -sb.min.z : sb.max.z,
    },
  };
  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${newAssetId}_craft_v2`,
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: boundsOut,
    buffers,
    children,
    stats: srcHandle.stats,
    userData: { assetId: newAssetId, craftTier: srcHandle.craftTier, hasBakedAO: true, stats: srcHandle.stats },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };
  return {
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    object3D,
    bounds: boundsOut,
    stats: srcHandle.stats,
    get disposed() { return disposed; },
    isDisposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

/**
 * Build a compact 8m x 14m x 10m (128 x 224 x 160 = 4.5M vox -> builds in ~0.25s) Forge & Foundry Hall Bay.
 */
function buildForgeHallBay(P, options, hasQuenchAndHearth, endWall = false, isInner = false) {
  const g = new VoxelCraftGrid(128, 224, 160, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 127, 5, 159, P.ashlarDark, 'stone');
  g.box(4, 5, 4, 123, 6, 155, P.ashlarBase, 'ashlar');

  // Front (+Z = 136..148) arched stone colonnade wall
  g.box(0, 6, 136, 127, 104, 148, P.ashlarBase, 'ashlar');
  const cx = 64;
  const r = 34;
  const springY = 58;
  g.clearBox(cx - r, 6, 132, cx + r, springY, 154);
  for (let dx = -r; dx <= r; dx += 1) {
    const ay = springY + Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)));
    g.clearBox(cx + dx, springY, 132, cx + dx, ay, 154);
  }
  const frontRaw = wallFrame(g, 'front', 148);
  const stampFront = (u0, v0, d0, u1, v1, d1, col, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, col, key);
  archRing(stampFront, { center: cx, spring: 58, radius: 34, thickness: 7, depth: 4, stone: P.ashlarLight, joint: PAL.mortarDark, key: P.ashlarLight });
  for (const px of [10, 117]) {
    steppedPier(stampFront, { center: px, base: 6, spring: 58, half: 6, stone: P.ashlarDark, trim: P.ashlarLight });
  }

  // Upper soot-patinated plaster clerestory (y: 105..156) with iron-barred smoke vents
  g.box(0, 105, 138, 127, 156, 148, P.plasterSoot, 'plaster');
  g.clearBox(46, 118, 134, 82, 144, 152);
  for (let bx = 52; bx <= 76; bx += 8) {
    g.box(bx, 118, 142, bx + 1, 144, 144, P.ironDark, 'iron');
  }

  if (hasQuenchAndHearth) {
    // Blast forge hearth with glowing ember bed
    g.box(32, 6, 12, 96, 92, 48, P.ashlarDark, 'stone');
    g.clearBox(44, 18, 22, 84, 54, 52);
    g.box(46, 18, 24, 82, 24, 42, PAL.forgeGlow, 'emissive_rune');
    // Forged-iron anvil block
    g.box(46, 6, 66, 82, 16, 86, P.timberDark, 'timber');
    g.box(50, 17, 70, 78, 26, 82, P.forgedMetal, 'iron');
    // Dry stone water quench trough (fc_west_forge_quench_water) & dry oil quench vat (fc_west_forge_quench_oil)
    g.box(10, 6, 98, 48, 18, 124, P.ashlarLight, 'ashlar');
    g.clearBox(15, 9, 103, 43, 18, 119);
    g.box(80, 6, 98, 116, 18, 124, P.ironDark, 'iron');
    g.clearBox(85, 9, 103, 111, 18, 119);
    g.box(79, 17, 97, 117, 19, 125, P.brassGold, 'brass');
    g.clearBox(85, 17, 103, 111, 19, 119);
  }

  // Optional short-end wall + unified continuous gable closure (x: 0..9) for outer West/East ends
  if (endWall) {
    // 1F heavy Tier 2 ashlar stone foundry end wall with recessed iron-grilled blind arch
    const zWallEnd = isInner ? 159 : 148;
    g.box(0, 6, 0, 9, 104, zWallEnd, P.ashlarBase, 'ashlar');
    g.box(0, 6, 0, 3, 104, 10, P.ashlarDark, 'ashlar');
    g.box(0, 6, zWallEnd - 10, 3, 104, zWallEnd, P.ashlarDark, 'ashlar');
    g.box(0, 101, 0, 9, 105, Math.min(159, zWallEnd + 1), P.ashlarLight, 'ashlar');
    g.clearBox(0, 24, 54, 4, 76, 94);
    g.box(4, 24, 54, 9, 76, 94, P.ironDark, 'iron');
    for (let bz = 60; bz <= 88; bz += 7) {
      g.box(1, 24, bz, 3, 76, bz + 1, P.forgedMetal, 'iron');
    }

    // Upper soot-patinated plaster clerestory wall (y: 105..159) with heavy dark timber frame
    g.box(0, 105, 0, 9, 159, zWallEnd, P.plasterSoot, 'plaster');
    g.box(0, 105, 0, 2, 109, Math.min(159, zWallEnd + 2), P.timberDark, 'timber');
    g.box(0, 154, 0, 2, 160, Math.min(159, zWallEnd + 4), P.timberDark, 'timber');
    for (const pz of [0, 48, 98, 144]) {
      g.box(0, 105, pz, 2, 159, Math.min(159, pz + 4), P.timberDark, 'timber');
    }
    // Recessed dark-iron-backed foundry louver vent (zero sky leak)
    g.clearBox(0, 118, 58, 4, 144, 90);
    g.box(4, 118, 58, 9, 144, 90, P.ironDark, 'iron');
    for (let bz = 64; bz <= 84; bz += 6) {
      g.box(1, 118, bz, 3, 144, bz + 1, P.forgedMetal, 'iron');
    }

    // Unified continuous gable infill matching inner (y: 190..220) or outer (y: 160..190) roof span
    if (isInner) {
      g.box(0, 160, 0, 9, 190, 159, P.plasterSoot, 'plaster');
      g.box(0, 186, 0, 2, 190, 159, P.timberDark, 'timber');
      for (const pz of [0, 52, 104, 155]) {
        g.box(0, 160, pz, 2, 190, Math.min(159, pz + 4), P.timberDark, 'timber');
      }
      for (let dy = 0; dy <= 30; dy += 1) {
        const zEdge = Math.max(0, 159 - Math.round(dy * 5.3));
        const y = 190 + dy;
        g.box(0, y, 0, 9, y, zEdge, P.plasterSoot, 'plaster');
        g.box(0, y, Math.max(0, zEdge - 6), 2, y, zEdge, P.timberDark, 'timber');
      }
      g.box(0, 160, 0, 2, 221, 5, P.timberDark, 'timber');
      // Small recessed iron-backed gable smoke vent
      g.clearBox(0, 168, 24, 4, 184, 52);
      g.box(4, 168, 24, 9, 184, 52, P.ironDark, 'iron');
      for (let bz = 28; bz <= 48; bz += 5) {
        g.box(1, 168, bz, 3, 184, bz + 1, P.forgedMetal, 'iron');
      }
    } else {
      for (let dy = 0; dy <= 30; dy += 1) {
        const zEdge = Math.max(0, 156 - Math.round(dy * 5.2));
        const y = 160 + dy;
        const zFill = Math.min(153, zEdge);
        g.box(0, y, 0, 9, y, zFill, P.plasterSoot, 'plaster');
        g.box(0, y, Math.max(0, zFill - 6), 2, y, zFill, P.timberDark, 'timber');
      }
      g.box(0, 160, 0, 2, 190, 5, P.timberDark, 'timber');
      g.box(0, 174, 0, 2, 178, 72, P.timberDark, 'timber');
    }
  }

  // Heavy timber eaves & unified continuous pitched terracotta roof (inner y: 190..223, outer y: 160..191)
  if (isInner) {
    for (let dy = 0; dy <= 30; dy += 1) {
      const zEdge = Math.max(0, 159 - Math.round(dy * 5.3));
      const y = 190 + dy;
      const tp = (dy % 10 < 5) ? P.tileBase : P.tileBright;
      g.box(0, y, Math.max(0, zEdge - 8), 127, y + 1, zEdge, tp, 'tile');
    }
    g.box(0, 218, 0, 127, 223, 14, P.tileRidge, 'tile');
    g.box(0, 158, 0, 127, 220, 6, P.plasterSoot, 'plaster');
  } else {
    g.box(0, 154, 136, 127, 160, 154, P.timberDark, 'timber');
    for (let dy = 0; dy <= 30; dy += 1) {
      const zEdge = Math.max(0, 156 - Math.round(dy * 5.2));
      const y = 160 + dy;
      const tp = (dy % 10 < 5) ? P.tileBase : P.tileBright;
      g.box(0, y, Math.max(0, zEdge - 8), 127, y + 1, zEdge, tp, 'tile');
    }
    g.box(0, 158, 0, 127, 190, 6, P.plasterSoot, 'plaster');
  }

  const tag = `${hasQuenchAndHearth ? 'central' : 'arcade'}${endWall ? '_end' : ''}${isInner ? '_inner' : ''}_bay`;
  options.inspectGrid?.(g, `forge_${tag}`);
  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_${tag}`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function buildFoundryChimneyMonitor(P, options) {
  const g = new VoxelCraftGrid(192, 64, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  for (const cx of [36, 156]) {
    g.box(cx - 18, 0, 28, cx + 18, 58, 68, P.ashlarDark, 'stone');
    g.clearBox(cx - 11, 0, 35, cx + 11, 63, 61);
    g.box(cx - 21, 56, 25, cx + 21, 63, 71, P.ashlarLight, 'ashlar');
    g.clearBox(cx - 12, 56, 34, cx + 12, 63, 62);
    g.box(cx - 19, 44, 27, cx + 19, 47, 69, P.ironDark, 'iron');
    g.clearBox(cx - 12, 44, 34, cx + 12, 47, 62);
  }
  g.box(58, 0, 34, 134, 26, 62, P.timberDark, 'timber');
  g.clearBox(64, 4, 34, 128, 22, 62);
  g.box(54, 26, 30, 138, 32, 66, P.tileRidge, 'tile');

  options.inspectGrid?.(g, 'foundry_chimney_monitor');
  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_chimney_monitor`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact 16m x 12m x 8m (256 x 192 x 128) Dry Forge Wheel Pit & Millrace bay.
 * Zero static water voxels! Instanced 5x along Z (-16, -8, 0, +8, +16) -> 40m full cliff channel.
 */
function buildDryForgeWheelPit(P, options) {
  const g = new VoxelCraftGrid(256, 192, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  g.box(0, 0, 0, 255, 7, 127, P.ashlarDark, 'stone');
  g.box(0, 8, 0, 56, 44, 127, P.ashlarBase, 'ashlar');
  g.box(200, 8, 0, 255, 44, 127, P.ashlarBase, 'ashlar');
  g.box(16, 44, 52, 56, 160, 76, P.ashlarBase, 'ashlar');
  g.box(8, 160, 0, 74, 166, 127, P.ashlarLight, 'ashlar');
  g.box(8, 167, 0, 18, 184, 127, P.ashlarBase, 'ashlar');
  g.box(64, 167, 0, 74, 184, 127, P.ashlarBase, 'ashlar');
  g.box(18, 166, 8, 64, 188, 14, P.forgedMetal, 'iron');
  g.box(74, 160, 44, 144, 164, 84, P.timberDark, 'timber');
  g.box(74, 165, 44, 144, 174, 49, P.ironDark, 'iron');
  g.box(74, 165, 79, 144, 174, 84, P.ironDark, 'iron');

  options.inspectGrid?.(g, 'dry_forge_wheel_pit');
  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  // Heavy forged-iron & oak drive axle linking overshot waterwheels into forge hall
  g.box(120, 72, 58, 255, 84, 70, P.timberDark, 'timber');
  g.box(120, 74, 60, 255, 82, 68, P.ironDark, 'iron');
  return buildCraftAssetHandle(`${entryId}_wheel_pit`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function buildWaterwheelRotor(P, options, name, diameterM, bucketCount) {
  const diaVox = Math.round(diameterM / VS);
  const thickVox = 32;
  const g = new VoxelCraftGrid(thickVox, diaVox, diaVox, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  const cy = diaVox * 0.5;
  const cz = diaVox * 0.5;
  const rOuter = diaVox * 0.5 - 2;
  const rInner = rOuter - 14;
  const hubR = 10;

  for (let y = 0; y < diaVox; y += 1) {
    for (let z = 0; z < diaVox; z += 1) {
      const r = Math.hypot(y - cy, z - cz);
      if (r <= hubR) {
        g.box(0, y, z, thickVox - 1, y, z, r <= 5 ? P.ironDark : P.timberDark, r <= 5 ? 'iron' : 'timber');
      } else if (r >= rInner && r <= rOuter) {
        const mat = r >= rOuter - 2 ? 'iron' : 'timber';
        const col = r >= rOuter - 2 ? P.forgedMetal : P.timberMid;
        g.box(2, y, z, 6, y, z, col, mat);
        g.box(thickVox - 7, y, z, thickVox - 3, y, z, col, mat);
      }
    }
  }
  for (let s = 0; s < 8; s += 1) {
    const ang = (s / 8) * Math.PI * 2;
    for (let d = hubR; d <= rInner; d += 1) {
      const y = Math.round(cy + Math.sin(ang) * d);
      const z = Math.round(cz + Math.cos(ang) * d);
      g.box(4, y - 1, z - 1, 8, y + 1, z + 1, P.timberDark, 'timber');
      g.box(thickVox - 9, y - 1, z - 1, thickVox - 5, y + 1, z + 1, P.timberDark, 'timber');
    }
  }
  for (let b = 0; b < bucketCount; b += 1) {
    const ang = (b / bucketCount) * Math.PI * 2;
    for (let d = rInner; d <= rOuter - 2; d += 1) {
      const y = Math.round(cy + Math.sin(ang) * d);
      const z = Math.round(cz + Math.cos(ang) * d);
      g.box(7, y - 1, z - 1, thickVox - 8, y + 1, z + 1, P.timberLight, 'timber');
    }
  }

  options.inspectGrid?.(g, name);
  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_${name}`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'center',
  });
}

function buildTripHammer(P, options) {
  const g = new VoxelCraftGrid(96, 48, 32, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  g.box(24, 0, 2, 36, 32, 9, P.forgedMetal, 'iron');
  g.box(24, 0, 22, 36, 32, 29, P.forgedMetal, 'iron');
  g.box(28, 22, 0, 32, 26, 31, P.brassGold, 'brass');
  g.box(4, 20, 12, 88, 28, 19, P.timberDark, 'timber');
  g.box(2, 19, 11, 14, 29, 20, P.ironDark, 'iron');
  g.box(74, 4, 8, 92, 36, 23, P.forgedMetal, 'iron');
  g.box(72, 18, 7, 94, 28, 24, P.ironDark, 'iron');

  options.inspectGrid?.(g, 'kp_forge_trip_hammer');
  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_kp_forge_trip_hammer`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'center',
  });
}

function computeAssembledBounds(parts) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const part of parts) {
    const b = part.bounds;
    if (!b) continue;
    const [ox, oy, oz] = part.localOffset;
    if (b.min.x + ox < minX) minX = b.min.x + ox;
    if (b.min.y + oy < minY) minY = b.min.y + oy;
    if (b.min.z + oz < minZ) minZ = b.min.z + oz;
    if (b.max.x + ox > maxX) maxX = b.max.x + ox;
    if (b.max.y + oy > maxY) maxY = b.max.y + oy;
    if (b.max.z + oz > maxZ) maxZ = b.max.z + oz;
  }
  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

export function buildVisual(ctx = {}) {
  const options = (typeof ctx === 'object' && ctx !== null) ? ctx : {};
  const layout = options.layout ?? null;
  const P = makePainters();

  const forgeCentral = buildForgeHallBay(P, options, true, false, false);
  const forgeCentralEnd = buildForgeHallBay(P, options, true, true, false);
  const forgeArcade = buildForgeHallBay(P, options, false, false, false);
  const forgeArcadeEnd = buildForgeHallBay(P, options, false, true, false);
  const forgeInner = buildForgeHallBay(P, options, false, false, true);
  const forgeInnerEnd = buildForgeHallBay(P, options, false, true, true);
  const chimneyMonitor = buildFoundryChimneyMonitor(P, options);
  const wheelPit = buildDryForgeWheelPit(P, options);
  const wheelA = buildWaterwheelRotor(P, options, 'hr_west_forge_overshot_a', 9.0, 16);
  const wheelB = buildWaterwheelRotor(P, options, 'hr_west_forge_overshot_b', 6.0, 12);
  const tripHammer = buildTripHammer(P, options);

  // 64m (X: -32..+32) x 40m (Z: -20..+20) x 18m (Y: 0..18)
  const specs = [];
  for (const [idx, oz] of [-16, -8, 0, 8, 16].entries()) {
    specs.push({
      name: `wheel_pit_${idx}`,
      localOffset: [-24, 0, oz],
      handle: idx === 0 ? wheelPit : cloneHandle(wheelPit, `${entryId}_pit_${idx}`, false, false),
    });
  }
  const hallXs = [-12, -4, 4, 12, 20, 28];
  for (let i = 0; i < hallXs.length; i += 1) {
    const ox = hallXs[i];
    const isArcade = ox >= 20;
    const isEnd = ox === -12 || ox === 28;
    const base = isArcade
      ? (isEnd ? forgeArcadeEnd : forgeArcade)
      : (isEnd ? forgeCentralEnd : forgeCentral);
    const midBase = isEnd ? forgeInnerEnd : forgeInner;
    specs.push({
      name: `forge_s_${i}`,
      localOffset: [ox, 0, 15],
      handle: (ox === -12 || ox === -4 || ox === 20) ? base : cloneHandle(base, `${entryId}_fs_${i}`, ox > 0, false),
    });
    specs.push({
      name: `forge_n_${i}`,
      localOffset: [ox, 0, -15],
      handle: cloneHandle(base, `${entryId}_fn_${i}`, ox > 0, true),
    });
    specs.push({
      name: `forge_mid_s_${i}`,
      localOffset: [ox, 0, 5],
      handle: ox === -12 ? midBase : cloneHandle(midBase, `${entryId}_fms_${i}`, ox > 0, false),
    });
    specs.push({
      name: `forge_mid_n_${i}`,
      localOffset: [ox, 0, -5],
      handle: cloneHandle(midBase, `${entryId}_fmn_${i}`, ox > 0, true),
    });
  }
  specs.push(
    { name: 'foundry_chimney_monitor', localOffset: [0, 14, 0], handle: chimneyMonitor },
    { name: 'hr_west_forge_overshot_a', localOffset: [-24, 5.0, -6], handle: wheelA, isKinetic: true },
    { name: 'hr_west_forge_overshot_b', localOffset: [-24, 3.5, 10], handle: wheelB, isKinetic: true },
    { name: 'kp_forge_trip_hammer', localOffset: [-10, 2.25, -6], handle: tripHammer, isKinetic: true },
  );

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: Boolean(s.isKinetic),
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || [],
    children: s.handle.object3D.children || [],
  }));

  const assembledBounds = computeAssembledBounds(parts);
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalSolidVoxels = 0;
  for (const p of parts) {
    totalVertices += p.stats?.vertexCount || 0;
    totalTriangles += p.stats?.triangleCount || 0;
    totalSolidVoxels += p.stats?.solidVoxels || 0;
  }

  const interiorMeta = {
    variantKey: layout?.variantKey ?? null,
    floors: buildingMeta.floors,
    interiorDepth: megacity.interiorDepth,
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    bounds: assembledBounds,
    buffers: [],
    children,
    userData: {
      assetId: entryId,
      landmarkId: megacity.landmarkId,
      voxelSizeMeters: VS,
      buildingMeta,
      interiorMeta,
    },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    id,
    entryId,
    assetId: entryId,
    category,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: assembledBounds,
    stats: Object.freeze({
      vertexCount: totalVertices,
      triangleCount: totalTriangles,
      solidVoxels: totalSolidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
    buildingMeta,
    interiorMeta,
    roomKit,
    fluidContainers,
    fluidSources,
    hydroRotors,
    kineticParts,
    interactionSockets,
    atomicSpec,
    megacity,
    get disposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export const build = buildVisual;
export default buildVisual;

export const entry = Object.freeze({
  id,
  entryId,
  category,
  bounds,
  buildingMeta,
  roomKit,
  fluidContainers,
  fluidSources,
  hydroRotors,
  kineticParts,
  interactionSockets,
  atomicSpec,
  megacity,
  buildVisual,
  build,
});
