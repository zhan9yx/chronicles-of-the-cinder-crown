/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l08_lower_gorge_waterwheel_millhouse.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L08
 * Lower Gorge Waterwheel Millhouse Cluster (下峡谷阶梯水车总磨坊群).
 *
 * Zone C / Tier 2, center (-312, 34, 520), envelope 40m x 48m x 16m, peak 50m.
 * Kits: MC-07. Complex refs: []. FULL_INTERIOR, viewpoint anchors V4, V7.
 * Dry headrace flume (fc_lower_mill_headrace) and dry stone wheel pits (fc_lower_mill_wheel_pits),
 * fed by gorge weir (fs_lower_mill_gorge_weir). Three overshot hydro-rotors (9m, 9m, 6m)
 * plus interior spoked crown geartrain (kp_lower_mill_geartrain). Zero static water voxels.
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

export const id = 'l08_lower_gorge_waterwheel_millhouse';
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
  'glass',
  'emissive_rune',
]);

// Tier 2 River Gorge Hydro-Mills Material Profile
const PAL = Object.freeze({
  ashlarDark: 0x877b68,
  ashlarBase: 0x9c8e78,
  ashlarLight: 0xb5a68e,
  mortarDark: 0x6b6050,
  plasterBase: 0xd8ccb8,
  plasterLight: 0xe6dcc9,
  timberDark: 0x523b28,
  timberMid: 0x6b4e36,
  timberLight: 0x866548,
  tileBase: 0xa84f38,
  tileBright: 0xc26346,
  tileRidge: 0x8a3d2a,
  ironDark: 0x2e3338,
  forgedMetal: 0x3f454c,
  brassGold: 0xbe9444,
  glassTint: 0x8fa6b5,
  lanternGlow: 0xffb35c,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -20.0, y: 0.0, z: -24.0 }),
  max: Object.freeze({ x: 20.0, y: 16.0, z: 24.0 }),
});

export const megacity = Object.freeze({
  landmarkId: 'L08',
  zoneId: 'Zone C',
  tierId: 'Tier 2',
  centerCoordM: Object.freeze({ x: -312.0, y: 34.0, z: 520.0 }),
  envelopeM: Object.freeze({ w: 40.0, d: 48.0, h: 16.0 }),
  peakElevationYM: 50.0,
  interiorDepth: 'FULL_INTERIOR',
  kits: Object.freeze(['MC-07']),
  complexPrototypeRefs: Object.freeze([]),
  viewpointAnchors: Object.freeze(['V4', 'V7']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  landmarkId: 'L08',
  name: 'Lower Gorge Waterwheel Millhouse Cluster',
  nameEn: 'Lower Gorge Waterwheel Millhouse Cluster',
  nameZh: '下峡谷阶梯水车总磨坊群',
  category,
  zoneId: 'Zone C',
  tierId: 'Tier 2',
  interiorDepth: 'FULL_INTERIOR',
  stories: 3,
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  envelopeM: megacity.envelopeM,
  footprintM: Object.freeze({ width: 40.0, depth: 48.0, height: 16.0 }),
  floors: Object.freeze([
    Object.freeze({ floorId: 0, name: 'Millstone & Sawmill Drive Floor', elevationM: 0.0, clearHeightM: 4.5 }),
    Object.freeze({ floorId: 1, name: 'Bolting & Gorge Overlook Gallery', elevationM: 4.75, clearHeightM: 3.5 }),
    Object.freeze({ floorId: 2, name: 'Grain Hopper & Sack Hoist Loft', elevationM: 8.5, clearHeightM: 3.25 }),
  ]),
  kits: megacity.kits,
  complexPrototypeRefs: megacity.complexPrototypeRefs,
  hasStaticWaterVoxels: false,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_lower_mill_headrace',
    closedShell: true,
    initialMass: 0,
    capacityL: 48000,
    spillRimY: 11.25,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'weir_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: -16.0, y: 10.5, z: -23.5 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.875,
      }),
      Object.freeze({
        id: 'wheel_chute_1',
        kind: 'outlet',
        localPos: Object.freeze({ x: -12.0, y: 10.0, z: -12.0 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.625,
      }),
      Object.freeze({
        id: 'wheel_chute_2',
        kind: 'outlet',
        localPos: Object.freeze({ x: -12.0, y: 10.0, z: 4.0 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.625,
      }),
      Object.freeze({
        id: 'bypass_spillway',
        kind: 'outlet',
        localPos: Object.freeze({ x: -16.0, y: 10.75, z: 23.5 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.75,
      }),
    ]),
  }),
  Object.freeze({
    id: 'fc_lower_mill_wheel_pits',
    closedShell: true,
    initialMass: 0,
    capacityL: 162000,
    spillRimY: 2.5,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'chute_in',
        kind: 'open_top',
        localPos: Object.freeze({ x: -12.0, y: 2.5, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 2.0,
      }),
      Object.freeze({
        id: 'tailrace_out',
        kind: 'outlet',
        localPos: Object.freeze({ x: -12.0, y: 0.75, z: 23.5 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 1.25,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_lower_mill_gorge_weir',
    upstream: 'west_gorge_river_mid',
    gate: 'timber_sluice_gate',
    allowedKinds: Object.freeze(['water']),
    localPos: Object.freeze({ x: -16.0, y: 10.5, z: -24.0 }),
  }),
]);

export const hydroRotors = Object.freeze([
  Object.freeze({
    id: 'hr_lower_mill_wheel_1',
    pivot: Object.freeze({ x: -12.0, y: 5.0, z: -12.0 }),
    axis: Object.freeze([1, 0, 0]),
    bladeRadiusM: 4.5,
    diameterM: 9.0,
    bucketCount: 16,
    load: 'main_millstone_pair',
  }),
  Object.freeze({
    id: 'hr_lower_mill_wheel_2',
    pivot: Object.freeze({ x: -12.0, y: 5.0, z: 4.0 }),
    axis: Object.freeze([1, 0, 0]),
    bladeRadiusM: 4.5,
    diameterM: 9.0,
    bucketCount: 16,
    load: 'sawmill_frame',
  }),
  Object.freeze({
    id: 'hr_lower_mill_wheel_3',
    pivot: Object.freeze({ x: -12.0, y: 3.5, z: 18.0 }),
    axis: Object.freeze([1, 0, 0]),
    bladeRadiusM: 3.0,
    diameterM: 6.0,
    bucketCount: 12,
    load: 'grain_sack_hoist',
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_lower_mill_geartrain',
    node: 'kp_lower_mill_geartrain',
    mode: 'gear',
    driveMode: 'hydro_torque',
    coupledRotorId: 'hr_lower_mill_wheel_1',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze({ x: 2.0, y: 3.5, z: -12.0 }),
    speedRadPerSec: 1.2,
    description: 'Interior spoked timber-and-iron millstone crown geartrain coupled to main 9m overshot wheel.',
  }),
]);

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan_shell', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [40, 16, 48], options: ['millhouse_cluster_plan'] },
    { id: 'stair_mill_lower', kind: 'stair', at: [12, 0, 0], yaw: 0, sizeM: [4, 4.75, 10], options: ['mill_timber_stair_1'] },
    { id: 'stair_mill_upper', kind: 'stair', at: [12, 4.75, -12], yaw: 0, sizeM: [4, 3.75, 10], options: ['mill_timber_stair_2'] },
    { id: 'door_east_loading', kind: 'door', at: [18, 0, 0], yaw: Math.PI / 2, sizeM: [3.5, 3.5, 1], options: ['mill_loading_gate'] },
    { id: 'win_gorge_lookout', kind: 'window', at: [-4, 5.75, 0], yaw: Math.PI / 2, sizeM: [3.5, 2.25, 0.75], options: ['gorge_overlook_win'] },
    { id: 'floor_millstone_hall', kind: 'floor', at: [7, 0, -12], yaw: 0, sizeM: [22, 0.25, 20], options: ['ashlar_mill_floor'] },
  ],
  variants: [
    {
      id: 'millhouse_cluster_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        {
          roomId: 'main_millstone_hall',
          floorId: 0,
          floorY: 0,
          ceiling: 4.5,
          kind: 'mill',
          x: 7,
          z: -12,
          hx: 11,
          hz: 10,
        },
        {
          roomId: 'sawmill_and_hoist_bay',
          floorId: 0,
          floorY: 0,
          ceiling: 4.5,
          kind: 'workshop',
          x: 7,
          z: 10,
          hx: 11,
          hz: 12,
          doors: [{ x: 17.5, z: 0, hx: 0.5, hz: 1.75 }],
        },
        {
          roomId: 'bolting_overlook_gallery',
          floorId: 1,
          floorY: 4.75,
          ceiling: 3.5,
          kind: 'gallery',
          x: 7,
          z: 0,
          hx: 11,
          hz: 20,
        },
        {
          roomId: 'grain_hopper_loft',
          floorId: 2,
          floorY: 8.5,
          ceiling: 3.25,
          kind: 'loft',
          x: 7,
          z: -4,
          hx: 10,
          hz: 16,
        },
      ],
      connectors: [
        { id: 'pass_mill_to_sawmill', kind: 'door', from: 'main_millstone_hall', to: 'sawmill_and_hoist_bay', points: [[7, 0, -2.5], [7, 0, -1.5]] },
        { id: 'stair_mill_lower', kind: 'stair', from: 'sawmill_and_hoist_bay', to: 'bolting_overlook_gallery' },
        { id: 'stair_mill_upper', kind: 'stair', from: 'bolting_overlook_gallery', to: 'grain_hopper_loft' },
      ],
      targets: [
        { id: 'tgt_millstones', kind: 'millstone', at: [4, 0, -12] },
        { id: 'tgt_sawmill_bench', kind: 'sawmill', at: [4, 0, 10] },
        { id: 'tgt_v7_overlook', kind: 'overlook', at: [0, 4.75, 0] },
        { id: 'tgt_hopper_loft', kind: 'hopper', at: [6, 8.5, -4] },
      ],
      parts: [
        { id: 'door_east_loading', roomId: 'sawmill_and_hoist_bay' },
        { id: 'win_gorge_lookout', roomId: 'bolting_overlook_gallery' },
        { id: 'floor_millstone_hall', roomId: 'main_millstone_hall' },
      ],
    },
    { id: 'mill_timber_stair_1', kind: 'stair', widthM: 1.75, points: [[0, 0, 3.5], [0, 4.75, -3.5]] },
    { id: 'mill_timber_stair_2', kind: 'stair', widthM: 1.75, points: [[0, 0, 3.5], [0, 3.75, -3.5]] },
    { id: 'mill_loading_gate', kind: 'door', frame: 'timber_arch', sizeM: [3.0, 3.25, 0.75] },
    { id: 'gorge_overlook_win', kind: 'window', frame: 'timber_frame', sizeM: [3.0, 2.0, 0.5], infill: 'open' },
    { id: 'ashlar_mill_floor', kind: 'floor', material: 'ashlar' },
  ],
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
    plasterLight: coursePaint('plaster', PAL.plasterLight),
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

function cloneHandle(srcHandle, newAssetId) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const buffers = srcBuffers.map((buf) => ({ ...buf }));
  const children = srcBuffers.map((buf) => ({
    isObject3D: true,
    isMesh: true,
    type: 'Mesh',
    name: `voxel_craft_${buf.materialKey}`,
    materialKey: buf.materialKey,
    sharedMaterialKey: buf.materialKey,
    geometry: {
      attributes: {
        position: { array: buf.positions, itemSize: 3, count: buf.vertexCount },
        normal: { array: buf.normals, itemSize: 3, count: buf.vertexCount },
        color: { array: buf.colors, itemSize: 3, count: buf.vertexCount },
      },
      index: buf.indices ? { array: buf.indices, count: buf.indices.length } : null,
      vertexCount: buf.vertexCount,
      quadCount: buf.quadCount,
      dispose() {},
    },
    castShadow: true,
    receiveShadow: true,
  }));
  const boundsOut = {
    min: { ...srcHandle.bounds.min },
    max: { ...srcHandle.bounds.max },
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
 * Build a compact 12m x 16m x 8m (192 x 256 x 128) Millhouse Bay module.
 * Instanced 6x along Z (-20, -12, -4, +4, +12, +20 -> 48m) and paired across X for 40m total width!
 */
function buildMillhouseBay(P, options, endCap = 'none') {
  const g = new VoxelCraftGrid(192, 256, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Heavy Tier 2 ashlar foundation & ground floor slab
  g.box(0, 0, 0, 191, 6, 127, P.ashlarDark, 'stone');
  g.box(6, 6, 4, 185, 7, 123, P.ashlarBase, 'ashlar');

  // West (gorge-facing, x: 0..14) and East (street-facing, x: 168..182) ground masonry walls
  g.box(0, 7, 0, 14, 75, 127, P.ashlarBase, 'ashlar');
  g.box(168, 7, 0, 182, 75, 127, P.ashlarBase, 'ashlar');

  // Carve drive-shaft portal on west wall + arched loading door on east wall
  g.clearBox(0, 24, 44, 18, 60, 84);
  g.clearBox(164, 7, 36, 186, 58, 92);

  // ArchitecturalRelief on east facade (+X = 182)
  const rightRaw = wallFrame(g, 'right', 182);
  const stampRight = (u0, v0, d0, u1, v1, d1, col, key = 'ashlar') => rightRaw(u0, v0, d0, u1, v1, d1, col, key);
  archRing(stampRight, {
    center: 64,
    spring: 44,
    radius: 26,
    thickness: 5,
    depth: 4,
    stone: P.ashlarLight,
    joint: PAL.mortarDark,
    key: P.ashlarLight,
  });
  for (const pz of [14, 113]) {
    steppedPier(stampRight, {
      center: pz,
      base: 6,
      spring: 44,
      half: 6,
      stone: P.ashlarDark,
      trim: P.ashlarLight,
    });
  }

  // Interior pair of millstones & grain chute hopper on ground floor
  for (let z = 44; z <= 84; z += 1) {
    for (let x = 72; x <= 112; x += 1) {
      const r = Math.hypot(x - 92, z - 64);
      if (r <= 18) {
        g.box(x, 7, z, x, 16, z, P.ashlarDark, 'stone');
        if (r <= 15) g.box(x, 17, z, x, 24, z, P.ashlarLight, 'ashlar');
      }
    }
  }
  g.box(80, 25, 52, 104, 34, 76, P.timberMid, 'timber');
  g.clearBox(85, 28, 57, 99, 34, 71);

  // 2F Floor (y: 76..80) & 3F Floor (y: 136..140)
  g.box(0, 76, 0, 186, 80, 127, P.timberDark, 'timber');
  g.box(14, 136, 0, 168, 140, 127, P.timberMid, 'timber');

  // Upper Lime Plaster & Timber-Framed Walls (y: 81..188)
  g.box(0, 81, 0, 13, 188, 127, P.plasterBase, 'plaster');
  g.box(170, 81, 0, 184, 188, 127, P.plasterLight, 'plaster');

  // Wide west gorge overlook window (V7 sightline past rotating 9m waterwheels)
  g.clearBox(0, 92, 36, 16, 128, 92);
  g.box(2, 88, 34, 14, 92, 94, P.timberDark, 'timber');
  g.clearBox(166, 92, 46, 188, 122, 82);
  g.box(176, 92, 46, 178, 122, 82, PAL.lanternGlow, 'emissive_rune');
  g.clearBox(0, 148, 48, 16, 174, 80);
  g.clearBox(166, 148, 48, 188, 174, 80);

  for (const pz of [6, 121]) {
    g.box(0, 81, pz - 3, 15, 188, pz + 3, P.timberDark, 'timber');
    g.box(168, 81, pz - 3, 185, 188, pz + 3, P.timberDark, 'timber');
  }
  g.box(88, 60, 58, 100, 70, 70, PAL.lanternGlow, 'emissive_rune');
  g.box(40, 126, 122, 68, 148, 125, PAL.lanternGlow, 'emissive_rune');
  g.box(124, 126, 122, 152, 148, 125, PAL.lanternGlow, 'emissive_rune');

  // Timber eaves soffit beams sealing top of West/East walls to pitched roof overhang
  g.box(0, 186, 0, 15, 189, 127, P.timberDark, 'timber');
  g.box(170, 186, 0, 191, 189, 127, P.timberDark, 'timber');

  // Optional Front/Rear end wall + full triangular gable closure (North: z=0..11, South: z=116..127)
  if (endCap === 'north' || endCap === 'south') {
    const isNorth = endCap === 'north';
    const zW0 = isNorth ? 0 : 116;
    const zW1 = isNorth ? 11 : 127;
    const zT0 = isNorth ? 0 : 125;
    const zT1 = isNorth ? 2 : 127;
    const zG0 = isNorth ? 5 : 121;
    const zG1 = isNorth ? 7 : 123;

    // 1F Tier 2 ashlar stone end wall with recessed glazed window
    g.box(0, 7, zW0, 182, 75, zW1, P.ashlarBase, 'ashlar');
    g.box(0, 7, zT0, 14, 75, zT1, P.ashlarDark, 'ashlar');
    g.box(168, 7, zT0, 182, 75, zT1, P.ashlarDark, 'ashlar');
    g.clearBox(74, 24, zW0, 114, 58, zW1);
    g.box(72, 22, zT0, 116, 25, zT1, P.ashlarLight, 'ashlar');
    g.box(74, 25, zG0, 114, 57, zG1, PAL.lanternGlow, 'emissive_rune');
    g.box(92, 25, zG0 - 1, 96, 57, zG1 + 1, P.timberDark, 'timber');

    // 2F & 3F lime plaster + half-timber end wall
    g.box(0, 76, zW0, 185, 80, zW1, P.timberDark, 'timber');
    g.box(0, 81, zW0, 184, 188, zW1, P.plasterBase, 'plaster');
    g.box(0, 135, zT0, 185, 140, zT1, P.timberDark, 'timber');
    g.box(0, 185, zT0, 186, 189, zT1, P.timberDark, 'timber');
    for (const px of [2, 46, 92, 138, 179]) {
      g.box(px, 81, zT0, px + 4, 188, zT1, P.timberDark, 'timber');
    }
    // 2F twin glazed windows & 3F central sack-loft window
    for (const [wx0, wx1] of [[56, 84], [104, 132]]) {
      g.clearBox(wx0, 94, zW0, wx1, 122, zW1);
      g.box(wx0 - 2, 92, zT0, wx1 + 2, 95, zT1, P.timberMid, 'timber');
      g.box(wx0, 95, zG0, wx1, 121, zG1, PAL.lanternGlow, 'emissive_rune');
    }
    g.clearBox(74, 148, zW0, 114, 174, zW1);
    g.box(72, 146, zT0, 116, 149, zT1, P.timberMid, 'timber');
    g.box(74, 149, zG0, 114, 173, zG1, PAL.lanternGlow, 'emissive_rune');
    g.box(92, 149, zG0 - 1, 96, 173, zG1 + 1, P.timberDark, 'timber');

    // Full triangular gable under double-pitched roof
    for (let dy = 0; dy <= 62; dy += 1) {
      const xIn = Math.round(dy * 1.5);
      const x0 = Math.min(94, xIn);
      const x1 = Math.max(97, 191 - xIn);
      const y = 189 + dy;
      g.box(x0, y, zW0, x1, y, zW1, P.plasterLight, 'plaster');
      g.box(x0, y, zT0, Math.min(x1, x0 + 5), y, zT1, P.timberDark, 'timber');
      g.box(Math.max(x0, x1 - 5), y, zT0, x1, y, zT1, P.timberDark, 'timber');
    }
    // Gable king-post, collar beam, and grain-hoist attic window
    g.box(93, 189, zT0, 98, 250, zT1, P.timberDark, 'timber');
    g.box(44, 218, zT0, 148, 222, zT1, P.timberDark, 'timber');
    g.clearBox(80, 196, zW0, 111, 216, zW1);
    g.box(78, 194, zT0, 113, 197, zT1, P.timberMid, 'timber');
    g.box(80, 197, zG0, 111, 215, zG1, PAL.lanternGlow, 'emissive_rune');
    g.box(94, 197, zG0 - 1, 97, 215, zG1 + 1, P.timberDark, 'timber');
  }

  // Pitched Terracotta Tile Roof (y: 189..255 => 16.0m peak)
  for (let dy = 0; dy <= 62; dy += 1) {
    const xIn = Math.round(dy * 1.5);
    const x0 = Math.min(94, xIn);
    const x1 = Math.max(97, 191 - xIn);
    const y = 189 + dy;
    const tp = (dy % 6 < 3) ? P.tileBase : P.tileBright;
    g.box(x0, y, 0, Math.min(x1, x0 + 4), y, 127, tp, 'tile');
    g.box(Math.max(x0, x1 - 4), y, 0, x1, y, 127, tp, 'tile');
  }
  g.box(92, 251, 0, 99, 255, 127, P.tileRidge, 'tile');

  const tag = endCap === 'none' ? 'millhouse_bay' : `millhouse_bay_${endCap}`;
  options.inspectGrid?.(g, tag);
  return buildCraftAssetHandle(`${entryId}_${tag}`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Build a compact 16m x 12m x 8m (256 x 192 x 128) Dry Wheel Pit + Overhead Headrace Flume bay.
 * Zero static water voxels! Instanced 6x along Z -> 48m full gorge wheel-pit channel.
 */
function buildDryWheelPitBay(P, options) {
  const g = new VoxelCraftGrid(256, 192, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Dry wheel-pit floor (y: 0..7) and flanking stone pit walls (y: 8..44 => spillRimY ~ 2.5m)
  g.box(0, 0, 0, 255, 7, 127, P.ashlarDark, 'stone');
  g.box(0, 8, 0, 52, 44, 127, P.ashlarBase, 'ashlar');
  g.box(204, 8, 0, 255, 44, 127, P.ashlarBase, 'ashlar');

  // Masonry trestle pier supporting elevated dry headrace flume
  g.box(16, 44, 52, 56, 160, 76, P.ashlarBase, 'ashlar');
  g.box(12, 152, 50, 60, 160, 78, P.ashlarLight, 'ashlar');

  // Elevated dry stone & timber headrace flume (spillRimY = 11.25m, zero water voxels!)
  g.box(8, 160, 0, 72, 166, 127, P.ashlarLight, 'ashlar');
  g.box(8, 167, 0, 18, 184, 127, P.ashlarBase, 'ashlar');
  g.box(62, 167, 0, 72, 184, 127, P.ashlarBase, 'ashlar');
  // Timber overshot chute branch
  g.box(72, 160, 44, 148, 164, 84, P.timberDark, 'timber');
  g.box(72, 165, 44, 148, 174, 49, P.timberMid, 'timber');
  g.box(72, 165, 79, 148, 174, 84, P.timberMid, 'timber');
  g.box(70, 164, 42, 76, 190, 47, P.ironDark, 'iron');
  g.box(70, 164, 81, 76, 190, 86, P.ironDark, 'iron');
  g.box(70, 186, 42, 76, 191, 86, P.forgedMetal, 'iron');

  options.inspectGrid?.(g, 'dry_wheel_pit_bay');
  // Horizontal timber & iron drive shaft spanning from waterwheel axle into millhouse wall
  g.box(120, 76, 58, 255, 88, 70, P.timberDark, 'timber');
  g.box(120, 78, 60, 255, 86, 68, P.ironDark, 'iron');
  return buildCraftAssetHandle(`${entryId}_wheel_pit_bay`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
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
        const col = r >= rOuter - 2 ? P.ironDark : P.timberMid;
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
  return buildCraftAssetHandle(`${entryId}_${name}`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'center',
  });
}

function buildCrownGeartrain(P, options) {
  const g = new VoxelCraftGrid(64, 64, 64, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  const cx = 32;
  const cz = 32;
  g.box(cx - 3, 0, cz - 3, cx + 3, 63, cz + 3, P.timberDark, 'timber');
  g.box(cx - 4, 24, cz - 4, cx + 4, 34, cz + 4, P.ironDark, 'iron');
  for (let z = 4; z < 60; z += 1) {
    for (let x = 4; x < 60; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r >= 20 && r <= 27) g.box(x, 26, z, x, 32, z, P.timberMid, 'timber');
    }
  }
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const x = Math.round(cx + Math.cos(ang) * 24);
    const z = Math.round(cz + Math.sin(ang) * 24);
    g.box(x - 1, 33, z - 1, x + 1, 37, z + 1, P.brassGold, 'brass');
  }
  g.box(cx - 22, 27, cz - 2, cx + 22, 31, cz + 2, P.timberDark, 'timber');
  g.box(cx - 2, 27, cz - 22, cx + 2, 31, cz + 22, P.timberDark, 'timber');

  options.inspectGrid?.(g, 'kp_lower_mill_geartrain');
  return buildCraftAssetHandle(`${entryId}_kp_lower_mill_geartrain`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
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

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_door_east_loading',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 19.75, y: 0.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 18.5, y: 0.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 19.75, y: 0.0, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_millstone_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.0, z: -10.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.0, z: -11.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.0, z: -10.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_sawmill_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.0, z: 12.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.0, z: 10.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.0, z: 12.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_geartrain_control',
    part: 'kp_lower_mill_geartrain',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.75, y: 0.0, z: -12.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.75, y: 0.0, z: -12.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 3.75, y: 0.0, z: -12.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_gorge_weir_sluice',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -16.0, y: 10.5, z: -22.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -16.0, y: 10.5, z: -23.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -16.0, y: 10.5, z: -22.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hopper_grain_input',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 8.5, z: -2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 8.5, z: -3.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 8.5, z: -2.0 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_east_loading',
      kind: 'door',
      socket: 'sock_door_east_loading',
      at: Object.freeze([18.0, 0.0, 0.0]),
    }),
    Object.freeze({
      id: 'millstone_grind_station',
      kind: 'station',
      domain: 'milling',
      socket: 'sock_millstone_station',
      at: Object.freeze([4.0, 0.9, -12.0]),
    }),
    Object.freeze({
      id: 'sawmill_work_station',
      kind: 'station',
      domain: 'sawmilling',
      socket: 'sock_sawmill_station',
      at: Object.freeze([4.0, 0.9, 10.0]),
    }),
    Object.freeze({
      id: 'geartrain_clutch_control',
      kind: 'control',
      node: 'kp_lower_mill_geartrain',
      socket: 'sock_geartrain_control',
      at: Object.freeze([2.0, 3.5, -12.0]),
    }),
    Object.freeze({
      id: 'gorge_weir_sluice_control',
      kind: 'control',
      socket: 'sock_gorge_weir_sluice',
      at: Object.freeze([-16.0, 10.5, -24.0]),
    }),
    Object.freeze({
      id: 'hopper_grain_input',
      kind: 'input',
      socket: 'sock_hopper_grain_input',
      at: Object.freeze([6.0, 8.5, -4.0]),
      accepts: Object.freeze(['grain', 'flour', 'sack']),
      slots: 12,
    }),
  ]),
});

export function buildVisual(ctx = {}) {
  const options = (typeof ctx === 'object' && ctx !== null) ? ctx : {};
  const layout = options.layout ?? null;
  const P = makePainters();

  const millBay = buildMillhouseBay(P, options, 'none');
  const millBayNorth = buildMillhouseBay(P, options, 'north');
  const millBaySouth = buildMillhouseBay(P, options, 'south');
  const pitBay = buildDryWheelPitBay(P, options);
  const wheel9m = buildWaterwheelRotor(P, options, 'hr_lower_mill_wheel_1', 9.0, 16);
  const wheel6m = buildWaterwheelRotor(P, options, 'hr_lower_mill_wheel_3', 6.0, 12);
  const geartrain = buildCrownGeartrain(P, options);

  // 40m (X: -20..+20) x 48m (Z: -24..+24) x 16m (Y: 0..16)
  // West wheel pit at x = -12 (-20..-4), East millhouse bays at x = +2 (-4..+8) and x = +14 (+8..+20)
  const specs = [];
  const zs = [-20, -12, -4, 4, 12, 20];
  for (let i = 0; i < zs.length; i += 1) {
    const oz = zs[i];
    const isNorthEnd = i === 0;
    const isSouthEnd = i === zs.length - 1;
    const bayBase = isNorthEnd ? millBayNorth : (isSouthEnd ? millBaySouth : millBay);
    specs.push({
      name: `wheel_pit_bay_${i}`,
      localOffset: [-12, 0, oz],
      handle: i === 0 ? pitBay : cloneHandle(pitBay, `${entryId}_pit_${i}`),
    });
    specs.push({
      name: `millhouse_west_bay_${i}`,
      localOffset: [2, 0, oz],
      handle: (i === 0 || i === 1 || isSouthEnd) ? bayBase : cloneHandle(bayBase, `${entryId}_mill_w_${i}`),
    });
    specs.push({
      name: `millhouse_east_bay_${i}`,
      localOffset: [14, 0, oz],
      handle: cloneHandle(bayBase, `${entryId}_mill_e_${i}`),
    });
  }
  specs.push(
    { name: 'hr_lower_mill_wheel_1', localOffset: [-12, 5.0, -12], handle: wheel9m, isKinetic: true },
    { name: 'hr_lower_mill_wheel_2', localOffset: [-12, 5.0, 4], handle: cloneHandle(wheel9m, `${entryId}_hr_lower_mill_wheel_2`), isKinetic: true },
    { name: 'hr_lower_mill_wheel_3', localOffset: [-12, 3.5, 18], handle: wheel6m, isKinetic: true },
    { name: 'kp_lower_mill_geartrain', localOffset: [2, 3.5, -12], handle: geartrain, isKinetic: true },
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
