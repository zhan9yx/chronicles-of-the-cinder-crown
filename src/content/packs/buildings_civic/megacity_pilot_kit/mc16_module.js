/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc16_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-16
 * Colonnaded Domed Civic Hall (Tier 4 Acropolis, Zone F: L17 Hero Landmark).
 *
 * Nominal footprint: 40m (X) x 32m (Z) x 36m (Y peak via ribbed sea-slate dome & brass lantern).
 * Symmetrical modular 0.0625m assembly (all sub-grids <= 16m per axis):
 *   1. nave_wing_bay (12m x 16m x 16m, 192x256x256 vox) instanced 4x at corners
 *   2. central_portico_bay (16m x 16m x 16m, 256x256x256 vox) instanced 2x at South & North
 *   3. dome_drum_quadrant (11m x 10m x 11m, 176x160x176 vox) instanced 4x around (0, 16, 0)
 *   4. ribbed_dome_quadrant (11m x 10m x 11m, 176x160x176 vox) instanced 4x around (0, 26, 0)
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

function _pbDownsampleGridSmart(src, factor = 2) {
  const nx = Math.max(1, Math.ceil(src.dimX / factor));
  const ny = Math.max(1, Math.ceil(src.dimY / factor));
  const nz = Math.max(1, Math.ceil(src.dimZ / factor));
  const srcMatKeys = Array.isArray(src.materialKeys) && src.materialKeys.length > 0
    ? [...src.materialKeys]
    : ['ashlar'];
  const dst = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: src.voxelSizeMeters * factor,
    materialKeys: srcMatKeys,
  });
  const emissiveIds = new Set();
  for (let i = 0; i < srcMatKeys.length; i += 1) {
    if (typeof srcMatKeys[i] === 'string' && srcMatKeys[i].includes('emissive')) {
      emissiveIds.add(i + 1);
    }
  }
  const minFill = Math.max(1, Math.floor((factor * factor * factor) * 0.25));
  const emissiveMin = factor >= 4 ? 4 : 2;
  for (let y = 0; y < ny; y += 1) {
    const sy0 = y * factor;
    const sy1 = Math.min(src.dimY, sy0 + factor);
    for (let z = 0; z < nz; z += 1) {
      const sz0 = z * factor;
      const sz1 = Math.min(src.dimZ, sz0 + factor);
      for (let x = 0; x < nx; x += 1) {
        const sx0 = x * factor;
        const sx1 = Math.min(src.dimX, sx0 + factor);
        let best = 0;
        let emissive = 0;
        let emissiveCount = 0;
        let count = 0;
        const counts = new Map();
        let topCount = 0;
        for (let sy = sy0; sy < sy1; sy += 1) {
          const yOff = sy * src._strideY;
          for (let sz = sz0; sz < sz1; sz += 1) {
            const zOff = yOff + sz * src._strideZ;
            for (let sx = sx0; sx < sx1; sx += 1) {
              const v = src.cells[zOff + sx];
              if (!v) continue;
              count += 1;
              const matId = (v >>> 24) & 0xff;
              if (emissiveIds.has(matId)) {
                emissive = v;
                emissiveCount += 1;
              }
              const c = (counts.get(v) || 0) + 1;
              counts.set(v, c);
              if (c > topCount) {
                topCount = c;
                best = v;
              }
            }
          }
        }
        const useEmissive = emissive && emissiveCount >= emissiveMin && emissiveCount >= topCount;
        const chosen = useEmissive ? emissive : (count >= minFill ? best : 0);
        if (chosen) dst.cells[dst._idx(x, y, z)] = chosen;
      }
    }
  }
  return dst;
}

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const kitId = 'MC-16';
export const entryId = 'mc16_colonnaded_domed_civic_hall';

const VS = 0.0625; // 16 voxels per meter

const CANONICAL_MATERIALS = Object.freeze([
  'ashlar',
  'stone',
  'tile',
  'brass',
  'iron',
  'glass',
  'emissive_rune',
]);

const SEMANTIC_MATERIAL_IDS = Object.freeze({
  stone: 2,
  ashlar: 3,
  tile: 6,
  brass: 10,
  iron: 11,
  glass: 17,
  emissive_rune: 18,
});

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zoneIds: Object.freeze(['Zone F']),
  landmarkIds: Object.freeze(['L17']),
  tierRange: Object.freeze(['Tier 4']),
  nominalFootprintM: Object.freeze({ width: 40, depth: 32, height: 36 }),
  origin: 'bottom_center',
  uniqueSubGrids: 4,
  instancedParts: 14,
  dryHydraulic: false,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_civic_hall_south_portico',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 16.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 15.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 13.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_civic_hall_north_portico',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: -16.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: -15.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: -13.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_civic_hall_rotunda_dais',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 1.8 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 1.8 }), yaw: Math.PI }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 40.0,
  depthM: 32.0,
  storeyHeightsM: Object.freeze([10.0, 6.0, 10.0, 10.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 8.0,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'ceremonial_portico_primary',
      planeCoordM: 16.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 40.0,
      flushFace: false,
      cornerType: 'peristyle_colonnade',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'ceremonial_portico_secondary',
      planeCoordM: -16.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 40.0,
      flushFace: false,
      cornerType: 'peristyle_colonnade',
    }),
    Object.freeze({
      side: 'left',
      kind: 'freestanding_colonnade_flank',
      planeCoordM: -20.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 32.0,
      flushFace: false,
      cornerType: 'peristyle_colonnade',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freestanding_colonnade_flank',
      planeCoordM: 20.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 32.0,
      flushFace: false,
      cornerType: 'peristyle_colonnade',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_civic_hall_south_portico',
      portId: 'port_civic_hall_south_portico',
      role: 'primary_civic_portico_south',
      at: Object.freeze([0.0, 1.0, 15.0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 6.0,
      clearHeightM: 8.0,
      thresholdY: 1.0,
    }),
    Object.freeze({
      socketId: 'sock_civic_hall_north_portico',
      portId: 'port_civic_hall_north_portico',
      role: 'secondary_civic_portico_north',
      at: Object.freeze([0.0, 1.0, -15.0]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 6.0,
      clearHeightM: 8.0,
      thresholdY: 1.0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mc16_crepidoma_full',
      minX: -20.0,
      maxX: 20.0,
      minZ: -16.0,
      maxZ: 16.0,
      baseY: 0.0,
      topY: 1.0,
      profile: 'stepped_acropolis_crepidoma',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'crepidoma_foundation_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 1.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'nave_peristyle_and_drum_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([1.0, 26.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'nave_cornice_quoin_band',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_stone_quoin_cornice_band',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([13.5, 16.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'ribbed_dome_and_wing_slate_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([14.0, 36.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_portico_brazier_sw', kind: 'brazier', at: Object.freeze([-7.625, 2.375, 15.25]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.0 }),
    Object.freeze({ id: 'fix_portico_brazier_se', kind: 'brazier', at: Object.freeze([7.625, 2.375, 15.25]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.0 }),
    Object.freeze({ id: 'fix_portico_brazier_nw', kind: 'brazier', at: Object.freeze([-7.625, 2.375, -15.25]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.0 }),
    Object.freeze({ id: 'fix_portico_brazier_ne', kind: 'brazier', at: Object.freeze([7.625, 2.375, -15.25]), normal: Object.freeze([0, 1, 0]), clearanceM: 0.0 }),
    Object.freeze({ id: 'fix_pediment_sunburst_south', kind: 'pediment_emblem', at: Object.freeze([0.0, 13.75, 14.375]), normal: Object.freeze([0, 0, 1]), clearanceM: 12.75 }),
    Object.freeze({ id: 'fix_pediment_sunburst_north', kind: 'pediment_emblem', at: Object.freeze([0.0, 13.75, -14.375]), normal: Object.freeze([0, 0, -1]), clearanceM: 12.75 }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_civic_hall_south_portico',
      kind: 'door',
      socket: 'sock_civic_hall_south_portico',
      at: Object.freeze([0.0, 1.0, 15.0]),
    }),
    Object.freeze({
      id: 'port_civic_hall_north_portico',
      kind: 'door',
      socket: 'sock_civic_hall_north_portico',
      at: Object.freeze([0.0, 1.0, -15.0]),
    }),
    Object.freeze({
      id: 'port_civic_hall_rotunda_dais',
      kind: 'station',
      domain: 'civic_assembly',
      socket: 'sock_civic_hall_rotunda_dais',
      at: Object.freeze([0.0, 1.0, 0.0]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '柱廊议政穹顶主殿',
  nameEn: 'Colonnaded Domed Civic Hall',
  tierRange: Object.freeze(['Tier 4']),
  zoneIds: Object.freeze(['Zone F']),
  landmarkIds: Object.freeze(['L17']),
  nominalSizeM: Object.freeze([40, 32, 36]),
  voxelSizeMeters: VS,
  dryHydraulic: false,
  hasKineticParts: false,
  semanticMaterials: SEMANTIC_MATERIAL_IDS,
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
});

export const spec = Object.freeze({
  id: entryId,
  kitId,
  nameZh: moduleMeta.nameZh,
  nameEn: moduleMeta.nameEn,
  tierRange: moduleMeta.tierRange,
  nominalSizeM: moduleMeta.nominalSizeM,
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -20.0, y: 0.0, z: -16.0 }),
    max: Object.freeze({ x: 20.0, y: 36.0, z: 16.0 }),
  }),
  dryHydraulic: false,
  hasKineticParts: false,
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  frontageSpec,
});

function createPalette() {
  return {
    limestoneBase: paint('ashlar', 0xc2b8a8, { plane: 'xy', courseH: 12, blockW: 28, mortar: false, variance: 0.025 }),
    limestoneBaseSide: paint('ashlar', 0xc2b8a8, { plane: 'zy', courseH: 12, blockD: 28, mortar: false, variance: 0.025 }),
    limestoneMain: paint('ashlar', 0xd8d0bf, { plane: 'xy', courseH: 12, blockW: 28, mortar: false, variance: 0.025 }),
    limestoneSide: paint('ashlar', 0xd8d0bf, { plane: 'zy', courseH: 12, blockD: 28, mortar: false, variance: 0.025 }),
    limestoneLight: paint('ashlar', 0xe6e0d2, { plane: 'xy', courseH: 12, blockW: 24, mortar: false, variance: 0.02 }),
    limestoneLightSide: paint('ashlar', 0xe6e0d2, { plane: 'zy', courseH: 12, blockD: 24, mortar: false, variance: 0.02 }),
    limestoneDeck: paint('ashlar', 0xdfd8c7, { plane: 'xz', blockW: 16, blockD: 16, mortar: true, variance: 0.03 }),
    limestoneDeckDark: paint('ashlar', 0x9b9588, { plane: 'xz', blockW: 12, blockD: 12, mortar: false, variance: 0.025 }),
    tympanumStone: paint('ashlar', 0xbab1a1, { plane: 'xy', courseH: 10, blockW: 20, mortar: false, variance: 0.02 }),
    ashlarTrim: paint('ashlar', 0xebe5d7, { plane: 'xy', courseH: 10, blockW: 20, mortar: false, variance: 0.018 }),
    limestoneJoint: 0xaba292,
    slateDark: paint('tile', 0x3b4d63, { plane: 'xy', courseH: 12, blockW: 24, mortar: false, variance: 0.02 }),
    slateMid: paint('tile', 0x485c75, { plane: 'xy', courseH: 12, blockW: 24, mortar: false, variance: 0.02 }),
    slateLight: paint('tile', 0x566c86, { plane: 'xy', courseH: 12, blockW: 24, mortar: false, variance: 0.02 }),
    brassWarm: paint('metal', 0xc9a04a),
    ironDark: paint('metal', 0x2c343e),
    glassTint: paint('glaze', 0x9ec0d8),
    lanternGlow: 0xffd584,
  };
}

/**
 * Sub-grid 1: `nave_wing_bay` (12m x 16m x 16m = 192 x 256 x 256 vox)
 * Monumental Tier 4 limestone colonnade wing:
 * - Stepped crepidoma plinth (y = 0..15)
 * - 9.0m clear ground colonnade (y = 16..160) with tall archRing arcades & fluted steppedPier pilasters
 * - Tall arched clerestory windows (glass + emissive_rune) at y = 164..214
 * - Carved limestone entablature cornice at y = 216..224 (14.0m)
 * - Steep 48-degree deep sea-slate roof rising to ridge at y = 255 (16.0m)
 */
function buildNaveWingGrid(pal) {
  const W = 192; // 12m
  const H = 256; // 16m
  const D = 256; // 16m
  const g = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });

  const PLINTH_Y = 16; // 1.0m
  const ARCADE_TOP = 160; // 10.0m (9.0m clear ground height)
  const CORNICE_Y = 216; // 13.5m..14.0m
  const EAVE_Y = 224; // 14.0m

  // 1. Full-footprint stepped limestone crepidoma plinth (y = 0..15) with orthogonal XZ peristyle paving
  g.box(0, 0, 0, W - 1, 7, D - 1, pal.limestoneBase, 'stone');
  g.box(0, 8, 0, W - 1, PLINTH_Y - 1, D - 1, pal.limestoneDeck, 'ashlar');
  // Peristyle floor stone border runner
  g.box(16, 12, 196, W - 17, PLINTH_Y - 1, 224, pal.limestoneDeckDark, 'stone');
  // Exterior front step terrace along +Z edge (z = 244..255)
  g.clearBox(0, 12, 248, W - 1, 15, 255);
  g.clearBox(0, 8, 252, W - 1, 11, 255);

  // 2. Monumental Colonnade Walls (outer front z = 232..242, side walls x = 4..14 & 177..187, inner gallery wall z = 188..196)
  // Front facade wall (+Z)
  g.box(4, PLINTH_Y, 232, W - 5, CORNICE_Y - 1, 242, pal.limestoneMain, 'ashlar');
  // Side facade walls (-X and +X) using orthogonal ZY masonry painter
  g.box(4, PLINTH_Y, 0, 14, CORNICE_Y - 1, 242, pal.limestoneSide, 'ashlar');
  g.box(W - 15, PLINTH_Y, 0, W - 5, CORNICE_Y - 1, 242, pal.limestoneSide, 'ashlar');
  // Inner colonnade nave wall separating covered peristyle from interior hall
  g.box(14, PLINTH_Y, 184, W - 15, ARCADE_TOP - 1, 192, pal.limestoneBase, 'ashlar');
  // Interior coffered ceiling slab at y = 160..165
  g.box(4, ARCADE_TOP, 0, W - 5, ARCADE_TOP + 5, 242, pal.limestoneLight, 'ashlar');

  // 3. ArchitecturalRelief on Front (+Z, plane = 242) — 3 tall 4.0m bays (u = 32, 96, 160)
  const frontFrame = wallFrame(g, 'front', 242);
  for (const u of [32, 96, 160]) {
    // Tall semicircular colonnade arcade opening (y = 16..138)
    g.clearBox(u - 20, PLINTH_Y, 230, u + 20, 116, 246);
    for (let dx = -20; dx <= 20; dx += 1) {
      const ah = Math.floor(Math.sqrt(Math.max(0, 20 * 20 - dx * dx)));
      g.clearBox(u + dx, 116, 230, u + dx, 116 + ah, 246);
    }
    archRing(frontFrame, {
      center: u,
      spring: 116,
      radius: 20,
      thickness: 4,
      depth: 6,
      stone: pal.limestoneMain,
      joint: pal.limestoneJoint,
      key: pal.brassWarm,
    });
    // Hanging bronze portico lantern inside bay ceiling (y = 128..140, well clear of pedestrian headroom)
    g.box(u - 1, 140, 210, u + 1, 159, 212, pal.ironDark, 'iron');
    g.box(u - 4, 136, 207, u + 4, 140, 215, pal.brassWarm, 'brass');
    g.box(u - 3, 128, 208, u + 3, 135, 214, pal.lanternGlow, 'emissive_rune');
    g.box(u - 4, 125, 207, u + 4, 127, 215, pal.ironDark, 'iron');

    // Open interior nave arch matching front bay
    g.clearBox(u - 18, PLINTH_Y, 182, u + 18, 120, 194);

    // Tall recessed arched clerestory window above colonnade (y = 166..210) with dark iron mullions & glowing backing
    g.box(u - 18, 164, 240, u + 18, 168, 246, pal.limestoneLight, 'ashlar');
    g.clearBox(u - 14, 168, 230, u + 14, 202, 246);
    for (let dx = -14; dx <= 14; dx += 1) {
      const ah = Math.floor(Math.sqrt(Math.max(0, 14 * 14 - dx * dx)));
      g.clearBox(u + dx, 196, 230, u + dx, 196 + ah, 246);
    }
    // 4-vox deep warm glowing backing behind crisp 4-vox dark wrought-iron cross mullions
    g.box(u - 14, 168, 232, u + 14, 208, 236, pal.lanternGlow, 'emissive_rune');
    g.box(u - 2, 168, 237, u + 2, 208, 241, pal.ironDark, 'iron');
    g.box(u - 14, 184, 237, u + 14, 188, 241, pal.ironDark, 'iron');
    archRing(frontFrame, {
      center: u,
      spring: 196,
      radius: 14,
      thickness: 4,
      depth: 5,
      stone: pal.limestoneLight,
      joint: pal.limestoneJoint,
      key: pal.brassWarm,
    });
  }
  // Fluted steppedPier pilasters with brass capital astragals framing front colonnade bays
  for (const u of [8, 64, 128, 184]) {
    steppedPier(frontFrame, {
      center: u,
      base: PLINTH_Y,
      spring: ARCADE_TOP - 4,
      half: 3,
      stone: pal.limestoneMain,
      trim: pal.limestoneLight,
    });
    g.box(Math.max(0, u - 5), ARCADE_TOP - 10, 240, Math.min(W - 1, u + 5), ARCADE_TOP - 6, 246, pal.brassWarm, 'brass');
  }

  // Side colonnade arches & pilasters on -X (plane = 4) and +X (plane = 187)
  for (const [face, plane, cx0, cx1] of [
    ['left', 4, 0, 16],
    ['right', W - 5, W - 17, W - 1],
  ]) {
    const sideFrame = wallFrame(g, face, plane);
    for (const uz of [36, 100, 164, 214]) {
      const r = uz === 214 ? 14 : 20;
      g.clearBox(cx0, PLINTH_Y, uz - r, cx1, 116, uz + r);
      for (let dz = -r; dz <= r; dz += 1) {
        const ah = Math.floor(Math.sqrt(Math.max(0, r * r - dz * dz)));
        g.clearBox(cx0, 116, uz + dz, cx1, 116 + ah, uz + dz);
      }
      archRing(sideFrame, {
        center: uz,
        spring: 116,
        radius: r,
        thickness: 4,
        depth: 5,
        stone: pal.limestoneSide,
        joint: pal.limestoneJoint,
        key: pal.brassWarm,
      });
      // Deep recessed glowing arched clerestory window with dark iron mullions above side bay
      if (uz < 200) {
        const sillX0 = face === 'left' ? 0 : W - 8;
        const sillX1 = face === 'left' ? 7 : W - 1;
        g.box(sillX0, 164, uz - 16, sillX1, 168, uz + 16, pal.limestoneLightSide, 'ashlar');
        g.clearBox(cx0, 168, uz - 13, cx1, 206, uz + 13);
        const gx0 = face === 'left' ? 9 : W - 14;
        const gx1 = face === 'left' ? 13 : W - 10;
        const mx0 = face === 'left' ? 4 : W - 9;
        const mx1 = face === 'left' ? 8 : W - 5;
        g.box(gx0, 168, uz - 13, gx1, 206, uz + 13, pal.lanternGlow, 'emissive_rune');
        g.box(mx0, 168, uz - 2, mx1, 206, uz + 2, pal.ironDark, 'iron');
        g.box(mx0, 184, uz - 13, mx1, 188, uz + 13, pal.ironDark, 'iron');
        archRing(sideFrame, {
          center: uz,
          spring: 196,
          radius: 13,
          thickness: 4,
          depth: 4,
          stone: pal.limestoneLightSide,
          joint: pal.limestoneJoint,
          key: pal.brassWarm,
        });
      }
    }
    for (const uz of [6, 68, 132, 194, 236]) {
      steppedPier(sideFrame, {
        center: uz,
        base: PLINTH_Y,
        spring: ARCADE_TOP - 4,
        half: 2,
        stone: pal.limestoneSide,
        trim: pal.limestoneLightSide,
      });
      const bx0 = face === 'left' ? 0 : W - 7;
      const bx1 = face === 'left' ? 6 : W - 1;
      g.box(bx0, ARCADE_TOP - 10, Math.max(0, uz - 4), bx1, ARCADE_TOP - 6, Math.min(D - 1, uz + 4), pal.brassWarm, 'brass');
    }
  }

  // 4. Carved Limestone Entablature Cornice with Dentils & Roof Balustrade Parapet (y = 216..232)
  g.box(2, CORNICE_Y, 0, W - 3, CORNICE_Y + 3, 245, pal.limestoneMain, 'ashlar');
  // Rhythmic projecting dentil blocks along front & side eaves
  for (let dx = 4; dx < W - 4; dx += 12) {
    g.box(dx, CORNICE_Y + 1, 244, dx + 5, CORNICE_Y + 4, 248, pal.limestoneLight, 'ashlar');
  }
  for (let dz = 4; dz < 240; dz += 12) {
    g.box(0, CORNICE_Y + 1, dz, 3, CORNICE_Y + 4, dz + 5, pal.limestoneLightSide, 'ashlar');
    g.box(W - 4, CORNICE_Y + 1, dz, W - 1, CORNICE_Y + 4, dz + 5, pal.limestoneLightSide, 'ashlar');
  }
  g.box(0, CORNICE_Y + 4, 0, W - 1, EAVE_Y, 249, pal.limestoneLight, 'ashlar');
  // Brass frieze inlay band
  g.box(2, CORNICE_Y + 2, 245, W - 3, CORNICE_Y + 3, 247, pal.brassWarm, 'brass');

  // Sculpted perimeter roof parapet pedestals & balustrade rail along front & outer side eaves
  for (const px of [8, 64, 128, 184]) {
    g.box(px - 5, EAVE_Y + 1, 240, px + 5, EAVE_Y + 12, 248, pal.limestoneLight, 'ashlar');
    g.box(px - 3, EAVE_Y + 13, 242, px + 3, EAVE_Y + 16, 246, pal.brassWarm, 'brass');
  }
  g.box(4, EAVE_Y + 8, 242, W - 5, EAVE_Y + 10, 246, pal.limestoneLight, 'ashlar');
  for (let bx = 18; bx < W - 18; bx += 10) {
    g.box(bx, EAVE_Y + 1, 242, bx + 4, EAVE_Y + 8, 246, pal.limestoneMain, 'ashlar');
  }

  // 5. Steep 48-Degree Deep Sea-Slate Roof (y = 225..255 -> 14.0m..16.0m)
  // Slopes cleanly upward from front eave (z = 240) toward interior ridge (z = 0..206)
  for (let dy = 0; dy <= 30; dy += 1) {
    const y = EAVE_Y + 1 + dy;
    const zInset = Math.round(dy / 1.11); // ~48 degrees slope (tan(48) = 1.11)
    const zMax = Math.max(0, 240 - zInset);
    const xInset = Math.min(28, zInset);
    g.box(xInset, y, 0, W - 1 - xInset, y, zMax, dy % 4 === 0 ? pal.slateLight : pal.slateDark, 'tile');
  }
  // Brass ridge cresting along roof crown at y = 255 (16.0m)
  g.box(28, 255, 0, W - 29, 255, 196, pal.slateDark, 'tile');
  g.box(28, 255, 192, W - 29, 255, 196, pal.ashlarTrim, 'ashlar');
  g.box(28, 255, 0, W - 29, 255, 6, pal.brassWarm, 'brass');

  return g;
}

/**
 * Sub-grid 2: `central_portico_bay` (16m x 16m x 16m = 256 x 256 x 256 vox)
 * Grand central ceremonial entrance portico:
 * - Ceremonial limestone steps ascending from Z=+16m to portico deck
 * - 4 monumental fluted columns & grand central semicircular portal (6m wide x 8m tall)
 * - Classical triangular pediment with recessed tympanum & gleaming brass civic sunburst emblem
 */
function buildCentralPorticoGrid(pal) {
  const DIM = 256; // 16m x 16m x 16m
  const g = new VoxelCraftGrid(DIM, DIM, DIM, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });

  const PLINTH_Y = 16; // 1.0m
  const COL_TOP = 176; // 11.0m
  const ENTAB_TOP = 196; // 12.25m

  // 1. Full 16m x 16m crepidoma plinth & grand ceremonial steps on +Z (z = 224..255, minY === 0)
  g.box(0, 0, 0, DIM - 1, 7, 232, pal.limestoneBase, 'stone');
  g.box(0, 8, 0, DIM - 1, PLINTH_Y - 1, 232, pal.limestoneDeck, 'ashlar');
  // Central rotunda ceremonial floor medallion & dark stone runner
  g.box(96, 12, 0, 159, PLINTH_Y - 1, 224, pal.limestoneDeckDark, 'stone');
  g.box(108, 12, 0, 147, PLINTH_Y - 1, 224, pal.limestoneLight, 'ashlar');
  // 4 grand stone stair flights rising cleanly from y = 0..15 along +Z (z = 226..255)
  for (let s = 0; s < 4; s += 1) {
    const syTop = 3 + s * 4;
    const szFront = 255 - s * 7;
    g.box(16, 0, szFront - 6, DIM - 17, syTop - 1, szFront, pal.limestoneBase, 'stone');
    g.box(16, syTop, szFront - 6, DIM - 17, syTop, szFront, pal.limestoneLight, 'ashlar');
  }
  // Flanking sculpted stair cheek-walls with recessed stone panels & bronze braziers
  for (const cx of [7, DIM - 8]) {
    g.box(cx - 7, 0, 226, cx + 7, 28, 255, pal.limestoneMain, 'ashlar');
    g.box(cx - 8, 27, 225, cx + 8, 30, 255, pal.limestoneLight, 'ashlar');
    g.box(cx - 6, 8, 234, cx + 6, 22, 248, pal.tympanumStone, 'ashlar');
    // Bronze & wrought-iron tripod brazier with glowing embers
    g.box(cx - 5, 31, 236, cx + 5, 35, 248, pal.ironDark, 'iron');
    g.box(cx - 6, 35, 235, cx + 6, 39, 249, pal.brassWarm, 'brass');
    g.box(cx - 4, 38, 237, cx + 4, 44, 247, pal.lanternGlow, 'emissive_rune');
  }

  // 2. Monumental Front Portico Columns (4 columns at x = 20, 84, 172, 236, z = 218..232)
  const portFrame = wallFrame(g, 'front', 226);
  for (const ux of [20, 84, 172, 236]) {
    steppedPier(portFrame, {
      center: ux,
      base: PLINTH_Y,
      spring: COL_TOP,
      half: 6,
      stone: pal.limestoneLight,
      trim: pal.limestoneMain,
    });
    // Molded Attic plinth base & bold brass capital collar
    g.box(ux - 9, PLINTH_Y, 217, ux + 9, PLINTH_Y + 7, 235, pal.limestoneLight, 'ashlar');
    g.box(ux - 9, COL_TOP - 6, 217, ux + 9, COL_TOP, 235, pal.limestoneLight, 'ashlar');
    g.box(ux - 9, COL_TOP - 11, 217, ux + 9, COL_TOP - 7, 235, pal.brassWarm, 'brass');
  }

  // 3. Inner Monumental Portal Wall (z = 168..180) with 6m wide x 8m tall Grand Arched Portal
  g.box(0, PLINTH_Y, 168, DIM - 1, ENTAB_TOP - 1, 180, pal.limestoneMain, 'ashlar');
  // Carve grand central semicircular portal (x = 80..176 -> 6.0m wide, y = 16..144 -> 8.0m tall)
  g.clearBox(80, PLINTH_Y, 164, 176, 96, 184);
  for (let dx = -48; dx <= 48; dx += 1) {
    const ah = Math.floor(Math.sqrt(Math.max(0, 48 * 48 - dx * dx)));
    g.clearBox(128 + dx, 96, 164, 128 + dx, 96 + ah, 184);
  }
  const innerFrame = wallFrame(g, 'front', 180);
  archRing(innerFrame, {
    center: 128,
    spring: 96,
    radius: 48,
    thickness: 6,
    depth: 8,
    stone: pal.limestoneLight,
    joint: pal.limestoneJoint,
    key: pal.brassWarm,
  });
  // Flanking recessed lantern niches on inner portico wall (x = 36 & 220)
  for (const nx of [44, 212]) {
    g.clearBox(nx - 10, 56, 173, nx + 10, 108, 182);
    g.box(nx - 8, 60, 174, nx + 8, 102, 177, pal.lanternGlow, 'emissive_rune');
    g.box(nx - 2, 60, 178, nx + 2, 102, 180, pal.ironDark, 'iron');
    g.box(nx - 8, 80, 178, nx + 8, 84, 180, pal.ironDark, 'iron');
    g.box(nx - 12, 52, 176, nx + 12, 56, 183, pal.limestoneLight, 'ashlar');
  }

  // Front portico entablature deck (z = 160..236) + crossing corner piers supporting the dome drum above
  g.box(0, COL_TOP, 160, DIM - 1, ENTAB_TOP, 236, pal.limestoneMain, 'ashlar');
  g.box(0, PLINTH_Y, 0, 24, 255, 168, pal.limestoneMain, 'ashlar');
  g.box(DIM - 25, PLINTH_Y, 0, DIM - 1, 255, 168, pal.limestoneMain, 'ashlar');
  // Upper crossing deck slab bridging to dome drum base at y = 248..255
  g.box(0, 248, 0, DIM - 1, 255, 180, pal.limestoneLight, 'ashlar');
  // Carve circular rotunda oculus opening in the ceiling slab (r = 120 around (128, 0))
  for (let x = 8; x < DIM - 8; x += 1) {
    for (let z = 0; z < 128; z += 1) {
      if (Math.hypot(x - 128, z) < 120) {
        g.clearBox(x, 248, z, x, 255, z);
      }
    }
  }

  // 4. Classical Entablature Frieze with Dentils & Grand Triangular Pediment (y = 176..255, z = 180..240)
  g.box(0, COL_TOP, 214, DIM - 1, ENTAB_TOP, 236, pal.limestoneLight, 'ashlar');
  g.box(0, COL_TOP + 5, 234, DIM - 1, COL_TOP + 10, 238, pal.brassWarm, 'brass');
  for (let dx = 4; dx < DIM - 4; dx += 12) {
    g.box(dx, ENTAB_TOP - 5, 236, dx + 5, ENTAB_TOP - 1, 240, pal.ashlarTrim, 'ashlar');
  }

  // Triangular pediment rising from y = 197 to y = 249 (peak = 15.625m) + brass acroterion to y = 255 (16.0m)
  // Keep slate roof strictly BEHIND tympanum (z = 180..218) so carved tympanum & brass emblem are 100% visible!
  for (let dy = 0; dy <= 52; dy += 1) {
    const y = ENTAB_TOP + 1 + dy;
    const halfW = Math.max(4, Math.round(126 * (1 - dy / 54)));
    // Deep recessed carved limestone tympanum backing (z = 216..225)
    g.box(128 - halfW + 6, y, 216, 128 + halfW - 6, y, 225, pal.tympanumStone, 'ashlar');
    // Steep slate roof shell strictly behind the pediment face (z = 180..215)
    g.box(128 - halfW, y, 180, 128 + halfW, y + 1, 215, dy % 4 === 0 ? pal.slateLight : pal.slateMid, 'tile');
    // Bold projecting raking limestone cornice framing the triangular pediment (z = 216..238)
    g.box(128 - halfW, y, 216, 128 - halfW + 9, y + 3, 238, pal.limestoneLight, 'ashlar');
    g.box(128 + halfW - 9, y, 216, 128 + halfW, y + 3, 238, pal.limestoneLight, 'ashlar');
    // Slate top cap strictly above the raking limestone cornice
    g.box(128 - halfW, y + 4, 216, 128 - halfW + 7, y + 5, 236, pal.slateDark, 'tile');
    g.box(128 + halfW - 7, y + 4, 216, 128 + halfW, y + 5, 236, pal.slateDark, 'tile');
  }

  // Gleaming Sculpted Brass Civic Sunburst & Flanking Relief Scrolls in Pediment Tympanum (z = 226..233)
  const emY = 218;
  for (let dx = -22; dx <= 22; dx += 1) {
    for (let dy = -18; dy <= 18; dy += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist <= 11) {
        g.box(128 + dx, emY + dy, 226, 128 + dx, emY + dy, 233, pal.brassWarm, 'brass');
      } else if (dist <= 22) {
        const ang = Math.atan2(dy, dx);
        if (Math.abs(Math.cos(ang * 4)) > 0.78) {
          g.box(128 + dx, emY + dy, 226, 128 + dx, emY + dy, 231, pal.brassWarm, 'brass');
        }
      }
    }
  }
  // Flanking carved limestone & brass civic laurel bands in tympanum wings
  g.box(74, 206, 226, 98, 214, 231, pal.limestoneLight, 'ashlar');
  g.box(158, 206, 226, 182, 214, 231, pal.limestoneLight, 'ashlar');
  g.box(78, 208, 230, 94, 212, 233, pal.brassWarm, 'brass');
  g.box(162, 208, 230, 178, 212, 233, pal.brassWarm, 'brass');
  // Brass pediment apex & corner acroteria reaching y = 255 (16.0m)
  g.box(122, 248, 228, 134, 255, 238, pal.brassWarm, 'brass');
  g.box(2, ENTAB_TOP + 2, 230, 12, ENTAB_TOP + 10, 239, pal.brassWarm, 'brass');
  g.box(DIM - 13, ENTAB_TOP + 2, 230, DIM - 3, ENTAB_TOP + 10, 239, pal.brassWarm, 'brass');

  return g;
}

/**
 * Sub-grid 3: `dome_drum_quadrant` (11m x 10m x 11m = 176 x 160 x 176 vox)
 * Corner origin (0, 0, 0) sits at dome center (0, 16, 0). Instanced 4x around Y.
 * Features circular limestone drum (R = 9.5m..10.25m), 4 tall arched clerestory lancets
 * per quadrant (16 total) with glass + emissive_rune, paired classical buttress piers,
 * and bold overhanging upper cornice ring.
 */
function buildDomeDrumQuadrantGrid(pal) {
  const S = 176; // 11.0m radius envelope
  const H = 160; // 10.0m height (world y = 16m..26m)
  const g = new VoxelCraftGrid(S, H, S, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });

  const R_IN = 144; // 9.0m inner radius
  const R_OUT = 158; // 9.875m outer drum radius

  // Fast single-pass polar ring sculpting for drum wall, plinth, clerestory windows & cornice
  for (let x = 0; x < S; x += 1) {
    for (let z = 0; z < S; z += 1) {
      const r = Math.hypot(x, z);
      if (r < R_IN - 6 || r > R_OUT + 14) continue;
      const angle = Math.atan2(z, x); // 0 .. PI/2
      // 4 bays per quadrant (each PI/8 = 22.5 deg)
      const bayPhase = ((angle / (Math.PI / 8)) % 1 + 1) % 1;
      const isWindowSpan = bayPhase > 0.24 && bayPhase < 0.76;
      const isButtress = bayPhase <= 0.14 || bayPhase >= 0.86;

      // Base plinth ring (y = 0..22)
      if (r >= R_IN - 4 && r <= R_OUT + 8) {
        g.box(x, 0, z, x, 15, z, pal.limestoneBase, 'stone');
        g.box(x, 16, z, x, 22, z, pal.limestoneLight, 'ashlar');
      }

      // Main drum wall (y = 23..143)
      if (r >= R_IN && r <= R_OUT) {
        if (isWindowSpan) {
          // Solid sill below window (y = 23..42) and spandrel above arch (y = 128..143)
          g.box(x, 23, z, x, 42, z, pal.limestoneMain, 'ashlar');
          const archOffset = Math.abs(bayPhase - 0.5) / 0.26;
          const archTop = 108 + Math.round(18 * Math.sqrt(Math.max(0, 1 - archOffset * archOffset)));
          g.box(x, archTop, z, x, 143, z, pal.limestoneMain, 'ashlar');
          // Uniform deeply-recessed warm glowing backing (r = R_IN+1..R_IN+5) with 5-vox air reveal
          // strictly separating it from bold dark wrought-iron mullions (r = R_OUT-3..R_OUT) so 4x downsampling
          // NEVER mixes emissive & iron cells at any quadrant angle!
          const isCenterMullion = Math.abs(bayPhase - 0.5) < 0.055;
          if (r >= R_IN + 1 && r <= R_IN + 5) {
            g.box(x, 43, z, x, archTop - 1, z, pal.lanternGlow, 'emissive_rune');
          } else if (r >= R_OUT - 3 && r <= R_OUT) {
            if (isCenterMullion) {
              g.box(x, 43, z, x, archTop - 1, z, pal.ironDark, 'iron');
            } else {
              // Horizontal iron transom bars at y = 69..74 and y = 95..100
              g.box(x, 69, z, x, 74, z, pal.ironDark, 'iron');
              if (archTop > 100) g.box(x, 95, z, x, 100, z, pal.ironDark, 'iron');
            }
          }
        } else {
          g.box(x, 23, z, x, 143, z, pal.limestoneMain, 'ashlar');
        }
      }

      // Projecting window sills on drum exterior
      if (isWindowSpan && r > R_OUT && r <= R_OUT + 4) {
        g.box(x, 38, z, x, 42, z, pal.limestoneLight, 'ashlar');
      }

      // Paired exterior buttress pilasters along bay piers with stepped plinths & brass capitals
      if (isButtress && r > R_OUT && r <= R_OUT + 9) {
        g.box(x, 23, z, x, 31, z, pal.limestoneLight, 'ashlar');
        g.box(x, 32, z, x, 136, z, pal.limestoneMain, 'ashlar');
        g.box(x, 137, z, x, 143, z, pal.brassWarm, 'brass');
      }

      // Upper overhanging limestone & brass drum cornice ring (y = 144..159 -> y = 26.0m)
      if (r >= R_IN - 2 && r <= R_OUT + 12) {
        g.box(x, 144, z, x, 149, z, pal.limestoneMain, 'ashlar');
        g.box(x, 150, z, x, 155, z, pal.limestoneLight, 'ashlar');
        if (r >= R_OUT + 10) {
          g.box(x, 152, z, x, 154, z, pal.brassWarm, 'brass');
        }
        g.box(x, 156, z, x, 159, z, pal.limestoneLight, 'ashlar');
      }
    }
  }

  return g;
}

/**
 * Sub-grid 4: `ribbed_dome_quadrant` (11m x 10m x 11m = 176 x 160 x 176 vox)
 * Corner origin (0, 0, 0) sits at dome center (0, 26, 0). Instanced 4x around Y.
 * Grand deep sea-slate ribbed dome (y = 26m..33.5m) with gleaming brass structural ribs
 * and central brass-and-limestone lantern cupola & spire finial peaking at exact y = 36.0m.
 */
function buildRibbedDomeQuadrantGrid(pal) {
  const S = 176; // 11.0m envelope
  const H = 160; // 10.0m height (world y = 26m..36m)
  const g = new VoxelCraftGrid(S, H, S, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });

  const DOME_H = 120; // 7.5m dome rise (26.0m .. 33.5m)
  const BASE_R = 156; // 9.75m base radius

  // 1. Ribbed Deep Sea-Slate Dome Shell (y = 0..120) with 16 Brass Meridian Ribs
  for (let y = 0; y <= DOME_H; y += 1) {
    const t = y / DOME_H;
    // Graceful pointed Renaissance dome profile tapering smoothly to oculus radius 24
    const rOuter = 24 + (BASE_R - 24) * Math.pow(Math.cos(t * Math.PI * 0.5), 0.82);
    const rInner = Math.max(18, rOuter - 8);
    const rLimit = Math.min(S - 1, Math.ceil(rOuter + 5));
    const bandTone = (y % 8 < 2) ? pal.slateLight : pal.slateDark;

    for (let x = 0; x <= rLimit; x += 1) {
      const zMaxSq = (rOuter + 4) * (rOuter + 4) - x * x;
      if (zMaxSq < 0) continue;
      const zMax = Math.min(S - 1, Math.ceil(Math.sqrt(zMaxSq)));
      const zMinSq = Math.max(0, (rInner - 1) * (rInner - 1) - x * x);
      const zMin = Math.floor(Math.sqrt(zMinSq));

      for (let z = zMin; z <= zMax; z += 1) {
        const r = Math.hypot(x, z);
        if (r < rInner || r > rOuter + 4.8) continue;
        const angle = Math.atan2(z, x);
        const ribDist = Math.abs(Math.sin(angle * 8));
        const isRib = ribDist < 0.16;
        if (r <= rOuter) {
          if (y <= 4 || y >= DOME_H - 3) {
            g.set(x, y, z, pal.brassWarm, 'brass');
          } else {
            g.set(x, y, z, isRib ? pal.brassWarm : bandTone, isRib ? 'brass' : 'tile');
          }
        } else if (isRib && r <= rOuter + 4.5) {
          g.set(x, y, z, pal.brassWarm, 'brass');
        }
      }
    }
  }

  // 2. Central Brass-and-Limestone Lantern Cupola & Spire Finial (y = 116..159 -> y = 36.0m exact)
  for (let x = 0; x <= 34; x += 1) {
    for (let z = 0; z <= 34; z += 1) {
      const r = Math.hypot(x, z);
      if (r > 32) continue;
      const angle = Math.atan2(z, x);
      const isPier = Math.abs(Math.sin(angle * 4)) < 0.22;

      // Oculus stone collar (y = 116..123)
      if (r >= 18 && r <= 30) {
        g.box(x, 116, z, x, 123, z, pal.limestoneLight, 'ashlar');
      }
      // Lantern drum piers & glowing emissive_rune beacon (y = 124..141)
      if (r >= 15 && r <= 24) {
        if (isPier) {
          g.box(x, 124, z, x, 141, z, pal.limestoneLight, 'ashlar');
        } else if (r <= 20) {
          g.box(x, 125, z, x, 139, z, pal.lanternGlow, 'emissive_rune');
        }
      }
      // Lantern cornice (y = 140..142)
      if (r <= 26) {
        g.box(x, 140, z, x, 142, z, pal.brassWarm, 'brass');
      }
    }
  }
  // Mini sea-slate lantern cupola dome (y = 143..151)
  for (let y = 143; y <= 151; y += 1) {
    const t = (y - 143) / 8;
    const rMax = Math.max(4, Math.round(23 * Math.cos(t * Math.PI * 0.48)));
    for (let x = 0; x <= rMax; x += 1) {
      for (let z = 0; z <= rMax; z += 1) {
        if (Math.hypot(x, z) <= rMax) {
          g.set(x, y, z, y === 151 ? pal.brassWarm : pal.slateMid, y === 151 ? 'brass' : 'tile');
        }
      }
    }
  }
  // Brass orb & needle spire finial peaking at exact y = 159 (26.0 + 160 * 0.0625 = 36.000m)
  for (let y = 152; y <= 159; y += 1) {
    const r = y <= 155 ? 6 : 3.2;
    for (let x = 0; x <= Math.ceil(r); x += 1) {
      for (let z = 0; z <= Math.ceil(r); z += 1) {
        if (Math.hypot(x, z) <= r) {
          g.set(x, y, z, pal.brassWarm, 'brass');
        }
      }
    }
  }

  return g;
}


const _FACE_SHADE_INV = {
  px: [1 / 1.02, 1 / 1.00, 1 / 0.97],
  nx: [1 / 0.86, 1 / 0.88, 1 / 0.93],
  pz: [1 / 0.98, 1 / 0.97, 1 / 0.95],
  nz: [1 / 0.82, 1 / 0.85, 1 / 0.91],
};

function neutralizeHorizontalFaceShade(handle) {
  const bufs = handle?.object3D?.buffers ?? [];
  for (const b of bufs) {
    const norms = b?.normals;
    const cols = b?.colors;
    if (!norms || !cols) continue;
    const n = Math.min(norms.length, cols.length);
    for (let i = 0; i < n; i += 3) {
      const nx = norms[i];
      const nz = norms[i + 2];
      let inv = null;
      if (nx > 0.7) inv = _FACE_SHADE_INV.px;
      else if (nx < -0.7) inv = _FACE_SHADE_INV.nx;
      else if (nz > 0.7) inv = _FACE_SHADE_INV.pz;
      else if (nz < -0.7) inv = _FACE_SHADE_INV.nz;
      if (!inv) continue;
      cols[i] = Math.min(1, cols[i] * inv[0]);
      cols[i + 1] = Math.min(1, cols[i + 1] * inv[1]);
      cols[i + 2] = Math.min(1, cols[i + 2] * inv[2]);
    }
  }
  return handle;
}

function downsampleGridForLod(grid, factor = 2) {
  if (factor <= 1) return grid;
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = grid;
  const nx = Math.ceil(dimX / factor);
  const ny = Math.ceil(dimY / factor);
  const nz = Math.ceil(dimZ / factor);
  const out = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: (grid.voxelSizeMeters || VS) * factor,
    materialKeys: [...CANONICAL_MATERIALS],
  });
  const keyList = grid.materialKeys || CANONICAL_MATERIALS;
  for (let y = 0; y < ny; y++) {
    const y0 = y * factor;
    const y1 = Math.min(dimY, y0 + factor);
    for (let z = 0; z < nz; z++) {
      const z0 = z * factor;
      const z1 = Math.min(dimZ, z0 + factor);
      for (let x = 0; x < nx; x++) {
        const x0 = x * factor;
        const x1 = Math.min(dimX, x0 + factor);
        let bestCell = 0;
        let bestPrio = -1;
        for (let sy = y0; sy < y1; sy++) {
          for (let sz = z0; sz < z1; sz++) {
            const rowBase = sy * _strideY + sz * _strideZ;
            for (let sx = x0; sx < x1; sx++) {
              const packed = cells[rowBase + sx];
              if (!packed) continue;
              const m = packed >>> 24;
              const prio = m >= 5 ? 3 : m >= 3 ? 2 : 1;
              if (prio > bestPrio) {
                bestPrio = prio;
                bestCell = packed;
              }
            }
          }
        }
        if (bestCell) {
          const matIdx = bestCell >>> 24;
          const col = bestCell & 0x00ffffff;
          const matKey = keyList[matIdx - 1] || 'ashlar';
          out.set(x, y, z, col, matKey);
        }
      }
    }
  }
  return out;
}

function buildCornerOriginMesh(name, grid, lodLevel) {
  const meshGrid = _pbDownsampleGridSmart(grid, lodLevel >= 1 ? 4 : 4);
  const h = buildCraftAssetHandle(name, meshGrid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  neutralizeHorizontalFaceShade(h);
  // Shift meshed vertices so voxel (0, 0, 0) sits at local (0, 0, 0) for seamless 4-quadrant rotation
  const shiftX = -h.bounds.min.x;
  const shiftY = -h.bounds.min.y;
  const shiftZ = -h.bounds.min.z;
  for (const b of (h.object3D?.buffers ?? [])) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += shiftX;
      pos[i + 1] += shiftY;
      pos[i + 2] += shiftZ;
    }
  }
  const shiftedBounds = {
    min: { x: 0, y: 0, z: 0 },
    max: {
      x: +(h.bounds.max.x + shiftX).toFixed(4),
      y: +(h.bounds.max.y + shiftY).toFixed(4),
      z: +(h.bounds.max.z + shiftZ).toFixed(4),
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

function makeInstanceNode(instanceName, templateHandle, localOffset, rotY = 0) {
  return {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: instanceName,
    position: Object.freeze({ ...localOffset }),
    rotation: Object.freeze([0, rotY, 0]),
    bounds: templateHandle.bounds,
    buffers: templateHandle.object3D.buffers,
    children: templateHandle.object3D.children,
    stats: templateHandle.stats,
    userData: {
      partName: instanceName,
      localOffset: Object.freeze({ ...localOffset }),
      rotation: [0, rotY, 0],
      voxelSizeMeters: VS,
    },
  };
}

function mergeTransformedBounds(instances) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const inst of instances) {
    const b = inst.bounds;
    const o = inst.localOffset;
    const c = Math.cos(inst.rotY);
    const s = Math.sin(inst.rotY);
    for (const bx of [b.min.x, b.max.x]) {
      for (const by of [b.min.y, b.max.y]) {
        for (const bz of [b.min.z, b.max.z]) {
          const wx = o.x + bx * c + bz * s;
          const wy = o.y + by;
          const wz = o.z - bx * s + bz * c;
          if (wx < minX) minX = wx;
          if (wx > maxX) maxX = wx;
          if (wy < minY) minY = wy;
          if (wy > maxY) maxY = wy;
          if (wz < minZ) minZ = wz;
          if (wz > maxZ) maxZ = wz;
        }
      }
    }
  }
  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const pal = createPalette();

  // Build & mesh each of the 4 unique symmetrical 0.0625m sub-grids once
  const wingGrid = buildNaveWingGrid(pal);
  const porticoGrid = buildCentralPorticoGrid(pal);
  const drumGrid = buildDomeDrumQuadrantGrid(pal);
  const domeGrid = buildRibbedDomeQuadrantGrid(pal);

  ctx.inspectGrid?.(wingGrid, 'nave_wing_bay');
  ctx.inspectGrid?.(porticoGrid, 'central_portico_bay');
  ctx.inspectGrid?.(drumGrid, 'dome_drum_quadrant');
  ctx.inspectGrid?.(domeGrid, 'ribbed_dome_quadrant');

  const wingMeshGrid = _pbDownsampleGridSmart(wingGrid, lodLevel >= 1 ? 4 : 4);
  const porticoMeshGrid = _pbDownsampleGridSmart(porticoGrid, lodLevel >= 1 ? 4 : 4);
  const wingTpl = neutralizeHorizontalFaceShade(buildCraftAssetHandle('nave_wing_bay', wingMeshGrid, { lodLevel, pivotOrigin: 'feet_bottom_center' }));
  const porticoTpl = neutralizeHorizontalFaceShade(buildCraftAssetHandle('central_portico_bay', porticoMeshGrid, { lodLevel, pivotOrigin: 'feet_bottom_center' }));
  const drumTpl = buildCornerOriginMesh('dome_drum_quadrant', drumGrid, lodLevel);
  const domeTpl = buildCornerOriginMesh('ribbed_dome_quadrant', domeGrid, lodLevel);

  const PI = Math.PI;
  const HALF_PI = Math.PI * 0.5;

  const placementSpecs = [
    // 4 Corner Nave Wings spanning X in [-20, +20] (40m), Z in [-16, +16] (32m)
    { name: 'nave_wing_sw', tpl: wingTpl, localOffset: { x: -14, y: 0, z: 8 }, rotY: 0 },
    { name: 'nave_wing_se', tpl: wingTpl, localOffset: { x: 14, y: 0, z: 8 }, rotY: 0 },
    { name: 'nave_wing_nw', tpl: wingTpl, localOffset: { x: -14, y: 0, z: -8 }, rotY: PI },
    { name: 'nave_wing_ne', tpl: wingTpl, localOffset: { x: 14, y: 0, z: -8 }, rotY: PI },
    // 2 Central Ceremonial Porticos (South & North)
    { name: 'central_portico_south', tpl: porticoTpl, localOffset: { x: 0, y: 0, z: 8 }, rotY: 0 },
    { name: 'central_portico_north', tpl: porticoTpl, localOffset: { x: 0, y: 0, z: -8 }, rotY: PI },
    // 4 Symmetrical Dome Drum Quadrants (y = 16m..26m)
    { name: 'dome_drum_q0', tpl: drumTpl, localOffset: { x: 0, y: 16, z: 0 }, rotY: 0 },
    { name: 'dome_drum_q1', tpl: drumTpl, localOffset: { x: 0, y: 16, z: 0 }, rotY: HALF_PI },
    { name: 'dome_drum_q2', tpl: drumTpl, localOffset: { x: 0, y: 16, z: 0 }, rotY: PI },
    { name: 'dome_drum_q3', tpl: drumTpl, localOffset: { x: 0, y: 16, z: 0 }, rotY: HALF_PI * 3 },
    // 4 Symmetrical Ribbed Dome & Lantern Cupola Quadrants (y = 26m..36m)
    { name: 'ribbed_dome_q0', tpl: domeTpl, localOffset: { x: 0, y: 26, z: 0 }, rotY: 0 },
    { name: 'ribbed_dome_q1', tpl: domeTpl, localOffset: { x: 0, y: 26, z: 0 }, rotY: HALF_PI },
    { name: 'ribbed_dome_q2', tpl: domeTpl, localOffset: { x: 0, y: 26, z: 0 }, rotY: PI },
    { name: 'ribbed_dome_q3', tpl: domeTpl, localOffset: { x: 0, y: 26, z: 0 }, rotY: HALF_PI * 3 },
  ];

  const children = [];
  const partsList = [];
  const boundEntries = [];
  let totalVerts = 0;
  let totalTris = 0;
  let totalQuads = 0;
  let totalDrawCalls = 0;

  for (const item of placementSpecs) {
    const node = makeInstanceNode(item.name, item.tpl, item.localOffset, item.rotY);
    children.push(node);
    partsList.push(Object.freeze({
      name: item.name,
      localOffset: Object.freeze({ ...item.localOffset }),
      rotation: [0, item.rotY, 0],
      bounds: item.tpl.bounds,
      stats: item.tpl.stats,
      node,
    }));
    boundEntries.push({
      bounds: item.tpl.bounds,
      localOffset: item.localOffset,
      rotY: item.rotY,
    });
    totalVerts += item.tpl.stats.vertexCount;
    totalTris += item.tpl.stats.triangleCount;
    totalQuads += item.tpl.stats.quadCount;
    totalDrawCalls += item.tpl.stats.drawCalls;
  }

  const mergedBounds = mergeTransformedBounds(boundEntries);

  const uniqueTemplates = [wingTpl, porticoTpl, drumTpl, domeTpl];
  const combinedStats = Object.freeze({
    vertexCount: totalVerts,
    triangleCount: totalTris,
    quadCount: totalQuads,
    drawCalls: totalDrawCalls,
    uniqueSubGrids: uniqueTemplates.length,
    instancedParts: placementSpecs.length,
    hasBakedAO: true,
    voxelSizeMeters: VS,
  });

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: 'v3_mastercraft',
    bounds: mergedBounds,
    buffers: [],
    children,
    stats: combinedStats,
    userData: {
      assetId: id,
      kitId,
      craftTier: 'v3_mastercraft',
      voxelSizeMeters: VS,
      hasBakedAO: true,
      frontageSpec,
    },
    disposed: false,
    getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const ch of (node.children ?? [])) {
          const hit = walk(ch);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    },
    dispose() {
      this.disposed = true;
      for (const tpl of uniqueTemplates) tpl.dispose();
      this.children.length = 0;
    },
  };

  return {
    assetId: id,
    entryId,
    kitId,
    craftTier: 'v3_mastercraft',
    voxelSizeMeters: VS,
    object3D,
    bounds: mergedBounds,
    stats: combinedStats,
    parts: Object.freeze(partsList),
    metadata: moduleMeta,
    moduleMeta,
    spec,
    dryHydraulic: false,
    hasKineticParts: false,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    frontageSpec,
    glassPanes: Object.freeze([]),
    clothParts: Object.freeze([]),
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[40,36,32],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":16,"hz":12.8,"floorY":0,"ceiling":30.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
