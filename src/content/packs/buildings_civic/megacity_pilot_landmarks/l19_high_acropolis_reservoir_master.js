/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l19_high_acropolis_reservoir_master.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L19
 * High Acropolis Reservoir and Master Sluice House (上城高位蓄水池与总放水闸房).
 *
 * Zone F / Tier 5, center (344, 148, 1280), envelope 48m x 48m x 8m, peak 156m.
 * Kits: MC-19. Interior depth: PARTIAL_INTERIOR (1 level: perimeter gallery & sluice house).
 * Hydraulic slots:
 *   - fluidContainers: fc_acropolis_high_reservoir (closedShell: true, initialMass: 0)
 *   - fluidSources: fs_acropolis_mountain_spring_intake
 *   - hydroRotors: hr_reservoir_sluice_governor
 * Kinetic parts: kp_master_reservoir_sluice_gate.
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

export const id = 'l19_high_acropolis_reservoir_master';
export const entryId = id;
export const category = 'building';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'brass',
  'emissive_rune',
]);

// Tier 5 Acropolis High Reservoir & Fortress Ashlar Palette
const PAL = Object.freeze({
  ashlarBase: 0xc4bca9,
  ashlarMid: 0xd0c9b7,
  ashlarBright: 0xdcd5c5,
  mortarDark: 0x8f8878,
  slateDark: 0x36475c,
  slateLight: 0x495c74,
  timberDark: 0x5c4432,
  ironDark: 0x31373e,
  brassGold: 0xcfa74b,
  beaconGlow: 0xffd27a,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -24, y: 0, z: -24 }),
  max: Object.freeze({ x: 24, y: 8, z: 24 }),
});

export const megacity = Object.freeze({
  landmarkId: 'L19',
  zoneId: 'Zone F',
  tierId: 'Tier 5',
  centerCoordM: Object.freeze({ x: 344.0, y: 148.0, z: 1280.0 }),
  envelopeM: Object.freeze({ w: 48.0, d: 48.0, h: 8.0 }),
  peakElevationYM: 156.0,
  interiorDepth: 'PARTIAL_INTERIOR',
  kits: Object.freeze(['MC-19']),
  complexPrototypeRefs: Object.freeze([]),
  viewpointAnchors: Object.freeze(['V5']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  landmarkId: 'L19',
  nameEn: 'High Acropolis Reservoir and Master Sluice House',
  nameZh: '上城高位蓄水池与总放水闸房',
  zoneId: 'Zone F',
  tierId: 'Tier 5',
  floors: Object.freeze([Object.freeze({ floorId: 0, floorY: 0.00, ceilingHeightM: 6.25 })]),
  storyHeightsM: Object.freeze([6.5]),
  eaveHeightM: 6.5,
  peakHeightM: 8.0,
  peakElevationYM: 156.0,
  footprintM: Object.freeze({ w: 48.0, d: 48.0 }),
  interiorDepth: 'PARTIAL_INTERIOR',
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
    hardware: Object.freeze(['iron', 'forged_metal']),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_acropolis_high_reservoir',
    closedShell: true,
    initialMass: 0,
    capacityL: 2400000,
    spillRimY: 6.25,
    innerBasinSizeM: Object.freeze([20.0, 6.0, 20.0]),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'mountain_spring_in',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0.0, y: 5.5, z: -10.0 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 1.0,
      }),
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 6.25, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 10.0,
      }),
      Object.freeze({
        id: 'se_aqueduct_sluice_out',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0.0, y: 1.5, z: 10.0 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 1.0,
      }),
      Object.freeze({
        id: 'plaza_branch_valve',
        kind: 'outlet',
        localPos: Object.freeze({ x: -6.0, y: 1.5, z: 10.0 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.5,
      }),
      Object.freeze({
        id: 'emergency_spillway',
        kind: 'outlet',
        localPos: Object.freeze({ x: 10.0, y: 6.0, z: 0.0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.75,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_acropolis_mountain_spring_intake',
    upstream: 'north_alpine_spring_head',
    gate: 'master_intake_sluice',
    allowedKinds: Object.freeze(['water']),
    localPos: Object.freeze({ x: 0.0, y: 5.5, z: -20.0 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
    radiusM: 1.25,
  }),
]);

export const hydroRotors = Object.freeze([
  Object.freeze({
    id: 'hr_reservoir_sluice_governor',
    pivot: Object.freeze({ x: 0.0, y: 2.0, z: 12.0 }),
    axis: Object.freeze([0, 1, 0]),
    bladeRadiusM: 1.5,
    bucketCount: 8,
    load: 'outflow_meter_escapement',
  }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_master_reservoir_sluice_gate',
    node: 'kp_master_reservoir_sluice_gate',
    mode: 'actuator',
    driveMode: 'winch_actuator',
    axis: Object.freeze([0, 1, 0]),
    travelM: 3.0,
    pivot: Object.freeze({ x: 0.0, y: 3.0, z: 16.0 }),
    description: 'Vertical forged-iron and brass master sluice gate controlling outflow to the SE Aqueduct.',
  }),
]);

export const roomKit = {
  slots: [
    { id: 'shell', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [48, 8, 48], options: ['reservoir_master_plan'] },
    { id: 'sluice_door', kind: 'door', at: [0, 0, 23], yaw: 0, sizeM: [3.0, 3.5, 1.0], options: ['sluice_iron_door'] },
    { id: 'sluice_floor', kind: 'floor', at: [0, 0, 19], yaw: 0, sizeM: [12, 0.25, 8], options: ['fortress_flagstone'] },
  ],
  variants: [
    {
      id: 'reservoir_master_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'south_sluice_house', floorId: 0, floorY: 0, ceiling: 6.0, kind: 'sluice_house', x: 0, z: 19, hx: 7, hz: 4 },
        { roomId: 'west_inspection_gallery', floorId: 0, floorY: 0, ceiling: 6.0, kind: 'gallery', x: -16, z: 0, hx: 5, hz: 18 },
        { roomId: 'north_intake_weir', floorId: 0, floorY: 0, ceiling: 6.0, kind: 'weir', x: 0, z: -19, hx: 7, hz: 4 },
      ],
      connectors: [
        { id: 'sluice_to_west', kind: 'door', from: 'south_sluice_house', to: 'west_inspection_gallery', points: [[-6, 0, 17], [-12, 0, 17]] },
        { id: 'west_to_north', kind: 'door', from: 'west_inspection_gallery', to: 'north_intake_weir', points: [[-12, 0, -17], [-6, 0, -17]] },
      ],
      targets: [
        { id: 'target_sluice_house', kind: 'sluice_house', at: [0, 0, 19] },
        { id: 'target_inspection_walk', kind: 'gallery', at: [-16, 0, 0] },
        { id: 'target_spring_intake', kind: 'weir', at: [0, 0, -19] },
      ],
      parts: [
        { id: 'sluice_door', roomId: 'south_sluice_house' },
        { id: 'sluice_floor', roomId: 'south_sluice_house' },
      ],
    },
    { id: 'sluice_iron_door', kind: 'door', frame: 'ashlar', sizeM: [2.75, 3.25, 0.75] },
    { id: 'fortress_flagstone', kind: 'floor', material: 'ashlar' },
  ],
};

function makePainters() {
  return {
    ashlarBase: _pbPaint('ashlar', PAL.ashlarBase),
    ashlarMid: _pbPaint('ashlar', PAL.ashlarMid),
    ashlarBright: _pbPaint('ashlar', PAL.ashlarBright),
    slateDark: _pbPaint('tile', PAL.slateDark),
    slateLight: _pbPaint('tile', PAL.slateLight),
    timberDark: _pbPaint('timber', PAL.timberDark),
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
 * Dry Closed-Shell Reservoir Basin Quadrant NW (16m x 8m x 16m = 256 x 128 x 256) at [-8, 0, -8].
 * Forms 1/4 of the 20m x 20m dry inner reservoir basin (x in [-10..0], z in [-10..0] => local x 96..255, z 96..255).
 * Zero static water voxels.
 */
function buildReservoirBasinQuad(P, options) {
  const g = new VoxelCraftGrid(256, 128, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid dry basin floor slab (y: 0..15 => 1.0m thick) across entire quadrant
  g.box(0, 0, 0, 255, 15, 255, P.ashlarBase, 'ashlar');

  // Heavy closed-shell stone basin retaining walls (local x: 48..95, z: 48..95) rising to spillRimY = 6.25m (y = 100)
  // and parapet walk deck at y = 104 (6.5m)
  g.box(0, 16, 0, 95, 104, 255, P.ashlarMid, 'ashlar');
  g.box(96, 16, 0, 255, 104, 95, P.ashlarMid, 'ashlar');
  // Hollow dry inspection corridor carved through outer retaining wall
  g.clearBox(16, 16, 16, 56, 84, 255);
  g.clearBox(16, 16, 16, 255, 84, 56);

  // Brass water-level gauge markings on inner basin wall (x = 95, z = 176)
  for (let my = 24; my <= 96; my += 16) {
    g.box(94, my, 170, 96, my + 2, 182, P.brassGold, 'brass');
  }
  // Coping lip & low safety parapet along inner basin rim (y: 105..116)
  g.box(64, 105, 64, 95, 114, 255, P.ashlarBright, 'ashlar');
  g.box(96, 105, 64, 255, 114, 95, P.ashlarBright, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_basin_quad_nw`, g, { lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Outer Buttressed Retaining Rampart Side Segment (8m x 8m x 16m = 128 x 128 x 256) at [-20, 0, +/-8].
 */
function buildOuterRampartSide(P, options) {
  const g = new VoxelCraftGrid(128, 128, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 127, 103, 255, P.ashlarBase, 'ashlar');
  // Exterior blind relieving arches on west face (x = 0)
  const leftStamp = wallFrame(g, 'left', 12);
  for (const uz of [72, 184]) {
    steppedPier(leftStamp, { center: uz - 52, base: 0, spring: 72, half: 10, stone: P.ashlarBase, trim: P.ashlarBright });
    archRing(leftStamp, { center: uz, spring: 64, radius: 36, thickness: 8, depth: 5, stone: P.ashlarBright, joint: PAL.mortarDark, key: P.brassGold });
    g.clearBox(0, 16, uz - 28, 18, 68, uz + 28);
  }
  // Crenellated outer parapet walk (y: 104..122)
  g.box(0, 104, 0, 18, 114, 255, P.ashlarMid, 'ashlar');
  for (let z = 12; z <= 232; z += 32) {
    g.box(0, 115, z, 18, 122, z + 18, P.ashlarBright, 'ashlar');
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_outer_rampart_side`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Corner Bastion Turret (8m x 8m x 8m = 128 x 128 x 128) at [+/-20, 0, +/-20].
 */
function buildOuterRampartCorner(P, options) {
  const g = new VoxelCraftGrid(128, 128, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 127, 108, 127, P.ashlarMid, 'ashlar');
  g.box(0, 109, 0, 127, 118, 18, P.ashlarBright, 'ashlar');
  g.box(0, 109, 0, 18, 118, 127, P.ashlarBright, 'ashlar');
  // Brass survey beacon brazier peaking at y = 127 (8.0m)
  g.box(44, 109, 44, 83, 116, 83, P.ashlarBright, 'ashlar');
  g.box(52, 117, 52, 75, 121, 75, P.ironDark, 'iron');
  g.box(54, 120, 54, 73, 127, 73, PAL.beaconGlow, 'emissive_rune');
  // Corner bastion stringcourse mouldings, pilasters & warm wall sconce lanterns
  g.box(0, 0, 0, 127, 16, 127, P.ashlarMid, 'ashlar');
  g.box(0, 56, 0, 127, 62, 127, P.ashlarBright, 'ashlar');
  g.box(0, 96, 0, 127, 103, 127, P.ashlarBright, 'ashlar');
  g.box(0, 72, 54, 4, 88, 74, PAL.beaconGlow, 'emissive_rune');
  g.box(54, 72, 0, 74, 88, 4, PAL.beaconGlow, 'emissive_rune');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_outer_rampart_corner`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * North Alpine Spring Intake House (16m x 8m x 8m = 256 x 128 x 128) at [0, 0, -20].
 */
function buildNorthSpringIntake(P, options) {
  const g = new VoxelCraftGrid(256, 128, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 255, 104, 127, P.ashlarMid, 'ashlar');
  // Dry alpine spring intake conduit tunnel & settling weir channel (zero static water)
  g.clearBox(96, 64, 0, 159, 98, 127);
  const rearStamp = wallFrame(g, 'rear', 10);
  archRing(rearStamp, {
    center: 128,
    spring: 72,
    radius: 34,
    thickness: 8,
    depth: 5,
    stone: P.ashlarBright,
    joint: PAL.mortarDark,
    key: P.brassGold,
  });
  // Slate hipped weir roof peaking at y = 127 (8.0m)
  for (let dy = 0; dy <= 20; dy += 2) {
    const inset = dy * 2;
    g.box(48 + inset, 105 + dy, 16 + inset, 207 - inset, Math.min(125, 106 + dy), 111 - inset, P.slateDark, 'tile');
  }
  g.box(92, 125, 60, 163, 127, 67, P.brassGold, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_north_spring_intake`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * South Master Sluice Gatehouse Pavilion (16m x 8m x 8m = 256 x 128 x 128) at [0, 0, 20].
 */
function buildSouthMasterSluiceHouse(P, options) {
  const g = new VoxelCraftGrid(256, 128, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 255, 15, 127, P.ashlarBase, 'ashlar');
  g.box(0, 16, 0, 32, 103, 127, P.ashlarMid, 'ashlar');
  g.box(223, 16, 0, 255, 103, 127, P.ashlarMid, 'ashlar');
  g.box(33, 16, 106, 222, 103, 127, P.ashlarMid, 'ashlar');
  // Grand outflow sluice archway on south facade (z = 127)
  g.clearBox(96, 16, 104, 159, 76, 127);
  const frontStamp = wallFrame(g, 'front', 117);
  archRing(frontStamp, {
    center: 128,
    spring: 68,
    radius: 34,
    thickness: 8,
    depth: 5,
    stone: P.ashlarBright,
    joint: PAL.mortarDark,
    key: P.brassGold,
  });
  // Sluice winch timber beam & brass gear wheel inside gatehouse
  g.box(80, 82, 48, 175, 90, 56, P.timberDark, 'timber');
  g.box(122, 76, 44, 134, 96, 60, P.brassGold, 'brass');
  // Cobalt-slate pavilion roof peaking at y = 127 (8.0m)
  for (let dy = 0; dy <= 22; dy += 2) {
    const zIn = dy * 2;
    g.box(24, 104 + dy, zIn, 231, Math.min(125, 105 + dy), 127 - zIn, P.slateDark, 'tile');
  }
  g.box(24, 125, 60, 231, 127, 67, P.brassGold, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_south_master_sluice_house`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Kinetic Forged-Iron and Brass Master Sluice Gate (4m x 4m x 1m = 64 x 64 x 16).
 */
function buildMasterSluiceGate(P, options) {
  const g = new VoxelCraftGrid(64, 64, 16, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(4, 0, 4, 59, 58, 11, P.ironDark, 'iron');
  for (const ry of [8, 24, 40, 54]) {
    g.box(2, ry, 3, 61, ry + 3, 12, P.brassGold, 'brass');
  }
  // Central lifting rack stem
  g.box(29, 58, 6, 34, 63, 9, P.brassGold, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_kp_master_reservoir_sluice_gate`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Horizontal 3.0m Brass-and-Timber Sluice Governor Turbine Rotor (4m x 2m x 4m = 64 x 32 x 64).
 */
function buildSluiceGovernorRotor(P, options) {
  const g = new VoxelCraftGrid(64, 32, 64, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 32;
  const cz = 32;
  // Vertical brass drive shaft & hub
  g.box(cx - 3, 0, cz - 3, cx + 3, 31, cz + 3, P.brassGold, 'brass');
  g.box(cx - 7, 8, cz - 7, cx + 7, 22, cz + 7, P.ironDark, 'iron');
  // 8 radial timber & brass governor paddles (bladeRadiusM = 1.5m => 24 vox)
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    for (let r = 8; r <= 24; r += 2) {
      const px = Math.round(cx + dx * r);
      const pz = Math.round(cz + dz * r);
      g.box(px - 2, 10, pz - 2, px + 2, 20, pz + 2, (r > 18 ? P.brassGold : P.timberDark), (r > 18 ? 'brass' : 'timber'));
    }
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_hr_reservoir_sluice_governor`, g, {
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
    id: 'sock_sluice_house_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 25.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 23.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 25.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_master_sluice_control',
    part: 'kp_master_reservoir_sluice_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 18.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 3.0, z: 17.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 19.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_reservoir_draw_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: -12.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: -10.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: -12.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_spring_intake_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -18.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 5.5, z: -20.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -17.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_sluice_gauge_board',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -14.0, y: 0.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -16.0, y: 0.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -13.5, y: 0.0, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'sluice_house_door', kind: 'door', socket: 'sock_sluice_house_door', at: Object.freeze([0.0, 0.0, 23.0]) }),
    Object.freeze({ id: 'master_sluice_control', kind: 'control', socket: 'sock_master_sluice_control', node: 'kp_master_reservoir_sluice_gate', at: Object.freeze([0.0, 3.0, 16.0]) }),
    Object.freeze({ id: 'reservoir_draw_water', kind: 'water', socket: 'sock_reservoir_draw_water', at: Object.freeze([0.0, 6.25, -10.0]) }),
    Object.freeze({ id: 'spring_intake_inspect', kind: 'clue', socket: 'sock_spring_intake_inspect', at: Object.freeze([0.0, 5.5, -20.0]) }),
    Object.freeze({ id: 'sluice_gauge_board', kind: 'text', socket: 'sock_sluice_gauge_board', at: Object.freeze([-16.0, 0.0, 0.0]) }),
  ]),
});

export function buildVisual(ctx = {}) {
  const options = (ctx && typeof ctx === 'object') ? { ...ctx, _rootInspected: false } : { _rootInspected: false };
  const layout = options.layout ?? null;
  const P = makePainters();

  const basinNW = buildReservoirBasinQuad(P, options);
  const basinNE = transformPartHandle(basinNW, `${entryId}_basin_quad_ne`, true, false);
  const basinSW = transformPartHandle(basinNW, `${entryId}_basin_quad_sw`, false, true);
  const basinSE = transformPartHandle(basinNW, `${entryId}_basin_quad_se`, true, true);

  const sideWN = buildOuterRampartSide(P, options);
  const sideWS = transformPartHandle(sideWN, `${entryId}_rampart_ws`, false, true);
  const sideEN = transformPartHandle(sideWN, `${entryId}_rampart_en`, true, false);
  const sideES = transformPartHandle(sideWN, `${entryId}_rampart_es`, true, true);

  const cornerNW = buildOuterRampartCorner(P, options);
  const cornerNE = transformPartHandle(cornerNW, `${entryId}_corner_ne`, true, false);
  const cornerSW = transformPartHandle(cornerNW, `${entryId}_corner_sw`, false, true);
  const cornerSE = transformPartHandle(cornerNW, `${entryId}_corner_se`, true, true);

  const northIntake = buildNorthSpringIntake(P, options);
  const southSluice = buildSouthMasterSluiceHouse(P, options);
  const sluiceGate = buildMasterSluiceGate(P, options);
  const governorRotor = buildSluiceGovernorRotor(P, options);

  const specs = [
    { name: 'basin_quad_nw', localOffset: [-8, 0, -8], handle: basinNW },
    { name: 'basin_quad_ne', localOffset: [8, 0, -8], handle: basinNE },
    { name: 'basin_quad_sw', localOffset: [-8, 0, 8], handle: basinSW },
    { name: 'basin_quad_se', localOffset: [8, 0, 8], handle: basinSE },
    { name: 'outer_rampart_wn', localOffset: [-20, 0, -8], handle: sideWN },
    { name: 'outer_rampart_ws', localOffset: [-20, 0, 8], handle: sideWS },
    { name: 'outer_rampart_en', localOffset: [20, 0, -8], handle: sideEN },
    { name: 'outer_rampart_es', localOffset: [20, 0, 8], handle: sideES },
    { name: 'outer_corner_nw', localOffset: [-20, 0, -20], handle: cornerNW },
    { name: 'outer_corner_ne', localOffset: [20, 0, -20], handle: cornerNE },
    { name: 'outer_corner_sw', localOffset: [-20, 0, 20], handle: cornerSW },
    { name: 'outer_corner_se', localOffset: [20, 0, 20], handle: cornerSE },
    { name: 'north_spring_intake', localOffset: [0, 0, -20], handle: northIntake },
    { name: 'south_master_sluice_house', localOffset: [0, 0, 20], handle: southSluice },
    { name: 'kp_master_reservoir_sluice_gate', localOffset: [0, 2, 16], handle: sluiceGate, isKinetic: true },
    { name: 'hr_reservoir_sluice_governor', localOffset: [0, 2, 12], handle: governorRotor, isKinetic: true },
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
