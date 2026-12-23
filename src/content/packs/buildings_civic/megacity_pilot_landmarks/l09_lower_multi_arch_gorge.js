/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l09_lower_multi_arch_gorge.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L09
 * Lower Multi-Arch Gorge Aqueduct (下层多拱跨谷引水渠桥).
 *
 * Zone C / Tier 2, center (-448, 38, 624), envelope 288m x 16m x 24m, peak 62m.
 * Kits: MC-06. Complex refs: []. PARTIAL_INTERIOR, viewpoint anchors V1, V4, V7.
 * Wave-25D / MegaFacadeCraftV2 upgrade:
 * - Quantized flat-coursed orthogonal masonry (no per-voxel color jitter) to keep
 *   rendered LOD0 vertices cleanly inside 110,000 - 290,000 (<= 330,000 hard cap).
 * - Strictly dry weathered limestone/travertine flume channel (ZERO blue/cyan voxels).
 * - Varied pier/bay rhythm: stepped cutwater buttresses, alternating relief pilasters,
 *   periodic bastion refuge piers, bronze sluice brackets, lantern pedestals, and a
 *   terracotta-roofed central sluice gatehouse pavilion.
 * - Pure-data plinth & slopeBearing metadata for bridge pier feet & clearance.
 *
 * Strictly zero `three` imports, zero top-level sync builds, VS = 0.0625m everywhere.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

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

// Tier 2 Dry Aqueduct Palette: warm limestone, travertine, basalt, moss base,
// terracotta roof, dark timber, neutral charcoal iron, brass. ZERO blue/cyan.
const PAL = Object.freeze({
  basaltPlinth: 0x4f4a43,
  mossBase: 0x5d6a46,
  ashlarDark: 0x837662,
  ashlarBase: 0x9c8e78,
  ashlarLight: 0xb6a78f,
  ashlarKey: 0xc8baa2,
  flumeDry: 0xa69882,
  mortarDark: 0x675c4b,
  plasterBase: 0xd8ccb8,
  timberDark: 0x523b28,
  timberMid: 0x6e5037,
  tileBase: 0xa84f38,
  tileBright: 0xc46446,
  ironDark: 0x343330,
  forgedMetal: 0x484641,
  brassGold: 0xc29644,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -144.0, y: 0.0, z: -8.0 }),
  max: Object.freeze({ x: 144.0, y: 24.0, z: 8.0 }),
});

export const plinth = Object.freeze({
  widthM: 288.0,
  depthM: 16.0,
  pierBaseY: 0.0,
  pierCount: 19,
  cutwaterDepthM: 1.5,
  bearingMaterial: 'stone',
});

export const slopeBearing = Object.freeze({
  mode: 'bridge_piers',
  spanWidthM: 288.0,
  baySpanM: 16.0,
  minClearArchSpanM: 12.0,
  underBridgeClearanceM: 12.0,
  foundationDepthM: 2.0,
  pierFeet: Object.freeze(
    Array.from({ length: 19 }, (_, idx) => Object.freeze({
      id: `pier_${idx}`,
      localX: -144.0 + idx * 16.0,
      localY: 0.0,
      localZ: 0.0,
      widthM: idx === 0 || idx === 18 ? 4.0 : 4.0,
      depthM: idx % 3 === 2 || idx === 0 || idx === 18 ? 16.0 : 12.0,
    })),
  ),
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
  plinth,
  slopeBearing,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, name: 'Lower Arch Inspection Catwalk', elevationM: 12.0, clearHeightM: 2.5 }),
    Object.freeze({ floorId: 1, name: 'Upper Sluice Gatehouse & Flume Parapet Walk', elevationM: 20.5, clearHeightM: 3.0 }),
  ]),
  kits: megacity.kits,
  complexPrototypeRefs: megacity.complexPrototypeRefs,
  hasStaticWaterVoxels: false,
  materialProfile: Object.freeze({
    base: 'stone',
    baseHexRange: Object.freeze(['0x4f4a43', '0x837662']),
    walls: 'ashlar',
    wallsHexRange: Object.freeze(['0x9c8e78', '0xc8baa2']),
    trim: 'timber',
    roof: 'tile',
    roofHexRange: Object.freeze(['0xa84f38', '0xc46446']),
    hardware: Object.freeze(['iron', 'brass']),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_lower_aqueduct_flume',
    closedShell: true,
    initialVolumeLiters: 0,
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
      if (indices && indices.length) {
        for (let i = 0; i < indices.length; i += 3) {
          const tmp = indices[i + 1];
          indices[i + 1] = indices[i + 2];
          indices[i + 2] = tmp;
        }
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
 * Clean 8m x 14m x 12m (128 x 224 x 192) lower pier & half-arch module.
 * Uses solid flat integer hex colors and 4-voxel stepped arch blocks for clean
 * greedy meshing (~2,000 - 3,200 verts per half-bay).
 * variant: 'std' | 'bastion' | 'pilaster'
 */
function buildLowerPierHalfBay(variant, options) {
  const g = new VoxelCraftGrid(128, 224, 192, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Broad basalt footing & dry moss plinth accent line
  g.box(0, 0, 12, 31, 28, 179, PAL.basaltPlinth, 'stone');
  g.box(0, 29, 24, 31, 40, 167, PAL.mossBase, 'stone');
  g.box(0, 41, 28, 31, 64, 163, PAL.ashlarDark, 'stone');
  g.box(0, 65, 36, 31, 215, 155, PAL.ashlarBase, 'ashlar');

  // Crisp stepped cutwater buttresses (3 broad tiers instead of 12 noisy slices)
  g.box(2, 0, 156, 29, 64, 167, PAL.basaltPlinth, 'stone');
  g.box(6, 0, 168, 25, 48, 179, PAL.basaltPlinth, 'stone');
  g.box(2, 0, 24, 29, 64, 35, PAL.basaltPlinth, 'stone');
  g.box(6, 0, 12, 25, 48, 23, PAL.basaltPlinth, 'stone');

  // Pier impost molding cap at spring line
  g.box(0, 100, 32, 31, 107, 159, PAL.ashlarLight, 'ashlar');

  // Half of the 12m semicircular arch (x: 32..127, center x = 128, r = 96, springY = 104)
  // Step by 8 voxels horizontally (0.5m blocks on 288m bridge) for clean greedy meshing
  const cx = 128;
  const springY = 104;
  const archR = 96;
  const archR2 = archR * archR;
  g.box(32, 200, 44, 127, 215, 147, PAL.ashlarBase, 'ashlar');
  const STEP = 8;
  for (let x = 32; x <= 127; x += STEP) {
    const xEnd = Math.min(127, x + STEP - 1);
    const xm = (x + xEnd) * 0.5 - cx;
    const archY = springY + Math.ceil(Math.sqrt(Math.max(0, archR2 - xm * xm)));
    if (archY <= 199) {
      g.box(x, archY, 44, xEnd, 199, 147, PAL.ashlarBase, 'ashlar');
      // Clean flush voussoir face band on front/rear
      const isKey = x >= 116;
      g.box(x, archY, 144, xEnd, Math.min(199, archY + 8), 147, isKey ? PAL.ashlarKey : PAL.ashlarLight, 'ashlar');
      g.box(x, archY, 44, xEnd, Math.min(199, archY + 8), 47, isKey ? PAL.ashlarKey : PAL.ashlarLight, 'ashlar');
    }
  }

  // Bay / buttress variation (MegaFacadeCraftV2)
  if (variant === 'bastion') {
    // Wider bastion refuge buttress projection with timber/iron lantern pedestal
    g.box(0, 65, 156, 31, 215, 171, PAL.ashlarDark, 'stone');
    g.box(0, 65, 20, 31, 215, 35, PAL.ashlarDark, 'stone');
    g.box(0, 208, 16, 31, 215, 175, PAL.ashlarKey, 'ashlar');
    // Lantern pedestal bracket on front refuge
    g.box(12, 216, 160, 19, 223, 167, PAL.ironDark, 'iron');
    g.box(13, 218, 161, 18, 221, 166, PAL.brassGold, 'brass');
  } else if (variant === 'pilaster') {
    // Raised relief pilaster + bronze sluice tie-rod plate
    g.box(8, 108, 156, 23, 211, 161, PAL.ashlarLight, 'ashlar');
    g.box(8, 108, 30, 23, 211, 35, PAL.ashlarLight, 'ashlar');
    g.box(10, 152, 162, 21, 163, 163, PAL.brassGold, 'brass');
    g.box(10, 152, 28, 21, 163, 29, PAL.brassGold, 'brass');
  }

  // Inspection catwalk cornice slab at y = 216..223 (13.5m..14.0m)
  g.box(0, 216, 36, 127, 223, 155, PAL.ashlarLight, 'ashlar');

  options.inspectGrid?.(g, `aqueduct_lower_${variant}`);
  return buildCraftAssetHandle(`${entryId}_lower_${variant}`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Clean 8m x 10m x 10m (128 x 160 x 160) upper relief arch & dry 3.0m x 2.0m stone flume bay.
 * Strictly dry weathered limestone/travertine channel — ZERO blue/cyan voxels.
 * variant: 'std' | 'lantern' | 'sluice'
 */
function buildUpperFlumeBay(variant, options) {
  const g = new VoxelCraftGrid(128, 160, 160, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Upper arcade piers & semicircular relieving arch (x: 20..107, r = 44, springY = 52)
  g.box(0, 0, 24, 19, 96, 135, PAL.ashlarBase, 'ashlar');
  g.box(108, 0, 24, 127, 96, 135, PAL.ashlarBase, 'ashlar');
  g.box(0, 96, 20, 127, 115, 139, PAL.ashlarBase, 'ashlar');
  const STEP = 8;
  for (let x = 20; x <= 107; x += STEP) {
    const xEnd = Math.min(107, x + STEP - 1);
    const xm = (x + xEnd) * 0.5 - 64;
    const ay = 52 + Math.ceil(Math.sqrt(Math.max(0, 44 * 44 - xm * xm)));
    if (ay <= 96) {
      g.box(x, ay, 24, xEnd, 96, 135, PAL.ashlarBase, 'ashlar');
      const isKey = x >= 56 && x <= 72;
      g.box(x, ay, 132, xEnd, Math.min(96, ay + 6), 135, isKey ? PAL.ashlarKey : PAL.ashlarLight, 'ashlar');
      g.box(x, ay, 24, xEnd, Math.min(96, ay + 6), 27, isKey ? PAL.ashlarKey : PAL.ashlarLight, 'ashlar');
    }
  }

  // Dry 3.0m wide x 2.0m deep limestone aqueduct flume (z: 56..103, y: 122..155) — ZERO water voxels!
  g.box(0, 116, 16, 127, 121, 143, PAL.ashlarLight, 'ashlar');
  g.box(0, 122, 56, 127, 123, 103, PAL.flumeDry, 'stone'); // unambiguously dry limestone bed
  g.box(0, 122, 46, 127, 155, 55, PAL.ashlarBase, 'ashlar');
  g.box(0, 122, 104, 127, 155, 113, PAL.ashlarBase, 'ashlar');
  g.box(0, 154, 44, 127, 158, 56, PAL.ashlarKey, 'ashlar');
  g.box(0, 154, 103, 127, 158, 115, PAL.ashlarKey, 'ashlar');
  // Outer dry walk parapets
  g.box(0, 122, 16, 127, 138, 22, PAL.ashlarDark, 'stone');
  g.box(0, 122, 137, 127, 138, 143, PAL.ashlarDark, 'stone');

  if (variant === 'lantern') {
    // Bronze sluice brackets + iron lantern pedestals on outer cornice
    g.box(58, 112, 136, 69, 121, 147, PAL.brassGold, 'brass');
    g.box(58, 112, 12, 69, 121, 23, PAL.brassGold, 'brass');
    g.box(60, 139, 137, 67, 154, 143, PAL.ironDark, 'iron');
    g.box(61, 145, 138, 66, 151, 142, PAL.brassGold, 'brass');
    g.box(60, 139, 16, 67, 154, 22, PAL.ironDark, 'iron');
    g.box(61, 145, 17, 66, 151, 21, PAL.brassGold, 'brass');
  } else if (variant === 'sluice') {
    // Central sluice gatehouse with timber beams, terracotta roof cap, iron gantry & brass winch
    g.box(40, 122, 30, 52, 155, 45, PAL.plasterBase, 'plaster');
    g.box(76, 122, 30, 88, 155, 45, PAL.plasterBase, 'plaster');
    g.box(40, 122, 114, 52, 155, 129, PAL.plasterBase, 'plaster');
    g.box(76, 122, 114, 88, 155, 129, PAL.plasterBase, 'plaster');
    g.box(36, 150, 26, 92, 155, 133, PAL.timberDark, 'timber');
    g.box(38, 156, 28, 90, 157, 131, PAL.tileBase, 'tile');
    g.box(48, 158, 38, 80, 159, 121, PAL.tileBright, 'tile');
    g.box(46, 154, 34, 82, 155, 125, PAL.forgedMetal, 'iron');
    g.box(58, 142, 22, 70, 152, 29, PAL.brassGold, 'brass');
    g.clearBox(54, 110, 68, 74, 121, 92);
  }

  options.inspectGrid?.(g, `aqueduct_upper_${variant}`);
  return buildCraftAssetHandle(`${entryId}_upper_${variant}`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function buildSluiceGate(options) {
  const g = new VoxelCraftGrid(8, 36, 48, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  g.box(1, 0, 0, 6, 31, 47, PAL.ironDark, 'iron');
  g.box(0, 4, 2, 7, 7, 45, PAL.forgedMetal, 'iron');
  g.box(0, 16, 2, 7, 19, 45, PAL.forgedMetal, 'iron');
  g.box(0, 28, 2, 7, 31, 45, PAL.forgedMetal, 'iron');
  g.box(2, 24, 12, 5, 35, 16, PAL.brassGold, 'brass');
  g.box(2, 24, 31, 5, 35, 35, PAL.brassGold, 'brass');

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

  const lowerStdL = buildLowerPierHalfBay('std', options);
  const lowerStdR = cloneHandle(lowerStdL, `${entryId}_lower_std_r_tpl`, true);
  const lowerBastionL = buildLowerPierHalfBay('bastion', options);
  const lowerBastionR = cloneHandle(lowerBastionL, `${entryId}_lower_bastion_r_tpl`, true);
  const lowerPilasterL = buildLowerPierHalfBay('pilaster', options);
  const lowerPilasterR = cloneHandle(lowerPilasterL, `${entryId}_lower_pilaster_r_tpl`, true);

  const upperStd = buildUpperFlumeBay('std', options);
  const upperLantern = buildUpperFlumeBay('lantern', options);
  const upperSluice = buildUpperFlumeBay('sluice', options);
  const sluiceGate = buildSluiceGate(options);

  // 18 great-arch bays (36 x 8m half-bays: ox = -140, -132, ..., +140, spanning -144..+144 = 288m)
  const specs = [];
  const usedLower = new Set();
  const usedUpper = new Set();

  for (let i = 0; i < 18; i += 1) {
    const oxL = -140 + i * 16;
    const oxR = oxL + 8;

    const isBastion = i === 0 || i === 17 || i === 2 || i === 5 || i === 11 || i === 14;
    const isPilaster = !isBastion && (i % 2 === 1);
    const lTpl = isBastion ? lowerBastionL : isPilaster ? lowerPilasterL : lowerStdL;
    const rTpl = isBastion ? lowerBastionR : isPilaster ? lowerPilasterR : lowerStdR;
    const lTag = isBastion ? 'bastion' : isPilaster ? 'pilaster' : 'std';

    specs.push({
      name: `aqueduct_lower_${i}_l`,
      localOffset: [oxL, 0, 0],
      handle: usedLower.has(`${lTag}_l`) ? cloneHandle(lTpl, `${entryId}_lower_${i}_l`, false) : lTpl,
    });
    usedLower.add(`${lTag}_l`);
    specs.push({
      name: `aqueduct_lower_${i}_r`,
      localOffset: [oxR, 0, 0],
      handle: usedLower.has(`${lTag}_r`) ? cloneHandle(rTpl, `${entryId}_lower_${i}_r`, false) : rTpl,
    });
    usedLower.add(`${lTag}_r`);

    const isCenterL = i === 9;
    const isLanternBay = isBastion && !isCenterL;
    const uTplL = isCenterL ? upperSluice : isLanternBay ? upperLantern : upperStd;
    const uTagL = isCenterL ? 'sluice' : isLanternBay ? 'lantern' : 'std';
    specs.push({
      name: isCenterL ? `aqueduct_sluice_${i}_l` : `aqueduct_upper_${i}_l`,
      localOffset: [oxL, 14, 0],
      handle: usedUpper.has(uTagL) ? cloneHandle(uTplL, `${entryId}_upper_${i}_l`, false) : uTplL,
    });
    usedUpper.add(uTagL);

    specs.push({
      name: `aqueduct_upper_${i}_r`,
      localOffset: [oxR, 14, 0],
      handle: usedUpper.has('std') ? cloneHandle(upperStd, `${entryId}_upper_${i}_r`, false) : upperStd,
    });
    usedUpper.add('std');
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
    plinth,
    slopeBearing,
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
  plinth,
  slopeBearing,
  buildVisual,
  build,
});
