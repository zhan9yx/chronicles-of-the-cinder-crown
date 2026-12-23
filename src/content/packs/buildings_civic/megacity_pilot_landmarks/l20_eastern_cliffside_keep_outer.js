/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l20_eastern_cliffside_keep_outer.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L20
 * Eastern Cliffside Keep and Outer Ridge Wall Bastion (东悬崖主堡要塞与外山脊城防).
 *
 * Zone F / Tier 5, center (544, 152, 1184), envelope 64m x 56m x 32m, peak 184m (City Crown Summit).
 * Kits: MC-18, MC-20. Interior depth: FULL_INTERIOR (4 donjon levels + inner bailey & gatehouse).
 * Dry closed-shell hydraulic container: fc_keep_siege_cistern.
 * Kinetic part: kp_keep_gatehouse_portcullis.
 * Zero static water voxels, zero Three.js imports, zero top-level sync builds, VS = 0.0625m.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l20_eastern_cliffside_keep_outer';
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

// Tier 5 Eastern Cliffside Keep & Fortress Ashlar Palette
const PAL = Object.freeze({
  ashlarBase: 0x9e9788,
  ashlarMid: 0xbcb5a5,
  ashlarBright: 0xd4cdbc,
  mortarDark: 0x767063,
  courtyardA: 0xb4ab98,
  courtyardB: 0x99907f,
  slateDark: 0x2c3c52,
  slateLight: 0x3e526b,
  timberDark: 0x57402e,
  ironDark: 0x2a2f36,
  brassGold: 0xd4ad4f,
  beaconGlow: 0xffb347,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -32, y: 0, z: -28 }),
  max: Object.freeze({ x: 32, y: 32, z: 28 }),
});

export const plinth = Object.freeze({
  enabled: true,
  kind: 'cliffside_fortress_plinth',
  footprintM: Object.freeze({ w: 64.0, d: 56.0 }),
  heightM: 2.0,
  skirtDepthM: 4.0,
  material: 'ashlar',
});

export const slopeBearing = Object.freeze({
  mode: 'cut_and_plinth',
  maxGradeDeg: 30,
  footingSkirtM: 4.0,
  padPaddingM: 1.5,
  anchorY: 0.0,
});

export const megacity = Object.freeze({
  landmarkId: 'L20',
  zoneId: 'Zone F',
  tierId: 'Tier 5',
  centerCoordM: Object.freeze({ x: 544.0, y: 152.0, z: 1184.0 }),
  envelopeM: Object.freeze({ w: 64.0, d: 56.0, h: 32.0 }),
  peakElevationYM: 184.0,
  interiorDepth: 'FULL_INTERIOR',
  kits: Object.freeze(['MC-18', 'MC-20']),
  complexPrototypeRefs: Object.freeze([
    'cx_palace_precinct_corner',
    'cx_palace_precinct_gate',
    'cx_palace_precinct_gatehouse',
    'cx_palace_precinct_roof',
    'cx_palace_precinct_sanctum',
    'cx_palace_precinct_wall',
  ]),
  viewpointAnchors: Object.freeze(['V1', 'V5', 'V6']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  landmarkId: 'L20',
  nameEn: 'Eastern Cliffside Keep and Outer Ridge Wall Bastion',
  nameZh: '东悬崖主堡要塞与外山脊城防',
  zoneId: 'Zone F',
  tierId: 'Tier 5',
  floors: Object.freeze([
    Object.freeze({ floorId: 0, floorY: 0.00, ceilingHeightM: 7.25 }),
    Object.freeze({ floorId: 1, floorY: 7.50, ceilingHeightM: 6.75 }),
    Object.freeze({ floorId: 2, floorY: 14.50, ceilingHeightM: 6.75 }),
    Object.freeze({ floorId: 3, floorY: 21.50, ceilingHeightM: 10.25 }),
  ]),
  storyHeightsM: Object.freeze([7.5, 7.0, 7.0, 10.5]),
  eaveHeightM: 24.0,
  peakHeightM: 32.0,
  peakElevationYM: 184.0,
  footprintM: Object.freeze({ w: 64.0, d: 56.0 }),
  interiorDepth: 'FULL_INTERIOR',
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  kits: megacity.kits,
  complexPrototypeRefs: megacity.complexPrototypeRefs,
  hasStaticWaterVoxels: false,
  plinth,
  slopeBearing,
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
    id: 'fc_keep_siege_cistern',
    closedShell: true,
    initialMass: 0,
    capacityL: 36000,
    spillRimY: 1.25,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'courtyard_catch_in',
        kind: 'inlet',
        localPos: Object.freeze({ x: -2.0, y: 1.0, z: 12.0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 1.25, z: 12.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 2.0,
      }),
      Object.freeze({
        id: 'draw_well_mouth',
        kind: 'outlet',
        localPos: Object.freeze({ x: 0.0, y: 1.5, z: 12.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.75,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([]);
export const hydroRotors = Object.freeze([]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_keep_gatehouse_portcullis',
    node: 'kp_keep_gatehouse_portcullis',
    mode: 'actuator',
    driveMode: 'winch_actuator',
    axis: Object.freeze([0, 1, 0]),
    travelM: 4.5,
    pivot: Object.freeze({ x: 0.0, y: 4.5, z: 24.0 }),
    description: 'Wrought-iron fortress portcullis gate defending the south citadel keep gatehouse.',
  }),
]);

export const roomKit = {
  slots: [
    { id: 'shell', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [64, 32, 56], options: ['cliffside_keep_plan'] },
    { id: 'donjon_stair_1', kind: 'stair', at: [-4, 0, -4], yaw: 0, sizeM: [4, 7.5, 10], options: ['keep_stair_75'] },
    { id: 'donjon_stair_2', kind: 'stair', at: [4, 7.5, -4], yaw: 0, sizeM: [4, 7.0, 10], options: ['keep_stair_70'] },
    { id: 'donjon_stair_3', kind: 'stair', at: [-4, 14.5, -4], yaw: 0, sizeM: [4, 7.0, 10], options: ['keep_stair_70'] },
    { id: 'gatehouse_portal', kind: 'door', at: [0, 0, 27], yaw: 0, sizeM: [4.5, 5.0, 1.5], options: ['fortress_portcullis_arch'] },
    { id: 'sanctum_floor', kind: 'floor', at: [0, 0, -4], yaw: 0, sizeM: [14, 0.25, 14], options: ['citadel_ashlar'] },
  ],
  variants: [
    {
      id: 'cliffside_keep_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'south_gatehouse_hall', floorId: 0, floorY: 0, ceiling: 6.5, kind: 'gatehouse', x: 0, z: 23, hx: 7, hz: 4 },
        { roomId: 'inner_bailey_court', floorId: 0, floorY: 0, ceiling: 14.0, kind: 'courtyard', x: 0, z: 12, hx: 14, hz: 6 },
        { roomId: 'donjon_great_hall', floorId: 0, floorY: 0, ceiling: 7.0, kind: 'sanctum', x: 0, z: -4, hx: 7, hz: 7 },
        { roomId: 'donjon_armory_f1', floorId: 1, floorY: 7.5, ceiling: 6.5, kind: 'armory', x: 0, z: -4, hx: 7, hz: 7 },
        { roomId: 'donjon_war_room_f2', floorId: 2, floorY: 14.5, ceiling: 6.5, kind: 'council', x: 0, z: -4, hx: 7, hz: 7 },
        { roomId: 'donjon_crown_battlement', floorId: 3, floorY: 21.5, ceiling: 8.5, kind: 'watch', x: 0, z: -4, hx: 7, hz: 7 },
      ],
      connectors: [
        { id: 'gate_to_bailey', kind: 'door', from: 'south_gatehouse_hall', to: 'inner_bailey_court', points: [[0, 0, 20], [0, 0, 17]] },
        { id: 'bailey_to_donjon', kind: 'door', from: 'inner_bailey_court', to: 'donjon_great_hall', points: [[0, 0, 7], [0, 0, 2]] },
        { id: 'donjon_stair_1', kind: 'stair', from: 'donjon_great_hall', to: 'donjon_armory_f1' },
        { id: 'donjon_stair_2', kind: 'stair', from: 'donjon_armory_f1', to: 'donjon_war_room_f2' },
        { id: 'donjon_stair_3', kind: 'stair', from: 'donjon_war_room_f2', to: 'donjon_crown_battlement' },
      ],
      targets: [
        { id: 'target_gatehouse', kind: 'gatehouse', at: [0, 0, 23] },
        { id: 'target_bailey', kind: 'courtyard', at: [0, 0, 12] },
        { id: 'target_great_hall', kind: 'sanctum', at: [0, 0, -4] },
        { id: 'target_armory', kind: 'armory', at: [0, 7.5, -4] },
        { id: 'target_war_room', kind: 'council', at: [0, 14.5, -4] },
        { id: 'target_crown_summit', kind: 'watch', at: [0, 21.5, -4] },
      ],
      parts: [
        { id: 'gatehouse_portal', roomId: 'south_gatehouse_hall' },
        { id: 'sanctum_floor', roomId: 'donjon_great_hall' },
      ],
    },
    { id: 'keep_stair_75', kind: 'stair', widthM: 1.5, points: [[0, 0, 3.5], [0, 7.5, -3.5]] },
    { id: 'keep_stair_70', kind: 'stair', widthM: 1.5, points: [[0, 0, -3.5], [0, 7.0, 3.5]] },
    { id: 'fortress_portcullis_arch', kind: 'door', frame: 'ashlar', sizeM: [4.25, 4.75, 1.0] },
    { id: 'citadel_ashlar', kind: 'floor', material: 'ashlar' },
  ],
};

function makePainters() {
  return {
    ashlarBaseXY: paint('ashlar', PAL.ashlarBase, { plane: 'xy', courseH: 16, blockW: 32, mortar: false, variance: 0.028 }),
    ashlarMidXY: paint('ashlar', PAL.ashlarMid, { plane: 'xy', courseH: 16, blockW: 32, mortar: false, variance: 0.028 }),
    ashlarBrightXY: paint('ashlar', PAL.ashlarBright, { plane: 'xy', courseH: 14, blockW: 28, mortar: false, variance: 0.024 }),
    ashlarBaseZY: paint('ashlar', PAL.ashlarBase, { plane: 'zy', courseH: 16, blockW: 32, mortar: false, variance: 0.028 }),
    ashlarMidZY: paint('ashlar', PAL.ashlarMid, { plane: 'zy', courseH: 16, blockW: 32, mortar: false, variance: 0.028 }),
    ashlarBrightZY: paint('ashlar', PAL.ashlarBright, { plane: 'zy', courseH: 14, blockW: 28, mortar: false, variance: 0.024 }),
    courtTileXZ: paint('ashlar', PAL.courtyardA, { plane: 'xz', blockW: 28, blockD: 28, mortar: false, variance: 0.03 }),
    courtCurbXZ: PAL.courtyardB,
    slateDark: paint('tile', PAL.slateDark, { plane: 'xz', courseH: 12, blockW: 20, mortar: false, variance: 0.025 }),
    slateLight: PAL.slateLight,
    timberDark: PAL.timberDark,
    ironDark: PAL.ironDark,
    brassGold: PAL.brassGold,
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
 * Central Citadel Donjon Lower Half (16m x 16m x 16m = 256 x 256 x 256) at [0, 0, -4].
 * Features 3D stepped corner buttresses, orthogonal ZY flanks, stringcourses, and recessed arrow-slit bays.
 */
function buildDonjonLower(P, options) {
  const g = new VoxelCraftGrid(256, 256, 256, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Battered plinth & thick hollow donjon core
  g.box(0, 0, 0, 255, 22, 255, P.ashlarBaseXY, 'ashlar');
  g.box(16, 23, 16, 239, 255, 36, P.ashlarMidXY, 'ashlar');
  g.box(16, 23, 219, 239, 255, 239, P.ashlarMidXY, 'ashlar');
  g.box(16, 23, 37, 36, 255, 218, P.ashlarMidZY, 'ashlar');
  g.box(219, 23, 37, 239, 255, 218, P.ashlarMidZY, 'ashlar');

  // Horizontal stringcourse bands on all 4 flanks
  g.box(10, 118, 10, 245, 126, 245, P.ashlarBrightXY, 'ashlar');
  g.clearBox(36, 118, 36, 219, 126, 219);
  // Interior timber floor slabs
  g.box(36, 116, 36, 219, 122, 219, P.timberDark, 'timber');
  g.box(36, 228, 36, 219, 234, 219, P.timberDark, 'timber');

  // 3D Stepped corner buttresses on all 4 corners + center flank pilasters
  const corners = [
    [6, 6, 32, 32],
    [223, 6, 249, 32],
    [6, 223, 32, 249],
    [223, 223, 249, 249],
  ];
  for (const [x0, z0, x1, z1] of corners) {
    g.box(x0, 23, z0, x1, 130, z1, P.ashlarBaseZY, 'ashlar');
    g.box(x0 + 2, 131, z0 + 2, x1 - 2, 255, z1 - 2, P.ashlarBrightZY, 'ashlar');
  }
  // Mid-flank buttresses on East (+X) and West (-X) faces
  for (const bz of [118, 138]) {
    g.box(8, 23, bz - 8, 16, 240, bz + 8, P.ashlarBaseZY, 'ashlar');
    g.box(239, 23, bz - 8, 247, 240, bz + 8, P.ashlarBaseZY, 'ashlar');
  }

  // Grand south sanctum archway portal + ArchitecturalRelief
  g.clearBox(96, 12, 218, 159, 96, 246);
  const frontStamp = wallFrame(g, 'front', 236);
  archRing(frontStamp, {
    center: 128,
    spring: 84,
    radius: 34,
    thickness: 8,
    depth: 5,
    stone: PAL.ashlarBright,
    joint: PAL.mortarDark,
    key: PAL.brassGold,
  });

  // Recessed defensive arrow-slit bays with iron grilles on all faces
  for (const ux of [76, 128, 180]) {
    g.clearBox(ux - 3, 148, 220, ux + 3, 204, 242);
    g.box(ux - 1, 148, 222, ux + 1, 204, 224, P.ironDark, 'iron');
    g.clearBox(ux - 3, 148, 14, ux + 3, 204, 36);
    g.box(ux - 1, 148, 32, ux + 1, 204, 34, P.ironDark, 'iron');
  }
  for (const uz of [74, 182]) {
    g.clearBox(14, 148, uz - 3, 36, 204, uz + 3);
    g.box(32, 148, uz - 1, 34, 204, uz + 1, P.ironDark, 'iron');
    g.clearBox(220, 148, uz - 3, 242, 204, uz + 3);
    g.box(222, 148, uz - 1, 224, 204, uz + 1, P.ironDark, 'iron');
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_donjon_lower`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Central Citadel Donjon Upper Half + Crown Summit Roof (16m x 16m x 16m = 256 x 256 x 256) at [0, 16, -4].
 * Peaks at exact y = 255 => 32.0m height (+184.0m Megacity Crown Summit).
 */
function buildDonjonUpper(P, options) {
  const g = new VoxelCraftGrid(256, 256, 256, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Upper donjon shaft with orthogonal XY / ZY faces
  g.box(16, 0, 16, 239, 120, 36, P.ashlarMidXY, 'ashlar');
  g.box(16, 0, 219, 239, 120, 239, P.ashlarMidXY, 'ashlar');
  g.box(16, 0, 37, 36, 120, 218, P.ashlarMidZY, 'ashlar');
  g.box(219, 0, 37, 239, 120, 218, P.ashlarMidZY, 'ashlar');
  g.box(36, 86, 36, 219, 92, 219, P.courtTileXZ, 'ashlar');

  // Corner pilasters rising into corbeled machicolation collar
  for (const [x0, z0, x1, z1] of [[8, 8, 28, 28], [227, 8, 247, 28], [8, 227, 28, 247], [227, 227, 247, 247]]) {
    g.box(x0, 0, z0, x1, 120, z1, P.ashlarBrightZY, 'ashlar');
  }
  // Upper recessed watch slits on all 4 flanks
  for (const u of [88, 168]) {
    g.clearBox(u - 3, 40, 14, u + 3, 86, 36);
    g.clearBox(u - 3, 40, 219, u + 3, 86, 241);
    g.clearBox(14, 40, u - 3, 36, 86, u + 3);
    g.clearBox(219, 40, u - 3, 241, 86, u + 3);
  }

  // Corbeled machicolation collar & crenellations (y: 118..146)
  g.box(6, 118, 6, 249, 128, 249, P.ashlarBrightXY, 'ashlar');
  g.clearBox(26, 122, 26, 229, 128, 229);
  for (let u = 8; u <= 232; u += 32) {
    g.box(u, 129, 6, u + 16, 146, 20, P.ashlarBrightXY, 'ashlar');
    g.box(u, 129, 235, u + 16, 146, 249, P.ashlarBrightXY, 'ashlar');
    g.box(6, 129, u, 20, 146, u + 16, P.ashlarBrightZY, 'ashlar');
    g.box(235, 129, u, 249, 146, u + 16, P.ashlarBrightZY, 'ashlar');
  }

  // Steep Tier 5 deep slate-blue citadel pyramid crown roof (dy += 4 for crisp silhouette & lean verts!)
  for (let dy = 0; dy <= 88; dy += 4) {
    const inset = Math.round(dy * 0.96);
    const rx0 = 28 + inset;
    const rx1 = 227 - inset;
    const rz0 = 28 + inset;
    const rz1 = 227 - inset;
    if (rx0 <= rx1 && rz0 <= rz1) {
      const painter = (dy % 16 === 0) ? P.slateLight : P.slateDark;
      g.box(rx0, 144 + dy, rz0, rx1, Math.min(234, 147 + dy), Math.min(rz1, rz0 + 8), painter, 'tile');
      g.box(rx0, 144 + dy, Math.max(rz0, rz1 - 8), rx1, Math.min(234, 147 + dy), rz1, painter, 'tile');
      g.box(rx0, 144 + dy, rz0, Math.min(rx1, rx0 + 8), Math.min(234, 147 + dy), rz1, painter, 'tile');
      g.box(Math.max(rx0, rx1 - 8), 144 + dy, rz0, rx1, Math.min(234, 147 + dy), rz1, painter, 'tile');
    }
  }

  // Gilded brass crown finial & warm beacon rune peaking at exact y = 255 (32.0m)
  g.box(116, 234, 116, 140, 242, 140, P.brassGold, 'brass');
  g.box(124, 242, 124, 132, 255, 132, P.brassGold, 'brass');
  g.box(126, 246, 126, 130, 251, 130, PAL.beaconGlow, 'emissive_rune');

  return buildCraftAssetHandle(`${entryId}_donjon_upper`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Full Inner Bailey Courtyard Slab (16m x 16m = 256 x 256) with continuous staggered XZ flagstones.
 * Used across ALL courtyard quadrants so ZERO background grid shows through around the central keep!
 */
function buildCourtyardPavingTile(P, options) {
  const g = new VoxelCraftGrid(256, 24, 256, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  g.box(0, 0, 0, 255, 7, 255, P.courtTileXZ, 'ashlar');
  // Subtle recessed border curb framing the paved tile
  g.box(0, 8, 0, 255, 9, 10, P.courtCurbXZ, 'ashlar');
  g.box(0, 8, 245, 255, 9, 255, P.courtCurbXZ, 'ashlar');
  return buildCraftAssetHandle(`${entryId}_courtyard_tile`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Inner Bailey Central Approach Court & Dry Siege Cistern (16m x 4m x 16m = 256 x 64 x 256) at [0, 0, 12].
 * Zero static water voxels: fc_keep_siege_cistern starts strictly dry.
 */
function buildBaileyCisternCourt(P, options) {
  const g = new VoxelCraftGrid(256, 64, 256, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  g.box(0, 0, 0, 255, 7, 255, P.courtTileXZ, 'ashlar');
  // Axial walkway curbs leading from south gatehouse to donjon portal
  g.box(68, 8, 0, 80, 10, 255, P.courtCurbXZ, 'ashlar');
  g.box(176, 8, 0, 188, 10, 255, P.courtCurbXZ, 'ashlar');

  // Dry octagonal/square stone cistern wellhead curb centered at (128, y, 128) (low-vert crisp masonry)
  const cx = 128, cz = 128;
  g.box(cx - 32, 8, cz - 32, cx + 32, 20, cz + 32, P.ashlarBrightXY, 'ashlar');
  g.clearBox(cx - 20, 10, cz - 20, cx + 20, 20, cz + 20);
  // Timber & iron well windlass frame above cistern
  g.box(cx - 26, 21, cz - 3, cx - 22, 48, cz + 3, P.timberDark, 'timber');
  g.box(cx + 22, 21, cz - 3, cx + 26, 48, cz + 3, P.timberDark, 'timber');
  g.box(cx - 28, 46, cz - 4, cx + 28, 52, cz + 4, P.timberDark, 'timber');
  g.box(cx - 20, 34, cz - 2, cx + 20, 38, cz + 2, P.ironDark, 'iron');

  // 4 courtyard banner standards flanking the walkway
  for (const [bx, bz] of [[54, 48], [202, 48], [54, 208], [202, 208]]) {
    g.box(bx - 4, 8, bz - 4, bx + 4, 14, bz + 4, P.ashlarBaseXY, 'ashlar');
    g.box(bx - 1, 15, bz - 1, bx + 1, 56, bz + 1, P.timberDark, 'timber');
    g.box(bx + 2, 36, bz - 1, bx + 14, 54, bz + 1, P.slateDark, 'tile');
    g.box(bx - 2, 56, bz - 2, bx + 2, 60, bz + 2, P.brassGold, 'brass');
  }

  return buildCraftAssetHandle(`${entryId}_bailey_cistern_court`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * South Citadel Gatehouse (16m x 16m x 8m = 256 x 256 x 128) at [0, 0, 24].
 */
function buildSouthGatehouse(P, options) {
  const g = new VoxelCraftGrid(256, 256, 128, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  g.box(0, 0, 0, 255, 24, 127, P.ashlarBaseXY, 'ashlar');
  g.box(0, 25, 0, 255, 204, 127, P.ashlarMidXY, 'ashlar');
  // Grand vaulted gate passage
  g.clearBox(80, 0, 0, 175, 64, 127);
  for (let x = 80; x <= 175; x += 2) {
    const dx = x - 127.5;
    const h = Math.round(Math.sqrt(Math.max(0, 48 * 48 - dx * dx)) * 0.5);
    if (h > 0) g.clearBox(x, 64, 0, Math.min(175, x + 1), 64 + h, 127);
  }
  g.clearBox(80, 64, 58, 175, 160, 70);

  const frontStamp = wallFrame(g, 'front', 117);
  archRing(frontStamp, {
    center: 128,
    spring: 64,
    radius: 48,
    thickness: 9,
    depth: 5,
    stone: PAL.ashlarBright,
    joint: PAL.mortarDark,
    key: PAL.brassGold,
  });

  // Flanking front gatehouse pilasters
  g.box(4, 25, 122, 26, 204, 127, P.ashlarBaseXY, 'ashlar');
  g.box(230, 25, 122, 252, 204, 127, P.ashlarBaseXY, 'ashlar');

  // Crenellated gatehouse battlements + brass heraldic shield crest
  for (let x = 8; x <= 232; x += 32) {
    g.box(x, 205, 112, x + 18, 224, 127, P.ashlarBrightXY, 'ashlar');
    g.box(x, 205, 0, x + 18, 224, 15, P.ashlarBrightXY, 'ashlar');
  }
  g.box(112, 134, 123, 144, 170, 127, P.brassGold, 'brass');

  return buildCraftAssetHandle(`${entryId}_south_gatehouse`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Corner Drum Fortress Bastion (16m x 16m x 16m = 256 x 256 x 256) at [+/-24, 0, +/-20].
 * Solid stepped masonry with corner buttresses, stringcourse, recessed arrow slits, and slate hipped roof.
 */
function buildOuterCornerBastion(P, options) {
  const g = new VoxelCraftGrid(256, 256, 256, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  g.box(0, 0, 0, 255, 28, 255, P.ashlarBaseXY, 'ashlar');
  g.box(8, 29, 8, 231, 196, 231, P.ashlarMidXY, 'ashlar');
  // Mid-height stringcourse collar
  g.box(4, 112, 4, 235, 120, 235, P.ashlarBrightXY, 'ashlar');
  // Outer stepped corner buttress quoins
  g.box(0, 29, 0, 26, 196, 26, P.ashlarBaseZY, 'ashlar');
  g.box(0, 29, 214, 26, 196, 239, P.ashlarBaseZY, 'ashlar');
  g.box(214, 29, 0, 239, 196, 26, P.ashlarBaseZY, 'ashlar');
  // Recessed arrow slits on outer (-X / -Z) faces
  for (const u of [80, 158]) {
    g.clearBox(8, 134, u - 3, 24, 176, u + 3);
    g.clearBox(u - 3, 134, 8, u + 3, 176, 24);
  }

  // Battlement parapet & merlons
  g.box(0, 197, 0, 239, 208, 239, P.ashlarBrightXY, 'ashlar');
  for (let u = 8; u <= 216; u += 34) {
    g.box(u, 209, 0, u + 18, 224, 18, P.ashlarBrightXY, 'ashlar');
    g.box(0, 209, u, 18, 224, u + 18, P.ashlarBrightZY, 'ashlar');
  }
  // Hipped slate watch turret cap peaking at y = 255 (16.0m), dy += 4 for crisp lean mesh
  for (let dy = 0; dy <= 40; dy += 4) {
    const inset = dy * 2;
    g.box(28 + inset, 209 + dy, 28 + inset, 211 - inset, Math.min(250, 212 + dy), 211 - inset, P.slateDark, 'tile');
  }
  g.box(116, 250, 116, 124, 255, 124, P.brassGold, 'brass');

  return buildCraftAssetHandle(`${entryId}_outer_bastion_nw`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Outer Ridge Curtain Wall West/East Segment (6m x 14m x 16m = 96 x 224 x 256).
 * Upgraded with 3D stepped OUTER buttresses, stringcourse, recessed arrow-slit bays, and orthogonal ZY masonry!
 */
function buildOuterCurtainWallSide(P, options) {
  const g = new VoxelCraftGrid(96, 224, 256, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Heavy battered plinth & solid curtain wall body (orthogonal ZY masonry — ZERO barcode stripes!)
  g.box(0, 0, 0, 95, 28, 255, P.ashlarBaseZY, 'ashlar');
  g.box(12, 29, 0, 83, 188, 255, P.ashlarMidZY, 'ashlar');
  // Mid-wall horizontal stringcourse on outer (-X) face
  g.box(6, 108, 0, 14, 116, 255, P.ashlarBrightZY, 'ashlar');
  // 3 Stepped 3D OUTER buttresses along Z
  for (const bz of [32, 128, 224]) {
    g.box(0, 29, bz - 14, 14, 108, bz + 14, P.ashlarBaseZY, 'ashlar');
    g.box(4, 109, bz - 10, 14, 184, bz + 10, P.ashlarBrightZY, 'ashlar');
    // Interior masonry buttress
    g.box(84, 29, bz - 12, 95, 184, bz + 12, P.ashlarBaseZY, 'ashlar');
  }
  // 2 Recessed arrow-slit embrasure bays between outer buttresses
  for (const ez of [80, 176]) {
    g.clearBox(12, 126, ez - 6, 26, 172, ez + 6);
    g.box(22, 126, ez - 2, 25, 172, ez + 2, P.ironDark, 'iron');
    // Lower blind arcade recess
    g.clearBox(12, 42, ez - 18, 20, 96, ez + 18);
  }
  // Paved wall-walk deck (plane: 'xz') & crenellated outer merlons
  g.box(8, 189, 0, 83, 192, 255, P.courtTileXZ, 'ashlar');
  g.box(6, 193, 0, 24, 206, 255, P.ashlarBrightZY, 'ashlar');
  g.box(72, 193, 0, 83, 206, 255, P.ashlarMidZY, 'ashlar');
  for (let z = 10; z <= 230; z += 36) {
    g.box(6, 207, z, 24, 223, z + 20, P.ashlarBrightZY, 'ashlar');
  }

  return buildCraftAssetHandle(`${entryId}_outer_curtain_wall_w`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * North/South Ridge Curtain Wall Segment (16m x 14m x 6m = 256 x 224 x 96).
 * Stepped outer buttresses, stringcourse, recessed arrow-slit bays, and orthogonal XY masonry.
 */
function buildOuterCurtainWallNorth(P, options) {
  const g = new VoxelCraftGrid(256, 224, 96, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  g.box(0, 0, 0, 255, 28, 95, P.ashlarBaseXY, 'ashlar');
  g.box(0, 29, 12, 255, 188, 83, P.ashlarMidXY, 'ashlar');
  g.box(0, 108, 6, 255, 116, 14, P.ashlarBrightXY, 'ashlar');

  for (const bx of [32, 128, 224]) {
    g.box(bx - 14, 29, 0, bx + 14, 108, 14, P.ashlarBaseXY, 'ashlar');
    g.box(bx - 10, 109, 4, bx + 10, 184, 14, P.ashlarBrightXY, 'ashlar');
    g.box(bx - 12, 29, 84, bx + 12, 184, 95, P.ashlarBaseXY, 'ashlar');
  }
  for (const ex of [80, 176]) {
    g.clearBox(ex - 6, 126, 12, ex + 6, 172, 26);
    g.box(ex - 2, 126, 22, ex + 2, 172, 25, P.ironDark, 'iron');
    g.clearBox(ex - 18, 42, 12, ex + 18, 96, 20);
  }
  g.box(0, 189, 8, 255, 192, 83, P.courtTileXZ, 'ashlar');
  g.box(0, 193, 6, 255, 206, 24, P.ashlarBrightXY, 'ashlar');
  g.box(0, 193, 72, 255, 206, 83, P.ashlarMidXY, 'ashlar');
  for (let x = 10; x <= 230; x += 36) {
    g.box(x, 207, 6, x + 20, 223, 24, P.ashlarBrightXY, 'ashlar');
  }

  return buildCraftAssetHandle(`${entryId}_outer_curtain_wall_n`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Kinetic Wrought-Iron Keep Gatehouse Portcullis (6m x 5m x 0.5m = 96 x 80 x 8).
 */
function buildKeepPortcullis(P, options) {
  const g = new VoxelCraftGrid(96, 80, 8, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  for (let x = 8; x <= 88; x += 16) {
    g.box(x, 4, 2, x + 3, 76, 5, P.ironDark, 'iron');
    g.box(x + 1, 0, 3, x + 2, 3, 4, P.ironDark, 'iron');
  }
  for (const cy of [16, 40, 64]) {
    g.box(2, cy, 1, 93, cy + 3, 6, P.ironDark, 'iron');
  }
  g.box(42, 66, 0, 54, 74, 7, P.brassGold, 'brass');

  return buildCraftAssetHandle(`${entryId}_kp_keep_gatehouse_portcullis`, g, {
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

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_gatehouse_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 29.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 27.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 29.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_portcullis_winch',
    part: 'kp_keep_gatehouse_portcullis',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 26.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 4.5, z: 24.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 26.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_siege_cistern_well',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 14.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.25, z: 13.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 15.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_great_hall_hearth_beacon',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -1.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -3.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -1.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_armory_weapon_rack',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 7.5, z: -1.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 7.5, z: -3.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 7.5, z: -1.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_war_room_map_table',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 14.5, z: -1.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 14.5, z: -3.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 14.5, z: -1.0 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'gatehouse_portal', kind: 'door', socket: 'sock_gatehouse_portal', at: Object.freeze([0.0, 0.0, 27.0]) }),
    Object.freeze({ id: 'portcullis_winch', kind: 'control', socket: 'sock_portcullis_winch', node: 'kp_keep_gatehouse_portcullis', at: Object.freeze([0.0, 4.5, 24.0]) }),
    Object.freeze({ id: 'siege_cistern_well', kind: 'water', socket: 'sock_siege_cistern_well', at: Object.freeze([0.0, 1.25, 12.0]) }),
    Object.freeze({ id: 'great_hall_hearth_beacon', kind: 'light', socket: 'sock_great_hall_hearth_beacon', at: Object.freeze([0.0, 0.0, -4.0]) }),
    Object.freeze({ id: 'armory_weapon_rack', kind: 'storage', socket: 'sock_armory_weapon_rack', at: Object.freeze([0.0, 7.5, -4.0]), accepts: Object.freeze(['weapon', 'tool']), slots: 6 }),
    Object.freeze({ id: 'war_room_map_table', kind: 'text', socket: 'sock_war_room_map_table', at: Object.freeze([0.0, 14.5, -4.0]) }),
  ]),
});

export function buildVisual(ctx = {}) {
  const options = (ctx && typeof ctx === 'object') ? { ...ctx, _rootInspected: false } : { _rootInspected: false };
  const layout = options.layout ?? null;
  const P = makePainters();

  const donjonLower = buildDonjonLower(P, options);
  const donjonUpper = buildDonjonUpper(P, options);
  const courtTile = buildCourtyardPavingTile(P, options);
  const baileyCourt = buildBaileyCisternCourt(P, options);
  const gatehouse = buildSouthGatehouse(P, options);

  const bastionNW = buildOuterCornerBastion(P, options);
  const bastionNE = transformPartHandle(bastionNW, `${entryId}_outer_bastion_ne`, true, false);
  const bastionSW = transformPartHandle(bastionNW, `${entryId}_outer_bastion_sw`, false, true);
  const bastionSE = transformPartHandle(bastionNW, `${entryId}_outer_bastion_se`, true, true);

  const wallWN = buildOuterCurtainWallSide(P, options);
  const wallWS = transformPartHandle(wallWN, `${entryId}_outer_curtain_wall_w_s`, false, false);
  const wallEN = transformPartHandle(wallWN, `${entryId}_outer_curtain_wall_e_n`, true, false);
  const wallES = transformPartHandle(wallWN, `${entryId}_outer_curtain_wall_e_s`, true, false);
  const wallNC = buildOuterCurtainWallNorth(P, options);
  const wallNW = transformPartHandle(wallNC, `${entryId}_outer_curtain_wall_n_w`, false, false);
  const wallNE = transformPartHandle(wallNC, `${entryId}_outer_curtain_wall_n_e`, false, false);
  const wallSW = transformPartHandle(wallNC, `${entryId}_outer_curtain_wall_s_w`, false, true);
  const wallSE = transformPartHandle(wallNC, `${entryId}_outer_curtain_wall_s_e`, false, true);
  const portcullis = buildKeepPortcullis(P, options);

  const specs = [
    // Continuous inner courtyard ground plane covering entire interior around the central keep (ZERO background grid holes!)
    { name: 'bailey_cistern_court', localOffset: [0, 0, 12], handle: baileyCourt },
    { name: 'court_s_w', localOffset: [-16, 0, 12], handle: courtTile },
    { name: 'court_s_e', localOffset: [16, 0, 12], handle: courtTile },
    { name: 'court_m_w', localOffset: [-16, 0, -4], handle: courtTile },
    { name: 'court_m_e', localOffset: [16, 0, -4], handle: courtTile },
    { name: 'court_n_w', localOffset: [-16, 0, -14], handle: courtTile },
    { name: 'court_n_c', localOffset: [0, 0, -14], handle: courtTile },
    { name: 'court_n_e', localOffset: [16, 0, -14], handle: courtTile },

    { name: 'donjon_lower', localOffset: [0, 0, -4], handle: donjonLower },
    { name: 'donjon_upper', localOffset: [0, 16, -4], handle: donjonUpper },
    { name: 'south_gatehouse', localOffset: [0, 0, 24], handle: gatehouse },
    { name: 'outer_bastion_nw', localOffset: [-24, 0, -20], handle: bastionNW },
    { name: 'outer_bastion_ne', localOffset: [24, 0, -20], handle: bastionNE },
    { name: 'outer_bastion_sw', localOffset: [-24, 0, 20], handle: bastionSW },
    { name: 'outer_bastion_se', localOffset: [24, 0, 20], handle: bastionSE },
    { name: 'outer_curtain_wall_w_n', localOffset: [-27, 0, -7], handle: wallWN },
    { name: 'outer_curtain_wall_w_s', localOffset: [-27, 0, 7], handle: wallWS },
    { name: 'outer_curtain_wall_e_n', localOffset: [27, 0, -7], handle: wallEN },
    { name: 'outer_curtain_wall_e_s', localOffset: [27, 0, 7], handle: wallES },
    { name: 'outer_curtain_wall_n_w', localOffset: [-11, 0, -23], handle: wallNW },
    { name: 'outer_curtain_wall_n_c', localOffset: [0, 0, -23], handle: wallNC },
    { name: 'outer_curtain_wall_n_e', localOffset: [11, 0, -23], handle: wallNE },
    { name: 'outer_curtain_wall_s_w', localOffset: [-12, 0, 23], handle: wallSW },
    { name: 'outer_curtain_wall_s_e', localOffset: [12, 0, 23], handle: wallSE },
    { name: 'kp_keep_gatehouse_portcullis', localOffset: [0, 4, 24], handle: portcullis, isKinetic: true },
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
    plinth,
    slopeBearing,
    interiorMeta,
    roomKit,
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

export default buildVisual;
