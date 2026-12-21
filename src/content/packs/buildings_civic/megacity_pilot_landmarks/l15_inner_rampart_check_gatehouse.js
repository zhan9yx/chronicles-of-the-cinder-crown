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
  ashlarBase: 0xb0a38e,
  ashlarMain: 0xbcb09a,
  ashlarLight: 0xc8bba4,
  mortarJoint: 0x8d8270,
  plasterMain: 0xdfd5c3,
  plasterLight: 0xebe3d3,
  timberDark: 0x5c4430,
  timberMid: 0x73563d,
  tileSlate: 0x5b6472,
  tileRidge: 0x964b3a,
  ironForged: 0x2e333a,
  brassCrest: 0xc49c4e,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -24.0, y: 0.0, z: -12.0 }),
  max: Object.freeze({ x: 24.0, y: 22.0, z: 12.0 }),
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
  floors: Object.freeze([Object.freeze({ floorId: 0, floorY: 0.00, ceilingHeightM: 3.75 }), Object.freeze({ floorId: 1, floorY: 4.00, ceilingHeightM: 3.75 }), Object.freeze({ floorId: 2, floorY: 8.00, ceilingHeightM: 3.75 })]),
  interiorDepth: megacity.interiorDepth,
  envelopeM: megacity.envelopeM,
  footprintM: Object.freeze({ w: 48.0, d: 24.0 }),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  kits: megacity.kits,
  complexPrototypeRefs: megacity.complexPrototypeRefs,
  hasStaticWaterVoxels: false,
  materialProfile: Object.freeze({
    base: 'ashlar',
    baseHexRange: Object.freeze(['0xb0a38e', '0xc8bba4']),
    walls: 'plaster',
    wallsHexRange: Object.freeze(['0xdfd5c3', '0xebe3d3']),
    trim: 'timber',
    roof: 'tile',
    roofHexRange: Object.freeze(['0x964b3a', '0x5b6472']),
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
        {
          roomId: 'gate_passage_court',
          floorId: 0,
          floorY: 0,
          ceiling: 4.0,
          kind: 'gate',
          x: 0,
          z: 0,
          hx: 5,
          hz: 10,
        },
        {
          roomId: 'west_guardroom',
          floorId: 0,
          floorY: 0,
          ceiling: 4.0,
          kind: 'guardroom',
          x: -14,
          z: 0,
          hx: 7,
          hz: 8,
        },
        {
          roomId: 'east_customs_office',
          floorId: 0,
          floorY: 0,
          ceiling: 4.0,
          kind: 'office',
          x: 14,
          z: 0,
          hx: 7,
          hz: 8,
        },
        {
          roomId: 'west_garrison_mezzanine',
          floorId: 1,
          floorY: 4.5,
          ceiling: 3.5,
          kind: 'barracks',
          x: -14,
          z: 0,
          hx: 7,
          hz: 8,
        },
        {
          roomId: 'portcullis_winch_gallery',
          floorId: 2,
          floorY: 8.5,
          ceiling: 4.0,
          kind: 'winch_room',
          x: 0,
          z: 0,
          hx: 18,
          hz: 6,
        },
      ],
      connectors: [
        {
          id: 'conn_gate_west',
          kind: 'doorway',
          from: 'gate_passage_court',
          to: 'west_guardroom',
          points: [
            [-4, 0, 0],
            [-8, 0, 0],
          ],
        },
        {
          id: 'conn_gate_east',
          kind: 'doorway',
          from: 'gate_passage_court',
          to: 'east_customs_office',
          points: [
            [4, 0, 0],
            [8, 0, 0],
          ],
        },
        {
          id: 'stair_guard_mezz',
          kind: 'stair',
          from: 'west_guardroom',
          to: 'west_garrison_mezzanine',
        },
        {
          id: 'stair_mezz_winch',
          kind: 'stair',
          from: 'west_garrison_mezzanine',
          to: 'portcullis_winch_gallery',
        },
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
    {
      id: 'stair_gate_lower',
      kind: 'stair',
      widthM: 1.8,
      points: [
        [0, 0, -4],
        [0, 4.5, 4],
      ],
    },
    {
      id: 'stair_gate_upper',
      kind: 'stair',
      widthM: 1.8,
      points: [
        [0, 0, 3],
        [0, 4.0, -3],
      ],
    },
    {
      id: 'door_rampart_arch',
      kind: 'door',
      frame: 'ashlar_arch',
      sizeM: [3.8, 3.6, 0.6],
    },
    {
      id: 'win_barbican_grille',
      kind: 'window',
      frame: 'ashlar_lancet',
      sizeM: [2.2, 1.8, 0.6],
      infill: 'bars',
      material: 'iron',
    },
  ],
};

function makePainters() {
  return {
    ashlarBase: paint('ashlar', PAL.ashlarBase),
    ashlarMain: paint('ashlar', PAL.ashlarMain),
    ashlarLight: paint('ashlar', PAL.ashlarLight),
    plasterMain: paint('plaster', PAL.plasterMain),
    plasterLight: paint('plaster', PAL.plasterLight),
    timberDark: paint('timber', PAL.timberDark),
    timberMid: paint('timber', PAL.timberMid),
    tileSlate: paint('tile', PAL.tileSlate),
    tileRidge: paint('tile', PAL.tileRidge),
    ironForged: paint('metal', PAL.ironForged),
    brassCrest: paint('metal', PAL.brassCrest),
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
      if (flipWinding) {
        if (indices && indices.length) for (let i = 0; i < indices.length; i += 3) {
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
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

/**
 * Compact Central Gatehouse SW Quadrant Lower (8m W x 12m H x 12m D -> split into 8m x 12m x 6m = 128 x 192 x 96).
 * Mirrored in X and Z to form the full 16m x 24m central gatehouse lower (y = 0..12m).
 */
function buildGateCenterQuadLower(P, options) {
  const g = new VoxelCraftGrid(128, 192, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Flanking west pier (x = 0..63) and threshold floor (x = 64..127)
  g.box(0, 0, 0, 63, 191, 95, P.ashlarBase, 'ashlar');
  g.box(64, 0, 0, 127, 5, 95, P.ashlarMain, 'ashlar');

  // Dry storm culvert channel under west threshold (x = 24..40, y = 3..11) + iron grate
  g.clearBox(24, 3, 0, 40, 11, 95);
  for (let z = 8; z < 90; z += 16) {
    g.box(24, 11, z, 40, 12, z + 3, P.ironForged, 'iron');
  }

  // Half of the 8.0m semicircular gate arch (center at x = 127, springY = 58, r = 64)
  for (let x = 64; x <= 127; x += 1) {
    const dx = 127 - x;
    const ay = 58 + Math.ceil(Math.sqrt(Math.max(0, 64 * 64 - dx * dx)));
    if (ay <= 135) g.box(x, ay, 0, x, 135, 95, P.ashlarMain, 'ashlar');
  }

  // Portcullis drop slot at z = 0..7
  g.clearBox(62, 6, 0, 127, 148, 7);

  // Second-floor winch gallery (y = 136..191)
  g.box(0, 136, 0, 127, 141, 95, P.timberDark, 'timber');
  g.box(0, 142, 76, 127, 191, 95, P.plasterMain, 'plaster');
  g.clearBox(100, 152, 76, 127, 180, 95);
  g.box(92, 148, 16, 127, 162, 30, P.timberMid, 'timber');
  g.box(86, 145, 13, 92, 165, 33, P.brassCrest, 'brass');

  // Side checkpoint doorway into west guardroom
  g.clearBox(0, 6, 20, 63, 52, 68);

  // ArchitecturalRelief stepped pier on outer (+Z) face (plane = 86 leaves 9 vox margin < 96)
  const frontStamp = wallFrame(g, 'front', 86);
  steppedPier(frontStamp, { center: 54, base: 4, spring: 58, half: 6, stone: PAL.ashlarMain, trim: PAL.ashlarLight });
  // Brass heraldic crest plaque above arch
  g.box(112, 126, 92, 127, 140, 95, P.brassCrest, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_gate_center_quad_lower`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact Central Gatehouse SW Quadrant Upper: Battlements & Slate Turret (8m W x 10m H x 6m D = 128 x 160 x 96).
 * Placed at y = 12m, peaks at y = 22.0m.
 */
function buildGateCenterQuadUpper(P, options) {
  const g = new VoxelCraftGrid(128, 160, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Parapet deck & merlons
  g.box(0, 0, 0, 127, 24, 95, P.ashlarMain, 'ashlar');
  g.clearBox(56, 8, 0, 127, 24, 80);
  for (let x = 60; x < 120; x += 24) {
    g.box(x, 25, 80, x + 14, 44, 95, P.ashlarLight, 'ashlar');
  }

  // Corner watch turret (x = 0..56, z = 32..95) rising to y = 159 (world 22.0m)
  g.box(0, 0, 32, 56, 90, 95, P.plasterLight, 'plaster');
  g.clearBox(12, 8, 44, 44, 82, 83);
  g.clearBox(26, 36, 83, 30, 68, 95);
  g.box(0, 86, 28, 56, 93, 95, P.timberDark, 'timber');
  for (let s = 0; s < 30; s += 1) {
    const y0 = 94 + s * 2;
    const y1 = Math.min(159, y0 + 1);
    const ins = Math.min(25, s);
    if (ins <= 56 - ins && 32 + ins <= 95 - ins) {
      g.box(ins, y0, 32 + ins, 56 - ins, y1, 95 - ins, P.tileSlate, 'tile');
    }
  }
  g.box(26, 152, 62, 30, 159, 66, P.brassCrest, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_gate_center_quad_upper`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact Flanking MC-13 Blind-Arcade Curtain Bay (8m W x 12m H x 6m D = 128 x 192 x 96).
 */
function buildCurtainBayLower(P, options) {
  const g = new VoxelCraftGrid(128, 192, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 127, 191, 95, P.ashlarBase, 'ashlar');
  // Hollow F1 guardroom, F2 mezzanine, F3 gallery
  g.clearBox(16, 6, 0, 127, 68, 72);
  g.clearBox(16, 76, 0, 127, 132, 72);
  g.clearBox(16, 142, 0, 127, 186, 72);
  g.box(16, 69, 0, 127, 75, 72, P.timberDark, 'timber');
  g.box(16, 133, 0, 127, 141, 72, P.timberDark, 'timber');

  // MC-13 blind-arcade arch on outer (+Z) face (plane = 86 leaves 9 vox margin < 96)
  const frontStamp = wallFrame(g, 'front', 86);
  steppedPier(frontStamp, { center: 12, base: 6, spring: 96, half: 6, stone: PAL.ashlarBase, trim: PAL.ashlarLight });
  archRing(frontStamp, {
    center: 64,
    spring: 96,
    radius: 36,
    thickness: 6,
    depth: 3,
    stone: PAL.ashlarMain,
    joint: PAL.mortarJoint,
    key: PAL.ashlarLight,
  });
  g.clearBox(34, 18, 80, 94, 96, 86);

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_curtain_bay_lower`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Compact Flanking Curtain Upper Battlement Walk (8m W x 4m H x 6m D = 128 x 64 x 96), y = 12..16m.
 */
function buildCurtainBayUpper(P, options) {
  const g = new VoxelCraftGrid(128, 64, 96, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 127, 10, 95, P.ashlarMain, 'ashlar');
  g.box(0, 11, 76, 127, 32, 95, P.ashlarMain, 'ashlar');
  for (let x = 8; x < 120; x += 28) {
    g.box(x, 33, 76, x + 16, 52, 95, P.ashlarLight, 'ashlar');
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_curtain_bay_upper`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Kinetic wrought-iron portcullis grate (8m W x 6m H x 0.5m D = 128 x 96 x 8).
 */
function buildPortcullisGrate(P, options) {
  const g = new VoxelCraftGrid(128, 96, 8, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  for (let x = 4; x <= 122; x += 12) {
    g.box(x, 6, 2, x + 3, 94, 5, P.ironForged, 'iron');
    g.box(x + 1, 0, 3, x + 2, 5, 4, P.ironForged, 'iron');
  }
  for (const y of [16, 36, 56, 76, 90]) {
    g.box(0, y, 1, 127, y + 4, 6, P.ironForged, 'iron');
  }
  for (const bx of [32, 96]) {
    g.box(bx - 3, 88, 1, bx + 3, 95, 6, P.brassCrest, 'brass');
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${id}_kp_inner_gate_portcullis`, g, {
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

  // Build 5 compact templates once (<1.2s total) and mirror across exact 48m x 24m x 22m envelope
  const gateLowSW = buildGateCenterQuadLower(P, options);
  const gateUpSW = buildGateCenterQuadUpper(P, options);
  const curtLowSW = buildCurtainBayLower(P, options);
  const curtUpSW = buildCurtainBayUpper(P, options);
  const portcullis = buildPortcullisGrate(P, options);

  const specs = [
    // Central Gatehouse (x = -8..+8, z = -12..+12): 4 quadrants x 2 vertical tiers + 2 inner Z strips
    { name: 'gate_low_sw_outer', localOffset: [-4, 0, 9], handle: gateLowSW },
    { name: 'gate_low_se_outer', localOffset: [4, 0, 9], handle: cloneHandle(gateLowSW, `${id}_gl_seo`, true, false) },
    { name: 'gate_low_nw_outer', localOffset: [-4, 0, -9], handle: cloneHandle(gateLowSW, `${id}_gl_nwo`, false, true) },
    { name: 'gate_low_ne_outer', localOffset: [4, 0, -9], handle: cloneHandle(gateLowSW, `${id}_gl_neo`, true, true) },
    { name: 'gate_low_sw_inner', localOffset: [-4, 0, 3], handle: cloneHandle(gateLowSW, `${id}_gl_swi`, false, false) },
    { name: 'gate_low_se_inner', localOffset: [4, 0, 3], handle: cloneHandle(gateLowSW, `${id}_gl_sei`, true, false) },
    { name: 'gate_low_nw_inner', localOffset: [-4, 0, -3], handle: cloneHandle(gateLowSW, `${id}_gl_nwi`, false, true) },
    { name: 'gate_low_ne_inner', localOffset: [4, 0, -3], handle: cloneHandle(gateLowSW, `${id}_gl_nei`, true, true) },

    { name: 'gate_up_sw', localOffset: [-4, 12, 9], handle: gateUpSW },
    { name: 'gate_up_se', localOffset: [4, 12, 9], handle: cloneHandle(gateUpSW, `${id}_gu_se`, true, false) },
    { name: 'gate_up_nw', localOffset: [-4, 12, -9], handle: cloneHandle(gateUpSW, `${id}_gu_nw`, false, true) },
    { name: 'gate_up_ne', localOffset: [4, 12, -9], handle: cloneHandle(gateUpSW, `${id}_gu_ne`, true, true) },

    // Kinetic Portcullis at gate center
    { name: 'kp_inner_gate_portcullis', localOffset: [0, 0.5, 0], handle: portcullis, isKinetic: true },
  ];

  // Flanking MC-13 Blind-Arcade Curtains: West (x = -20, -12) and East (x = +12, +20), Z = ±9, ±3
  for (const cx of [-20, -12, 12, 20]) {
    const mx = cx > 0;
    specs.push({
      name: `curt_low_s_${cx}`,
      localOffset: [cx, 0, 9],
      handle: cx === -20 ? curtLowSW : cloneHandle(curtLowSW, `${id}_cl_s_${cx}`, mx, false),
    });
    specs.push({
      name: `curt_low_n_${cx}`,
      localOffset: [cx, 0, -9],
      handle: cloneHandle(curtLowSW, `${id}_cl_n_${cx}`, mx, true),
    });
    specs.push({
      name: `curt_low_si_${cx}`,
      localOffset: [cx, 0, 3],
      handle: cloneHandle(curtLowSW, `${id}_cl_si_${cx}`, mx, false),
    });
    specs.push({
      name: `curt_low_ni_${cx}`,
      localOffset: [cx, 0, -3],
      handle: cloneHandle(curtLowSW, `${id}_cl_ni_${cx}`, mx, true),
    });
    specs.push({
      name: `curt_up_s_${cx}`,
      localOffset: [cx, 12, 9],
      handle: cx === -20 ? curtUpSW : cloneHandle(curtUpSW, `${id}_cu_s_${cx}`, mx, false),
    });
    specs.push({
      name: `curt_up_n_${cx}`,
      localOffset: [cx, 12, -9],
      handle: cloneHandle(curtUpSW, `${id}_cu_n_${cx}`, mx, true),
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
    get disposed() {
      return disposed;
    },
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
