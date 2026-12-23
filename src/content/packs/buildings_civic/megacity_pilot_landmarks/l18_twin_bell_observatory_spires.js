/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l18_twin_bell_observatory_spires.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L18
 * Twin Bell and Observatory Spires (上城双钟楼与天文观星尖塔).
 *
 * Zone F / Tier 4, center (192, 136, 1144), envelope 48m x 32m x 44m, peak 180m.
 * Kits: MC-17. Interior depth: FULL_INTERIOR (4 levels across twin spires + skybridge).
 * Dry closed-shell hydraulic container: fc_observatory_clepsydra_basin.
 * Kinetic parts: kp_observatory_armillary_ring, kp_belfry_bronze_bell.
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

export const id = 'l18_twin_bell_observatory_spires';
export const entryId = id;
export const category = 'building';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'brass',
  'iron',
  'glass',
  'emissive_rune',
]);

// Tier 4 Acropolis Marble/Limestone, Cobalt-Slate Conical Spires, and Gilded Brass Palette
const PAL = Object.freeze({
  ashlarBase: 0xd2cab8,
  ashlarMid: 0xdcd5c5,
  ashlarBright: 0xe5dfd0,
  mortarWarm: 0xa69c89,
  slateDark: 0x3b4d63,
  slateLight: 0x50647d,
  brassGold: 0xd4ae52,
  bronzeBell: 0x9b7638,
  ironDark: 0x333941,
  glassBlue: 0x8fb8d6,
  lanternGlow: 0xffe29c,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -24, y: 0, z: -16 }),
  max: Object.freeze({ x: 24, y: 44, z: 16 }),
});

export const megacity = Object.freeze({
  landmarkId: 'L18',
  zoneId: 'Zone F',
  tierId: 'Tier 4',
  centerCoordM: Object.freeze({ x: 192.0, y: 136.0, z: 1144.0 }),
  envelopeM: Object.freeze({ w: 48.0, d: 32.0, h: 44.0 }),
  peakElevationYM: 180.0,
  interiorDepth: 'FULL_INTERIOR',
  kits: Object.freeze(['MC-17']),
  complexPrototypeRefs: Object.freeze(['cx_palace_precinct_spire']),
  viewpointAnchors: Object.freeze(['V1', 'V5', 'V6']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  landmarkId: 'L18',
  nameEn: 'Twin Bell and Observatory Spires',
  nameZh: '上城双钟楼与天文观星尖塔',
  zoneId: 'Zone F',
  tierId: 'Tier 4',
  floors: Object.freeze([Object.freeze({ floorId: 0, floorY: 0.00, ceilingHeightM: 7.75 }), Object.freeze({ floorId: 1, floorY: 8.00, ceilingHeightM: 7.75 }), Object.freeze({ floorId: 2, floorY: 16.00, ceilingHeightM: 15.75 }), Object.freeze({ floorId: 3, floorY: 32.00, ceilingHeightM: 11.75 })]),
  storyHeightsM: Object.freeze([8.0, 8.0, 16.0, 12.0]),
  eaveHeightM: 32.0,
  peakHeightM: 44.0,
  peakElevationYM: 180.0,
  footprintM: Object.freeze({ w: 48.0, d: 32.0 }),
  interiorDepth: 'FULL_INTERIOR',
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  kits: megacity.kits,
  complexPrototypeRefs: megacity.complexPrototypeRefs,
  hasStaticWaterVoxels: false,
  materialProfile: Object.freeze({
    base: 'ashlar',
    walls: 'ashlar',
    roof: 'tile',
    trim: 'brass',
    glazing: 'glass',
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_observatory_clepsydra_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 2400,
    spillRimY: 1.5,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 1.5, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.5,
      }),
      Object.freeze({
        id: 'drip_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0.0, y: 2.25, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.0625,
      }),
      Object.freeze({
        id: 'drain_valve',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0.0, y: 0.25, z: 1.25 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.09375,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([]);
export const hydroRotors = Object.freeze([]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_observatory_armillary_ring',
    node: 'kp_observatory_armillary_ring',
    mode: 'rotate',
    driveMode: 'clock_gear',
    axis: Object.freeze([0, 1, 0]),
    speedRadPerSec: 0.12,
    pivot: Object.freeze({ x: 16.0, y: 34.5, z: 0.0 }),
    description: 'Rotating gilded brass astronomical armillary sphere rings in the East Observatory Spire.',
  }),
  Object.freeze({
    id: 'kp_belfry_bronze_bell',
    node: 'kp_belfry_bronze_bell',
    mode: 'oscillate',
    driveMode: 'clock_actuator',
    axis: Object.freeze([1, 0, 0]),
    amplitudeRad: 0.45,
    pivot: Object.freeze({ x: -16.0, y: 27.5, z: 0.0 }),
    description: 'Swinging cast-bronze civic bell suspended inside the West Belfry Spire chamber.',
  }),
]);

export const roomKit = {
  slots: [
    { id: 'shell', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [48, 44, 32], options: ['twin_spires_plan'] },
    { id: 'west_stair_low', kind: 'stair', at: [-16, 0, 0], yaw: 0, sizeM: [4, 8.0, 10], options: ['spire_stair_8m'] },
    { id: 'west_stair_belfry', kind: 'stair', at: [-16, 8.0, 0], yaw: 0, sizeM: [4, 8.0, 10], options: ['spire_stair_8m'] },
    { id: 'east_stair_obs', kind: 'stair', at: [16, 8.0, 0], yaw: 0, sizeM: [4, 24.0, 10], options: ['spire_stair_24m'] },
    { id: 'south_arch_portal', kind: 'door', at: [0, 0, 7], yaw: 0, sizeM: [3.5, 4.0, 1.0], options: ['clepsydra_portal'] },
    { id: 'rotunda_floor', kind: 'floor', at: [0, 0, 0], yaw: 0, sizeM: [14, 0.25, 14], options: ['observatory_marble'] },
  ],
  variants: [
    {
      id: 'twin_spires_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'clepsydra_rotunda', floorId: 0, floorY: 0, ceiling: 7.5, kind: 'hall', x: 0, z: 0, hx: 7, hz: 7 },
        { roomId: 'west_spire_plinth', floorId: 0, floorY: 0, ceiling: 7.5, kind: 'tower', x: -16, z: 0, hx: 6, hz: 6 },
        { roomId: 'east_spire_plinth', floorId: 0, floorY: 0, ceiling: 7.5, kind: 'tower', x: 16, z: 0, hx: 6, hz: 6 },
        { roomId: 'skybridge_gallery', floorId: 1, floorY: 8.0, ceiling: 6.0, kind: 'gallery', x: 0, z: 0, hx: 22, hz: 6 },
        { roomId: 'west_belfry_chamber', floorId: 2, floorY: 16.0, ceiling: 14.0, kind: 'belfry', x: -16, z: 0, hx: 5, hz: 5 },
        { roomId: 'east_observatory_deck', floorId: 3, floorY: 32.0, ceiling: 10.0, kind: 'observatory', x: 16, z: 0, hx: 5, hz: 5 },
      ],
      connectors: [
        { id: 'rotunda_to_west', kind: 'door', from: 'clepsydra_rotunda', to: 'west_spire_plinth', points: [[-6, 0, 0], [-11, 0, 0]] },
        { id: 'rotunda_to_east', kind: 'door', from: 'clepsydra_rotunda', to: 'east_spire_plinth', points: [[6, 0, 0], [11, 0, 0]] },
        { id: 'west_stair_low', kind: 'stair', from: 'west_spire_plinth', to: 'skybridge_gallery' },
        { id: 'west_stair_belfry', kind: 'stair', from: 'skybridge_gallery', to: 'west_belfry_chamber' },
        { id: 'east_stair_obs', kind: 'stair', from: 'skybridge_gallery', to: 'east_observatory_deck' },
      ],
      targets: [
        { id: 'target_clepsydra', kind: 'hall', at: [0, 0, 0] },
        { id: 'target_west_base', kind: 'tower', at: [-16, 0, 0] },
        { id: 'target_east_base', kind: 'tower', at: [16, 0, 0] },
        { id: 'target_skybridge', kind: 'gallery', at: [0, 8.0, 0] },
        { id: 'target_belfry', kind: 'belfry', at: [-16, 16.0, 0] },
        { id: 'target_observatory', kind: 'observatory', at: [16, 32.0, 0] },
      ],
      parts: [
        { id: 'south_arch_portal', roomId: 'clepsydra_rotunda' },
        { id: 'rotunda_floor', roomId: 'clepsydra_rotunda' },
      ],
    },
    { id: 'spire_stair_8m', kind: 'stair', widthM: 1.5, points: [[0, 0, 3.5], [0, 8.0, -3.5]] },
    { id: 'spire_stair_24m', kind: 'stair', widthM: 1.5, points: [[0, 0, 3.5], [0, 24.0, -3.5]] },
    { id: 'clepsydra_portal', kind: 'door', frame: 'ashlar', sizeM: [3.25, 3.75, 0.75] },
    { id: 'observatory_marble', kind: 'floor', material: 'ashlar' },
  ],
};

function makePainters() {
  return {
    ashlarBase: _pbPaint('ashlar', PAL.ashlarBase),
    ashlarMid: _pbPaint('ashlar', PAL.ashlarMid),
    ashlarBright: _pbPaint('ashlar', PAL.ashlarBright),
    slateDark: _pbPaint('tile', PAL.slateDark),
    slateLight: _pbPaint('tile', PAL.slateLight),
    brassGold: _pbPaint('metal', PAL.brassGold),
    bronzeBell: _pbPaint('metal', PAL.bronzeBell),
    ironDark: _pbPaint('metal', PAL.ironDark),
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
 * Spire Base Plinth (16m x 16m x 16m = 256 x 256 x 256) at [-16, 0, 0] and [+16, 0, 0].
 */
function buildSpireBase(P, options) {
  const g = new VoxelCraftGrid(256, 256, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Stepped limestone base plinth & hollow tower shaft (x: 16..239, z: 16..239)
  g.box(0, 0, 0, 255, 11, 255, P.ashlarBase, 'ashlar');
  g.box(16, 12, 16, 239, 255, 36, P.ashlarMid, 'ashlar');
  g.box(16, 12, 219, 239, 255, 239, P.ashlarMid, 'ashlar');
  g.box(16, 12, 37, 36, 255, 218, P.ashlarMid, 'ashlar');
  g.box(219, 12, 37, 239, 255, 218, P.ashlarMid, 'ashlar');
  // Mid floor slab at y = 128 (8.0m)
  g.box(37, 124, 37, 218, 130, 218, P.ashlarBright, 'ashlar');

  // Four cardinal arched portals + ArchitecturalRelief
  g.clearBox(96, 12, 14, 159, 96, 38);
  g.clearBox(96, 12, 217, 159, 96, 241);
  g.clearBox(14, 12, 96, 38, 96, 159);
  g.clearBox(217, 12, 96, 241, 96, 159);

  const frontStamp = wallFrame(g, 'front', 239);
  const rearStamp = wallFrame(g, 'rear', 16);
  for (const st of [frontStamp, rearStamp]) {
    steppedPier(st, { center: 36, base: 12, spring: 140, half: 14, stone: P.ashlarBase, trim: P.ashlarBright });
    steppedPier(st, { center: 220, base: 12, spring: 140, half: 14, stone: P.ashlarBase, trim: P.ashlarBright });
    archRing(st, { center: 128, spring: 84, radius: 34, thickness: 8, depth: 5, stone: P.ashlarBright, joint: PAL.mortarWarm, key: P.brassGold });
  }

  // Tall lancet glazed windows on upper plinth story (y: 148..224)
  for (const ux of [96, 160]) {
    g.clearBox(ux - 10, 148, 219, ux + 10, 220, 240);
    g.box(ux - 10, 148, 228, ux + 10, 220, 230, PAL.glassBlue, 'glass');
    g.clearBox(ux - 10, 148, 15, ux + 10, 220, 36);
    g.box(ux - 10, 148, 25, ux + 10, 220, 27, PAL.glassBlue, 'glass');
  }

  // Inner skybridge abutment collar (x: 220..255) embedding skybridge 1.25m deep into tower shaft
  g.box(220, 120, 64, 255, 132, 191, P.ashlarBright, 'ashlar');
  g.box(220, 133, 64, 255, 204, 76, P.ashlarMid, 'ashlar');
  g.box(220, 133, 179, 255, 204, 191, P.ashlarMid, 'ashlar');
  g.clearBox(218, 133, 96, 255, 196, 159);
  for (let dy = 0; dy <= 24; dy += 2) {
    const zIn = dy * 2;
    g.box(220, 205 + dy, 60 + zIn, 255, Math.min(229, 206 + dy), 195 - zIn, P.slateDark, 'tile');
  }
  g.box(220, 229, 124, 255, 232, 131, P.brassGold, 'brass');
  // Stepped stone arch corbel brackets underneath skybridge abutment (y: 88..119)
  for (let step = 0; step < 4; step += 1) {
    const y0 = 88 + step * 8;
    const xEnd = 242 + step * 4;
    g.box(220, y0, 64, Math.min(255, xEnd), y0 + 7, 191, P.ashlarBase, 'ashlar');
  }
  // Flanking ground-to-bridge abutment piers (z: 64..88 and 167..191) keeping central ground archway open
  g.box(236, 12, 64, 255, 119, 88, P.ashlarMid, 'ashlar');
  g.box(236, 12, 167, 255, 119, 191, P.ashlarMid, 'ashlar');

  // Upper molded cornice + brass molding band
  g.box(10, 244, 10, 245, 255, 245, P.ashlarBright, 'ashlar');
  g.box(12, 248, 12, 243, 251, 243, P.brassGold, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_spire_base`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, { lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Chamfered Belfry Shaft (12m x 16m x 12m = 192 x 256 x 192) at [-16, 16, 0] and [+16, 16, 0].
 */
function buildSpireBelfry(P, options) {
  const g = new VoxelCraftGrid(192, 256, 192, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Hollow limestone shaft (x: 16..175, z: 16..175)
  g.box(16, 0, 16, 175, 240, 32, P.ashlarMid, 'ashlar');
  g.box(16, 0, 159, 175, 240, 175, P.ashlarMid, 'ashlar');
  g.box(16, 0, 33, 32, 240, 158, P.ashlarMid, 'ashlar');
  g.box(159, 0, 33, 175, 240, 158, P.ashlarMid, 'ashlar');
  g.box(32, 0, 32, 159, 6, 159, P.ashlarBase, 'ashlar');

  // Four tall open belfry archways (y: 88..212)
  g.clearBox(64, 88, 14, 127, 212, 34);
  g.clearBox(64, 88, 157, 127, 212, 177);
  g.clearBox(14, 88, 64, 34, 212, 127);
  g.clearBox(157, 88, 64, 177, 212, 127);

  const frontStamp = wallFrame(g, 'front', 175);
  archRing(frontStamp, {
    center: 96,
    spring: 180,
    radius: 32,
    thickness: 7,
    depth: 4,
    stone: P.ashlarBright,
    joint: PAL.mortarWarm,
    key: P.brassGold,
  });

  // Brass clock-face medallion ring on lower belfry (y: 28..72)
  g.box(74, 28, 174, 118, 72, 177, P.brassGold, 'brass');
  g.box(80, 34, 175, 112, 66, 178, P.slateDark, 'tile');
  g.box(94, 48, 178, 98, 62, 179, P.brassGold, 'brass');
  g.box(94, 48, 178, 108, 52, 179, P.brassGold, 'brass');

  // Corner pinnacle turrets & observatory balcony deck (y: 240..255)
  g.box(8, 240, 8, 183, 255, 183, P.ashlarBright, 'ashlar');
  g.clearBox(24, 246, 24, 167, 255, 167);
  for (const [px, pz] of [[14, 14], [177, 14], [14, 177], [177, 177]]) {
    g.box(px - 8, 224, pz - 8, px + 8, 255, pz + 8, P.ashlarBright, 'ashlar');
    g.box(px - 3, 250, pz - 3, px + 3, 255, pz + 3, P.brassGold, 'brass');
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_spire_belfry`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Steep 68-Degree Conical Cobalt-Slate Spire Crown (10m x 12m x 10m = 160 x 192 x 160) at y = 32..44m.
 */
function buildSpireCrown(P, options) {
  const g = new VoxelCraftGrid(160, 192, 160, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 80;
  const cz = 80;

  // Open octagonal observatory lantern colonnade (y: 0..64 => 32..36m)
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(a) * 62);
    const pz = Math.round(cz + Math.sin(a) * 62);
    g.box(px - 5, 0, pz - 5, px + 5, 64, pz + 5, P.ashlarBright, 'ashlar');
    g.box(px - 3, 56, pz - 3, px + 3, 62, pz + 3, P.brassGold, 'brass');
  }
  // Steep conical cobalt-slate spire with 8 gilded brass ribs (y: 64..176 => 36..43m)
  for (let dy = 0; dy <= 112; dy += 2) {
    const rad = Math.max(4, Math.round(68 * (1 - dy / 116)));
    const inner = Math.max(0, rad - 8);
    const y0 = 64 + dy;
    const y1 = Math.min(176, y0 + 1);
    for (let x = cx - rad; x <= cx + rad; x += 2) {
      for (let z = cz - rad; z <= cz + rad; z += 2) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rad && d >= inner) {
          const ang = Math.atan2(z - cz, x - cx);
          const rib = Math.abs(Math.sin(ang * 4)) < 0.14;
          const painter = rib ? P.brassGold : ((dy % 8 < 4) ? P.slateDark : P.slateLight);
          const matKey = rib ? 'brass' : 'tile';
          g.box(x, y0, z, Math.min(159, x + 1), y1, Math.min(159, z + 1), painter, matKey);
        }
      }
    }
  }
  // Brass lightning rod finial & crown orb reaching exact y = 191 (44.0m peak / +180.0m world)
  g.box(cx - 5, 174, cz - 5, cx + 5, 182, cz + 5, P.brassGold, 'brass');
  g.box(cx - 2, 182, cz - 2, cx + 2, 191, cz + 2, P.brassGold, 'brass');
  g.box(cx - 3, 182, cz - 3, cx + 3, 190, cz + 3, PAL.lanternGlow, 'emissive_rune');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_spire_crown`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Central Astronomical Clepsydra Rotunda and Elevated Skybridge (16m x 16m x 16m = 256 x 256 x 256) at [0, 0, 0].
 * Houses dry closed-shell stone clepsydra basin (fc_observatory_clepsydra_basin, zero static water).
 */
function buildClepsydraBridge(P, options) {
  const g = new VoxelCraftGrid(256, 256, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Ground rotunda paving slab
  g.box(0, 0, 0, 255, 7, 255, P.ashlarBase, 'ashlar');

  // Dry closed-shell stone clepsydra water-clock basin centered at (128, y, 128)
  // Outer radius 28 vox (1.75m), inner cavity 20 vox (1.25m), spillRimY = 1.5m (y = 24)
  const cx = 128;
  const cz = 128;
  for (let x = cx - 28; x <= cx + 28; x += 1) {
    for (let z = cz - 28; z <= cz + 28; z += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 28) {
        if (d >= 20) {
          g.box(x, 8, z, x, 24, z, P.ashlarBright, 'ashlar');
        } else {
          g.box(x, 8, z, x, 10, z, P.ashlarBase, 'ashlar'); // Dry stone floor, zero static water
        }
      }
    }
  }
  // Brass clepsydra graduated drip-column beside basin
  g.box(cx - 4, 24, cz - 26, cx + 4, 48, cz - 20, P.brassGold, 'brass');

  // Flanking arch piers & corbelled stone haunches supporting both ends of the skybridge
  for (const [x0, x1] of [[0, 20], [235, 255]]) {
    g.box(x0, 8, 64, x1, 119, 88, P.ashlarMid, 'ashlar');
    g.box(x0, 8, 167, x1, 119, 191, P.ashlarMid, 'ashlar');
  }
  for (let step = 0; step < 4; step += 1) {
    const y0 = 96 + step * 6;
    const span = 12 + step * 8;
    g.box(0, y0, 64, span, y0 + 5, 191, P.ashlarBase, 'ashlar');
    g.box(255 - span, y0, 64, 255, y0 + 5, 191, P.ashlarBase, 'ashlar');
  }

  // Elevated covered skybridge spanning between west and east spires (y: 120..228 => 7.5..14.25m)
  g.box(0, 120, 64, 255, 132, 191, P.ashlarBright, 'ashlar');
  g.box(0, 133, 64, 255, 204, 76, P.ashlarMid, 'ashlar');
  g.box(0, 133, 179, 255, 204, 191, P.ashlarMid, 'ashlar');
  // Skybridge arched clerestory windows
  for (const ux of [48, 128, 208]) {
    g.clearBox(ux - 20, 148, 62, ux + 20, 192, 78);
    g.box(ux - 20, 148, 69, ux + 20, 192, 71, PAL.glassBlue, 'glass');
    g.clearBox(ux - 20, 148, 177, ux + 20, 192, 193);
    g.box(ux - 20, 148, 184, ux + 20, 192, 186, PAL.glassBlue, 'glass');
  }
  // Pitched cobalt-slate skybridge roof
  for (let dy = 0; dy <= 24; dy += 2) {
    const zIn = dy * 2;
    g.box(0, 205 + dy, 60 + zIn, 255, Math.min(229, 206 + dy), 195 - zIn, P.slateDark, 'tile');
  }
  g.box(0, 229, 124, 255, 232, 131, P.brassGold, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_clepsydra_bridge`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Stepped Limestone Terrace Apron (16m x 4m x 8m = 256 x 64 x 128) at [+/-16, 0, +/-12].
 * Completes the full 48m x 32m footprint cleanly.
 */
function buildTerraceApron(P, options) {
  const g = new VoxelCraftGrid(256, 64, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 255, 7, 127, P.ashlarBase, 'ashlar');
  g.box(8, 8, 0, 247, 11, 108, P.ashlarMid, 'ashlar');
  // Balustrade parapet along outer edge (z = 112..127)
  g.box(0, 8, 112, 255, 20, 127, P.ashlarBright, 'ashlar');
  for (const bx of [16, 128, 240]) {
    g.box(bx - 8, 21, 110, bx + 8, 36, 127, P.ashlarBright, 'ashlar');
    g.box(bx - 4, 37, 114, bx + 4, 44, 123, P.brassGold, 'brass');
    g.box(bx - 2, 45, 116, bx + 2, 50, 121, PAL.lanternGlow, 'emissive_rune');
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_terrace_apron`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Kinetic Cast-Bronze Belfry Bell (4m x 4m x 4m = 64 x 64 x 64).
 */
function buildBelfryBell(P, options) {
  const g = new VoxelCraftGrid(64, 64, 64, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  const cx = 32;
  const cz = 32;
  // Timber/iron headstock yoke at top
  g.box(8, 52, 28, 55, 60, 35, P.ironDark, 'iron');
  // Hollow flared cast-bronze bell profile
  for (let y = 8; y <= 51; y += 2) {
    const t = (51 - y) / 43;
    const rad = Math.round(10 + t * t * 18);
    const inner = Math.max(0, rad - 4);
    for (let x = cx - rad; x <= cx + rad; x += 2) {
      for (let z = cz - rad; z <= cz + rad; z += 2) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rad && d >= inner) {
          g.box(x, y, z, x + 1, y + 1, z + 1, P.bronzeBell, 'brass');
        }
      }
    }
  }
  // Iron clapper
  g.box(cx - 2, 6, cz - 2, cx + 2, 42, cz + 2, P.ironDark, 'iron');
  g.box(cx - 4, 4, cz - 4, cx + 4, 12, cz + 4, P.brassGold, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_kp_belfry_bronze_bell`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Kinetic Gilded-Brass Armillary Sphere Rings (6m x 6m x 6m = 96 x 96 x 96).
 */
function buildArmillaryRing(P, options) {
  const g = new VoxelCraftGrid(96, 96, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  const c = 48;
  const R = 38;
  // Central gilded solar sphere & polar axis rod
  g.box(c - 6, c - 6, c - 6, c + 6, c + 6, c + 6, P.brassGold, 'brass');
  g.box(c - 2, 6, c - 2, c + 2, 90, c + 2, P.ironDark, 'iron');
  // Equatorial & meridian rings
  for (let i = 0; i < 48; i += 1) {
    const a = (i / 48) * Math.PI * 2;
    const u = Math.round(Math.cos(a) * R);
    const v = Math.round(Math.sin(a) * R);
    g.box(c + u - 2, c - 2, c + v - 2, c + u + 2, c + 2, c + v + 2, P.brassGold, 'brass');
    g.box(c + u - 2, c + v - 2, c - 2, c + u + 2, c + v + 2, c + 2, P.brassGold, 'brass');
    g.box(c - 2, c + u - 2, c + v - 2, c + 2, c + u + 2, c + v + 2, P.brassGold, 'brass');
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_kp_observatory_armillary_ring`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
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

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_south_arch_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 9.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 7.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 9.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_clepsydra_basin_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.5, z: 1.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 3.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_armillary_control',
    part: 'kp_observatory_armillary_ring',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 16.0, y: 32.0, z: 3.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 16.0, y: 34.5, z: 1.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 16.0, y: 32.0, z: 3.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_belfry_bell_control',
    part: 'kp_belfry_bronze_bell',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -16.0, y: 16.0, z: 3.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -16.0, y: 16.0, z: 1.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -16.0, y: 16.0, z: 3.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_observatory_star_chart',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 16.0, y: 32.0, z: 3.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 16.0, y: 32.0, z: 2.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 16.0, y: 32.0, z: 4.0 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'south_arch_portal', kind: 'door', socket: 'sock_south_arch_portal', at: Object.freeze([0.0, 0.0, 7.0]) }),
    Object.freeze({ id: 'clepsydra_basin_water', kind: 'water', socket: 'sock_clepsydra_basin_water', at: Object.freeze([0.0, 1.5, 0.0]) }),
    Object.freeze({ id: 'armillary_control', kind: 'control', socket: 'sock_armillary_control', node: 'kp_observatory_armillary_ring', at: Object.freeze([16.0, 34.5, 0.0]) }),
    Object.freeze({ id: 'belfry_bell_control', kind: 'control', socket: 'sock_belfry_bell_control', node: 'kp_belfry_bronze_bell', at: Object.freeze([-16.0, 27.5, 0.0]) }),
    Object.freeze({ id: 'observatory_star_chart', kind: 'text', socket: 'sock_observatory_star_chart', at: Object.freeze([16.0, 32.0, 2.0]) }),
  ]),
});

export function buildVisual(ctx = {}) {
  const options = (ctx && typeof ctx === 'object') ? { ...ctx, _rootInspected: false } : { _rootInspected: false };
  const layout = options.layout ?? null;
  const P = makePainters();

  const westBase = buildSpireBase(P, options);
  const eastBase = transformPartHandle(westBase, `${entryId}_east_spire_base`, true, false);
  const westBelfry = buildSpireBelfry(P, options);
  const eastBelfry = transformPartHandle(westBelfry, `${entryId}_east_spire_belfry`, true, false);
  const westCrown = buildSpireCrown(P, options);
  const eastCrown = transformPartHandle(westCrown, `${entryId}_east_spire_crown`, true, false);
  const bridge = buildClepsydraBridge(P, options);

  const apronSW = buildTerraceApron(P, options);
  const apronSE = transformPartHandle(apronSW, `${entryId}_apron_se`, true, false);
  const apronNW = transformPartHandle(apronSW, `${entryId}_apron_nw`, false, true);
  const apronNE = transformPartHandle(apronSW, `${entryId}_apron_ne`, true, true);

  const bellPart = buildBelfryBell(P, options);
  const armillaryPart = buildArmillaryRing(P, options);

  const specs = [
    { name: 'west_spire_base', localOffset: [-16, 0, 0], handle: westBase },
    { name: 'east_spire_base', localOffset: [16, 0, 0], handle: eastBase },
    { name: 'west_spire_belfry', localOffset: [-16, 16, 0], handle: westBelfry },
    { name: 'east_spire_belfry', localOffset: [16, 16, 0], handle: eastBelfry },
    { name: 'west_spire_crown', localOffset: [-16, 32, 0], handle: westCrown },
    { name: 'east_spire_crown', localOffset: [16, 32, 0], handle: eastCrown },
    { name: 'central_clepsydra_bridge', localOffset: [0, 0, 0], handle: bridge },
    { name: 'terrace_apron_sw', localOffset: [-16, 0, 12], handle: apronSW },
    { name: 'terrace_apron_se', localOffset: [16, 0, 12], handle: apronSE },
    { name: 'terrace_apron_nw', localOffset: [-16, 0, -12], handle: apronNW },
    { name: 'terrace_apron_ne', localOffset: [16, 0, -12], handle: apronNE },
    { name: 'kp_belfry_bronze_bell', localOffset: [-16, 24, 0], handle: bellPart, isKinetic: true },
    { name: 'kp_observatory_armillary_ring', localOffset: [16, 32, 0], handle: armillaryPart, isKinetic: true },
  ];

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
