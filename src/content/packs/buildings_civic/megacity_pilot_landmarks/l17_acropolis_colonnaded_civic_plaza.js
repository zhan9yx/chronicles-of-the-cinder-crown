/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l17_acropolis_colonnaded_civic_plaza.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L17
 * Acropolis Colonnaded Civic Plaza and Domed Civic Hall (上城柱廊礼仪广场与议政穹顶主殿).
 *
 * Zone F / Tier 4, center (344, 136, 1120), envelope 64m x 88m x 36m, peak 172m.
 * Kits: MC-15, MC-16. Interior depth: FULL_INTERIOR (2 monumental stories + ribbed dome).
 * Dry closed-shell hydraulic containers: fc_civic_plaza_reflecting_basin_w, fc_civic_plaza_reflecting_basin_e.
 * Zero static water voxels, zero Three.js imports, zero top-level sync builds, VS = 0.0625m.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, createMegaFacadePainter, dressedBlockColor } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l17_acropolis_colonnaded_civic_plaza';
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

// Tier 4 Acropolis Marble/Limestone, Cobalt-Slate Dome, and Gilded Brass Palette
const PAL = Object.freeze({
  marbleBase: 0xd2cab8,
  marbleMid: 0xdcd5c5,
  marbleBright: 0xe5dfd0,
  mortarWarm: 0xa69c89,
  cobaltDark: 0x3b4d63,
  cobaltLight: 0x50647d,
  brassGold: 0xd4ae52,
  ironDark: 0x343a42,
  glassClear: 0x9bc4dd,
  beaconGlow: 0xffe09a,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -32, y: 0, z: -44 }),
  max: Object.freeze({ x: 32, y: 36, z: 44 }),
});

export const megacity = Object.freeze({
  landmarkId: 'L17',
  zoneId: 'Zone F',
  tierId: 'Tier 4',
  centerCoordM: Object.freeze({ x: 344.0, y: 136.0, z: 1120.0 }),
  envelopeM: Object.freeze({ w: 64.0, d: 88.0, h: 36.0 }),
  peakElevationYM: 172.0,
  interiorDepth: 'FULL_INTERIOR',
  kits: Object.freeze(['MC-15', 'MC-16']),
  complexPrototypeRefs: Object.freeze([
    'cx_palace_precinct_court',
    'cx_palace_precinct_arcade',
    'cx_palace_precinct_stair',
    'cx_palace_precinct_hall',
  ]),
  viewpointAnchors: Object.freeze(['V1', 'V5', 'V6']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  landmarkId: 'L17',
  nameEn: 'Acropolis Colonnaded Civic Plaza and Domed Civic Hall',
  nameZh: '上城柱廊礼仪广场与议政穹顶主殿',
  zoneId: 'Zone F',
  tierId: 'Tier 4',
  floors: Object.freeze([Object.freeze({ floorId: 0, floorY: 0.00, ceilingHeightM: 9.75 }), Object.freeze({ floorId: 1, floorY: 10.00, ceilingHeightM: 7.75 })]),
  storyHeightsM: Object.freeze([10.0, 8.0]),
  eaveHeightM: 18.0,
  peakHeightM: 36.0,
  peakElevationYM: 172.0,
  footprintM: Object.freeze({ w: 64.0, d: 88.0 }),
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
    id: 'fc_civic_plaza_reflecting_basin_w',
    closedShell: true,
    initialMass: 0,
    capacityL: 48000,
    spillRimY: 1.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'reservoir_pipe_in',
        kind: 'inlet',
        localPos: Object.freeze({ x: -8.0, y: 0.75, z: 10.0 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: -8.0, y: 1.0, z: 16.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 5.5,
      }),
      Object.freeze({
        id: 'overflow_drain',
        kind: 'outlet',
        localPos: Object.freeze({ x: -8.0, y: 0.25, z: 22.0 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.25,
      }),
    ]),
  }),
  Object.freeze({
    id: 'fc_civic_plaza_reflecting_basin_e',
    closedShell: true,
    initialMass: 0,
    capacityL: 48000,
    spillRimY: 1.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'reservoir_pipe_in',
        kind: 'inlet',
        localPos: Object.freeze({ x: 8.0, y: 0.75, z: 10.0 }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: 8.0, y: 1.0, z: 16.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 5.5,
      }),
      Object.freeze({
        id: 'overflow_drain',
        kind: 'outlet',
        localPos: Object.freeze({ x: 8.0, y: 0.25, z: 22.0 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.25,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([]);
export const hydroRotors = Object.freeze([]);
export const kineticParts = Object.freeze([]);

export const roomKit = {
  slots: [
    { id: 'shell', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [64, 36, 88], options: ['civic_plaza_hall_plan'] },
    { id: 'gallery_stair', kind: 'stair', at: [-14, 0, -20], yaw: 0, sizeM: [4, 10.0, 14], options: ['senate_gallery_stair'] },
    { id: 'hall_portal', kind: 'door', at: [0, 0, -4], yaw: 0, sizeM: [4.0, 4.5, 1.5], options: ['bronze_civic_portal'] },
    { id: 'hall_floor', kind: 'floor', at: [0, 0, -20], yaw: 0, sizeM: [24, 0.25, 24], options: ['acropolis_marble'] },
  ],
  variants: [
    {
      id: 'civic_plaza_hall_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'ceremonial_forecourt', floorId: 0, floorY: 0, ceiling: 12.0, kind: 'plaza', x: 0, z: 16, hx: 16, hz: 20 },
        { roomId: 'west_colonnade', floorId: 0, floorY: 0, ceiling: 10.0, kind: 'arcade', x: -24, z: 8, hx: 6, hz: 24 },
        { roomId: 'east_colonnade', floorId: 0, floorY: 0, ceiling: 10.0, kind: 'arcade', x: 24, z: 8, hx: 6, hz: 24 },
        { roomId: 'domed_civic_hall', floorId: 0, floorY: 0, ceiling: 28.0, kind: 'hall', x: 0, z: -20, hx: 18, hz: 16 },
        { roomId: 'upper_senate_gallery', floorId: 1, floorY: 10.0, ceiling: 8.0, kind: 'gallery', x: 0, z: -20, hx: 18, hz: 16 },
      ],
      connectors: [
        { id: 'plaza_to_west', kind: 'door', from: 'ceremonial_forecourt', to: 'west_colonnade', points: [[-15, 0, 12], [-19, 0, 12]] },
        { id: 'plaza_to_east', kind: 'door', from: 'ceremonial_forecourt', to: 'east_colonnade', points: [[15, 0, 12], [19, 0, 12]] },
        { id: 'plaza_to_hall', kind: 'door', from: 'ceremonial_forecourt', to: 'domed_civic_hall', points: [[0, 0, -2], [0, 0, -6]] },
        { id: 'gallery_stair', kind: 'stair', from: 'domed_civic_hall', to: 'upper_senate_gallery' },
      ],
      targets: [
        { id: 'target_plaza', kind: 'plaza', at: [0, 0, 16] },
        { id: 'target_arcade_w', kind: 'arcade', at: [-24, 0, 8] },
        { id: 'target_arcade_e', kind: 'arcade', at: [24, 0, 8] },
        { id: 'target_civic_hall', kind: 'hall', at: [0, 0, -20] },
        { id: 'target_senate_gallery', kind: 'gallery', at: [0, 10.0, -20] },
      ],
      parts: [
        { id: 'hall_portal', roomId: 'domed_civic_hall' },
        { id: 'hall_floor', roomId: 'domed_civic_hall' },
      ],
    },
    { id: 'senate_gallery_stair', kind: 'stair', widthM: 2.0, points: [[0, 0, 5.5], [0, 10.0, -5.5]] },
    { id: 'bronze_civic_portal', kind: 'door', frame: 'ashlar', sizeM: [4.0, 4.5, 1.0] },
    { id: 'acropolis_marble', kind: 'floor', material: 'ashlar' },
  ],
};

function makePainters() {
  const bandedXY = createMegaFacadePainter('OPT2_POLYCHROME_MOSAIC', { mode: 'banded', plane: 'xy', wallHeight: 512, blockW: 32, courseH: 16, mortar: false, seed: 401 });
  const plinthXY = createMegaFacadePainter('OPT2_POLYCHROME_MOSAIC', { mode: 'plinth', plane: 'xy', wallHeight: 192, blockW: 32, courseH: 16, mortar: false, seed: 409 });
  const deckXZ = createMegaFacadePainter('OPT2_POLYCHROME_MOSAIC', { mode: 'deck', plane: 'xz', blockW: 32, blockD: 32, mortar: false, seed: 419 });
  const cobaltXZ = (x, y, z) => dressedBlockColor(x, y, z, { palette: [0x2a547e, 0x356494, 0x23466a], mortarHex: 0x1a334d, plane: 'xz', blockW: 24, blockD: 24, seed: 421 });
  const terracottaBand = (x, y, z) => dressedBlockColor(x, y, z, { palette: [0xb45c3c, 0xc26a48], mortarHex: 0x6b3522, plane: 'xy', blockW: 24, courseH: 12, seed: 431 });
  return {
    marbleBase: (x, y, z) => plinthXY(x, y, z),
    marbleMid: (x, y, z) => ((Math.floor(y / 24) % 5 === 4) ? terracottaBand(x, y, z) : bandedXY(x, y, z)),
    marbleBright: (x, y, z) => deckXZ(x, y, z),
    cobaltDark: (x, y, z) => cobaltXZ(x, y, z),
    cobaltLight: (x, y, z) => ((Math.floor(x / 24) + Math.floor(z / 24)) & 1 ? 0x4579ab : 0x386a99),
    brassGold: (x, y, z) => ((Math.floor(x / 12) + Math.floor(y / 12)) & 1 ? 0xd4a644 : 0xba8f36),
    ironDark: (x, y, z) => 0x2c323b,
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
 * Flanking colonnade arcade module (16m x 12m x 16m = 256 x 192 x 256).
 * Placed along X = -24 and mirrored to X = +24.
 */
function buildColonnadeBay(P, options) {
  const g = new VoxelCraftGrid(256, 192, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Stepped marble stylobate plinth (y: 0..15)
  g.box(0, 0, 0, 255, 7, 255, P.marbleBase, 'ashlar');
  g.box(8, 8, 0, 247, 15, 255, P.marbleMid, 'ashlar');

  // Outer backing wall with recessed framed arches & engaged marble pilasters (x: 0..17)
  g.box(0, 16, 0, 17, 159, 255, P.marbleMid, 'ashlar');
  for (const uz of [64, 192]) {
    g.clearBox(4, 36, uz - 26, 17, 118, uz + 26);
    g.box(8, 36, uz - 26, 10, 118, uz + 26, PAL.glassClear, 'glass');
    // Recessed window sill, lintel, jamb reveals, and central mullion
    g.box(0, 32, uz - 30, 5, 36, uz + 30, P.marbleBright, 'ashlar');
    g.box(0, 118, uz - 30, 5, 124, uz + 30, P.marbleBright, 'ashlar');
    g.box(0, 36, uz - 30, 4, 118, uz - 26, P.marbleBright, 'ashlar');
    g.box(0, 36, uz + 26, 4, 118, uz + 30, P.marbleBright, 'ashlar');
    g.box(5, 36, uz - 2, 11, 118, uz + 2, P.brassGold, 'brass');
    g.box(5, 76, uz - 26, 11, 79, uz + 26, P.brassGold, 'brass');
  }
  for (const pz of [0, 122, 244]) {
    const z1 = Math.min(255, pz + 12);
    g.box(0, 16, pz, 2, 26, z1, P.marbleBright, 'ashlar');
    g.box(0, 27, pz + 1, 2, 132, z1 - 1, P.marbleBright, 'ashlar');
    g.box(0, 133, pz, 2, 143, z1, P.marbleBright, 'ashlar');
    g.box(0, 136, pz, 2, 138, z1, P.brassGold, 'brass');
  }

  // Monumental inner colonnade pillars along X = 216..239 and mid-bay piers along X = 112..135
  for (const cz of [32, 128, 224]) {
    g.box(212, 16, cz - 14, 243, 24, cz + 14, P.marbleBright, 'ashlar');
    g.box(216, 25, cz - 10, 239, 132, cz + 10, P.marbleBright, 'ashlar');
    g.box(212, 133, cz - 14, 243, 143, cz + 14, P.marbleBright, 'ashlar');
    g.box(214, 136, cz - 12, 241, 138, cz + 12, P.brassGold, 'brass');

    // Mid-span structural columns supporting the colonnade roof entablature
    g.box(108, 16, cz - 12, 135, 24, cz + 12, P.marbleBright, 'ashlar');
    g.box(112, 25, cz - 9, 131, 132, cz + 9, P.marbleBright, 'ashlar');
    g.box(108, 133, cz - 12, 135, 143, cz + 12, P.marbleBright, 'ashlar');
  }
  // Solid masonry eave corbel brackets along outer backing wall and end-bay spandrel beams
  g.box(18, 128, 0, 34, 143, 255, P.marbleMid, 'ashlar');
  g.box(18, 136, 0, 48, 143, 255, P.marbleBright, 'ashlar');
  g.box(18, 128, 0, 243, 143, 14, P.marbleMid, 'ashlar');
  g.box(18, 128, 241, 243, 143, 255, P.marbleMid, 'ashlar');

  // Entablature, cornice & low cobalt-slate parapet roof (y: 144..191)
  g.box(0, 144, 0, 255, 163, 255, P.marbleBright, 'ashlar');
  g.box(0, 154, 0, 255, 157, 255, P.brassGold, 'brass');
  for (let dy = 0; dy <= 24; dy += 2) {
    const xIn = dy * 3;
    g.box(xIn, 164 + dy, 0, 255 - xIn, Math.min(188, 165 + dy), 255, P.cobaltDark, 'tile');
  }
  g.box(122, 188, 0, 133, 191, 255, P.brassGold, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_colonnade_bay`, g, { lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Dry reflecting basin plaza tile (16m x 4m x 16m = 256 x 64 x 256).
 * Placed at [-8, 0, 16] and mirrored to [+8, 0, 16]. Zero static water voxels.
 */
function buildReflectingBasinTile(P, options) {
  const g = new VoxelCraftGrid(256, 64, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Plaza marble pavement (y: 0..7)
  g.box(0, 0, 0, 255, 7, 255, P.marbleBase, 'ashlar');
  // Raised dry marble reflecting basin curb (x: 24..231, z: 24..231, spillRimY = 1.0m => y = 16)
  g.box(24, 8, 24, 231, 16, 231, P.marbleBright, 'ashlar');
  g.clearBox(36, 4, 36, 219, 16, 219); // Recessed dry stone basin cavity
  g.box(36, 2, 36, 219, 3, 219, P.marbleMid, 'ashlar'); // Solid dry basin floor
  // Brass trim strip around outer coping & corner lamp pedestals
  g.box(22, 14, 22, 233, 15, 26, P.brassGold, 'brass');
  g.box(22, 14, 229, 233, 15, 233, P.brassGold, 'brass');
  for (const [bx, bz] of [[14, 14], [241, 14], [14, 241], [241, 241]]) {
    g.box(bx - 6, 8, bz - 6, bx + 6, 36, bz + 6, P.marbleBright, 'ashlar');
    g.box(bx - 4, 37, bz - 4, bx + 4, 44, bz + 4, P.brassGold, 'brass');
    g.box(bx - 2, 45, bz - 2, bx + 2, 52, bz + 2, PAL.beaconGlow, 'emissive_rune');
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_reflecting_basin`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Grand South Ceremonial Stairway half (16m x 4m x 16m = 256 x 64 x 256) at [-8, 0, 36].
 */
function buildSouthPlazaStair(P, options) {
  const g = new VoxelCraftGrid(256, 64, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Stepped monumental approach ascending northward (from z = 255 to z = 0)
  for (let step = 0; step < 8; step += 1) {
    const yTop = 3 + step * 2;
    const zEnd = 255 - step * 24;
    g.box(0, 0, 0, 255, yTop, zEnd, P.marbleBase, 'ashlar');
  }
  // West ceremonial balustrade cheek wall
  g.box(0, 0, 0, 20, 36, 255, P.marbleBright, 'ashlar');
  g.box(2, 37, 232, 18, 52, 248, P.brassGold, 'brass');
  g.box(6, 53, 236, 14, 60, 244, PAL.beaconGlow, 'emissive_rune');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_south_stair`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Civic Hall South Portico Half (16m x 16m x 16m = 256 x 256 x 256) at [-8, 0, -8].
 */
function buildCivicHallPortico(P, options) {
  const g = new VoxelCraftGrid(256, 256, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Monumental plinth & grand floor slab
  g.box(0, 0, 0, 255, 11, 255, P.marbleBase, 'ashlar');
  // Grand portico columns along south face (z = 224..248)
  for (const cx of [32, 112, 192]) {
    g.box(cx - 12, 12, 220, cx + 12, 24, 248, P.marbleBright, 'ashlar');
    g.box(cx - 9, 25, 224, cx + 9, 176, 244, P.marbleBright, 'ashlar');
    g.box(cx - 13, 177, 219, cx + 13, 190, 249, P.marbleBright, 'ashlar');
    g.box(cx - 10, 182, 222, cx + 10, 185, 246, P.brassGold, 'brass');
  }
  // Inner portal facade wall (z = 128..148) with monumental arched portal
  g.box(0, 12, 128, 255, 212, 148, P.marbleMid, 'ashlar');
  g.clearBox(88, 12, 124, 168, 112, 152);
  const frontStamp = wallFrame(g, 'front', 148);
  steppedPier(frontStamp, {
    center: 64,
    base: 12,
    spring: 112,
    half: 12,
    stone: P.marbleMid,
    trim: P.marbleBright,
  });
  steppedPier(frontStamp, {
    center: 192,
    base: 12,
    spring: 112,
    half: 12,
    stone: P.marbleMid,
    trim: P.marbleBright,
  });
  archRing(frontStamp, {
    center: 128,
    spring: 112,
    radius: 40,
    thickness: 10,
    depth: 6,
    stone: P.marbleBright,
    joint: PAL.mortarWarm,
    key: P.brassGold,
  });

  // Rear hall enclosure extending from portal wall (z = 128) back to z = 0 (Z = -16m) to meet nave flush
  g.box(0, 12, 0, 22, 255, 148, P.marbleMid, 'ashlar');
  g.clearBox(0, 48, 40, 22, 136, 88);
  g.box(9, 48, 40, 11, 136, 88, PAL.glassClear, 'glass');
  g.clearBox(0, 178, 44, 22, 232, 84);
  g.box(9, 178, 44, 11, 232, 84, PAL.glassClear, 'glass');
  // Upper senate gallery floor slab & supporting inner piers behind portal wall
  g.box(23, 156, 0, 255, 162, 127, P.marbleBright, 'ashlar');
  g.box(23, 12, 0, 44, 243, 24, P.marbleBright, 'ashlar');
  g.box(232, 12, 0, 255, 243, 24, P.marbleBright, 'ashlar');
  // Solid hall roof deck (y: 240..255) seamlessly connecting portico to nave and supporting dome drum
  g.box(0, 213, 128, 255, 255, 148, P.marbleMid, 'ashlar');
  g.box(0, 240, 0, 255, 255, 148, P.marbleBright, 'ashlar');

  // Upper entablature & triangular pediment half rising to y = 255 (16m)
  g.box(0, 191, 128, 255, 214, 255, P.marbleBright, 'ashlar');
  g.box(0, 200, 248, 255, 204, 255, P.brassGold, 'brass');
  for (let dy = 0; dy <= 40; dy += 2) {
    const xStart = Math.min(248, dy * 6);
    g.box(xStart, 215 + dy, 132, 255, Math.min(255, 216 + dy), 252, P.cobaltDark, 'tile');
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_civic_portico`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Civic Hall Nave & Apse Wall Block (16m x 16m x 16m = 256 x 256 x 256).
 */
function buildCivicHallNaveWing(P, options) {
  const g = new VoxelCraftGrid(256, 256, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 255, 11, 255, P.marbleBase, 'ashlar');
  // Outer monumental wall (x: 0..20) and rear wall (z: 0..20)
  g.box(0, 12, 0, 20, 255, 255, P.marbleMid, 'ashlar');
  g.box(20, 12, 0, 255, 255, 20, P.marbleMid, 'ashlar');
  // Front wing wall (z: 235..255) enclosing outer wing bay beyond portico so no floor slab cantilevers open
  g.box(20, 12, 235, 144, 255, 255, P.marbleMid, 'ashlar');
  g.clearBox(56, 48, 235, 104, 136, 255);
  g.box(56, 48, 244, 104, 136, 246, PAL.glassClear, 'glass');
  g.clearBox(60, 178, 235, 100, 232, 255);
  g.box(60, 178, 244, 100, 232, 246, PAL.glassClear, 'glass');
  // Interior structural piers supporting gallery slab and roof deck
  g.box(232, 12, 20, 255, 243, 44, P.marbleBright, 'ashlar');
  g.box(232, 12, 232, 255, 243, 255, P.marbleBright, 'ashlar');
  // Upper senate gallery floor slab at y = 160 (10.0m)
  g.box(21, 156, 21, 255, 162, 255, P.marbleBright, 'ashlar');
  // Tall clerestory arched windows with deep reveals, sills, lintels & brass mullions
  for (const uz of [64, 160]) {
    g.clearBox(0, 48, uz - 24, 20, 136, uz + 24);
    g.box(10, 48, uz - 24, 12, 136, uz + 24, PAL.glassClear, 'glass');
    g.box(0, 43, uz - 28, 6, 48, uz + 28, P.marbleBright, 'ashlar');
    g.box(0, 136, uz - 28, 6, 142, uz + 28, P.marbleBright, 'ashlar');
    g.box(6, 48, uz - 2, 13, 136, uz + 2, P.brassGold, 'brass');
    g.box(6, 92, uz - 24, 13, 95, uz + 24, P.brassGold, 'brass');

    g.clearBox(0, 178, uz - 20, 20, 234, uz + 20);
    g.box(10, 178, uz - 20, 12, 234, uz + 20, PAL.glassClear, 'glass');
    g.box(0, 173, uz - 24, 6, 178, uz + 24, P.marbleBright, 'ashlar');
    g.box(0, 234, uz - 24, 6, 239, uz + 24, P.marbleBright, 'ashlar');
    g.box(6, 178, uz - 2, 13, 234, uz + 2, P.brassGold, 'brass');
  }
  // Engaged vertical marble pilasters with brass capitals along exterior flank (x=0..3) & rear (z=0..3)
  for (const pz of [0, 108, 240]) {
    const z1 = Math.min(255, pz + 14);
    g.box(0, 12, pz, 3, 239, z1, P.marbleBright, 'ashlar');
    g.box(0, 154, pz, 4, 160, z1, P.brassGold, 'brass');
    g.box(0, 232, pz, 4, 239, z1, P.brassGold, 'brass');
  }
  for (const px of [118, 236]) {
    g.box(px, 12, 0, Math.min(255, px + 14), 239, 3, P.marbleBright, 'ashlar');
    g.box(px, 154, 0, Math.min(255, px + 14), 160, 4, P.brassGold, 'brass');
    g.box(px, 232, 0, Math.min(255, px + 14), 239, 4, P.brassGold, 'brass');
  }
  // Roof deck recessed inside perimeter parapet/cornice + cobalt skylight frame (y: 240..255)
  g.box(0, 240, 0, 255, 251, 255, P.marbleBright, 'ashlar');
  g.box(0, 252, 0, 255, 255, 8, P.marbleBright, 'ashlar');
  g.box(0, 252, 247, 255, 255, 255, P.marbleBright, 'ashlar');
  g.box(0, 252, 0, 8, 255, 255, P.marbleBright, 'ashlar');
  g.box(0, 247, 0, 255, 249, 2, P.brassGold, 'brass');
  g.box(0, 247, 0, 2, 249, 255, P.brassGold, 'brass');
  // Subtle roof skylight & slate border panel to break up plain white slab
  g.box(38, 252, 54, 198, 253, 202, P.cobaltDark, 'tile');
  g.box(46, 252, 62, 190, 254, 194, P.brassGold, 'brass');
  g.box(52, 252, 68, 184, 253, 188, PAL.glassClear, 'glass');
  g.box(114, 252, 68, 122, 254, 188, P.marbleBright, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_civic_nave_wing`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Central Civic Hall Nave Core (16m x 16m x 16m = 256 x 256 x 256) at [0, 0, -24].
 * Bridges west/east nave wings, portico, and apse while carrying the dome drum solidly.
 */
function buildCivicHallNaveCenter(P, options) {
  const g = new VoxelCraftGrid(256, 256, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 255, 11, 255, P.marbleBase, 'ashlar');
  // Four corner structural piers supporting the upper senate gallery and dome roof deck
  for (const [px, pz] of [[0, 0], [231, 0], [0, 231], [231, 231]]) {
    g.box(px, 12, pz, px + 24, 239, pz + 24, P.marbleBright, 'ashlar');
  }
  // Upper gallery perimeter ring at y = 156..162
  g.box(0, 156, 0, 255, 162, 44, P.marbleBright, 'ashlar');
  g.box(0, 156, 211, 255, 162, 255, P.marbleBright, 'ashlar');
  g.box(0, 156, 44, 44, 162, 211, P.marbleBright, 'ashlar');
  g.box(211, 156, 44, 255, 162, 211, P.marbleBright, 'ashlar');
  // Solid masonry roof deck carrying the dome drum (y: 240..255)
  g.box(0, 240, 0, 255, 255, 255, P.marbleBright, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_civic_nave_center`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Symmetric North Apse Pavilion (16m x 16m x 16m = 256 x 256 x 256) at [0, 0, -36].
 */
function buildCivicHallApse(P, options) {
  const g = new VoxelCraftGrid(256, 256, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  g.box(0, 0, 0, 255, 11, 255, P.marbleBase, 'ashlar');
  // Enclosed west, east, and north monumental walls
  g.box(0, 12, 0, 20, 255, 255, P.marbleMid, 'ashlar');
  g.box(235, 12, 0, 255, 255, 255, P.marbleMid, 'ashlar');
  g.box(20, 12, 0, 235, 255, 20, P.marbleMid, 'ashlar');
  // Upper senate gallery floor slab
  g.box(21, 156, 21, 234, 162, 255, P.marbleBright, 'ashlar');
  // Symmetric north rear tall arched windows with deep reveals, sills, lintels & brass mullions
  for (const ux of [84, 172]) {
    g.clearBox(ux - 22, 48, 0, ux + 22, 136, 20);
    g.box(ux - 22, 48, 10, ux + 22, 136, 12, PAL.glassClear, 'glass');
    g.box(ux - 26, 43, 0, ux + 26, 48, 6, P.marbleBright, 'ashlar');
    g.box(ux - 26, 136, 0, ux + 26, 142, 6, P.marbleBright, 'ashlar');
    g.box(ux - 2, 48, 6, ux + 2, 136, 13, P.brassGold, 'brass');
    g.box(ux - 22, 92, 6, ux + 22, 95, 13, P.brassGold, 'brass');

    g.clearBox(ux - 18, 178, 0, ux + 18, 232, 20);
    g.box(ux - 18, 178, 10, ux + 18, 232, 12, PAL.glassClear, 'glass');
    g.box(ux - 22, 173, 0, ux + 22, 178, 6, P.marbleBright, 'ashlar');
    g.box(ux - 22, 232, 0, ux + 22, 238, 6, P.marbleBright, 'ashlar');
    g.box(ux - 2, 178, 6, ux + 2, 232, 13, P.brassGold, 'brass');
  }
  // Engaged marble pilasters along west, east, and north monumental walls
  for (const px of [0, 121, 241]) {
    g.box(px, 12, 0, Math.min(255, px + 14), 239, 3, P.marbleBright, 'ashlar');
    g.box(px, 154, 0, Math.min(255, px + 14), 160, 4, P.brassGold, 'brass');
    g.box(px, 232, 0, Math.min(255, px + 14), 239, 4, P.brassGold, 'brass');
  }
  for (const pz of [0, 118, 236]) {
    g.box(0, 12, pz, 3, 239, Math.min(255, pz + 14), P.marbleBright, 'ashlar');
    g.box(252, 12, pz, 255, 239, Math.min(255, pz + 14), P.marbleBright, 'ashlar');
  }
  // Roof deck with perimeter parapet coping, brass cornice & cobalt skylight trim (y: 240..255)
  g.box(0, 240, 0, 255, 251, 255, P.marbleBright, 'ashlar');
  g.box(0, 252, 0, 255, 255, 8, P.marbleBright, 'ashlar');
  g.box(0, 252, 0, 8, 255, 255, P.marbleBright, 'ashlar');
  g.box(247, 252, 0, 255, 255, 255, P.marbleBright, 'ashlar');
  g.box(0, 247, 0, 255, 249, 2, P.brassGold, 'brass');
  g.box(44, 252, 44, 211, 253, 198, P.cobaltDark, 'tile');
  g.box(52, 252, 52, 203, 254, 190, P.brassGold, 'brass');
  g.box(58, 252, 58, 197, 253, 184, PAL.glassClear, 'glass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_civic_apse_n`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Colonnaded Dome Drum Half (16m x 12m x 16m = 256 x 192 x 256) at [-8, 16, -20].
 */
function buildDomeDrumHalf(P, options) {
  const g = new VoxelCraftGrid(256, 192, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Semicylindrical drum centered at x = 255, z = 128, outer radius 124 vox (7.75m), inner 104 vox
  const cx = 255;
  const cz = 128;
  for (let x = 128; x <= 255; x += 2) {
    for (let z = 0; z <= 255; z += 2) {
      const r = Math.hypot(x - cx, z - cz);
      if (r >= 104 && r <= 124) {
        g.box(x, 0, z, Math.min(255, x + 1), 176, Math.min(255, z + 1), P.marbleBright, 'ashlar');
      }
      if (r >= 100 && r <= 128) {
        g.box(x, 177, z, Math.min(255, x + 1), 191, Math.min(255, z + 1), P.marbleBright, 'ashlar');
      }
    }
  }
  // Brass drum cornice band
  for (let a = 0; a < 12; a += 1) {
    const ang = (Math.PI * 0.5) + (a / 11) * Math.PI;
    const px = Math.round(cx + Math.cos(ang) * 124);
    const pz = Math.round(cz + Math.sin(ang) * 124);
    if (px >= 4 && px <= 251 && pz >= 4 && pz <= 251) {
      g.box(px - 4, 16, pz - 4, px + 4, 176, pz + 4, P.brassGold, 'brass');
    }
  }

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_dome_drum_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Ribbed Cobalt-Slate and Gilded-Brass Dome Crown (16m x 8m x 16m = 256 x 128 x 256) at [0, 28, -20].
 * Peaking at exact y = 127 => 36.0m total landmark height (+172.0m world elevation).
 */
function buildDomeCrown(P, options) {
  const g = new VoxelCraftGrid(256, 128, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 128;
  const cz = 128;
  const R = 122;
  for (let y = 0; y <= 96; y += 8) {
    const t = y / 96;
    const rad = Math.round(R * Math.cos(t * Math.PI * 0.5));
    const inner = Math.max(0, rad - 12);
    const bandHex = (Math.floor(y / 12) & 1) ? 0x2c5b8a : 0x36699c;
    const y1 = Math.min(96, y + 7);
    for (let x = cx - rad; x <= cx + rad; x += 8) {
      for (let z = cz - rad; z <= cz + rad; z += 8) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= rad && d >= inner) {
          const angle = Math.atan2(z - cz, x - cx);
          const rib = Math.abs(Math.sin(angle * 8)) < 0.14;
          const hex = rib ? 0xd0a242 : bandHex;
          const matKey = rib ? 'brass' : 'tile';
          g.box(x, y, z, Math.min(255, x + 7), y1, Math.min(255, z + 7), hex, matKey);
        }
      }
    }
  }

  // Cupola lantern & gilded finial rising to y = 127 (36.0m)
  g.box(cx - 18, 92, cz - 18, cx + 18, 112, cz + 18, P.marbleBright, 'ashlar');
  g.clearBox(cx - 12, 96, cz - 18, cx + 12, 108, cz + 18);
  g.clearBox(cx - 18, 96, cz - 12, cx + 18, 108, cz + 12);
  g.box(cx - 10, 96, cz - 10, cx + 10, 108, cz + 10, PAL.beaconGlow, 'emissive_rune');
  g.box(cx - 14, 113, cz - 14, cx + 14, 118, cz + 14, P.brassGold, 'brass');
  g.box(cx - 3, 119, cz - 3, cx + 3, 127, cz + 3, P.brassGold, 'brass');

  if (options?.inspectGrid && !options._rootInspected) { options._rootInspected = true; options.inspectGrid(g, 'root'); }
  return buildCraftAssetHandle(`${entryId}_dome_crown`, g, {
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
    id: 'sock_hall_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -1.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -4.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -1.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_reflecting_basin_w',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 0.0, z: 24.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 1.0, z: 22.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 0.0, z: 24.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_reflecting_basin_e',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 0.0, z: 24.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 1.0, z: 22.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 0.0, z: 24.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_civic_hall_rostrum',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -17.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -19.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -17.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_senate_gallery_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.0, z: -18.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.0, z: -19.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.0, z: -17.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_west_colonnade_brazier',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -16.5, y: 0.0, z: 8.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -18.0, y: 0.0, z: 8.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -16.0, y: 0.0, z: 8.0 }), yaw: Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'hall_portal', kind: 'door', socket: 'sock_hall_portal', at: Object.freeze([0.0, 0.0, -4.0]) }),
    Object.freeze({ id: 'reflecting_basin_w', kind: 'water', socket: 'sock_reflecting_basin_w', at: Object.freeze([-8.0, 1.0, 16.0]) }),
    Object.freeze({ id: 'reflecting_basin_e', kind: 'water', socket: 'sock_reflecting_basin_e', at: Object.freeze([8.0, 1.0, 16.0]) }),
    Object.freeze({ id: 'civic_hall_rostrum', kind: 'text', socket: 'sock_civic_hall_rostrum', at: Object.freeze([0.0, 0.0, -20.0]) }),
    Object.freeze({ id: 'senate_gallery_bench', kind: 'seat', socket: 'sock_senate_gallery_bench', at: Object.freeze([0.0, 10.0, -20.0]) }),
    Object.freeze({ id: 'west_colonnade_brazier', kind: 'light', socket: 'sock_west_colonnade_brazier', at: Object.freeze([-18.0, 0.0, 8.0]) }),
  ]),
});

export function buildVisual(ctx = {}) {
  const options = (ctx && typeof ctx === 'object') ? { ...ctx, _rootInspected: false } : { _rootInspected: false };
  const layout = options.layout ?? null;
  const P = makePainters();

  const colBase = buildColonnadeBay(P, options);
  const colW1 = transformPartHandle(colBase, `${entryId}_col_w1`, false, false);
  const colW2 = transformPartHandle(colBase, `${entryId}_col_w2`, false, false);
  const colE0 = transformPartHandle(colBase, `${entryId}_col_e0`, true, false);
  const colE1 = transformPartHandle(colBase, `${entryId}_col_e1`, true, false);
  const colE2 = transformPartHandle(colBase, `${entryId}_col_e2`, true, false);

  const basinW = buildReflectingBasinTile(P, options);
  const basinE = transformPartHandle(basinW, `${entryId}_reflecting_basin_e`, true, false);

  const stairW = buildSouthPlazaStair(P, options);
  const stairE = transformPartHandle(stairW, `${entryId}_south_stair_e`, true, false);

  const porticoW = buildCivicHallPortico(P, options);
  const porticoE = transformPartHandle(porticoW, `${entryId}_civic_portico_e`, true, false);

  const naveNW = buildCivicHallNaveWing(P, options);
  const naveNE = transformPartHandle(naveNW, `${entryId}_civic_nave_ne`, true, false);
  const naveCenter = buildCivicHallNaveCenter(P, options);
  const naveApseN = buildCivicHallApse(P, options);

  const drumW = buildDomeDrumHalf(P, options);
  const drumE = transformPartHandle(drumW, `${entryId}_dome_drum_e`, true, false);
  const domeCrown = buildDomeCrown(P, options);

  const specs = [
    { name: 'colonnade_w_s', localOffset: [-24, 0, 24], handle: colBase },
    { name: 'colonnade_w_m', localOffset: [-24, 0, 8], handle: colW1 },
    { name: 'colonnade_w_n', localOffset: [-24, 0, -8], handle: colW2 },
    { name: 'colonnade_e_s', localOffset: [24, 0, 24], handle: colE0 },
    { name: 'colonnade_e_m', localOffset: [24, 0, 8], handle: colE1 },
    { name: 'colonnade_e_n', localOffset: [24, 0, -8], handle: colE2 },
    { name: 'reflecting_basin_w', localOffset: [-8, 0, 16], handle: basinW },
    { name: 'reflecting_basin_e', localOffset: [8, 0, 16], handle: basinE },
    { name: 'south_stair_w', localOffset: [-8, 0, 36], handle: stairW },
    { name: 'south_stair_e', localOffset: [8, 0, 36], handle: stairE },
    { name: 'civic_portico_w', localOffset: [-8, 0, -8], handle: porticoW },
    { name: 'civic_portico_e', localOffset: [8, 0, -8], handle: porticoE },
    { name: 'civic_nave_nw', localOffset: [-16, 0, -24], handle: naveNW },
    { name: 'civic_nave_ne', localOffset: [16, 0, -24], handle: naveNE },
    { name: 'civic_nave_center', localOffset: [0, 0, -24], handle: naveCenter },
    { name: 'civic_apse_n', localOffset: [0, 0, -36], handle: naveApseN },
    { name: 'dome_drum_w', localOffset: [-4, 16, -20], handle: drumW },
    { name: 'dome_drum_e', localOffset: [4, 16, -20], handle: drumE },
    { name: 'dome_crown', localOffset: [0, 28, -20], handle: domeCrown },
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
