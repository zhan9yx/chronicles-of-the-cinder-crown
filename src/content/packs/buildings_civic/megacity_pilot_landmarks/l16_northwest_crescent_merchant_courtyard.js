/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l16_northwest_crescent_merchant_courtyard.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L16
 * Northwest Crescent Merchant Courtyard Hotel (上台地商贾合院大旅馆).
 *
 * Zone E / Tier 3, center (-40, 86, 960), envelope 40m x 32m x 20m, peak 106m.
 * Kits: MC-12, MC-13. Interior depth: FULL_INTERIOR (4 stories).
 * Dry closed-shell hydraulic containers: fc_merchant_hotel_fountain, fc_merchant_hotel_bath_cistern.
 * Zero static water voxels, zero Three.js imports, zero top-level sync builds, VS = 0.0625m.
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

export const id = 'l16_northwest_crescent_merchant_courtyard';
export const entryId = id;
export const category = 'building';

const VS = 0.0625;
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

// Tier 3 Inner Rampart and Merchant Upper Terrace Palette
const PAL = Object.freeze({
  ashlarBase: 0xb0a38e,
  ashlarMid: 0xbcaf99,
  ashlarTrim: 0xc8bba4,
  mortarDark: 0x7e7362,
  plasterMain: 0xdfd5c3,
  plasterLight: 0xebe3d3,
  timberDark: 0x5c412d,
  timberMid: 0x73523a,
  tileTerra: 0x964b3a,
  tileSlate: 0x5b6472,
  ironDark: 0x353b42,
  brassGold: 0xc49c48,
  glassTint: 0x89aec4,
  lanternGlow: 0xffb85c,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -20, y: 0, z: -16 }),
  max: Object.freeze({ x: 20, y: 20, z: 16 }),
});

export const megacity = Object.freeze({
  landmarkId: 'L16',
  zoneId: 'Zone E',
  tierId: 'Tier 3',
  centerCoordM: Object.freeze({ x: -40.0, y: 86.0, z: 960.0 }),
  envelopeM: Object.freeze({ w: 40.0, d: 32.0, h: 20.0 }),
  peakElevationYM: 106.0,
  interiorDepth: 'FULL_INTERIOR',
  kits: Object.freeze(['MC-12', 'MC-13']),
  complexPrototypeRefs: Object.freeze([
    'cx_courtyard_hotel_accessible',
    'cx_courtyard_hotel_crown',
    'cx_courtyard_hotel_gallery',
    'cx_courtyard_hotel_landing',
    'cx_courtyard_hotel_lobby',
    'cx_courtyard_hotel_service',
    'cx_courtyard_hotel_shop',
    'cx_courtyard_hotel_stair',
    'cx_courtyard_hotel_suite',
    'cx_courtyard_hotel_turn',
    'cx_courtyard_hotel_twin',
  ]),
  viewpointAnchors: Object.freeze(['V4', 'V5']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  landmarkId: 'L16',
  nameEn: 'Northwest Crescent Merchant Courtyard Hotel',
  nameZh: '上台地商贾合院大旅馆',
  zoneId: 'Zone E',
  tierId: 'Tier 3',
  floors: Object.freeze([Object.freeze({ floorId: 0, floorY: 0.00, ceilingHeightM: 4.25 }), Object.freeze({ floorId: 1, floorY: 4.50, ceilingHeightM: 3.25 }), Object.freeze({ floorId: 2, floorY: 8.00, ceilingHeightM: 3.25 }), Object.freeze({ floorId: 3, floorY: 11.50, ceilingHeightM: 3.25 })]),
  storyHeightsM: Object.freeze([4.5, 3.5, 3.5, 3.5]),
  eaveHeightM: 15.0,
  peakHeightM: 20.0,
  peakElevationYM: 106.0,
  footprintM: Object.freeze({ w: 40.0, d: 32.0 }),
  interiorDepth: 'FULL_INTERIOR',
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  kits: megacity.kits,
  complexPrototypeRefs: megacity.complexPrototypeRefs,
  hasStaticWaterVoxels: false,
  materialProfile: Object.freeze({
    base: 'ashlar',
    walls: 'plaster',
    trim: 'timber',
    roof: 'tile',
    hardware: Object.freeze(['forged_metal', 'brass']),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_merchant_hotel_fountain',
    closedShell: true,
    initialMass: 0,
    capacityL: 4200,
    spillRimY: 1.25,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 1.25, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 2.0,
      }),
      Object.freeze({
        id: 'pipe_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0.0, y: 0.875, z: -1.5 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.125,
      }),
      Object.freeze({
        id: 'drain_valve',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0.0, y: 0.25, z: 1.5 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.125,
      }),
    ]),
  }),
  Object.freeze({
    id: 'fc_merchant_hotel_bath_cistern',
    closedShell: true,
    initialMass: 0,
    capacityL: 9600,
    spillRimY: 1.5,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 1.5, z: -12.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.75,
      }),
      Object.freeze({
        id: 'hot_fill_spout',
        kind: 'inlet',
        localPos: Object.freeze({ x: -1.5, y: 1.375, z: -12.0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.125,
      }),
      Object.freeze({
        id: 'drain_plug',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0.0, y: 0.25, z: -12.0 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.125,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([]);
export const hydroRotors = Object.freeze([]);
export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_hotel_main_portal_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 16.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 15.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 16.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_courtyard_fountain_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.6 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.25, z: 1.6 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_fountain_drain_valve',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.7 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.25, z: 1.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.9 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_bath_cistern_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -9.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.5, z: -12.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -9.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_west_shop_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -10.6, y: 0.0, z: 6.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -12.0, y: 0.0, z: 6.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -10.2, y: 0.0, z: 6.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_merchant_suite_rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 8.0, z: 1.6 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 8.0, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 8.0, z: 1.8 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'hotel_main_portal_door', kind: 'door', socket: 'sock_hotel_main_portal_door', at: Object.freeze([0.0, 0.0, 15.0]) }),
    Object.freeze({ id: 'courtyard_fountain_water', kind: 'water', socket: 'sock_courtyard_fountain_water', at: Object.freeze([0.0, 1.25, 0.0]) }),
    Object.freeze({ id: 'fountain_drain_valve', kind: 'control', socket: 'sock_fountain_drain_valve', at: Object.freeze([0.0, 0.25, 1.5]) }),
    Object.freeze({ id: 'bath_cistern_water', kind: 'water', socket: 'sock_bath_cistern_water', at: Object.freeze([0.0, 1.5, -12.0]) }),
    Object.freeze({ id: 'west_shop_counter', kind: 'counter', socket: 'sock_west_shop_counter', at: Object.freeze([-12.0, 0.0, 6.0]) }),
    Object.freeze({ id: 'merchant_suite_rest', kind: 'rest', socket: 'sock_merchant_suite_rest', at: Object.freeze([0.0, 8.0, 0.0]) }),
  ]),
});

export const roomKit = {
  slots: [
    { id: 'shell', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [40, 20, 32], options: ['courtyard_hotel_plan'] },
    { id: 'stair_f0_f1', kind: 'stair', at: [-12, 0, 0], yaw: 0, sizeM: [4, 4.5, 10], options: ['grand_stair_f0'] },
    { id: 'stair_f1_f2', kind: 'stair', at: [12, 4.5, 0], yaw: 0, sizeM: [4, 3.5, 10], options: ['suite_stair_f1'] },
    { id: 'stair_f2_f3', kind: 'stair', at: [-12, 8.0, 0], yaw: 0, sizeM: [4, 3.5, 10], options: ['crown_stair_f2'] },
    { id: 'main_portal', kind: 'door', at: [0, 0, 15], yaw: 0, sizeM: [3.5, 4.0, 1.0], options: ['carriage_arch_door'] },
    { id: 'lobby_floor', kind: 'floor', at: [0, 0, 11], yaw: 0, sizeM: [12, 0.25, 8], options: ['limestone_flagstone'] },
  ],
  variants: [
    {
      id: 'courtyard_hotel_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'lobby_south', floorId: 0, floorY: 0, ceiling: 4.25, kind: 'lobby', x: 0, z: 11, hx: 6, hz: 4 },
        { roomId: 'courtyard_atrium', floorId: 0, floorY: 0, ceiling: 18.0, kind: 'courtyard', x: 0, z: 0, hx: 5, hz: 6 },
        { roomId: 'west_shop_wing', floorId: 0, floorY: 0, ceiling: 4.25, kind: 'shop', x: -12, z: 0, hx: 6, hz: 10 },
        { roomId: 'bath_service_north', floorId: 0, floorY: 0, ceiling: 4.25, kind: 'bathhouse', x: 0, z: -11, hx: 6, hz: 4 },
        { roomId: 'east_gallery_f1', floorId: 1, floorY: 4.5, ceiling: 3.25, kind: 'gallery', x: 0, z: 0, hx: 16, hz: 10 },
        { roomId: 'merchant_suites_f2', floorId: 2, floorY: 8.0, ceiling: 3.25, kind: 'suite', x: 0, z: 0, hx: 16, hz: 10 },
        { roomId: 'crown_suites_f3', floorId: 3, floorY: 11.5, ceiling: 3.25, kind: 'suite', x: 0, z: 0, hx: 16, hz: 10 },
      ],
      connectors: [
        { id: 'lobby_to_court', kind: 'door', from: 'lobby_south', to: 'courtyard_atrium', points: [[0, 0, 8], [0, 0, 5]] },
        { id: 'court_to_west', kind: 'door', from: 'courtyard_atrium', to: 'west_shop_wing', points: [[-4, 0, 0], [-7, 0, 0]] },
        { id: 'court_to_bath', kind: 'door', from: 'courtyard_atrium', to: 'bath_service_north', points: [[0, 0, -5], [0, 0, -8]] },
        { id: 'stair_f0_f1', kind: 'stair', from: 'west_shop_wing', to: 'east_gallery_f1' },
        { id: 'stair_f1_f2', kind: 'stair', from: 'east_gallery_f1', to: 'merchant_suites_f2' },
        { id: 'stair_f2_f3', kind: 'stair', from: 'merchant_suites_f2', to: 'crown_suites_f3' },
      ],
      targets: [
        { id: 'target_lobby', kind: 'lobby', at: [0, 0, 11] },
        { id: 'target_fountain', kind: 'courtyard', at: [0, 0, 0] },
        { id: 'target_shop', kind: 'shop', at: [-12, 0, 6] },
        { id: 'target_bath', kind: 'bathhouse', at: [0, 0, -11] },
        { id: 'target_gallery', kind: 'gallery', at: [0, 4.5, 0] },
        { id: 'target_suites', kind: 'suite', at: [0, 8.0, 0] },
        { id: 'target_crown', kind: 'suite', at: [0, 11.5, 0] },
      ],
      parts: [
        { id: 'main_portal', roomId: 'lobby_south' },
        { id: 'lobby_floor', roomId: 'lobby_south' },
      ],
    },
    { id: 'grand_stair_f0', kind: 'stair', widthM: 1.5, points: [[0, 0, 3.5], [0, 4.5, -3.5]] },
    { id: 'suite_stair_f1', kind: 'stair', widthM: 1.5, points: [[0, 0, -3.5], [0, 3.5, 3.5]] },
    { id: 'crown_stair_f2', kind: 'stair', widthM: 1.5, points: [[0, 0, 3.5], [0, 3.5, -3.5]] },
    { id: 'carriage_arch_door', kind: 'door', frame: 'ashlar', sizeM: [3.25, 3.75, 0.75] },
    { id: 'limestone_flagstone', kind: 'floor', material: 'ashlar' },
  ],
};

function makePainters() {
  return {
    ashlarBase: _pbPaint('ashlar', PAL.ashlarBase),
    ashlarMid: _pbPaint('ashlar', PAL.ashlarMid),
    ashlarTrim: _pbPaint('ashlar', PAL.ashlarTrim),
    plasterMain: _pbPaint('plaster', PAL.plasterMain),
    plasterLight: _pbPaint('plaster', PAL.plasterLight),
    timberDark: _pbPaint('timber', PAL.timberDark),
    timberMid: _pbPaint('timber', PAL.timberMid),
    tileTerra: _pbPaint('tile', PAL.tileTerra),
    tileSlate: _pbPaint('tile', PAL.tileSlate),
    ironDark: _pbPaint('metal', PAL.ironDark),
    brassGold: _pbPaint('metal', PAL.brassGold),
  };
}

function transformPartHandle(srcHandle, newAssetId, mirrorX, mirrorZ) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const buffers = [];
  const children = [];
  const flipWinding = Boolean(mirrorX) !== Boolean(mirrorZ);

  for (const buf of srcBuffers) {
    const positions = new Float32Array(buf.positions);
    const normals = new Float32Array(buf.normals);
    const colors = new Float32Array(buf.colors);
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = new IndexCtor(buf.indices);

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
    if (flipWinding) {
      for (let i = 0; i < indices.length; i += 3) {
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
    userData: { assetId: newAssetId, craftTier: srcHandle.craftTier, stats: srcHandle.stats },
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
 * West-South quadrant lower body (16m x 12m x 16m = 256 x 192 x 256).
 * Covers X [-20..-4], Y [0..12], Z [0..16] at offset [-12, 0, 8].
 */
function buildWingQuadLower(P, options) {
  const g = new VoxelCraftGrid(256, 192, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Ground floor ashlar podium (y: 0..71 => 4.5m) with hollow interior shop/corridor
  g.box(0, 0, 0, 255, 7, 255, P.ashlarBase, 'ashlar');
  // Outer west wall (x: 0..15) and outer south wall (z: 240..255)
  g.box(0, 8, 0, 15, 71, 255, P.ashlarMid, 'ashlar');
  g.box(16, 8, 240, 255, 71, 255, P.ashlarMid, 'ashlar');
  // Inner courtyard arcade pier line (x: 176..191, z: 0..176)
  for (const cz of [24, 88, 152]) {
    g.box(176, 8, cz - 8, 191, 68, cz + 8, P.ashlarTrim, 'ashlar');
  }
  g.box(176, 56, 0, 191, 71, 176, P.ashlarTrim, 'ashlar');
  // Ground floor slab & ceiling
  g.box(16, 68, 0, 255, 71, 239, P.timberDark, 'timber');

  // Upper 2 stories in warm Tier 3 plaster + timber framing (y: 72..191 => 4.5..12.0m)
  g.box(0, 72, 0, 11, 191, 255, P.plasterMain, 'plaster');
  g.box(12, 72, 244, 255, 191, 255, P.plasterMain, 'plaster');
  g.box(176, 72, 0, 187, 191, 176, P.plasterLight, 'plaster');
  // Intermediate floor slabs at y = 128 (8.0m) and y = 184 (11.5m)
  g.box(12, 126, 0, 255, 130, 243, P.timberDark, 'timber');
  g.box(12, 184, 0, 255, 188, 243, P.timberDark, 'timber');

  // Timber stringcourses & vertical pilasters
  for (const ty of [72, 128, 184]) {
    g.box(0, ty, 0, 13, ty + 4, 255, P.timberDark, 'timber');
    g.box(0, ty, 242, 255, ty + 4, 255, P.timberDark, 'timber');
    g.box(174, ty, 0, 191, ty + 4, 178, P.timberMid, 'timber');
  }

  // Carved blind-arcade relief on outer south facade (z = 255)
  const frontStamp = wallFrame(g, 'front', 244);
  for (const ux of [64, 144, 216]) {
    steppedPier(frontStamp, {
      center: ux - 32,
      base: 0,
      spring: 48,
      half: 8,
      stone: P.ashlarBase,
      trim: P.ashlarTrim,
    });
    archRing(frontStamp, {
      center: ux,
      spring: 44,
      radius: 22,
      thickness: 6,
      depth: 4,
      stone: P.ashlarTrim,
      joint: PAL.mortarDark,
      key: P.ashlarTrim,
    });
    // Recessed ground shop window + upper guest suite mullioned windows
    g.clearBox(ux - 14, 16, 240, ux + 14, 48, 255);
    g.box(ux - 14, 16, 244, ux + 14, 48, 245, PAL.glassTint, 'glass');
    for (const wy of [86, 142]) {
      g.clearBox(ux - 12, wy, 244, ux + 12, wy + 28, 255);
      g.box(ux - 12, wy, 247, ux + 12, wy + 28, 248, PAL.glassTint, 'glass');
      g.box(ux - 14, wy - 3, 252, ux + 14, wy - 1, 255, P.ashlarTrim, 'ashlar');
      g.box(ux - 1, wy, 248, ux + 1, wy + 28, 250, P.timberMid, 'timber');
    }
  }

  // West facade arched windows and wrought-iron balcony grilles
  for (const uz of [48, 128, 208]) {
    for (const wy of [86, 142]) {
      g.clearBox(0, wy, uz - 12, 11, wy + 28, uz + 12);
      g.box(6, wy, uz - 12, 7, wy + 28, uz + 12, PAL.glassTint, 'glass');
      g.box(0, wy - 2, uz - 15, 2, wy + 8, uz + 15, P.ironDark, 'iron');
    }
  }

  // Warm brass wall lanterns on ground arcade
  for (const lx of [32, 112, 192]) {
    g.box(lx - 2, 48, 253, lx + 2, 54, 255, P.brassGold, 'brass');
    g.box(lx - 1, 49, 254, lx + 1, 53, 255, PAL.lanternGlow, 'emissive_rune');
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  // Outer ground-floor pilasters & warm emissive recessed windows breaking up solid stone walls
  for (const wz of [48, 112, 176]) {
    g.clearBox(0, 24, wz - 12, 14, 64, wz + 12);
    g.box(6, 26, wz - 10, 10, 62, wz + 10, PAL.lanternGlow, 'emissive_rune');
    g.box(0, 18, wz - 16, 4, 72, wz - 12, P.ashlarTrim, 'ashlar');
    g.box(0, 18, wz + 12, 4, 72, wz + 16, P.ashlarTrim, 'ashlar');
  }
  return buildCraftAssetHandle(`${entryId}_wing_quad_lower`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, { lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * West-South quadrant upper story + pitched Tier 3 roof (16m x 8m x 16m = 256 x 128 x 256).
 * Covers Y [12..20] at offset [-12, 12, 8].
 */
function buildWingQuadRoof(P, options) {
  const g = new VoxelCraftGrid(256, 128, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // 4th floor plaster attic story (y: 0..47 => 12.0..15.0m eave)
  g.box(0, 0, 0, 11, 47, 255, P.plasterLight, 'plaster');
  g.box(12, 0, 244, 255, 47, 255, P.plasterLight, 'plaster');
  g.box(176, 0, 0, 187, 47, 176, P.plasterLight, 'plaster');
  // Eave cornice
  g.box(0, 44, 0, 16, 48, 255, P.timberDark, 'timber');
  g.box(0, 44, 240, 255, 48, 255, P.timberDark, 'timber');
  g.box(172, 44, 0, 191, 48, 180, P.timberDark, 'timber');

  // Steep pitched Tier 3 terracotta & slate hipped roof (y: 48..122 => 15.0..19.625m)
  const roofH = 74;
  for (let dy = 0; dy <= roofH; dy += 2) {
    const inset = Math.round(dy * 1.05);
    const y0 = 48 + dy;
    const y1 = Math.min(122, y0 + 1);
    // West wing roof ridge along Z
    const wx0 = Math.min(92, inset);
    const wx1 = Math.max(96, 188 - inset);
    if (wx0 <= wx1) {
      const painter = (dy <= 4 || dy >= roofH - 4) ? P.tileSlate : P.tileTerra;
      g.box(wx0, y0, 0, Math.min(wx1, wx0 + 6), y1, 255 - Math.min(90, inset), painter, 'tile');
      g.box(Math.max(wx0, wx1 - 6), y0, 0, wx1, y1, 255 - Math.min(90, inset), painter, 'tile');
    }
    // South wing roof ridge along X
    const sz0 = Math.min(212, 164 + inset);
    const sz1 = Math.max(216, 255 - inset);
    if (sz0 <= sz1) {
      const painter = (dy <= 4 || dy >= roofH - 4) ? P.tileSlate : P.tileTerra;
      g.box(Math.min(90, inset), y0, sz0, 255, y1, Math.min(sz1, sz0 + 6), painter, 'tile');
      g.box(Math.min(90, inset), y0, Math.max(sz0, sz1 - 6), 255, y1, sz1, painter, 'tile');
    }
  }

  // Brass corner spire finial reaching exact y = 127 (20.0m total peak)
  g.box(90, 118, 208, 98, 123, 216, P.ashlarTrim, 'ashlar');
  g.box(93, 123, 211, 95, 127, 213, P.brassGold, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_wing_quad_roof`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Central courtyard paving + dry octagonal limestone fountain (8m x 4m x 16m = 128 x 64 x 256).
 * Covers X [-4..+4], Y [0..4], Z [-8..+8] at offset [0, 0, 0].
 * Zero static water voxels: fc_merchant_hotel_fountain starts completely dry.
 */
function buildCourtyardFountain(P, options) {
  const g = new VoxelCraftGrid(128, 64, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Ashlar courtyard paving slab (y: 0..5)
  g.box(0, 0, 0, 127, 5, 255, P.ashlarBase, 'ashlar');
  // Decorative flagstone border inlay
  g.box(8, 5, 16, 119, 5, 239, P.ashlarTrim, 'ashlar');
  g.box(16, 5, 24, 111, 5, 231, P.ashlarMid, 'ashlar');

  // Dry closed-shell octagonal limestone fountain basin centered at (64, y, 128)
  // Outer radius 34 vox (2.125m), inner cavity radius 26 vox (1.625m), spill rim at y = 20 (1.25m)
  const cx = 64;
  const cz = 128;
  for (let x = cx - 34; x <= cx + 34; x += 1) {
    for (let z = cz - 34; z <= cz + 34; z += 1) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      const oct = Math.max(dx, dz, (dx + dz) * 0.72);
      if (oct <= 34) {
        if (oct >= 26) {
          g.box(x, 6, z, x, 20, z, P.ashlarTrim, 'ashlar');
        } else {
          // Solid dry basin floor at y = 6..8, air above (zero static water)
          g.box(x, 6, z, x, 8, z, P.ashlarBase, 'ashlar');
        }
      }
    }
  }
  // Carved central dry fountain pedestal & brass nozzle (y: 9..44)
  g.box(cx - 8, 9, cz - 8, cx + 8, 24, cz + 8, P.ashlarTrim, 'ashlar');
  g.box(cx - 12, 25, cz - 12, cx + 12, 28, cz + 12, P.ashlarTrim, 'ashlar');
  g.box(cx - 4, 29, cz - 4, cx + 4, 40, cz + 4, P.ashlarMid, 'ashlar');
  g.box(cx - 2, 41, cz - 2, cx + 2, 46, cz + 2, P.brassGold, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_courtyard_fountain`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * South ceremonial lobby bay (8m x 16m x 8m = 128 x 256 x 128) at offset [0, 0, 12].
 */
function buildSouthLobbyBay(P, options) {
  const g = new VoxelCraftGrid(128, 256, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Floor & side walls
  g.box(0, 0, 0, 127, 7, 127, P.ashlarBase, 'ashlar');
  g.box(0, 8, 112, 127, 79, 127, P.ashlarMid, 'ashlar');
  // Grand carriage archway opening through south wall (width 56 vox = 3.5m, height 62 vox = 3.875m)
  g.clearBox(36, 8, 110, 91, 44, 127);
  for (let x = 36; x <= 91; x += 1) {
    const dx = x - 63.5;
    const h = Math.round(Math.sqrt(Math.max(0, 28 * 28 - dx * dx)));
    if (h > 0) g.clearBox(x, 44, 110, x, 44 + h, 127);
  }
  const frontStamp = wallFrame(g, 'front', 120);
  archRing(frontStamp, {
    center: 64,
    spring: 44,
    radius: 28,
    thickness: 7,
    depth: 5,
    stone: P.ashlarTrim,
    joint: PAL.mortarDark,
    key: P.brassGold,
  });

  // Upper 3 floors of central merchant gallery above archway (y: 80..255)
  g.box(0, 80, 116, 127, 255, 127, P.plasterLight, 'plaster');
  g.box(0, 80, 0, 127, 255, 11, P.plasterMain, 'plaster');
  for (const fy of [76, 132, 188, 244]) {
    g.box(0, fy, 0, 127, fy + 4, 127, P.timberDark, 'timber');
  }
  // Ornate central balcony bay windows on floors 2 & 3
  for (const wy of [94, 150, 204]) {
    g.clearBox(40, wy, 114, 87, wy + 30, 127);
    g.box(40, wy, 118, 87, wy + 30, 119, PAL.glassTint, 'glass');
    g.box(36, wy - 4, 124, 91, wy - 1, 127, P.ashlarTrim, 'ashlar');
    g.box(62, wy, 119, 65, wy + 30, 121, P.timberMid, 'timber');
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_south_lobby_bay`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * North bathhouse & service bay (8m x 16m x 8m = 128 x 256 x 128) at offset [0, 0, -12].
 * Houses the dry closed-shell limestone bath cistern (fc_merchant_hotel_bath_cistern, spillRimY: 1.5m).
 */
function buildNorthBathBay(P, options) {
  const g = new VoxelCraftGrid(128, 256, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Ground floor + north exterior wall
  g.box(0, 0, 0, 127, 7, 127, P.ashlarBase, 'ashlar');
  g.box(0, 8, 0, 127, 79, 15, P.ashlarMid, 'ashlar');

  // Dry closed-shell sunken bath cistern (x: 24..103, z: 28..99, rim y: 24 => 1.5m)
  g.box(24, 8, 28, 103, 24, 99, P.ashlarTrim, 'ashlar');
  g.clearBox(32, 10, 36, 95, 24, 91); // Empty dry cavity, zero static water
  // Brass hot-fill spout on west wall of cistern
  g.box(28, 21, 62, 34, 23, 65, P.brassGold, 'brass');

  // Upper 3 floors above bathhouse
  g.box(0, 80, 0, 127, 255, 11, P.plasterMain, 'plaster');
  g.box(0, 80, 116, 127, 255, 127, P.plasterLight, 'plaster');
  for (const fy of [76, 132, 188, 244]) {
    g.box(0, fy, 0, 127, fy + 4, 127, P.timberDark, 'timber');
  }
  for (const wy of [94, 150, 204]) {
    g.clearBox(44, wy, 0, 83, wy + 28, 12);
    g.box(44, wy, 6, 83, wy + 28, 7, PAL.glassTint, 'glass');
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_north_bath_bay`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Center bay crown roof (8m x 4m x 8m = 128 x 64 x 128) at [0, 16, 12] and [0, 16, -12].
 */
function buildCenterBayCrown(P, options) {
  const g = new VoxelCraftGrid(128, 64, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  for (let dy = 0; dy <= 56; dy += 2) {
    const zIn = Math.min(58, dy);
    const y0 = dy;
    const y1 = Math.min(56, dy + 1);
    const painter = (dy % 10 < 5) ? P.tileTerra : P.tileSlate;
    g.box(0, y0, zIn, 127, y1, Math.min(127 - zIn, zIn + 6), painter, 'tile');
    g.box(0, y0, Math.max(zIn, 127 - zIn - 6), 127, y1, 127 - zIn, painter, 'tile');
  }
  g.box(0, 56, 60, 127, 59, 67, P.brassGold, 'brass');
  g.box(62, 59, 62, 65, 63, 65, P.brassGold, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_center_bay_crown`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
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
  const options = (ctx && typeof ctx === 'object') ? { ...ctx, _rootInspected: false } : { _rootInspected: false };
  const layout = options.layout ?? null;
  const P = makePainters();

  const wingSW = buildWingQuadLower(P, options);
  const wingSE = transformPartHandle(wingSW, `${entryId}_wing_se_lower`, true, false);
  const wingNW = transformPartHandle(wingSW, `${entryId}_wing_nw_lower`, false, true);
  const wingNE = transformPartHandle(wingSW, `${entryId}_wing_ne_lower`, true, true);

  const roofSW = buildWingQuadRoof(P, options);
  const roofSE = transformPartHandle(roofSW, `${entryId}_wing_se_roof`, true, false);
  const roofNW = transformPartHandle(roofSW, `${entryId}_wing_nw_roof`, false, true);
  const roofNE = transformPartHandle(roofSW, `${entryId}_wing_ne_roof`, true, true);

  const courtyard = buildCourtyardFountain(P, options);
  const southLobby = buildSouthLobbyBay(P, options);
  const northBath = buildNorthBathBay(P, options);
  const southCrown = buildCenterBayCrown(P, options);
  const northCrown = transformPartHandle(southCrown, `${entryId}_north_bay_crown`, false, true);

  const specs = [
    { name: 'wing_sw_lower', localOffset: [-12, 0, 8], handle: wingSW },
    { name: 'wing_se_lower', localOffset: [12, 0, 8], handle: wingSE },
    { name: 'wing_nw_lower', localOffset: [-12, 0, -8], handle: wingNW },
    { name: 'wing_ne_lower', localOffset: [12, 0, -8], handle: wingNE },
    { name: 'wing_sw_roof', localOffset: [-12, 12, 8], handle: roofSW },
    { name: 'wing_se_roof', localOffset: [12, 12, 8], handle: roofSE },
    { name: 'wing_nw_roof', localOffset: [-12, 12, -8], handle: roofNW },
    { name: 'wing_ne_roof', localOffset: [12, 12, -8], handle: roofNE },
    { name: 'courtyard_fountain', localOffset: [0, 0, 0], handle: courtyard },
    { name: 'south_lobby_bay', localOffset: [0, 0, 12], handle: southLobby },
    { name: 'north_bath_bay', localOffset: [0, 0, -12], handle: northBath },
    { name: 'south_bay_crown', localOffset: [0, 16, 12], handle: southCrown },
    { name: 'north_bay_crown', localOffset: [0, 16, -12], handle: northCrown },
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: false,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || s.handle.buffers,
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

  const interiorMeta = Object.freeze({
    variantKey: layout?.variantKey ?? null,
    floors: buildingMeta.floors,
    interiorDepth: buildingMeta.interiorDepth,
  });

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
      megacity,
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
    megacity,
    interiorMeta,
    fluidContainers,
    fluidSources,
    hydroRotors,
    kineticParts,
    interactionSockets,
    atomicSpec,
    glassPanes: [],
    clothParts: [],
    get disposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export const build = buildVisual;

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

export default buildVisual;
