/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l15_inner_rampart_check_gatehouse.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L15
 * Inner Rampart Check Gatehouse and Blind-Arcade Curtain.
 *
 * Zone E / Tier 3, center (216, 78, 864), envelope 48m x 24m x 22m, peak 100m.
 * FULL_INTERIOR Tier 3 limestone ashlar & slate-roofed check gatehouse straddling the
 * ceremonial spine with MC-13 blind-arcade flanking curtains, dry storm culvert channel,
 * and wrought-iron kinetic portcullis (5.5m vertical winch actuator travel).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l15_inner_rampart_check_gatehouse';
export const entryId = id;
export const category = 'building';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'plaster',
  'timber',
  'tile',
  'iron',
  'brass',
]);

// Tier 3 Inner Rampart and Merchant Upper Terrace Palette
const PAL = Object.freeze({
  ashlarBase: 0x6f6c66,
  ashlarMain: 0x8b857a,
  ashlarLight: 0xb6ab98,
  mortarJoint: 0x5c5852,
  plasterMain: 0xdfd5c3,
  plasterLight: 0xebe3d3,
  timberDark: 0x543c29,
  timberMid: 0x6d5038,
  tileSlate: 0x455264,
  tileRidge: 0x7c4335,
  ironForged: 0x2a2f36,
  brassCrest: 0xc49c4e,
  flagStoneA: 0xa89f8e,
  flagStoneB: 0x8e8678,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -24.0, y: 0.0, z: -12.0 }),
  max: Object.freeze({ x: 24.0, y: 22.0, z: 12.0 }),
});

export const plinth = Object.freeze({
  enabled: true,
  kind: 'battered_stone_plinth',
  footprintM: Object.freeze({ w: 48.0, d: 24.0 }),
  heightM: 1.5,
  skirtDepthM: 2.5,
  material: 'ashlar',
});

export const slopeBearing = Object.freeze({
  mode: 'cut_and_plinth',
  maxGradeDeg: 22,
  footingSkirtM: 2.5,
  padPaddingM: 1.0,
  anchorY: 0.0,
});

export const megacity = Object.freeze({
  landmarkId: 'L15',
  zoneId: 'Zone E',
  tierId: 'Tier 3',
  centerCoordM: Object.freeze({ x: 216.0, y: 78.0, z: 864.0 }),
  envelopeM: Object.freeze({ w: 48.0, d: 24.0, h: 22.0 }),
  peakElevationYM: 100.0,
  interiorDepth: 'FULL_INTERIOR',
  kits: Object.freeze(['MC-14', 'MC-13']),
  complexPrototypeRefs: Object.freeze([]),
  viewpointAnchors: Object.freeze(['V4', 'V5']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  nameEn: 'Inner Rampart Check Gatehouse and Blind-Arcade Curtain',
  nameZh: '内城跨轴检查瓮城关楼',
  category,
  zoneId: megacity.zoneId,
  tierId: megacity.tierId,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, floorY: 0.00, ceilingHeightM: 3.75 }),
    Object.freeze({ floorId: 1, floorY: 4.00, ceilingHeightM: 3.75 }),
    Object.freeze({ floorId: 2, floorY: 8.00, ceilingHeightM: 3.75 }),
  ]),
  interiorDepth: megacity.interiorDepth,
  envelopeM: megacity.envelopeM,
  footprintM: Object.freeze({ w: 48.0, d: 24.0 }),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  kits: megacity.kits,
  complexPrototypeRefs: megacity.complexPrototypeRefs,
  hasStaticWaterVoxels: false,
  plinth,
  slopeBearing,
  materialProfile: Object.freeze({
    base: 'ashlar',
    baseHexRange: Object.freeze(['0x6f6c66', '0xb6ab98']),
    walls: 'plaster',
    wallsHexRange: Object.freeze(['0xdfd5c3', '0xebe3d3']),
    trim: 'timber',
    roof: 'tile',
    roofHexRange: Object.freeze(['0x7c4335', '0x455264']),
    hardware: Object.freeze(['forged_metal', 'iron', 'brass']),
  }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_inner_gate_storm_culvert',
    closedShell: true,
    initialMass: 0,
    capacityL: 18000,
    spillRimY: 0.75,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'upper_terrace_drain_in',
        kind: 'inlet',
        localPos: Object.freeze({ x: -6.0, y: 0.5, z: 11.5 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: 'culvert_grate_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -6.0, y: 0.75, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.3,
      }),
      Object.freeze({
        id: 'tier2_cascade_out',
        kind: 'outlet',
        localPos: Object.freeze({ x: -6.0, y: 0.35, z: -11.5 }),
        normal: Object.freeze({ x: 0, y: 0, z: -1 }),
        radiusM: 0.35,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([]);
export const hydroRotors = Object.freeze([]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_inner_gate_portcullis',
    node: 'kp_inner_gate_portcullis',
    mode: 'actuator',
    driveMode: 'winch_actuator',
    axis: Object.freeze([0, 1, 0]),
    travelM: 5.5,
    pivot: Object.freeze({ x: 0.0, y: 0.5, z: 0.0 }),
    description: 'Inner rampart wrought-iron check portcullis raised and lowered from the winch gallery.',
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_gate_south_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 11.6 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 10.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 11.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_gate_north_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -11.6 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -10.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -11.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_portcullis_winch_control',
    part: 'kp_inner_gate_portcullis',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 8.5, z: 1.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 8.5, z: 0.4 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 8.5, z: 2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_east_customs_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 12.6, y: 0.0, z: 0.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 14.0, y: 0.0, z: 0.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 12.2, y: 0.0, z: 0.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_garrison_mezz_rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -14.0, y: 4.5, z: -3.6 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -14.0, y: 4.5, z: -5.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -14.0, y: 4.5, z: -3.4 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_storm_culvert_grate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -4.6, y: 0.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 0.75, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.2, y: 0.0, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'gate_south_door', kind: 'door', socket: 'sock_gate_south_door', at: Object.freeze([0.0, 0.0, 10.0]) }),
    Object.freeze({ id: 'gate_north_door', kind: 'door', socket: 'sock_gate_north_door', at: Object.freeze([0.0, 0.0, -10.0]) }),
    Object.freeze({ id: 'portcullis_winch_control', kind: 'control', socket: 'sock_portcullis_winch_control', node: 'kp_inner_gate_portcullis', at: Object.freeze([0.0, 8.5, 0.0]) }),
    Object.freeze({ id: 'east_customs_counter', kind: 'counter', socket: 'sock_east_customs_counter', at: Object.freeze([14.0, 0.0, 0.0]) }),
    Object.freeze({ id: 'garrison_mezz_rest', kind: 'rest', socket: 'sock_garrison_mezz_rest', at: Object.freeze([-14.0, 4.5, -5.0]) }),
    Object.freeze({ id: 'storm_culvert_grate', kind: 'water', socket: 'sock_storm_culvert_grate', at: Object.freeze([-6.0, 0.75, 0.0]) }),
  ]),
});

export const roomKit = {
  slots: [
    {
      id: 'plan',
      kind: 'plan',
      at: [0, 0, 0],
      yaw: 0,
      sizeM: [48, 22, 24],
      options: ['l15_gatehouse_plan'],
    },
    {
      id: 'stair_guard_mezz',
      kind: 'stair',
      at: [-14, 0, 0],
      yaw: 0,
      sizeM: [4, 5, 12],
      options: ['stair_gate_lower'],
    },
    {
      id: 'stair_mezz_winch',
      kind: 'stair',
      at: [-14, 4.5, 0],
      yaw: 0,
      sizeM: [4, 4.5, 10],
      options: ['stair_gate_upper'],
    },
    {
      id: 'door_gate_south',
      kind: 'door',
      at: [0, 0, 10],
      yaw: 0,
      sizeM: [4.0, 3.8, 0.8],
      options: ['door_rampart_arch'],
    },
    {
      id: 'door_gate_north',
      kind: 'door',
      at: [0, 0, -10],
      yaw: 0,
      sizeM: [4.0, 3.8, 0.8],
      options: ['door_rampart_arch'],
    },
    {
      id: 'win_winch_south',
      kind: 'window',
      at: [0, 9.5, 6],
      yaw: 0,
      sizeM: [2.4, 2.0, 0.8],
      options: ['win_barbican_grille'],
    },
    {
      id: 'win_winch_north',
      kind: 'window',
      at: [0, 9.5, -6],
      yaw: 0,
      sizeM: [2.4, 2.0, 0.8],
      options: ['win_barbican_grille'],
    },
  ],
  variants: [
    {
      id: 'l15_gatehouse_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'gate_passage_court', floorId: 0, floorY: 0, ceiling: 4.0, kind: 'gate', x: 0, z: 0, hx: 5, hz: 10 },
        { roomId: 'west_guardroom', floorId: 0, floorY: 0, ceiling: 4.0, kind: 'guardroom', x: -14, z: 0, hx: 7, hz: 8 },
        { roomId: 'east_customs_office', floorId: 0, floorY: 0, ceiling: 4.0, kind: 'office', x: 14, z: 0, hx: 7, hz: 8 },
        { roomId: 'west_garrison_mezzanine', floorId: 1, floorY: 4.5, ceiling: 3.5, kind: 'barracks', x: -14, z: 0, hx: 7, hz: 8 },
        { roomId: 'portcullis_winch_gallery', floorId: 2, floorY: 8.5, ceiling: 4.0, kind: 'winch_room', x: 0, z: 0, hx: 18, hz: 6 },
      ],
      connectors: [
        { id: 'conn_gate_west', kind: 'doorway', from: 'gate_passage_court', to: 'west_guardroom', points: [[-4, 0, 0], [-8, 0, 0]] },
        { id: 'conn_gate_east', kind: 'doorway', from: 'gate_passage_court', to: 'east_customs_office', points: [[4, 0, 0], [8, 0, 0]] },
        { id: 'stair_guard_mezz', kind: 'stair', from: 'west_guardroom', to: 'west_garrison_mezzanine' },
        { id: 'stair_mezz_winch', kind: 'stair', from: 'west_garrison_mezzanine', to: 'portcullis_winch_gallery' },
      ],
      targets: [
        { id: 't_gate_check', kind: 'checkpoint', at: [0, 0, 0] },
        { id: 't_west_guard', kind: 'guard', at: [-14, 0, 5] },
        { id: 't_east_customs', kind: 'inspect', at: [14, 0, 0] },
        { id: 't_west_mezz', kind: 'rest', at: [-14, 4.5, -5] },
        { id: 't_winch_capstan', kind: 'operate', at: [0, 8.5, 0] },
      ],
      parts: [
        { id: 'door_gate_south', roomId: 'gate_passage_court' },
        { id: 'door_gate_north', roomId: 'gate_passage_court' },
        { id: 'win_winch_south', roomId: 'portcullis_winch_gallery' },
        { id: 'win_winch_north', roomId: 'portcullis_winch_gallery' },
      ],
    },
    { id: 'stair_gate_lower', kind: 'stair', widthM: 1.8, points: [[0, 0, -4], [0, 4.5, 4]] },
    { id: 'stair_gate_upper', kind: 'stair', widthM: 1.8, points: [[0, 0, 3], [0, 4.0, -3]] },
    { id: 'door_rampart_arch', kind: 'door', frame: 'ashlar_arch', sizeM: [3.8, 3.6, 0.6] },
    { id: 'win_barbican_grille', kind: 'window', frame: 'ashlar_lancet', sizeM: [2.2, 1.8, 0.6], infill: 'bars', material: 'iron' },
  ],
};

function makePainters() {
  return {
    ashlarBaseXY: paint('ashlar', PAL.ashlarBase, { plane: 'xy', courseH: 14, blockW: 28, mortar: false, variance: 0.03 }),
    ashlarMainXY: paint('ashlar', PAL.ashlarMain, { plane: 'xy', courseH: 14, blockW: 28, mortar: false, variance: 0.03 }),
    ashlarLightXY: paint('ashlar', PAL.ashlarLight, { plane: 'xy', courseH: 12, blockW: 26, mortar: false, variance: 0.025 }),
    ashlarBaseZY: paint('ashlar', PAL.ashlarBase, { plane: 'zy', courseH: 14, blockW: 28, mortar: false, variance: 0.03 }),
    ashlarMainZY: paint('ashlar', PAL.ashlarMain, { plane: 'zy', courseH: 14, blockW: 28, mortar: false, variance: 0.03 }),
    ashlarLightZY: paint('ashlar', PAL.ashlarLight, { plane: 'zy', courseH: 12, blockW: 26, mortar: false, variance: 0.025 }),
    deckFlagXZ: paint('ashlar', PAL.flagStoneA, { plane: 'xz', blockW: 22, blockD: 22, mortar: false, variance: 0.035 }),
    deckCurbXZ: paint('ashlar', PAL.flagStoneB, { plane: 'xz', blockW: 16, blockD: 16, mortar: false, variance: 0.025 }),
    plasterMain: paint('plaster', PAL.plasterMain, { plane: 'xy', variance: 0.02 }),
    plasterLight: paint('plaster', PAL.plasterLight, { plane: 'xy', variance: 0.02 }),
    timberDark: paint('timber', PAL.timberDark, { plane: 'xy', plankW: 10, plankLen: 48 }),
    timberMid: paint('timber', PAL.timberMid, { plane: 'xy', plankW: 10, plankLen: 48 }),
    tileSlate: paint('tile', PAL.tileSlate, { plane: 'xz', courseH: 10, blockW: 16, mortar: false, variance: 0.03 }),
    tileRidge: paint('tile', PAL.tileRidge, { plane: 'xz', courseH: 10, blockW: 16, mortar: false, variance: 0.025 }),
    ironForged: PAL.ironForged,
    brassCrest: PAL.brassCrest,
  };
}

function cloneHandle(srcHandle, newAssetId, mirrorX = false, mirrorZ = false) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const flipWinding = (mirrorX ? 1 : 0) ^ (mirrorZ ? 1 : 0);
  const buffers = [];
  const children = [];
  for (const buf of srcBuffers) {
    const mutate = mirrorX || mirrorZ;
    const positions = mutate ? new Float32Array(buf.positions) : buf.positions;
    const normals = mutate ? new Float32Array(buf.normals) : buf.normals;
    const colors = buf.colors;
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = flipWinding ? new IndexCtor(buf.indices) : buf.indices;
    if (mutate) {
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
      if (flipWinding && indices && indices.length) {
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
  const partBounds = {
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
    bounds: partBounds,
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
    bounds: partBounds,
    stats: srcHandle.stats,
    get disposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

/**
 * Central Gatehouse FRONT (+Z) SW Quadrant Lower (8m x 12m x 6m = 128 x 192 x 96).
 */
function buildGateFrontQuadLower(P, options) {
  const g = new VoxelCraftGrid(128, 192, 96, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Battered dark basalt plinth + main wall pier
  g.box(0, 0, 0, 63, 24, 95, P.ashlarBaseXY, 'ashlar');
  g.box(0, 25, 0, 63, 191, 91, P.ashlarMainXY, 'ashlar');
  g.box(64, 0, 0, 127, 5, 95, P.deckFlagXZ, 'ashlar');

  // Dry storm culvert channel under threshold + iron grate
  g.clearBox(24, 3, 0, 40, 11, 95);
  for (let z = 12; z < 88; z += 24) {
    g.box(24, 11, z, 40, 12, z + 3, P.ironForged, 'iron');
  }

  // Semicircular gate arch (center x = 127, springY = 58, r = 64)
  for (let x = 64; x <= 127; x += 2) {
    const dx = 127 - x;
    const ay = 58 + Math.ceil(Math.sqrt(Math.max(0, 64 * 64 - dx * dx)));
    if (ay <= 135) g.box(x, ay, 0, Math.min(127, x + 1), 135, 91, P.ashlarMainXY, 'ashlar');
  }

  // Portcullis drop slot at z = 0..7
  g.clearBox(62, 6, 0, 127, 148, 7);

  // Winch gallery with contrasting pale cream projecting facade
  g.box(0, 136, 0, 127, 141, 95, P.timberDark, 'timber');
  g.box(0, 142, 74, 127, 191, 95, P.plasterMain, 'plaster');
  g.clearBox(98, 152, 74, 127, 180, 95);
  // Subtle recessed lancet slit on cream wall pier
  g.clearBox(46, 154, 88, 52, 178, 95);
  g.box(46, 154, 84, 52, 178, 87, P.ironForged, 'iron');

  // Front projecting stone stepped pier + heraldic brass crest above arch
  const frontStamp = wallFrame(g, 'front', 86);
  steppedPier(frontStamp, { center: 50, base: 4, spring: 60, half: 6, stone: PAL.ashlarMain, trim: PAL.ashlarLight });
  g.box(108, 126, 90, 127, 140, 95, P.brassCrest, 'brass');
  g.box(0, 134, 92, 127, 138, 95, P.ashlarLightXY, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_gate_front_quad_lower`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Central Gatehouse REAR (-Z) NW Quadrant Lower (8m x 12m x 6m = 128 x 192 x 96).
 * Distinct from FRONT: features cantilevered timber hoarding gallery, knee braces, and rear arched bay.
 */
function buildGateRearQuadLower(P, options) {
  const g = new VoxelCraftGrid(128, 192, 96, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  g.box(0, 0, 0, 63, 24, 95, P.ashlarBaseXY, 'ashlar');
  g.box(0, 25, 4, 63, 191, 95, P.ashlarMainXY, 'ashlar');
  g.box(64, 0, 0, 127, 5, 95, P.deckFlagXZ, 'ashlar');

  // Rear passage arch (slightly taller sally framing)
  for (let x = 64; x <= 127; x += 2) {
    const dx = 127 - x;
    const ay = 62 + Math.ceil(Math.sqrt(Math.max(0, 60 * 60 - dx * dx)));
    if (ay <= 135) g.box(x, ay, 4, Math.min(127, x + 1), 135, 95, P.ashlarMainXY, 'ashlar');
  }

  // Distinct REAR timber hoarding gallery cantilevered on -Z (z = 0..18, y = 138..188)
  g.box(0, 136, 0, 127, 141, 95, P.timberDark, 'timber');
  g.box(0, 142, 0, 127, 186, 16, P.timberMid, 'timber');
  g.box(0, 187, 0, 127, 191, 20, P.tileRidge, 'tile');
  // Timber knee braces supporting hoarding from below
  for (const bx of [16, 48, 84, 112]) {
    g.box(bx, 118, 4, bx + 5, 136, 14, P.timberDark, 'timber');
    g.box(bx, 128, 0, bx + 5, 136, 10, P.timberDark, 'timber');
  }
  // Open shuttered lookout slots in rear hoarding
  for (const wx of [28, 68, 104]) {
    g.clearBox(wx, 154, 0, wx + 12, 174, 8);
  }
  // Rear stone buttress framing the passage
  g.box(46, 25, 0, 60, 118, 10, P.ashlarBaseXY, 'ashlar');
  g.box(44, 0, 0, 62, 24, 12, P.ashlarBaseXY, 'ashlar');

  return buildCraftAssetHandle(`${id}_gate_rear_quad_lower`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Central Gatehouse SW Quadrant Upper: Battlements, Slate Turret & Bronze Brazier (8m x 10m x 6m).
 * Placed at y = 12m, peaks at y = 22.0m.
 */
function buildGateCenterQuadUpper(P, options) {
  const g = new VoxelCraftGrid(128, 160, 96, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Staggered flagstone fighting deck (plane: 'xz')
  g.box(0, 0, 0, 127, 16, 95, P.deckFlagXZ, 'ashlar');
  // Parapet return & crenellated merlons
  g.box(56, 17, 78, 127, 28, 95, P.ashlarLightXY, 'ashlar');
  for (let x = 60; x < 120; x += 26) {
    g.box(x, 29, 78, x + 15, 44, 95, P.ashlarLightXY, 'ashlar');
  }
  // Bronze brazier on gatehouse fighting deck
  g.box(96, 17, 42, 108, 22, 54, P.ironForged, 'iron');
  g.box(94, 23, 40, 110, 29, 56, P.brassCrest, 'brass');

  // Corner watch turret (x = 0..56, z = 32..95) rising to y = 159 (world 22.0m)
  g.box(0, 0, 32, 56, 86, 95, P.plasterLight, 'plaster');
  g.clearBox(14, 12, 46, 42, 78, 82);
  g.clearBox(25, 38, 82, 31, 66, 95);
  g.box(0, 86, 28, 58, 93, 95, P.timberDark, 'timber');
  for (let s = 0; s < 30; s += 2) {
    const y0 = 94 + s * 2;
    const y1 = Math.min(156, y0 + 3);
    const ins = Math.min(24, s);
    if (ins <= 56 - ins && 32 + ins <= 95 - ins) {
      g.box(ins, y0, 32 + ins, 56 - ins, y1, 95 - ins, P.tileSlate, 'tile');
    }
  }
  g.box(26, 150, 62, 30, 159, 66, P.brassCrest, 'brass');

  return buildCraftAssetHandle(`${id}_gate_center_quad_upper`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Central Gatehouse Winch-House Roof Lantern (covers the middle opening cleanly with hipped slate roof).
 * Size: 16m x 3m x 12m -> built as 8m x 3m x 6m quadrant (128 x 48 x 96).
 */
function buildCenterRoofLanternQuad(P, options) {
  const g = new VoxelCraftGrid(128, 48, 96, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  // Staggered flagstone base deck closing the winch gallery opening cleanly
  g.box(0, 0, 0, 127, 8, 95, P.deckFlagXZ, 'ashlar');
  // Timber lantern frame with recessed louver slot
  g.box(48, 9, 0, 127, 22, 64, P.timberDark, 'timber');
  g.clearBox(68, 12, 0, 127, 19, 52);
  // Sloped tile ridge roof
  for (let dy = 0; dy <= 16; dy += 4) {
    const ins = dy * 2;
    g.box(44 + ins, 23 + dy, 0, 127, Math.min(40, 26 + dy), Math.max(8, 68 - ins), P.tileSlate, 'tile');
  }
  g.box(108, 39, 0, 127, 43, 12, P.tileRidge, 'tile');
  return buildCraftAssetHandle(`${id}_center_lantern_quad`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Flanking FRONT (+Z) Curtain Bay Lower (16m x 12m x 12m -> 256 x 192 x 192 at half-wing scale?
 * Keep compact: 8m W x 12m H x 6m D = 128 x 192 x 96).
 */
function buildCurtainFrontLower(P, options) {
  const g = new VoxelCraftGrid(128, 192, 96, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Battered dark plinth + main ashlar wall body (orthogonal XY courses, NO barcode stripes)
  g.box(0, 0, 0, 127, 24, 95, P.ashlarBaseXY, 'ashlar');
  g.box(0, 25, 0, 127, 181, 89, P.ashlarMainXY, 'ashlar');
  // Mid-wall stringcourse & upper corbelled cornice
  g.box(0, 96, 86, 127, 103, 93, P.ashlarLightXY, 'ashlar');
  g.box(0, 182, 0, 127, 191, 95, P.ashlarLightXY, 'ashlar');

  // Stepped masonry buttress pier between bays
  g.box(0, 25, 86, 18, 181, 95, P.ashlarBaseXY, 'ashlar');
  g.box(0, 0, 88, 22, 24, 95, P.ashlarBaseXY, 'ashlar');

  // Recessed MC-13 blind-arcade arch bay with arrow slit
  g.clearBox(36, 26, 78, 92, 94, 89);
  g.clearBox(60, 118, 76, 68, 162, 89);
  g.box(60, 118, 72, 68, 162, 75, P.ironForged, 'iron');

  // Crisp arch ring above recessed bay
  const frontStamp = wallFrame(g, 'front', 86);
  archRing(frontStamp, {
    center: 64,
    spring: 96,
    radius: 30,
    thickness: 5,
    depth: 3,
    stone: PAL.ashlarMain,
    joint: PAL.mortarJoint,
    key: PAL.ashlarLight,
  });

  return buildCraftAssetHandle(`${id}_curtain_front_lower`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Flanking REAR (-Z) Curtain Bay Lower (8m W x 12m H x 6m D = 128 x 192 x 96).
 * Distinct from FRONT: features recessed rear guard-walk arcade, timber gallery overhang, and stone stairs!
 */
function buildCurtainRearLower(P, options) {
  const g = new VoxelCraftGrid(128, 192, 96, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  g.box(0, 0, 0, 127, 24, 95, P.ashlarBaseXY, 'ashlar');
  g.box(0, 25, 8, 127, 181, 95, P.ashlarMainXY, 'ashlar');
  g.box(0, 182, 0, 127, 191, 95, P.ashlarLightXY, 'ashlar');

  // Lower recessed guard-walk arcade bays on rear face
  g.clearBox(24, 24, 8, 104, 88, 28);
  // Timber guard-walk balcony beam & railing above arcade
  g.box(0, 92, 0, 127, 100, 20, P.timberDark, 'timber');
  g.box(0, 101, 0, 127, 118, 4, P.timberMid, 'timber');
  // Exterior rear stone wall-walk stairs ascending across the bay
  for (let i = 0; i < 6; i += 1) {
    const sx0 = 10 + i * 18;
    const sy1 = 28 + i * 14;
    g.box(sx0, 24, 2, sx0 + 20, sy1, 20, P.ashlarLightXY, 'ashlar');
  }
  // Upper rear buttresses supporting parapet cornice
  g.box(0, 100, 0, 18, 181, 14, P.ashlarBaseXY, 'ashlar');
  g.box(108, 100, 0, 127, 181, 14, P.ashlarBaseXY, 'ashlar');

  return buildCraftAssetHandle(`${id}_curtain_rear_lower`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Flanking OUTER END-CAP (+X / -X) 3D Relief Wall (2m W x 12m H x 24m D = 32 x 192 x 384).
 * Completely replaces the flat horizontal barcode striping on SIDE (+X / -X)!
 */
function buildRampartSideEndWall(P, options) {
  const g = new VoxelCraftGrid(32, 192, 384, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Solid end-cap core with orthogonal ZY ashlar courses (NO barcode stripes!)
  g.box(0, 0, 0, 20, 26, 383, P.ashlarBaseZY, 'ashlar');
  g.box(0, 27, 0, 16, 179, 383, P.ashlarMainZY, 'ashlar');
  // Projecting horizontal stringcourses & cornice along Z
  g.box(16, 24, 0, 24, 30, 383, P.ashlarLightZY, 'ashlar');
  g.box(16, 98, 0, 24, 106, 383, P.ashlarLightZY, 'ashlar');
  g.box(16, 178, 0, 26, 191, 383, P.ashlarLightZY, 'ashlar');

  // 4 Stepped 3D stone buttresses across the 24m flank depth
  for (const bz of [16, 128, 256, 368]) {
    const z0 = Math.max(0, bz - 14);
    const z1 = Math.min(383, bz + 14);
    g.box(16, 0, z0, 31, 32, z1, P.ashlarBaseZY, 'ashlar');
    g.box(16, 33, z0 + 2, 28, 112, z1 - 2, P.ashlarBaseZY, 'ashlar');
    g.box(16, 113, z0 + 4, 24, 178, z1 - 4, P.ashlarMainZY, 'ashlar');
    // Sloped weathered cap on buttress
    g.box(16, 179, z0 + 2, 25, 184, z1 - 2, P.ashlarLightZY, 'ashlar');
  }

  // 3 Recessed arrow-slit embrasure bays between the buttresses
  for (const ez of [72, 192, 312]) {
    g.clearBox(10, 114, ez - 10, 20, 164, ez + 10);
    g.box(12, 114, ez - 3, 18, 164, ez + 3, P.ironForged, 'iron');
    // Dressed stone frame around embrasure
    g.box(16, 108, ez - 14, 22, 114, ez + 14, P.ashlarLightZY, 'ashlar');
    g.box(16, 164, ez - 14, 22, 170, ez + 14, P.ashlarLightZY, 'ashlar');
    // Lower blind arcade recess
    g.clearBox(10, 36, ez - 22, 20, 86, ez + 22);
  }

  return buildCraftAssetHandle(`${id}_rampart_side_end_wall`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Flanking Curtain Upper Battlement Walk (8m W x 4m H x 12m D = 128 x 64 x 192), y = 12..16m.
 * Staggered XZ flagstone paving + crenellated outer parapet & return walls.
 */
function buildCurtainUpperDeck(P, options) {
  const g = new VoxelCraftGrid(128, 64, 192, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Staggered flagstone top deck (plane: 'xz' — zero longitudinal stripes or 45-deg chevrons!)
  g.box(0, 0, 0, 127, 10, 191, P.deckFlagXZ, 'ashlar');
  // Subtle raised central stone curb walkway along rampart
  g.box(0, 11, 80, 127, 12, 112, P.deckCurbXZ, 'ashlar');
  // Outer parapet wall & crenellated merlons on +Z
  g.box(0, 11, 172, 127, 32, 191, P.ashlarMainXY, 'ashlar');
  for (let x = 8; x < 120; x += 28) {
    g.box(x, 33, 172, x + 16, 52, 191, P.ashlarLightXY, 'ashlar');
  }
  // Inner low parapet wall on -Z? Leave open towards center so it connects seamlessly to rear half.

  return buildCraftAssetHandle(`${id}_curtain_upper_deck`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Kinetic wrought-iron portcullis grate (8m W x 6m H x 0.5m D = 128 x 96 x 8).
 */
function buildPortcullisGrate(P, options) {
  const g = new VoxelCraftGrid(128, 96, 8, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  for (let x = 8; x <= 120; x += 16) {
    g.box(x, 6, 2, x + 3, 94, 5, P.ironForged, 'iron');
    g.box(x + 1, 0, 3, x + 2, 5, 4, P.ironForged, 'iron');
  }
  for (const y of [16, 40, 64, 88]) {
    g.box(0, y, 1, 127, y + 4, 6, P.ironForged, 'iron');
  }
  for (const bx of [32, 96]) {
    g.box(bx - 3, 86, 1, bx + 3, 95, 6, P.brassCrest, 'brass');
  }

  return buildCraftAssetHandle(`${id}_kp_inner_gate_portcullis`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function computeAssembledBounds(parts) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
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

  const gateFrontSW = buildGateFrontQuadLower(P, options);
  const gateRearNW = buildGateRearQuadLower(P, options);
  const gateUpSW = buildGateCenterQuadUpper(P, options);
  const lanternSW = buildCenterRoofLanternQuad(P, options);
  const curtFrontSW = buildCurtainFrontLower(P, options);
  const curtRearNW = buildCurtainRearLower(P, options);
  const curtUpS = buildCurtainUpperDeck(P, options);
  const sideEndE = buildRampartSideEndWall(P, options);
  const portcullis = buildPortcullisGrate(P, options);

  const specs = [
    // Central Gatehouse Lower: DISTINCT FRONT (+Z) vs REAR (-Z)
    { name: 'gate_front_sw', localOffset: [-4, 0, 9], handle: gateFrontSW },
    { name: 'gate_front_se', localOffset: [4, 0, 9], handle: cloneHandle(gateFrontSW, `${id}_gf_se`, true, false) },
    { name: 'gate_front_sw_i', localOffset: [-4, 0, 3], handle: cloneHandle(gateFrontSW, `${id}_gf_swi`, false, false) },
    { name: 'gate_front_se_i', localOffset: [4, 0, 3], handle: cloneHandle(gateFrontSW, `${id}_gf_sei`, true, false) },

    { name: 'gate_rear_nw', localOffset: [-4, 0, -9], handle: gateRearNW },
    { name: 'gate_rear_ne', localOffset: [4, 0, -9], handle: cloneHandle(gateRearNW, `${id}_gr_ne`, true, false) },
    { name: 'gate_rear_nw_i', localOffset: [-4, 0, -3], handle: cloneHandle(gateRearNW, `${id}_gr_nwi`, false, false) },
    { name: 'gate_rear_ne_i', localOffset: [4, 0, -3], handle: cloneHandle(gateRearNW, `${id}_gr_nei`, true, false) },

    // Central Gatehouse Upper: 4 turrets + crenellated deck + bronze braziers
    { name: 'gate_up_sw', localOffset: [-4, 12, 9], handle: gateUpSW },
    { name: 'gate_up_se', localOffset: [4, 12, 9], handle: cloneHandle(gateUpSW, `${id}_gu_se`, true, false) },
    { name: 'gate_up_nw', localOffset: [-4, 12, -9], handle: cloneHandle(gateUpSW, `${id}_gu_nw`, false, true) },
    { name: 'gate_up_ne', localOffset: [4, 12, -9], handle: cloneHandle(gateUpSW, `${id}_gu_ne`, true, true) },

    // Central Winch-House Roof Lantern closing the center deck opening cleanly
    { name: 'center_lantern_sw', localOffset: [-4, 12, 3], handle: lanternSW },
    { name: 'center_lantern_se', localOffset: [4, 12, 3], handle: cloneHandle(lanternSW, `${id}_cl_se`, true, false) },
    { name: 'center_lantern_nw', localOffset: [-4, 12, -3], handle: cloneHandle(lanternSW, `${id}_cl_nw`, false, true) },
    { name: 'center_lantern_ne', localOffset: [4, 12, -3], handle: cloneHandle(lanternSW, `${id}_cl_ne`, true, true) },

    // Kinetic Portcullis at gate center
    { name: 'kp_inner_gate_portcullis', localOffset: [0, 0.5, 0], handle: portcullis, isKinetic: true },

    // 3D Stepped Buttressed Side End-Walls (+X and -X) replacing flat barcode stripes
    { name: 'side_end_east', localOffset: [23.5, 0, 0], handle: sideEndE },
    { name: 'side_end_west', localOffset: [-23.5, 0, 0], handle: cloneHandle(sideEndE, `${id}_side_w`, true, false) },
  ];

  // Flanking Curtain Bays: DISTINCT FRONT (+Z) blind arcade vs REAR (-Z) guard-walk arcade & stairs
  for (const cx of [-20, -12, 12, 20]) {
    const mx = cx > 0;
    specs.push({
      name: `curt_front_${cx}`,
      localOffset: [cx, 0, 9],
      handle: cx === -20 ? curtFrontSW : cloneHandle(curtFrontSW, `${id}_cf_${cx}`, mx, false),
    });
    specs.push({
      name: `curt_rear_${cx}`,
      localOffset: [cx, 0, -9],
      handle: cx === -20 ? curtRearNW : cloneHandle(curtRearNW, `${id}_cr_${cx}`, mx, false),
    });
    // Interior filler strip keeping mass continuous between front and rear facades
    specs.push({
      name: `curt_mid_s_${cx}`,
      localOffset: [cx, 0, 3],
      handle: cloneHandle(curtFrontSW, `${id}_cms_${cx}`, mx, false),
    });
    specs.push({
      name: `curt_mid_n_${cx}`,
      localOffset: [cx, 0, -3],
      handle: cloneHandle(curtRearNW, `${id}_cmn_${cx}`, mx, false),
    });
    // Upper flagstone decks (plane: 'xz') + outer crenellated parapets
    specs.push({
      name: `curt_up_s_${cx}`,
      localOffset: [cx, 12, 6],
      handle: cx === -20 ? curtUpS : cloneHandle(curtUpS, `${id}_cus_${cx}`, mx, false),
    });
    specs.push({
      name: `curt_up_n_${cx}`,
      localOffset: [cx, 12, -6],
      handle: cloneHandle(curtUpS, `${id}_cun_${cx}`, mx, true),
    });
  }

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
    position: { x: s.localOffset[0], y: s.localOffset[1], z: s.localOffset[2] },
    localOffset: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || [],
    children: s.handle.object3D.children || [],
  }));

  const assembledBounds = computeAssembledBounds(parts);
  let vertexCount = 0;
  let triangleCount = 0;
  let solidVoxels = 0;
  for (const p of parts) {
    vertexCount += p.stats?.vertexCount || 0;
    triangleCount += p.stats?.triangleCount || 0;
    solidVoxels += p.stats?.solidVoxels || 0;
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
    name: id,
    assetId: id,
    bounds: assembledBounds,
    buffers: [],
    children,
    userData: {
      assetId: id,
      landmarkId: megacity.landmarkId,
      voxelSizeMeters: VS,
      buildingMeta,
      megacity,
      interiorMeta,
      plinth,
      slopeBearing,
    },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    id,
    entryId,
    assetId: id,
    category,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: assembledBounds,
    stats: Object.freeze({
      vertexCount,
      triangleCount,
      solidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
    buildingMeta,
    megacity,
    plinth,
    slopeBearing,
    roomKit,
    fluidContainers,
    fluidSources,
    hydroRotors,
    kineticParts,
    interactionSockets,
    atomicSpec,
    interiorMeta,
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
export default buildVisual;

export const entry = Object.freeze({
  id,
  entryId,
  category,
  bounds,
  buildingMeta,
  plinth,
  slopeBearing,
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
