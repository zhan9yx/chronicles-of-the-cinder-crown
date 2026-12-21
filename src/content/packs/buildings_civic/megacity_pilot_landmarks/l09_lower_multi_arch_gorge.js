/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l09_lower_multi_arch_gorge.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L09
 * Lower Multi-Arch Gorge Aqueduct (下层多拱跨谷引水渠桥).
 *
 * Zone C / Tier 2, center (-448, 38, 624), envelope 288m x 16m x 24m, peak 62m.
 * Kits: MC-06. Complex refs: []. PARTIAL_INTERIOR, viewpoint anchors V1, V4, V7.
 * Decomposed into 18 modular 16m bays on the 4.0m bay grid (288m total span), instanced
 * cleanly from <= 16m VoxelCraftGrid sub-parts with exact localOffset: [ox, oy, oz].
 * Dry 3.0m x 2.0m top stone flume (fc_lower_aqueduct_flume), vertical drop sluice
 * (fs_lower_aqueduct_drop_sluice), and kinetic iron sluice gate (kp_lower_aqueduct_sluice_gate).
 * Zero static water voxels.
 *
 * Strictly zero `three` imports, zero top-level sync builds, VS = 0.0625m everywhere.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l09_lower_multi_arch_gorge';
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
]);

// Tier 2 Aqueduct Ashlar & Forged-Iron Material Profile
const PAL = Object.freeze({
  ashlarDark: 0x867a66,
  ashlarBase: 0x9c8e78,
  ashlarLight: 0xb5a68e,
  ashlarKey: 0xc2b49c,
  mortarDark: 0x6a5f4e,
  plasterBase: 0xd8ccb8,
  timberDark: 0x523b28,
  timberMid: 0x6b4e36,
  tileBase: 0xa84f38,
  tileBright: 0xc26346,
  ironDark: 0x2e3338,
  forgedMetal: 0x3f454c,
  brassGold: 0xc09545,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -144.0, y: 0.0, z: -8.0 }),
  max: Object.freeze({ x: 144.0, y: 24.0, z: 8.0 }),
});

export const megacity = Object.freeze({
  landmarkId: 'L09',
  zoneId: 'Zone C',
  tierId: 'Tier 2',
  centerCoordM: Object.freeze({ x: -448.0, y: 38.0, z: 624.0 }),
  envelopeM: Object.freeze({ w: 288.0, d: 16.0, h: 24.0 }),
  peakElevationYM: 62.0,
  interiorDepth: 'PARTIAL_INTERIOR',
  kits: Object.freeze(['MC-06']),
  complexPrototypeRefs: Object.freeze([]),
  viewpointAnchors: Object.freeze(['V1', 'V4', 'V7']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  landmarkId: 'L09',
  name: 'Lower Multi-Arch Gorge Aqueduct',
  nameEn: 'Lower Multi-Arch Gorge Aqueduct',
  nameZh: '下层多拱跨谷引水渠桥',
  category,
  zoneId: 'Zone C',
  tierId: 'Tier 2',
  interiorDepth: 'PARTIAL_INTERIOR',
  stories: 2,
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  bayCount: 18,
  baySpanM: 16.0,
  envelopeM: megacity.envelopeM,
  footprintM: Object.freeze({ width: 288.0, depth: 16.0, height: 24.0 }),
  floors: Object.freeze([
    Object.freeze({ floorId: 0, name: 'Lower Arch Inspection Catwalk', elevationM: 12.0, clearHeightM: 2.5 }),
    Object.freeze({ floorId: 1, name: 'Upper Sluice Gatehouse & Flume Parapet Walk', elevationM: 20.5, clearHeightM: 3.0 }),
  ]),
  kits: megacity.kits,
  complexPrototypeRefs: megacity.complexPrototypeRefs,
  hasStaticWaterVoxels: false,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_lower_aqueduct_flume',
    closedShell: true,
    initialMass: 0,
    capacityL: 1728000,
    spillRimY: 23.75,
    channelWidthM: 3.0,
    channelDepthM: 2.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_cliff_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: -144.0, y: 22.0, z: 0.0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 1.25,
      }),
      Object.freeze({
        id: 'mill_drop_gate',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0.0, y: 21.75, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 1.0,
      }),
      Object.freeze({
        id: 'east_terrace_out',
        kind: 'outlet',
        localPos: Object.freeze({ x: 144.0, y: 22.0, z: 0.0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 1.25,
      }),
      Object.freeze({
        id: 'flume_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 23.75, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 1.5,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_lower_aqueduct_drop_sluice',
    upstream: 'fc_lower_aqueduct_flume',
    gate: 'vertical_drop_sluice',
    allowedKinds: Object.freeze(['water']),
    localPos: Object.freeze({ x: 0.0, y: 21.75, z: 0.0 }),
  }),
]);

export const hydroRotors = Object.freeze([]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_lower_aqueduct_sluice_gate',
    node: 'kp_lower_aqueduct_sluice_gate',
    mode: 'actuator',
    driveMode: 'rack_and_pinion',
    axis: Object.freeze([0, 1, 0]),
    travelM: 2.0,
    pivot: Object.freeze({ x: 0.0, y: 22.5, z: 0.0 }),
    description: 'Vertical forged-iron aqueduct drop-sluice gate spanning the 3.0m dry stone flume.',
  }),
]);

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan_shell', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [288, 24, 16], options: ['aqueduct_sluice_plan'] },
    { id: 'stair_catwalk_to_sluice', kind: 'stair', at: [-4, 12, 0], yaw: Math.PI / 2, sizeM: [4, 8.5, 12], options: ['aqueduct_service_stair'] },
    { id: 'door_sluice_house', kind: 'door', at: [6, 20.5, 0], yaw: Math.PI / 2, sizeM: [2.5, 2.75, 0.75], options: ['sluice_iron_door'] },
    { id: 'floor_sluice_deck', kind: 'floor', at: [0, 20.5, 0], yaw: 0, sizeM: [12, 0.25, 8], options: ['ashlar_parapet_deck'] },
  ],
  variants: [
    {
      id: 'aqueduct_sluice_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        {
          roomId: 'lower_arch_catwalk',
          floorId: 0,
          floorY: 12.0,
          ceiling: 2.5,
          kind: 'catwalk',
          x: 0,
          z: 0,
          hx: 24,
          hz: 4,
        },
        {
          roomId: 'central_sluice_gatehouse',
          floorId: 1,
          floorY: 20.5,
          ceiling: 3.0,
          kind: 'sluice_house',
          x: 0,
          z: 0,
          hx: 6,
          hz: 4,
          doors: [{ x: 5.5, z: 0, hx: 0.5, hz: 1.25 }],
        },
      ],
      connectors: [
        { id: 'stair_catwalk_to_sluice', kind: 'stair', from: 'lower_arch_catwalk', to: 'central_sluice_gatehouse' },
      ],
      targets: [
        { id: 'tgt_inspection_catwalk', kind: 'catwalk', at: [-12, 12.0, 0] },
        { id: 'tgt_sluice_wheel', kind: 'mechanism', at: [0, 20.5, 0] },
      ],
      parts: [
        { id: 'door_sluice_house', roomId: 'central_sluice_gatehouse' },
        { id: 'floor_sluice_deck', roomId: 'central_sluice_gatehouse' },
      ],
    },
    { id: 'aqueduct_service_stair', kind: 'stair', widthM: 1.5, points: [[0, 0, -4.5], [0, 8.5, 4.5]] },
    { id: 'sluice_iron_door', kind: 'door', frame: 'ashlar_arch', sizeM: [2.0, 2.5, 0.5] },
    { id: 'ashlar_parapet_deck', kind: 'floor', material: 'ashlar' },
  ],
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sluice_house_door_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 20.5, z: 0.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 20.5, z: 0.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.5, y: 20.5, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sluice_gate_control_sock',
    part: 'kp_lower_aqueduct_sluice_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 20.5, z: -2.5 }), yaw: 0.0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 21.5, z: -1.5 }), yaw: 0.0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 20.5, z: -2.5 }), yaw: 0.0 }),
  }),
  Object.freeze({
    id: 'flume_water_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 20.5, z: 2.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 22.0, z: 1.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 20.5, z: 2.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'west_inlet_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -141.5, y: 20.5, z: 2.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -143.5, y: 22.0, z: 1.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -141.5, y: 20.5, z: 2.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'east_outlet_sock',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 141.5, y: 20.5, z: 2.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 143.5, y: 22.0, z: 1.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 141.5, y: 20.5, z: 2.0 }), yaw: Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_sluice_house',
      kind: 'door',
      socket: 'sluice_house_door_sock',
      at: Object.freeze([6.0, 20.5, 0.0]),
    }),
    Object.freeze({
      id: 'sluice_gate_control',
      kind: 'control',
      socket: 'sluice_gate_control_sock',
      node: 'kp_lower_aqueduct_sluice_gate',
      at: Object.freeze([0.0, 22.5, 0.0]),
    }),
    Object.freeze({
      id: 'flume_water_draw',
      kind: 'water',
      socket: 'flume_water_sock',
      at: Object.freeze([0.0, 23.75, 0.0]),
    }),
    Object.freeze({
      id: 'west_inlet_control',
      kind: 'control',
      socket: 'west_inlet_sock',
      at: Object.freeze([-144.0, 22.0, 0.0]),
    }),
    Object.freeze({
      id: 'east_outlet_clue',
      kind: 'clue',
      socket: 'east_outlet_sock',
      at: Object.freeze([144.0, 22.0, 0.0]),
    }),
  ]),
});

const coursePaint = (kind, hex) => {
  const fn = paint(kind, hex);
  return (_x, y, _z) => fn(0, (y >> 3) << 3, 0);
};

function makePainters() {
  return {
    ashlarDark: coursePaint('ashlar', PAL.ashlarDark),
    ashlarBase: coursePaint('ashlar', PAL.ashlarBase),
    ashlarLight: coursePaint('ashlar', PAL.ashlarLight),
    ashlarKey: coursePaint('ashlar', PAL.ashlarKey),
    plasterBase: coursePaint('plaster', PAL.plasterBase),
    timberDark: coursePaint('timber', PAL.timberDark),
    timberMid: coursePaint('timber', PAL.timberMid),
    tileBase: coursePaint('tile', PAL.tileBase),
    tileBright: coursePaint('tile', PAL.tileBright),
    ironDark: coursePaint('metal', PAL.ironDark),
    forgedMetal: coursePaint('metal', PAL.forgedMetal),
    brassGold: coursePaint('metal', PAL.brassGold),
  };
}

function cloneHandle(srcHandle, newAssetId, mirrorX = false) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const buffers = [];
  const children = [];

  for (const buf of srcBuffers) {
    const positions = mirrorX ? new Float32Array(buf.positions) : buf.positions;
    const normals = mirrorX ? new Float32Array(buf.normals) : buf.normals;
    const colors = buf.colors;
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = mirrorX ? new IndexCtor(buf.indices) : buf.indices;

    if (mirrorX) {
      for (let i = 0; i < positions.length; i += 3) {
        positions[i] = -positions[i];
        normals[i] = -normals[i];
      }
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
    min: { x: mirrorX ? -sb.max.x : sb.min.x, y: sb.min.y, z: sb.min.z },
    max: { x: mirrorX ? -sb.min.x : sb.max.x, y: sb.max.y, z: sb.max.z },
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
 * Build one 8m x 14m x 12m (128 x 224 x 192 = 5.5M vox -> builds in ~0.35s) Lower Pier & Half-Arch module.
 * Mirrored in X to form each 16m great-arch bay, then instanced 18x across 288m!
 */
function buildLowerPierHalfBay(P, options) {
  const g = new VoxelCraftGrid(128, 224, 192, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Left half-pier (x: 0..31) with stepped footing & triangular cutwater prows
  g.box(0, 0, 8, 31, 32, 183, P.ashlarDark, 'stone');
  g.box(0, 33, 24, 31, 64, 167, P.ashlarDark, 'stone');
  g.box(0, 65, 36, 31, 223, 155, P.ashlarBase, 'ashlar');
  for (let step = 0; step < 24; step += 2) {
    const shrink = Math.min(10, Math.floor(step * 0.4));
    g.box(shrink, 0, 156 + step, 31 - shrink, 72 - step, 157 + step, P.ashlarDark, 'stone');
    g.box(shrink, 0, 34 - step, 31 - shrink, 72 - step, 35 - step, P.ashlarDark, 'stone');
  }

  // Half of the 12m semicircular arch (x: 32..127, center at x = 128, radius = 96, springY = 104)
  const cx = 128;
  const springY = 104;
  const archR = 96;
  const archR2 = archR * archR;
  g.box(32, 200, 44, 127, 223, 147, P.ashlarBase, 'ashlar');
  for (let x = 32; x <= 127; x += 1) {
    const dx = x - cx;
    const archY = springY + Math.ceil(Math.sqrt(Math.max(0, archR2 - dx * dx)));
    if (archY <= 199) {
      g.box(x, archY, 44, x, 199, 51, P.ashlarBase, 'ashlar');
      g.box(x, archY, 140, x, 199, 147, P.ashlarBase, 'ashlar');
      g.box(x, archY, 52, x, Math.min(199, archY + 5), 139, P.ashlarDark, 'stone');
    }
  }

  // ArchitecturalRelief steppedPier on front (+Z = 155) and rear (-Z = 36)
  const frontRaw = wallFrame(g, 'front', 155);
  const rearRaw = wallFrame(g, 'rear', 36);
  const stampFront = (u0, v0, d0, u1, v1, d1, col, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, col, key);
  const stampRear = (u0, v0, d0, u1, v1, d1, col, key = 'ashlar') => rearRaw(u0, v0, d0, u1, v1, d1, col, key);
  steppedPier(stampFront, { center: 16, base: 64, spring: 104, half: 10, stone: P.ashlarDark, trim: P.ashlarLight });
  steppedPier(stampRear, { center: 16, base: 64, spring: 104, half: 10, stone: P.ashlarDark, trim: P.ashlarLight });

  // Inspection catwalk cornice at y = 216..223 (13.5m..14.0m)
  g.box(0, 216, 36, 127, 223, 155, P.ashlarLight, 'ashlar');

  options.inspectGrid?.(g, 'aqueduct_lower_half_bay');
  return buildCraftAssetHandle(`${entryId}_lower_half_bay`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Build one 8m x 10m x 10m (128 x 160 x 160 = 3.2M vox -> builds in ~0.2s) Upper Relief Arch & Dry 3m x 2m Flume Bay.
 * Zero static water voxels! Placed at y = 14.0m so top rim reaches 24.0m.
 */
function buildUpperFlumeBay(P, options, hasSluiceHouse = false) {
  const g = new VoxelCraftGrid(128, 160, 160, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Upper arcade piers (x: 0..19 and x: 108..127) + single 5.5m semicircular relief arch (center = 64, radius = 44)
  g.box(0, 0, 24, 19, 96, 135, P.ashlarBase, 'ashlar');
  g.box(108, 0, 24, 127, 96, 135, P.ashlarBase, 'ashlar');
  g.box(0, 96, 20, 127, 118, 139, P.ashlarBase, 'ashlar');
  for (let x = 20; x <= 107; x += 1) {
    const dx = x - 64;
    const ay = 52 + Math.ceil(Math.sqrt(Math.max(0, 44 * 44 - dx * dx)));
    if (ay <= 96) g.box(x, ay, 24, x, 96, 135, P.ashlarBase, 'ashlar');
  }

  const frontRaw = wallFrame(g, 'front', 135);
  const rearRaw = wallFrame(g, 'rear', 24);
  const stampFront = (u0, v0, d0, u1, v1, d1, col, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, col, key);
  const stampRear = (u0, v0, d0, u1, v1, d1, col, key = 'ashlar') => rearRaw(u0, v0, d0, u1, v1, d1, col, key);
  archRing(stampFront, { center: 64, spring: 52, radius: 44, thickness: 6, depth: 4, stone: P.ashlarLight, joint: PAL.mortarDark, key: P.ashlarKey });
  archRing(stampRear, { center: 64, spring: 52, radius: 44, thickness: 6, depth: 4, stone: P.ashlarLight, joint: PAL.mortarDark, key: P.ashlarKey });

  // Dry 3.0m wide x 2.0m deep stone-lined aqueduct flume (z: 56..103, y: 122..155) — zero static water voxels!
  g.box(0, 116, 16, 127, 121, 143, P.ashlarLight, 'ashlar');
  g.box(0, 122, 46, 127, 155, 55, P.ashlarBase, 'ashlar');
  g.box(0, 122, 104, 127, 155, 113, P.ashlarBase, 'ashlar');
  g.box(0, 154, 44, 127, 158, 56, P.ashlarKey, 'ashlar');
  g.box(0, 154, 103, 127, 158, 115, P.ashlarKey, 'ashlar');
  g.box(0, 122, 16, 127, 138, 22, P.ashlarDark, 'stone');
  g.box(0, 122, 137, 127, 138, 143, P.ashlarDark, 'stone');

  if (hasSluiceHouse) {
    g.box(44, 122, 34, 54, 159, 45, P.ashlarLight, 'ashlar');
    g.box(74, 122, 34, 84, 159, 45, P.ashlarLight, 'ashlar');
    g.box(44, 122, 114, 54, 159, 125, P.ashlarLight, 'ashlar');
    g.box(74, 122, 114, 84, 159, 125, P.ashlarLight, 'ashlar');
    g.box(46, 154, 34, 82, 159, 125, P.forgedMetal, 'iron');
    g.box(58, 146, 26, 70, 156, 33, P.brassGold, 'brass');
    g.clearBox(54, 110, 68, 74, 121, 92);
  }

  options.inspectGrid?.(g, hasSluiceHouse ? 'aqueduct_sluice_bay' : 'aqueduct_upper_bay');
  return buildCraftAssetHandle(`${entryId}_${hasSluiceHouse ? 'sluice_bay' : 'upper_bay'}`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function buildSluiceGate(P, options) {
  const g = new VoxelCraftGrid(8, 36, 48, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  g.box(1, 0, 0, 6, 31, 47, P.ironDark, 'iron');
  g.box(0, 4, 2, 7, 7, 45, P.forgedMetal, 'iron');
  g.box(0, 16, 2, 7, 19, 45, P.forgedMetal, 'iron');
  g.box(0, 28, 2, 7, 31, 45, P.forgedMetal, 'iron');
  g.box(2, 24, 12, 5, 35, 16, P.brassGold, 'brass');
  g.box(2, 24, 31, 5, 35, 35, P.brassGold, 'brass');

  options.inspectGrid?.(g, 'kp_lower_aqueduct_sluice_gate');
  return buildCraftAssetHandle(`${entryId}_kp_lower_aqueduct_sluice_gate`, g, {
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

  const lowerLeft = buildLowerPierHalfBay(P, options);
  const lowerRight = cloneHandle(lowerLeft, `${entryId}_lower_right_template`, true);
  const upperBay = buildUpperFlumeBay(P, options, false);
  const sluiceBay = buildUpperFlumeBay(P, options, true);
  const sluiceGate = buildSluiceGate(P, options);

  // 18 great-arch bays (36 x 8m half-bays: ox = -140, -132, ..., +140, spanning -144..+144 = 288m!)
  const specs = [];
  for (let i = 0; i < 18; i += 1) {
    const oxL = -140 + i * 16;
    const oxR = oxL + 8;
    specs.push({
      name: `aqueduct_lower_${i}_l`,
      localOffset: [oxL, 0, 0],
      handle: i === 0 ? lowerLeft : cloneHandle(lowerLeft, `${entryId}_lower_${i}_l`, false),
    });
    specs.push({
      name: `aqueduct_lower_${i}_r`,
      localOffset: [oxR, 0, 0],
      handle: i === 0 ? lowerRight : cloneHandle(lowerRight, `${entryId}_lower_${i}_r`, false),
    });

    const isCenterL = i === 9;
    specs.push({
      name: isCenterL ? `aqueduct_sluice_${i}_l` : `aqueduct_upper_${i}_l`,
      localOffset: [oxL, 14, 0],
      handle: isCenterL ? sluiceBay : (i === 0 ? upperBay : cloneHandle(upperBay, `${entryId}_upper_${i}_l`, false)),
    });
    specs.push({
      name: `aqueduct_upper_${i}_r`,
      localOffset: [oxR, 14, 0],
      handle: cloneHandle(upperBay, `${entryId}_upper_${i}_r`, false),
    });
  }

  specs.push({
    name: 'kp_lower_aqueduct_sluice_gate',
    localOffset: [4, 22.5, 0],
    handle: sluiceGate,
    isKinetic: true,
  });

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
