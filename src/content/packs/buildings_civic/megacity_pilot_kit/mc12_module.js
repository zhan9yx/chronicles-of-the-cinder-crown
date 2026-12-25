/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc12_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-12
 * Roof-Sea Corner Inn and Guildhouse (Tier 1-3, Zone B/D/E: L06, L07, L13, L16).
 *
 * Nominal footprint: 16m (X) x 16m (Z) x 16m (Y peak via corner turret spire).
 * Single 256 x 256 x 256 voxel grid at VS = 0.0625m (smart-downsampled preserving
 * 100% canonical semantic material keys, zero matte_voxel).
 * Dual street-facing L-shaped 3-story corner guildhouse & inn wrapping South (+Z)
 * and West (-X) street fronts with chamfered SW corner entrance vestibule, hanging
 * lantern & guild crest signboard, protruding 2F timber oriel bay windows on both
 * streets, continuous wrap-around stringcourses/eaves, corner stone quoins, pitched
 * roof dormers, corbelled stone chimney stack, articulated courtyard/alley elevations,
 * and a strictly dry closed-shell NE courtyard assay basin (`closedShell: true`,
 * `initialMass: 0`, zero static water).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, strand, windowBay, lockRoof, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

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
        const useEmissive = emissive && emissiveCount >= 2 && emissiveCount >= topCount;
        const chosen = useEmissive ? emissive : (count >= minFill ? best : 0);
        if (chosen) dst.cells[dst._idx(x, y, z)] = chosen;
      }
    }
  }
  return dst;
}

export const kitId = 'MC-12';
export const entryId = 'mc12_corner_inn_and_guildhouse';

const VS = 0.0625; // 16 voxels per meter
const DIM = 256; // 16.0m x 16.0m x 16.0m exact

const CANONICAL_MATERIALS = Object.freeze([
  'ashlar',
  'stone',
  'plaster',
  'timber',
  'tile',
  'brass',
  'iron',
  'fabric',
  'emissive_rune',
]);

const SEMANTIC_MATERIAL_IDS = Object.freeze({
  stone: 2,
  ashlar: 3,
  plaster: 4,
  timber: 5,
  tile: 6,
  brass: 10,
  iron: 11,
  fabric: 12,
  emissive_rune: 18,
});

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_guildhouse_courtyard_basin',
      closedShell: true,
      initialMass: 0,
      capacityL: 4200,
      spillRimY: 1.1,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['rim', 'pipe_inlet', 'drain_valve']),
      interiorBoundsLocal: Object.freeze({
        min: Object.freeze({ x: 2.625, y: 0.5, z: -5.375 }),
        max: Object.freeze({ x: 5.375, y: 1.1, z: -2.625 }),
      }),
    }),
  ]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  tierRange: Object.freeze(['Tier 1', 'Tier 2', 'Tier 3']),
  zoneIds: Object.freeze(['Zone B', 'Zone D', 'Zone E']),
  landmarkIds: Object.freeze(['L06', 'L07', 'L13', 'L16']),
  nominalFootprintM: Object.freeze({ width: 16, depth: 16, height: 16 }),
  origin: 'bottom_center',
  dryHydraulic: true,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_inn_south_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.5, y: 0.5, z: 6.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.5, y: 0.5, z: 6.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 3.5, y: 0.5, z: 7.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_courtyard_service_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.5, z: -6.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.5, z: -7.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.5, z: -6.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_courtyard_assay_basin',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.5, z: -2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.5, z: -2.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.5, z: -1.75 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_inn_taproom_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.25, y: 0.5, z: -1.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 0.5, z: -1.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0.5, z: -1.0 }), yaw: Math.PI / 2 }),
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 16.0,
  depthM: 16.0,
  storeyHeightsM: Object.freeze([4.5, 3.5, 3.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'street_primary',
      planeCoordM: 8.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'corner_chamfer_turret',
    }),
    Object.freeze({
      side: 'left',
      kind: 'street_secondary',
      planeCoordM: -8.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 16.0,
      flushFace: false,
      cornerType: 'corner_chamfer_turret',
    }),
    Object.freeze({
      side: 'right',
      kind: 'party_wall',
      planeCoordM: 8.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 16.0,
      flushFace: true,
      cornerType: 'square_quoin',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'alley_service',
      planeCoordM: -8.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 16.0,
      flushFace: true,
      cornerType: 'courtyard_gate_wall',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_inn_south_portal',
      portId: 'port_inn_south_portal',
      role: 'primary_inn_portal',
      at: Object.freeze([3.5, 0.5, 5.5]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.25,
      clearHeightM: 3.25,
      thresholdY: 0.5,
    }),
    Object.freeze({
      socketId: 'sock_inn_corner_vestibule',
      portId: null,
      role: 'corner_chamfer_entrance',
      at: Object.freeze([-6.25, 0.5, 6.25]),
      normal: Object.freeze([-0.7071, 0, 0.7071]),
      clearWidthM: 2.0,
      clearHeightM: 3.0,
      thresholdY: 0.5,
    }),
    Object.freeze({
      socketId: 'sock_guild_west_portal',
      portId: null,
      role: 'secondary_street_guild_door',
      at: Object.freeze([-5.5, 0.5, -1.25]),
      normal: Object.freeze([-1, 0, 0]),
      clearWidthM: 1.75,
      clearHeightM: 3.0,
      thresholdY: 0.5,
    }),
    Object.freeze({
      socketId: 'sock_courtyard_service_gate',
      portId: 'port_courtyard_service_gate',
      role: 'rear_courtyard_gate',
      at: Object.freeze([4.0, 0.5, -7.75]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.75,
      clearHeightM: 2.25,
      thresholdY: 0.5,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_corner_inn_full',
      minX: -8.0,
      maxX: 8.0,
      minZ: -8.0,
      maxZ: 8.0,
      baseY: 0.0,
      topY: 0.5,
      profile: 'corner_street_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ground_arcade_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.5, 5.0]),
      faces: Object.freeze(['front', 'left', 'right', 'rear']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_guild_half_timber',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_half_timber_lime_plaster',
      semanticMaterial: 'plaster',
      yRangeM: Object.freeze([5.0, 11.5]),
      faces: Object.freeze(['front', 'left', 'right', 'rear']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'plinth_basalt_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_weathered_harbor_plinth',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.875]),
      faces: Object.freeze(['front', 'left', 'right', 'rear']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_corner_inn_crest_sign', kind: 'sign_bracket', at: Object.freeze([-7.625, 4.125, 7.625]), normal: Object.freeze([-0.7071, 0, 0.7071]), clearanceM: 3.125 }),
    Object.freeze({ id: 'fix_south_guild_cartouche', kind: 'sign_bracket', at: Object.freeze([0.75, 4.0, 7.625]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.25 }),
    Object.freeze({ id: 'fix_west_guild_sign', kind: 'sign_bracket', at: Object.freeze([-7.75, 4.125, 0.75]), normal: Object.freeze([-1, 0, 0]), clearanceM: 3.125 }),
    Object.freeze({ id: 'fix_south_portal_lantern', kind: 'lantern', at: Object.freeze([3.5, 4.0, 6.25]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.25 }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_inn_south_portal',
      kind: 'door',
      socket: 'sock_inn_south_portal',
      at: Object.freeze([3.5, 0.5, 5.5]),
    }),
    Object.freeze({
      id: 'port_courtyard_service_gate',
      kind: 'door',
      socket: 'sock_courtyard_service_gate',
      at: Object.freeze([4.0, 0.5, -7.75]),
    }),
    Object.freeze({
      id: 'port_courtyard_assay_basin',
      kind: 'water',
      socket: 'sock_courtyard_assay_basin',
      at: Object.freeze([4.0, 1.1, -4.0]),
    }),
    Object.freeze({
      id: 'port_inn_taproom_counter',
      kind: 'counter',
      socket: 'sock_inn_taproom_counter',
      at: Object.freeze([-3.5, 0.5, -1.0]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '屋海转角客栈与行会楼',
  nameEn: 'Roof-Sea Corner Inn and Guildhouse',
  tierRange: Object.freeze(['Tier 1', 'Tier 2', 'Tier 3']),
  zoneIds: Object.freeze(['Zone B', 'Zone D', 'Zone E']),
  landmarkIds: Object.freeze(['L06', 'L07', 'L13', 'L16']),
  nominalSizeM: Object.freeze([16, 16, 16]),
  voxelSizeMeters: VS,
  dryHydraulic: true,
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
    min: Object.freeze({ x: -8.0, y: 0.0, z: -8.0 }),
    max: Object.freeze({ x: 8.0, y: 16.0, z: 8.0 }),
  }),
  dryHydraulic: true,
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
    stoneBase: paint('ashlar', 0x585e65, { plane: 'xy', courseH: 5, blockW: 16, variance: 0.045 }),
    stoneBaseSide: paint('ashlar', 0x585e65, { plane: 'zy', courseH: 5, blockD: 16, variance: 0.045 }),
    stoneDeck: paint('ashlar', 0x9b907d, { plane: 'xz', blockW: 14, blockD: 14, variance: 0.04 }),
    ashlarWarm: paint('ashlar', 0xa69882, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.045 }),
    ashlarWarmSide: paint('ashlar', 0xa69882, { plane: 'zy', courseH: 6, blockD: 16, variance: 0.045 }),
    ashlarTrim: paint('ashlar', 0xbdb09a, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.035 }),
    ashlarTrimSide: paint('ashlar', 0xbdb09a, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.035 }),
    ashlarJoint: paint('ashlar', 0x746958, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.03 }),
    ashlarRecess: paint('ashlar', 0x867a68, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.04 }),
    ashlarRecessSide: paint('ashlar', 0x867a68, { plane: 'zy', courseH: 6, blockD: 14, variance: 0.04 }),
    plasterIvory: paint('plaster', 0xe4d8c4, { plane: 'xy', variance: 0.018 }),
    plasterIvorySide: paint('plaster', 0xe4d8c4, { plane: 'zy', variance: 0.018 }),
    timberDark: paint('timber', 0x4c3524),
    timberMid: paint('timber', 0x6d4f38),
    shutterGreen: paint('timber', 0x3f5749),
    tileTerracotta: paint('tile', 0xb4563c),
    tileDark: paint('tile', 0x8e3f2a),
    tileSlate: paint('tile', 0x414d5a),
    bannerCrimson: paint('silk', 0x98352c),
    ironDark: paint('metal', 0x2b3138),
    brassWarm: paint('metal', 0xcfa34c),
    lanternGlow: 0xffd076,
  };
}

function createWindowProxy(grid) {
  return {
    clearBox(x0, y0, z0, x1, y1, z1) {
      grid.clearBox(x0, y0, z0, x1, y1, z1);
    },
    box(x0, y0, z0, x1, y1, z1, color, matKey) {
      const resolved = matKey === 'emissive_glass' ? 'emissive_rune' : (matKey || 'timber');
      grid.box(x0, y0, z0, x1, y1, z1, color, resolved);
    },
  };
}

function createWestWindowProxy(grid) {
  return {
    clearBox(u0, y0, d0, u1, y1, d1) {
      grid.clearBox(d0, y0, u0, d1, y1, u1);
    },
    box(u0, y0, d0, u1, y1, d1, color, matKey) {
      const resolved = matKey === 'emissive_glass' ? 'emissive_rune' : (matKey || 'timber');
      grid.box(d0, y0, u0, d1, y1, u1, color, resolved);
    },
  };
}

function addOctagonColumn(g, cx, cz, y0, y1, r, color, matKey) {
  for (let dx = -r; dx <= r; dx += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (ax + az <= Math.round(r * 1.42) && ax <= r && az <= r) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, color, matKey);
      }
    }
  }
}

function addCourtyardDryBasin(g, cx, cz, yFloor, pal) {
  // Empty closed-shell stone assay cistern / fountain basin in NE courtyard
  // Outer octagonal-chamfered stone basin: r = 24 (3.0m diameter), rim at y = 17 (1.125m ~ 1.1m)
  const rOut = 24;
  const rIn = 19;
  const rimY = 17;
  for (let dx = -rOut; dx <= rOut; dx += 1) {
    for (let dz = -rOut; dz <= rOut; dz += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const inOut = ax + az <= Math.round(rOut * 1.42) && ax <= rOut && az <= rOut;
      if (!inOut) continue;
      const inInner = ax + az <= Math.round(rIn * 1.42) && ax <= rIn && az <= rIn;
      if (!inInner) {
        g.box(cx + dx, yFloor, cz + dz, cx + dx, rimY - 1, cz + dz, pal.ashlarWarm, 'ashlar');
        g.box(cx + dx, rimY, cz + dz, cx + dx, rimY, cz + dz, pal.ashlarTrim, 'ashlar');
      } else {
        g.clearBox(cx + dx, yFloor, cz + dz, cx + dx, rimY + 1, cz + dz);
      }
    }
  }
  addOctagonColumn(g, cx, cz, yFloor, yFloor + 16, 5, pal.ashlarTrim, 'ashlar');
  addOctagonColumn(g, cx, cz, yFloor + 17, yFloor + 19, 7, pal.ashlarTrim, 'ashlar');
  g.clearBox(cx - 4, yFloor + 18, cz - 4, cx + 4, yFloor + 19, cz + 4);
  g.box(cx - 1, yFloor + 20, cz - 1, cx + 1, yFloor + 24, cz + 1, pal.brassWarm, 'brass');
  for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    g.box(cx + sx * 5, yFloor + 14, cz + sz * 5, cx + sx * 7, yFloor + 15, cz + sz * 7, pal.brassWarm, 'brass');
  }
  g.box(cx + 8, yFloor - 1, cz + 8, cx + 11, yFloor - 1, cz + 11, pal.ironDark, 'iron');
}

function addSouthOrielBay(g, cx, yBase, zWall, pal) {
  // Protruding 2F carved-oak timber Oriel Bay Window on South (+Z) street facade (z = zWall..255)
  const hw = 18;
  const zTip = Math.min(DIM - 1, zWall + 8);
  // 4 stepped carved timber corbel brackets anchored directly into masonry wall below
  for (const bx of [cx - 15, cx - 5, cx + 5, cx + 15]) {
    g.box(bx - 1, yBase - 10, zWall, bx + 1, yBase - 7, zWall + 3, pal.timberDark, 'timber');
    g.box(bx - 1, yBase - 6, zWall, bx + 1, yBase - 3, zWall + 5, pal.timberDark, 'timber');
    g.box(bx - 1, yBase - 2, zWall, bx + 1, yBase, zTip, pal.timberDark, 'timber');
  }
  // Moulded floor sill & paneled dark oak wainscot apron (y = yBase..yBase+12)
  g.box(cx - hw, yBase, zWall, cx + hw, yBase + 2, zTip, pal.timberDark, 'timber');
  g.box(cx - hw + 1, yBase + 3, zWall, cx + hw - 1, yBase + 12, zTip - 1, pal.plasterIvory, 'plaster');
  // Framed timber wainscot panels
  for (const px of [cx - hw + 1, cx - 6, cx + 5, cx + hw - 2]) {
    g.box(px, yBase + 2, zTip - 2, px + 1, yBase + 36, zTip, pal.timberDark, 'timber');
  }
  g.box(cx - hw, yBase + 11, zWall, cx + hw, yBase + 13, zTip, pal.timberDark, 'timber');
  // Warm mullioned 3-sided bay glazing (y = yBase+14..yBase+34), recessed behind 2-vox mullions
  g.clearBox(cx - hw + 3, yBase + 14, zWall - 4, cx + hw - 3, yBase + 34, zTip - 1);
  g.box(cx - hw + 3, yBase + 14, zTip - 3, cx + hw - 3, yBase + 34, zTip - 3, pal.lanternGlow, 'emissive_rune');
  g.box(cx - hw + 2, yBase + 14, zWall + 1, cx - hw + 2, yBase + 34, zTip - 3, pal.lanternGlow, 'emissive_rune');
  g.box(cx + hw - 2, yBase + 14, zWall + 1, cx + hw - 2, yBase + 34, zTip - 3, pal.lanternGlow, 'emissive_rune');
  // 2-vox dark timber bay mullions & transom
  for (const mx of [cx - 6, cx + 5]) {
    g.box(mx, yBase + 14, zTip - 2, mx + 1, yBase + 34, zTip, pal.timberDark, 'timber');
  }
  g.box(cx - hw, yBase + 23, zTip - 2, cx + hw, yBase + 25, zTip, pal.timberDark, 'timber');
  g.box(cx - hw, yBase + 23, zWall, cx - hw + 1, yBase + 25, zTip, pal.timberDark, 'timber');
  g.box(cx + hw - 1, yBase + 23, zWall, cx + hw, yBase + 25, zTip, pal.timberDark, 'timber');
  // Moulded top eave cornice & pitched terracotta mini-hip roof (y = yBase+35..yBase+46)
  g.box(cx - hw - 1, yBase + 35, zWall, cx + hw + 1, yBase + 37, zTip, pal.timberDark, 'timber');
  for (let step = 0; step < 8; step += 1) {
    const ry = yBase + 38 + step;
    const shrinkX = Math.floor(step * 1.6);
    const shrinkZ = Math.min(7, step);
    g.box(cx - hw - 1 + shrinkX, ry, zWall, cx + hw + 1 - shrinkX, ry, zTip - shrinkZ, pal.tileTerracotta, 'tile');
  }
}

function addWestOrielBay(g, cz, yBase, xWall, pal) {
  // Protruding 2F carved-oak timber Oriel Bay Window on West (-X) street facade (x = 0..xWall)
  const hw = 16;
  const xTip = Math.max(0, xWall - 8);
  for (const bz of [cz - 13, cz - 4, cz + 4, cz + 13]) {
    g.box(xWall - 3, yBase - 10, bz - 1, xWall, yBase - 7, bz + 1, pal.timberDark, 'timber');
    g.box(xWall - 5, yBase - 6, bz - 1, xWall, yBase - 3, bz + 1, pal.timberDark, 'timber');
    g.box(xTip, yBase - 2, bz - 1, xWall, yBase, bz + 1, pal.timberDark, 'timber');
  }
  g.box(xTip, yBase, cz - hw, xWall, yBase + 2, cz + hw, pal.timberDark, 'timber');
  g.box(xTip + 1, yBase + 3, cz - hw + 1, xWall, yBase + 12, cz + hw - 1, pal.plasterIvorySide, 'plaster');
  for (const pz of [cz - hw + 1, cz - 5, cz + 4, cz + hw - 2]) {
    g.box(xTip, yBase + 2, pz, xTip + 2, yBase + 36, pz + 1, pal.timberDark, 'timber');
  }
  g.box(xTip, yBase + 11, cz - hw, xWall, yBase + 13, cz + hw, pal.timberDark, 'timber');
  g.clearBox(xTip + 1, yBase + 14, cz - hw + 3, xWall + 4, yBase + 34, cz + hw - 3);
  g.box(xTip + 3, yBase + 14, cz - hw + 3, xTip + 3, yBase + 34, cz + hw - 3, pal.lanternGlow, 'emissive_rune');
  g.box(xTip + 3, yBase + 14, cz - hw + 2, xWall - 1, yBase + 34, cz - hw + 2, pal.lanternGlow, 'emissive_rune');
  g.box(xTip + 3, yBase + 14, cz + hw - 2, xWall - 1, yBase + 34, cz + hw - 2, pal.lanternGlow, 'emissive_rune');
  for (const mz of [cz - 5, cz + 4]) {
    g.box(xTip, yBase + 14, mz, xTip + 2, yBase + 34, mz + 1, pal.timberDark, 'timber');
  }
  g.box(xTip, yBase + 23, cz - hw, xTip + 2, yBase + 25, cz + hw, pal.timberDark, 'timber');
  g.box(xTip, yBase + 35, cz - hw - 1, xWall, yBase + 37, cz + hw + 1, pal.timberDark, 'timber');
  for (let step = 0; step < 8; step += 1) {
    const ry = yBase + 38 + step;
    const shrinkZ = Math.floor(step * 1.4);
    const shrinkX = Math.min(7, step);
    g.box(xTip + shrinkX, ry, cz - hw - 1 + shrinkZ, xWall, ry, cz + hw + 1 - shrinkZ, pal.tileTerracotta, 'tile');
  }
}

function buildGuildhouseGrid(pal) {
  const g = new VoxelCraftGrid(DIM, DIM, DIM, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });

  const FLOOR_Y = 8; // 0.50m ground floor
  const F2_Y = 80; // 5.00m 2nd floor (4.5m ground story)
  const F3_Y = 136; // 8.50m 3rd floor (3.5m 2nd story)
  const EAVE_Y = 184; // 11.50m roof eave (3.0m 3rd story)

  // 1. Full 16m x 16m Stone Plinth & Courtyard Paving (y = 0..7)
  g.box(0, 0, 0, DIM - 1, 3, DIM - 1, pal.stoneBase, 'stone');
  g.box(0, 4, 0, DIM - 1, FLOOR_Y - 1, DIM - 1, pal.stoneDeck, 'ashlar');
  // Dressed curb edges along South (+Z) and West (-X) streets
  g.box(0, FLOOR_Y - 1, DIM - 5, DIM - 1, FLOOR_Y - 1, DIM - 1, pal.ashlarTrim, 'ashlar');
  g.box(0, FLOOR_Y - 1, 0, 4, FLOOR_Y - 1, DIM - 1, pal.ashlarTrim, 'ashlar');

  // L-wing coordinates:
  //   West Wing:  x = 8..130, z = 8..247
  //   South Wing: x = 8..247, z = 126..247
  //   Courtyard:  x = 131..255, z = 0..125
  const wx0 = 8;
  const wx1 = 130;
  const wz0 = 8;
  const sz0 = 126;
  const sz1 = 247;
  const sx1 = 247;

  // 2. Ground Floor (y = 8..79, 4.5m) Dual-Street Sandstone Ashlar Wrap-Around Arcade & Enterable L-Hall
  // Outer arcade street walls (West x = 8..14, South z = 241..247)
  g.box(wx0, FLOOR_Y, wz0, wx0 + 6, F2_Y - 1, sz1, pal.ashlarWarmSide, 'ashlar');
  g.box(wx0, FLOOR_Y, sz1 - 6, sx1, F2_Y - 1, sz1, pal.ashlarWarm, 'ashlar');
  // Inner arcade separation wall (set back 32 vox = 2.0m for vaulted street gallery)
  g.box(wx0 + 32, FLOOR_Y, wz0, wx0 + 38, F2_Y - 1, sz1 - 32, pal.ashlarWarmSide, 'ashlar');
  g.box(wx0 + 32, FLOOR_Y, sz1 - 38, sx1, F2_Y - 1, sz1 - 32, pal.ashlarWarm, 'ashlar');
  // Courtyard-facing inner wing walls & wing end walls
  g.box(wx1 - 6, FLOOR_Y, wz0, wx1, F2_Y - 1, sz0 + 6, pal.ashlarWarmSide, 'ashlar');
  g.box(wx0, FLOOR_Y, wz0, wx1, F2_Y - 1, wz0 + 6, pal.ashlarWarm, 'ashlar');
  g.box(wx1 - 6, FLOOR_Y, sz0, sx1, F2_Y - 1, sz0 + 6, pal.ashlarWarm, 'ashlar');
  g.box(sx1 - 6, FLOOR_Y, sz0, sx1, F2_Y - 1, sz1, pal.ashlarWarmSide, 'ashlar');

  // Weathered dark plinth sockle around ground floor exterior (y = 8..15)
  g.box(wx0, FLOOR_Y, wz0, wx0 + 1, FLOOR_Y + 7, sz1, pal.stoneBaseSide, 'stone');
  g.box(wx0, FLOOR_Y, sz1 - 1, sx1, FLOOR_Y + 7, sz1, pal.stoneBase, 'stone');
  g.box(sx1 - 1, FLOOR_Y, sz0, sx1, FLOOR_Y + 7, sz1, pal.stoneBaseSide, 'stone');
  g.box(wx0, FLOOR_Y, wz0, wx1, FLOOR_Y + 7, wz0 + 1, pal.stoneBase, 'stone');

  // 2A. SOUTH (+Z) PRIMARY STREET ARCADE — ZERO COLUMN-DOOR OVERLAP!
  // Bay 1 centered at ux = 96 (r = 20, Tavern Bay Window behind)
  // Central Guild Crest Pier at x = 132..148
  // Bay 2 (Grand Inn Portal Arch!) centered at ux = 184 (EXACT x = +3.5m match to sock_inn_south_portal, r = 22!)
  const southFrame = wallFrame(g, 'front', sz1);
  for (const [ux, r] of [[96, 20], [184, 22]]) {
    g.clearBox(ux - r, FLOOR_Y, sz1 - 8, ux + r, 48, sz1 + 6);
    for (let dx = -r; dx <= r; dx += 1) {
      const ah = Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)));
      g.clearBox(ux + dx, 48, sz1 - 8, ux + dx, 48 + ah, sz1 + 6);
    }
    archRing(southFrame, {
      center: ux,
      spring: 48,
      radius: r,
      thickness: 5,
      depth: 7,
      stone: pal.ashlarWarm,
      joint: pal.ashlarJoint,
      key: pal.ashlarTrim,
    });
  }
  for (const ux of [62, 140, 224]) {
    steppedPier(southFrame, {
      center: ux,
      base: FLOOR_Y,
      spring: F2_Y - 4,
      half: 4,
      stone: pal.ashlarWarm,
      trim: pal.ashlarTrim,
    });
    // Heavy plinth shoe & capital band
    g.box(ux - 6, FLOOR_Y, sz1 - 7, ux + 6, FLOOR_Y + 6, sz1 + 5, pal.stoneBase, 'stone');
    g.box(ux - 6, 46, sz1 - 7, ux + 6, 50, sz1 + 5, pal.ashlarTrim, 'ashlar');
  }
  // Carved Guildhouse Masonry Coat-of-Arms Relief Cartouche on Central Pier (x = 132..148, y = 52..72)
  g.box(134, 54, sz1 + 1, 146, 70, sz1 + 4, pal.ashlarTrim, 'ashlar');
  g.box(136, 56, sz1 + 3, 144, 68, sz1 + 5, pal.bannerCrimson, 'fabric');
  g.box(138, 59, sz1 + 5, 142, 65, sz1 + 6, pal.brassWarm, 'brass');
  g.box(136, 61, sz1 + 5, 144, 63, sz1 + 6, pal.brassWarm, 'brass');

  // 2B. WEST (-X) SECONDARY STREET ARCADE (Full flagship street facade!)
  const westFrame = wallFrame(g, 'left', wx0);
  for (const uz of [44, 108, 172]) {
    g.clearBox(wx0 - 6, FLOOR_Y, uz - 18, wx0 + 8, 48, uz + 18);
    for (let dz = -18; dz <= 18; dz += 1) {
      const ah = Math.floor(Math.sqrt(Math.max(0, 18 * 18 - dz * dz)));
      g.clearBox(wx0 - 6, 48, uz + dz, wx0 + 8, 48 + ah, uz + dz);
    }
    archRing(westFrame, {
      center: uz,
      spring: 48,
      radius: 18,
      thickness: 5,
      depth: 7,
      stone: pal.ashlarWarmSide,
      joint: pal.ashlarJoint,
      key: pal.ashlarTrimSide,
    });
  }
  for (const uz of [16, 76, 140, 200]) {
    steppedPier(westFrame, {
      center: uz,
      base: FLOOR_Y,
      spring: F2_Y - 4,
      half: 4,
      stone: pal.ashlarWarmSide,
      trim: pal.ashlarTrimSide,
    });
    g.box(wx0 - 5, FLOOR_Y, uz - 6, wx0 + 7, FLOOR_Y + 6, uz + 6, pal.stoneBaseSide, 'stone');
    g.box(wx0 - 5, 46, uz - 6, wx0 + 7, 50, uz + 6, pal.ashlarTrimSide, 'ashlar');
  }
  // Projecting West Street Guild Signboard & Lantern on Pier uz = 140 (y = 58..76 -> >= 3.125m clearance!)
  g.box(0, 72, 139, wx0 - 1, 75, 141, pal.ironDark, 'iron');
  g.box(2, 60, 139, wx0 - 2, 71, 141, pal.timberDark, 'timber');
  g.box(3, 63, 138, wx0 - 3, 68, 142, pal.brassWarm, 'brass');

  // 2C. ARTICULATED SW CORNER CHAMFERED INN ENTRANCE VESTIBULE + CORNER LANTERN & CREST SIGNBOARD
  // Carve open chamfered corner entrance through the ground base of the SW turret so pedestrians walk right in from the street corner!
  const tx = 28;
  const tz = 228;
  // Open vaulted corner entrance vestibule (South arch x = 18..50, West arch z = 206..238)
  g.clearBox(20, FLOOR_Y, sz1 - 8, 52, 48, sz1 + 6);
  for (let dx = -16; dx <= 16; dx += 1) {
    const ah = Math.floor(Math.sqrt(Math.max(0, 256 - dx * dx)));
    g.clearBox(36 + dx, 48, sz1 - 8, 36 + dx, 48 + ah, sz1 + 6);
  }
  g.clearBox(wx0 - 6, FLOOR_Y, 206, wx0 + 8, 48, 238);
  for (let dz = -16; dz <= 16; dz += 1) {
    const ah = Math.floor(Math.sqrt(Math.max(0, 256 - dz * dz)));
    g.clearBox(wx0 - 6, 48, 222 + dz, wx0 + 8, 48 + ah, 222 + dz);
  }
  // Stout chamfered corner stone pier at exact SW corner (x = 8..20, z = 236..247) carrying turret corbels
  g.box(8, FLOOR_Y, 236, 20, F2_Y - 1, 247, pal.ashlarWarm, 'ashlar');
  g.box(7, FLOOR_Y, 235, 21, FLOOR_Y + 7, 248, pal.stoneBase, 'stone');
  g.box(7, 46, 235, 21, 51, 248, pal.ashlarTrim, 'ashlar');
  // Chamfer outer corner edge diagonally (cut outer 3x3 corner at x=8..10, z=245..247)
  g.clearBox(8, FLOOR_Y + 8, 246, 10, F2_Y - 4, 247);
  // Moulded stone diagonal corbel hood fanning out at y = 70..81 to carry upper octagonal turret
  addOctagonColumn(g, tx, tz, 70, 74, 21, pal.ashlarWarm, 'ashlar');
  addOctagonColumn(g, tx, tz, 75, 81, 24, pal.ashlarTrim, 'ashlar');
  // Clear underside of vestibule cleanly up to y = 68 so corner entrance is wide open and welcoming!
  g.clearBox(16, FLOOR_Y, 214, 46, 66, 240);
  // Hanging corner wrought-iron lantern & carved inn crest signboard projecting diagonally at SW corner (anchored directly to corner pier!)
  g.box(2, 70, 244, 14, 73, 254, pal.ironDark, 'iron');
  g.box(4, 62, 244, 12, 70, 248, pal.ironDark, 'iron');
  // Suspended corner inn lantern (y = 58..68, >= 3.125m above plinth!)
  g.box(1, 59, 250, 7, 68, 255, pal.ironDark, 'iron');
  g.box(2, 60, 251, 6, 66, 254, pal.lanternGlow, 'emissive_rune');
  g.box(1, 67, 250, 7, 69, 255, pal.brassWarm, 'brass');
  // Corner carved oak & brass crest signboard anchored along West-South chamfer pier
  g.box(1, 58, 238, 9, 70, 241, pal.timberDark, 'timber');
  g.box(2, 61, 237, 8, 67, 242, pal.brassWarm, 'brass');

  // 2D. UNOBSTRUCTED SOUTH INN PORTAL (centered dead-on Bay 2 at x = 184 -> +3.5m!) & RECESSED TAVERN WINDOWS
  // Wide Inn Portal (2.25m wide x 3.25m tall: x = 166..202, y = 8..60) directly aligned with South Bay 2 (162..206)
  g.clearBox(166, FLOOR_Y, sz1 - 40, 202, FLOOR_Y + 52, sz1 - 30);
  g.box(162, FLOOR_Y, sz1 - 39, 166, FLOOR_Y + 55, sz1 - 30, pal.timberDark, 'timber');
  g.box(202, FLOOR_Y, sz1 - 39, 206, FLOOR_Y + 55, sz1 - 30, pal.timberDark, 'timber');
  g.box(160, FLOOR_Y + 52, sz1 - 39, 208, FLOOR_Y + 58, sz1 - 29, pal.timberMid, 'timber');
  // Warm fanlight transom over portal lintel
  g.box(168, FLOOR_Y + 53, sz1 - 35, 200, FLOOR_Y + 57, sz1 - 35, pal.lanternGlow, 'emissive_rune');
  // Hanging wrought-iron & brass inn lantern centered in South Bay 2 arch (x = 184)
  g.box(183, 62, sz1 - 20, 185, 72, sz1 - 18, pal.ironDark, 'iron');
  g.box(180, 54, sz1 - 22, 188, 62, sz1 - 16, pal.brassWarm, 'brass');
  g.box(181, 55, sz1 - 21, 187, 61, sz1 - 17, pal.lanternGlow, 'emissive_rune');

  // Recessed mullioned Tavern Bay Window behind South Bay 1 (ux = 96, inner wall z = 209..215)
  g.clearBox(78, 22, sz1 - 40, 114, 54, sz1 - 30);
  g.box(79, 23, sz1 - 37, 113, 53, sz1 - 37, pal.lanternGlow, 'emissive_rune');
  g.box(76, 19, sz1 - 38, 116, 22, sz1 - 28, pal.ashlarTrim, 'ashlar');
  g.box(76, 54, sz1 - 38, 116, 57, sz1 - 28, pal.ashlarTrim, 'ashlar');
  for (const mx of [88, 96, 104]) {
    g.box(mx - 1, 23, sz1 - 35, mx, 53, sz1 - 33, pal.timberDark, 'timber');
  }
  g.box(79, 37, sz1 - 35, 113, 39, sz1 - 33, pal.timberDark, 'timber');

  // West Inner Street Wall: Secondary Guild Doorway at uz = 108 + Recessed Tavern Windows at uz = 44 & 172
  g.clearBox(wx0 + 30, FLOOR_Y, 94, wx0 + 40, FLOOR_Y + 48, 122);
  g.box(wx0 + 31, FLOOR_Y, 91, wx0 + 39, FLOOR_Y + 50, 94, pal.timberDark, 'timber');
  g.box(wx0 + 31, FLOOR_Y, 122, wx0 + 39, FLOOR_Y + 50, 125, pal.timberDark, 'timber');
  g.box(wx0 + 30, FLOOR_Y + 48, 90, wx0 + 39, FLOOR_Y + 52, 126, pal.timberMid, 'timber');
  for (const wz of [44, 172]) {
    g.clearBox(wx0 + 30, 22, wz - 14, wx0 + 40, 52, wz + 14);
    g.box(wx0 + 35, 23, wz - 13, wx0 + 35, 51, wz + 13, pal.lanternGlow, 'emissive_rune');
    g.box(wx0 + 29, 19, wz - 16, wx0 + 38, 22, wz + 16, pal.ashlarTrimSide, 'ashlar');
    g.box(wx0 + 32, 23, wz - 1, wx0 + 34, 51, wz + 1, pal.timberDark, 'timber');
    g.box(wx0 + 32, 36, wz - 13, wx0 + 34, 38, wz + 13, pal.timberDark, 'timber');
  }

  // 2E. ELIMINATE BLANK EAST (+X) & NORTH (-Z) GROUND-FLOOR SLABS!
  // Articulated blind relieving arches, stepped pilasters & iron-grilled cellar windows on East & North ground walls
  const eastGroundFrame = wallFrame(g, 'right', sx1);
  for (const uz of [156, 214]) {
    g.clearBox(sx1 - 4, 22, uz - 16, sx1 + 1, 56, uz + 16);
    g.box(sx1 - 5, 22, uz - 16, sx1 - 4, 56, uz + 16, pal.ashlarRecessSide, 'ashlar');
    // Recessed iron-grilled cellar/guild storage window inside blind arch
    g.box(sx1 - 4, 30, uz - 10, sx1 - 4, 48, uz + 10, pal.lanternGlow, 'emissive_rune');
    for (const gz of [uz - 5, uz, uz + 5]) {
      g.box(sx1 - 2, 30, gz, sx1 - 1, 48, gz + 1, pal.ironDark, 'iron');
    }
    g.box(sx1 - 2, 38, uz - 10, sx1 - 1, 40, uz + 10, pal.ironDark, 'iron');
    g.box(sx1 - 3, 27, uz - 12, sx1, 30, uz + 12, pal.ashlarTrimSide, 'ashlar');
    archRing(eastGroundFrame, {
      center: uz,
      spring: 48,
      radius: 16,
      thickness: 4,
      depth: 4,
      stone: pal.ashlarWarmSide,
      joint: pal.ashlarJoint,
      key: pal.ashlarTrimSide,
    });
  }
  const northGroundFrame = wallFrame(g, 'rear', wz0);
  for (const ux of [40, 98]) {
    g.clearBox(ux - 16, 22, wz0 - 1, ux + 16, 56, wz0 + 4);
    g.box(ux - 16, 22, wz0 + 4, ux + 16, 56, wz0 + 5, pal.ashlarRecess, 'ashlar');
    g.box(ux - 10, 30, wz0 + 4, ux + 10, 48, wz0 + 4, pal.lanternGlow, 'emissive_rune');
    for (const gx of [ux - 5, ux, ux + 5]) {
      g.box(gx, 30, wz0 + 1, gx + 1, 48, wz0 + 2, pal.ironDark, 'iron');
    }
    g.box(ux - 10, 38, wz0 + 1, ux + 10, 40, wz0 + 2, pal.ironDark, 'iron');
    g.box(ux - 12, 27, wz0, ux + 12, 30, wz0 + 3, pal.ashlarTrim, 'ashlar');
    archRing(northGroundFrame, {
      center: ux,
      spring: 48,
      radius: 16,
      thickness: 4,
      depth: 4,
      stone: pal.ashlarWarm,
      joint: pal.ashlarJoint,
      key: pal.ashlarTrim,
    });
  }

  // Alternating long-short Corner Stone Quoins on Ground Floor SE (x=247, z=247) & NW (x=8, z=8) & NE wing corners
  for (let qy = FLOOR_Y + 8; qy < F2_Y - 2; qy += 6) {
    const q1 = (qy % 12 === 0) ? 12 : 7;
    const q2 = (qy % 12 === 0) ? 7 : 12;
    // SE Corner
    g.box(sx1 - q1, qy, sz1 - q2, sx1 + 1, qy + 4, sz1 + 1, pal.ashlarTrim, 'ashlar');
    // NW Corner
    g.box(wx0 - 1, qy, wz0 - 1, wx0 + q1, qy + 4, wz0 + q2, pal.ashlarTrim, 'ashlar');
    // East courtyard corner (sx1, sz0) & North courtyard corner (wx1, wz0)
    g.box(sx1 - q1, qy, sz0 - 1, sx1 + 1, qy + 4, sz0 + q2, pal.ashlarTrimSide, 'ashlar');
    g.box(wx1 - q1, qy, wz0 - 1, wx1 + 1, qy + 4, wz0 + q2, pal.ashlarTrim, 'ashlar');
  }

  // Courtyard doorway from South wing into NE courtyard (x = 172..204, y = 8..58)
  g.clearBox(172, FLOOR_Y, sz0 - 2, 204, FLOOR_Y + 50, sz0 + 8);
  g.box(169, FLOOR_Y, sz0 - 1, 172, FLOOR_Y + 52, sz0 + 7, pal.ashlarTrim, 'ashlar');
  g.box(204, FLOOR_Y, sz0 - 1, 207, FLOOR_Y + 52, sz0 + 7, pal.ashlarTrim, 'ashlar');
  g.box(168, FLOOR_Y + 50, sz0 - 1, 208, FLOOR_Y + 54, sz0 + 7, pal.ashlarTrim, 'ashlar');

  // Interior Tavern Counter & Hearth in West Wing
  g.box(58, FLOOR_Y, 80, 72, FLOOR_Y + 14, 148, pal.timberDark, 'timber');
  g.box(56, FLOOR_Y + 15, 78, 74, FLOOR_Y + 16, 150, pal.timberMid, 'timber');

  // Interior Stair Flight in West Wing to 2nd Floor
  for (let s = 0; s < 12; s += 1) {
    const syTop = FLOOR_Y + (s + 1) * 3;
    const szB = 114 - s * 6;
    const szA = szB - 5;
    g.box(96, FLOOR_Y, szA, 118, syTop, szB, pal.timberMid, 'timber');
    g.box(95, syTop + 1, szA, 96, syTop + 12, szB, pal.timberDark, 'timber');
  }
  g.box(94, FLOOR_Y, 18, 122, 44, 42, pal.timberMid, 'timber');
  for (let s = 0; s < 12; s += 1) {
    const syTop = 44 + (s + 1) * 3;
    const sxB = 93 - s * 4;
    const sxA = sxB - 3;
    g.box(sxA, FLOOR_Y, 18, sxB, syTop, 40, pal.timberMid, 'timber');
    g.box(sxA, syTop + 1, 40, sxB, syTop + 12, 41, pal.timberDark, 'timber');
  }

  // 3. Second & Third Floors (y = 80..184): Continuous Wrap-Around Stringcourses, Half-Timbering & Protruding Oriel Bays
  // Continuous wrap-around moulded stone stringcourse belt between 1F stone & 2F half-timber
  g.box(wx0 - 2, F2_Y - 2, wz0 - 2, wx1 + 2, F2_Y + 3, sz1 + 2, pal.ashlarTrim, 'ashlar');
  g.box(wx0 - 2, F2_Y - 2, sz0 - 2, sx1 + 2, F2_Y + 3, sz1 + 2, pal.ashlarTrim, 'ashlar');
  g.clearBox(wx0 + 6, F2_Y - 2, wz0 + 6, wx1 - 6, F2_Y, sz1 - 6);
  g.clearBox(wx0 + 6, F2_Y - 2, sz0 + 6, sx1 - 6, F2_Y, sz1 - 6);
  g.clearBox(46, F2_Y, 18, 122, F2_Y + 4, 42); // stairwell cutout

  g.box(wx0, F3_Y, wz0, wx1, F3_Y + 3, sz1, pal.timberDark, 'timber');
  g.box(wx0, F3_Y, sz0, sx1, F3_Y + 3, sz1, pal.timberDark, 'timber');

  // Hollow plaster upper walls (y = 84..183) on both L-wings
  g.box(wx0, F2_Y + 4, wz0, wx1, EAVE_Y - 1, sz1, pal.plasterIvory, 'plaster');
  g.clearBox(wx0 + 6, F2_Y + 4, wz0 + 6, wx1 - 6, F3_Y - 1, sz1 - 6);
  g.clearBox(wx0 + 6, F3_Y + 4, wz0 + 6, wx1 - 6, EAVE_Y - 1, sz1 - 6);
  g.box(wx0, F2_Y + 4, sz0, sx1, EAVE_Y - 1, sz1, pal.plasterIvory, 'plaster');
  g.clearBox(wx0 + 6, F2_Y + 4, sz0 + 6, sx1 - 6, F3_Y - 1, sz1 - 6);
  g.clearBox(wx0 + 6, F3_Y + 4, sz0 + 6, sx1 - 6, EAVE_Y - 1, sz1 - 6);
  // Repaint West & East upper plaster faces with orthogonal zy plaster
  g.box(wx0, F2_Y + 4, wz0, wx0 + 1, EAVE_Y - 1, sz1, pal.plasterIvorySide, 'plaster');
  g.box(sx1 - 1, F2_Y + 4, sz0, sx1, EAVE_Y - 1, sz1, pal.plasterIvorySide, 'plaster');
  g.box(wx1 - 1, F2_Y + 4, wz0, wx1, EAVE_Y - 1, sz0, pal.plasterIvorySide, 'plaster');

  // Continuous Wrap-Around Half-Timber Stringcourses & Exposed Eave Corbel Band (2-4 vox thick so downsample preserves cleanly!)
  for (const ty of [F2_Y + 2, 112, F3_Y + 1, 162, EAVE_Y - 3]) {
    const overhang = (ty === F3_Y + 1 || ty === EAVE_Y - 3) ? 2 : 1;
    g.box(wx0 - overhang, ty, sz1 - 1, sx1 + overhang, ty + 3, sz1 + overhang, pal.timberDark, 'timber');
    g.box(wx0 - overhang, ty, wz0 - overhang, wx0 + 1, ty + 3, sz1 + overhang, pal.timberDark, 'timber');
    g.box(wx1 - 1, ty, wz0 - 1, wx1 + 1, ty + 3, sz0 + 1, pal.timberDark, 'timber');
    g.box(wx1 - 1, ty, sz0 - 1, sx1 + 1, ty + 3, sz0 + 1, pal.timberDark, 'timber');
  }
  // Exposed timber eave corbel rafters wrapping continuously along South (+Z) and West (-X) eaves!
  for (let rx = 56; rx <= sx1 - 4; rx += 10) {
    g.box(rx, EAVE_Y - 2, sz1 + 1, rx + 2, EAVE_Y + 1, sz1 + 5, pal.timberDark, 'timber');
  }
  for (let rz = 14; rz <= 200; rz += 10) {
    g.box(wx0 - 5, EAVE_Y - 2, rz, wx0 - 1, EAVE_Y + 1, rz + 2, pal.timberDark, 'timber');
  }
  // Vertical half-timber bay posts aligned over ground piers
  for (const txP of [62, 116, 162, 224, sx1 - 1]) {
    g.box(txP - 1, F2_Y + 3, sz1 - 1, txP + 2, EAVE_Y - 1, sz1 + 1, pal.timberDark, 'timber');
  }
  for (const tzP of [16, 76, 140, 200]) {
    g.box(wx0 - 1, F2_Y + 3, tzP - 1, wx0 + 1, EAVE_Y - 1, tzP + 2, pal.timberDark, 'timber');
  }
  // Diagonal half-timber knee braces (2-vox thick via double strand) on South & West 3F bays
  for (const [xA, xB] of [[64, 80], [114, 98], [164, 180], [222, 206]]) {
    strand(g, [[xA, F3_Y + 4, sz1], [xB, F3_Y + 26, sz1]], pal.timberDark, 0, 'timber');
    strand(g, [[xA, F3_Y + 5, sz1 + 1], [xB, F3_Y + 27, sz1 + 1]], pal.timberDark, 0, 'timber');
  }
  for (const [zA, zB] of [[18, 34], [74, 58], [142, 158], [198, 182]]) {
    strand(g, [[wx0, F3_Y + 4, zA], [wx0, F3_Y + 26, zB]], pal.timberDark, 0, 'timber');
    strand(g, [[wx0 - 1, F3_Y + 5, zA], [wx0 - 1, F3_Y + 27, zB]], pal.timberDark, 0, 'timber');
  }

  // Arched windowBay Windows on South (+Z) and West (-X) 2nd & 3rd Floors (reinforced 2-vox mullions!)
  const southWinProxy = createWindowProxy(g);
  const westWinProxy = createWestWindowProxy(g);
  // 2F South: flanking windows at ux = 88 & 192 (leaving x = 122..158 open for signature Oriel Bay!)
  for (const ux of [88, 192]) {
    windowBay(southWinProxy, ux, 96, sz1, pal.timberDark, pal.shutterGreen, 1);
    // 2-vox deep luminous recessed glass backing behind dark 2-vox cross mullions so 2x downsample stays warm & crisp
    g.box(ux - 8, 97, sz1 - 5, ux + 8, 113, sz1 - 4, pal.lanternGlow, 'emissive_rune');
    g.box(ux - 1, 96, sz1 - 3, ux + 1, 115, sz1 - 2, pal.timberDark, 'timber');
    g.box(ux - 9, 104, sz1 - 3, ux + 9, 106, sz1 - 2, pal.timberDark, 'timber');
  }
  // 3F South: full 3-bay window cadence at ux = 88, 140, 192
  for (const ux of [88, 140, 192]) {
    windowBay(southWinProxy, ux, 150, sz1, pal.timberDark, pal.shutterGreen, 1);
    g.box(ux - 8, 151, sz1 - 5, ux + 8, 167, sz1 - 4, pal.lanternGlow, 'emissive_rune');
    g.box(ux - 1, 150, sz1 - 3, ux + 1, 169, sz1 - 2, pal.timberDark, 'timber');
    g.box(ux - 9, 158, sz1 - 3, ux + 9, 160, sz1 - 2, pal.timberDark, 'timber');
  }
  // 2F West: flanking windows at uz = 44 & 172 (leaving z = 92..124 open for West Oriel Bay!)
  for (const uz of [44, 172]) {
    windowBay(westWinProxy, uz, 96, wx0, pal.timberDark, pal.shutterGreen, -1);
    g.box(wx0 + 4, 97, uz - 8, wx0 + 5, 113, uz + 8, pal.lanternGlow, 'emissive_rune');
    g.box(wx0 + 2, 96, uz - 1, wx0 + 3, 115, uz + 1, pal.timberDark, 'timber');
    g.box(wx0 + 2, 104, uz - 9, wx0 + 3, 106, uz + 9, pal.timberDark, 'timber');
  }
  // 3F West: full 3-bay window cadence at uz = 44, 108, 172
  for (const uz of [44, 108, 172]) {
    windowBay(westWinProxy, uz, 150, wx0, pal.timberDark, pal.shutterGreen, -1);
    g.box(wx0 + 4, 151, uz - 8, wx0 + 5, 167, uz + 8, pal.lanternGlow, 'emissive_rune');
    g.box(wx0 + 2, 150, uz - 1, wx0 + 3, 169, uz + 1, pal.timberDark, 'timber');
    g.box(wx0 + 2, 158, uz - 9, wx0 + 3, 160, uz + 9, pal.timberDark, 'timber');
  }

  // Protruding Signature 2F Timber Oriel Bay Windows on BOTH Street Facades (South & West!)
  addSouthOrielBay(g, 140, F2_Y + 6, sz1, pal);
  addWestOrielBay(g, 108, F2_Y + 6, wx0, pal);

  // Sturdy Timber Gallery Balcony overlooking the NE Inner Courtyard (2nd floor y = 80..100, posts >= 3 vox thick!)
  g.box(wx1 + 1, F2_Y, 20, wx1 + 18, F2_Y + 3, sz0, pal.timberMid, 'timber');
  g.box(wx1 + 15, F2_Y + 14, 20, wx1 + 18, F2_Y + 17, sz0, pal.timberDark, 'timber');
  for (let bz = 24; bz <= sz0 - 4; bz += 12) {
    g.box(wx1 + 15, F2_Y + 3, bz, wx1 + 18, F2_Y + 14, bz + 2, pal.timberDark, 'timber');
    if ((bz - 24) % 24 === 0) {
      g.box(wx1 + 1, F2_Y - 10, bz, wx1 + 8, F2_Y - 5, bz + 2, pal.timberDark, 'timber');
      g.box(wx1 + 1, F2_Y - 5, bz, wx1 + 16, F2_Y, bz + 2, pal.timberDark, 'timber');
      g.box(wx1 + 15, F2_Y + 3, bz, wx1 + 18, F3_Y + 2, bz + 2, pal.timberDark, 'timber');
    }
  }
  g.box(wx1 + 1, F2_Y, sz0 - 18, sx1 - 8, F2_Y + 3, sz0 - 1, pal.timberMid, 'timber');
  g.box(wx1 + 1, F2_Y + 14, sz0 - 18, sx1 - 8, F2_Y + 17, sz0 - 15, pal.timberDark, 'timber');
  for (let bx = wx1 + 18; bx <= sx1 - 12; bx += 12) {
    g.box(bx, F2_Y + 3, sz0 - 18, bx + 2, F2_Y + 14, sz0 - 15, pal.timberDark, 'timber');
    if ((bx - (wx1 + 18)) % 24 === 0) {
      g.box(bx, F2_Y - 10, sz0 - 8, bx + 2, F2_Y - 5, sz0 - 1, pal.timberDark, 'timber');
      g.box(bx, F2_Y - 5, sz0 - 16, bx + 2, F2_Y, sz0 - 1, pal.timberDark, 'timber');
      g.box(bx, F2_Y + 3, sz0 - 18, bx + 2, F3_Y + 2, sz0 - 15, pal.timberDark, 'timber');
    }
  }
  // Courtyard gallery header beams tying vertical posts cleanly at F3_Y
  g.box(wx1 + 15, F3_Y, 20, wx1 + 18, F3_Y + 3, sz0, pal.timberDark, 'timber');
  g.box(wx1 + 15, F3_Y, sz0 - 18, sx1 - 8, F3_Y + 3, sz0 - 15, pal.timberDark, 'timber');

  // Courtyard-facing 2nd & 3rd floor mullioned windows
  for (const wy of [96, 150]) {
    for (const ux of [164, 212]) {
      windowBay(southWinProxy, ux, wy, sz0, pal.timberDark, pal.shutterGreen, -1);
      g.box(ux - 1, wy, sz0 + 2, ux, wy + 18, sz0 + 3, pal.timberDark, 'timber');
    }
    for (const uz of [44, 88]) {
      g.clearBox(wx1 - 5, wy, uz - 8, wx1 + 2, wy + 18, uz + 8);
      g.box(wx1 - 3, wy + 1, uz - 7, wx1 - 3, wy + 17, uz + 7, pal.lanternGlow, 'emissive_rune');
      g.box(wx1 - 1, wy, uz - 9, wx1 + 1, wy + 18, uz - 8, pal.timberDark, 'timber');
      g.box(wx1 - 1, wy, uz + 8, wx1 + 1, wy + 18, uz + 9, pal.timberDark, 'timber');
      g.box(wx1 - 1, wy + 8, uz - 8, wx1 + 1, wy + 10, uz + 8, pal.timberDark, 'timber');
      g.box(wx1 - 1, wy, uz - 1, wx1 + 1, wy + 18, uz + 1, pal.timberDark, 'timber');
    }
  }

  // 4. Intersecting 38-Degree Terracotta Tile Gable Roofs (lockRoof) + Dormers + Stone Chimney Stack
  const roofProxyEW = {
    box(x0, y0, z0, x1, y1, z1, color) {
      g.box(x0, y0, z0, x1, y1, z1, color, color === pal.tileTerracotta ? 'tile' : 'plaster');
    },
    get roofSeams() {
      return g.roofSeams;
    },
    set roofSeams(v) {
      g.roofSeams = v;
    },
  };
  lockRoof(roofProxyEW, {
    x0: wx0 + 2,
    x1: sx1 - 2,
    z0: sz0 + 2,
    z1: sz1 - 2,
    plate: EAVE_Y,
    rise: 45,
    hip: false,
    kick: 2,
    sag: 0,
    cover: pal.tileTerracotta,
    wall: pal.plasterIvory,
    over: 5,
  });

  const roofProxyNS = {
    box(z0, y0, x0, z1, y1, x1, color) {
      g.box(x0, y0, z0, x1, y1, z1, color, color === pal.tileTerracotta ? 'tile' : 'plaster');
    },
    get roofSeams() {
      return g.roofSeams;
    },
    set roofSeams(v) {
      g.roofSeams = v;
    },
  };
  lockRoof(roofProxyNS, {
    x0: wz0 + 2,
    x1: sz1 - 2,
    z0: wx0 + 2,
    z1: wx1 - 2,
    plate: EAVE_Y,
    rise: 45,
    hip: false,
    kick: 2,
    sag: 0,
    cover: pal.tileTerracotta,
    wall: pal.plasterIvory,
    over: 5,
  });

  // Dark ridge tile caps on both intersecting gable peaks + South gable half-timber attic truss & vent oculus
  g.box(wx0 + 2, EAVE_Y + 46, 185, sx1 + 2, EAVE_Y + 49, 188, pal.tileDark, 'tile');
  g.box(68, EAVE_Y + 46, wz0 - 2, 71, EAVE_Y + 49, sz1 - 2, pal.tileDark, 'tile');
  // South West-wing gable half-timber king-post, collar beam & glowing round attic vent (x = 52..118, z = 245)
  g.box(68, EAVE_Y + 2, sz1 - 3, 71, EAVE_Y + 42, sz1 - 1, pal.timberDark, 'timber');
  g.box(46, EAVE_Y + 14, sz1 - 3, 104, EAVE_Y + 16, sz1 - 1, pal.timberDark, 'timber');
  g.box(63, EAVE_Y + 20, sz1 - 4, 76, EAVE_Y + 32, sz1 - 1, pal.timberDark, 'timber');
  g.clearBox(65, EAVE_Y + 22, sz1 - 5, 74, EAVE_Y + 30, sz1);
  g.box(65, EAVE_Y + 22, sz1 - 5, 74, EAVE_Y + 30, sz1 - 4, pal.lanternGlow, 'emissive_rune');
  g.box(69, EAVE_Y + 22, sz1 - 3, 70, EAVE_Y + 30, sz1 - 2, pal.timberDark, 'timber');
  g.box(65, EAVE_Y + 25, sz1 - 3, 74, EAVE_Y + 27, sz1 - 2, pal.timberDark, 'timber');

  // South Street-Facing Gabled Roof Dormer (x = 166..202, z = 216..244)
  {
    const dcx = 184;
    const dy0 = EAVE_Y + 6;
    const dy1 = EAVE_Y + 26;
    const dzF = 243;
    g.box(dcx - 16, dy0, 212, dcx + 16, dy1, dzF, pal.plasterIvory, 'plaster');
    g.box(dcx - 17, dy0, dzF - 1, dcx - 13, dy1, dzF + 1, pal.timberDark, 'timber');
    g.box(dcx + 13, dy0, dzF - 1, dcx + 17, dy1, dzF + 1, pal.timberDark, 'timber');
    g.box(dcx - 17, dy0, dzF - 1, dcx + 17, dy0 + 2, dzF + 2, pal.timberDark, 'timber');
    g.clearBox(dcx - 11, dy0 + 3, dzF - 4, dcx + 11, dy1 - 2, dzF + 2);
    g.box(dcx - 10, dy0 + 3, dzF - 3, dcx + 10, dy1 - 3, dzF - 3, pal.lanternGlow, 'emissive_rune');
    g.box(dcx - 1, dy0 + 3, dzF - 1, dcx + 1, dy1 - 3, dzF + 1, pal.timberDark, 'timber');
    g.box(dcx - 10, dy0 + 10, dzF - 1, dcx + 10, dy0 + 12, dzF + 1, pal.timberDark, 'timber');
    for (let i = 0; i <= 18; i += 1) {
      const ry = dy1 + Math.round(i * 0.72);
      g.box(dcx - 19 + i, ry, 204, dcx + 19 - i, ry + 2, dzF + 4, pal.tileTerracotta, 'tile');
    }
    g.box(dcx - 1, dy1 + 14, dzF + 2, dcx + 1, dy1 + 20, dzF + 4, pal.brassWarm, 'brass');
  }

  // West Street-Facing Gabled Roof Dormer (z = 56..92, x = 12..44)
  {
    const dcz = 74;
    const dy0 = EAVE_Y + 6;
    const dy1 = EAVE_Y + 26;
    const dxF = 12;
    g.box(dxF, dy0, dcz - 16, 44, dy1, dcz + 16, pal.plasterIvorySide, 'plaster');
    g.box(dxF - 1, dy0, dcz - 17, dxF + 1, dy1, dcz - 13, pal.timberDark, 'timber');
    g.box(dxF - 1, dy0, dcz + 13, dxF + 1, dy1, dcz + 17, pal.timberDark, 'timber');
    g.box(dxF - 2, dy0, dcz - 17, dxF + 1, dy0 + 2, dcz + 17, pal.timberDark, 'timber');
    g.clearBox(dxF - 2, dy0 + 3, dcz - 11, dxF + 4, dy1 - 2, dcz + 11);
    g.box(dxF + 3, dy0 + 3, dcz - 10, dxF + 3, dy1 - 3, dcz + 10, pal.lanternGlow, 'emissive_rune');
    g.box(dxF - 1, dy0 + 3, dcz - 1, dxF + 1, dy1 - 3, dcz + 1, pal.timberDark, 'timber');
    g.box(dxF - 1, dy0 + 10, dcz - 10, dxF + 1, dy0 + 12, dcz + 10, pal.timberDark, 'timber');
    for (let i = 0; i <= 18; i += 1) {
      const ry = dy1 + Math.round(i * 0.72);
      g.box(dxF - 4, ry, dcz - 19 + i, 52, ry + 2, dcz + 19 - i, pal.tileTerracotta, 'tile');
    }
    g.box(dxF - 4, dy1 + 14, dcz - 1, dxF - 2, dy1 + 20, dcz + 1, pal.brassWarm, 'brass');
  }

  // Tall Dressed-Stone Corbelled Chimney Stack rising near wing intersection (x = 96..118, z = 140..162, y = 184..246)
  g.box(96, EAVE_Y + 4, 140, 118, 236, 162, pal.ashlarWarm, 'ashlar');
  for (let qy = EAVE_Y + 12; qy < 234; qy += 8) {
    g.box(95, qy, 139, 101, qy + 4, 145, pal.ashlarTrim, 'ashlar');
    g.box(113, qy, 157, 119, qy + 4, 163, pal.ashlarTrim, 'ashlar');
  }
  g.box(93, 236, 137, 121, 240, 165, pal.ashlarTrim, 'ashlar');
  // Twin terracotta chimney pots + iron rain cowl
  for (const px of [100, 110]) {
    g.box(px, 241, 147, px + 5, 245, 154, pal.tileTerracotta, 'tile');
    g.clearBox(px + 2, 242, 149, px + 3, 245, 152);
  }
  g.box(98, 246, 146, 116, 247, 155, pal.ironDark, 'iron');

  // 5. Corner Octagonal Turret Bay (SW Intersection) + Conical Slate Spire peaking at y = 255 (16.0m)
  // Upper plaster & half-timber turret shaft sitting cleanly on chamfered corner corbel (y = 82..192)
  addOctagonColumn(g, tx, tz, F2_Y + 2, 192, 23, pal.plasterIvory, 'plaster');
  for (const ty of [F2_Y + 2, F3_Y, 184, 190]) {
    addOctagonColumn(g, tx, tz, ty, ty + 3, 25, pal.timberDark, 'timber');
  }
  // Articulated turret lookout windows with timber sills, hoods & 2-vox cross mullions on S & W faces
  for (const wy of [98, 152]) {
    // South turret face
    g.box(tx - 8, wy - 2, tz + 21, tx + 8, wy, tz + 25, pal.timberDark, 'timber');
    g.box(tx - 8, wy + 17, tz + 21, tx + 8, wy + 19, tz + 25, pal.timberDark, 'timber');
    g.box(tx - 6, wy + 1, tz + 21, tx + 6, wy + 16, tz + 23, pal.lanternGlow, 'emissive_rune');
    g.box(tx - 1, wy + 1, tz + 23, tx + 1, wy + 16, tz + 25, pal.timberDark, 'timber');
    g.box(tx - 6, wy + 8, tz + 23, tx + 6, wy + 10, tz + 25, pal.timberDark, 'timber');
    // West turret face
    g.box(tx - 25, wy - 2, tz - 8, tx - 21, wy, tz + 8, pal.timberDark, 'timber');
    g.box(tx - 25, wy + 17, tz - 8, tx - 21, wy + 19, tz + 8, pal.timberDark, 'timber');
    g.box(tx - 23, wy + 1, tz - 6, tx - 21, wy + 16, tz + 6, pal.lanternGlow, 'emissive_rune');
    g.box(tx - 25, wy + 1, tz - 1, tx - 23, wy + 16, tz + 1, pal.timberDark, 'timber');
    g.box(tx - 25, wy + 8, tz - 6, tx - 23, wy + 10, tz + 6, pal.timberDark, 'timber');
  }
  // Conical slate tile turret spire (y = 194..245) + brass guild weathervane finial peaking at exact y = 255 (16.000m)
  for (let sy = 194; sy <= 245; sy += 1) {
    const t = (sy - 194) / (245 - 194);
    const r = Math.max(2, Math.round(26 * (1 - t)));
    addOctagonColumn(g, tx, tz, sy, sy, r, pal.tileSlate, 'tile');
  }
  addOctagonColumn(g, tx, tz, 246, 248, 3, pal.brassWarm, 'brass');
  g.box(tx - 1, 249, tz - 1, tx + 1, 255, tz + 1, pal.brassWarm, 'brass');
  g.box(tx - 7, 252, tz - 1, tx + 7, 253, tz + 1, pal.brassWarm, 'brass');

  // 6. Semi-Enclosed NE Inner Courtyard Walls + Dry Stone Assay Basin (fc_guildhouse_courtyard_basin)
  g.box(wx1 + 1, FLOOR_Y, 0, DIM - 1, 30, 6, pal.ashlarWarm, 'ashlar');
  g.box(wx1 + 1, 31, 0, DIM - 1, 33, 7, pal.ashlarTrim, 'ashlar');
  g.box(DIM - 7, FLOOR_Y, 0, DIM - 1, 30, sz0 - 1, pal.ashlarWarmSide, 'ashlar');
  g.box(DIM - 8, 31, 0, DIM - 1, 33, sz0 - 1, pal.ashlarTrimSide, 'ashlar');
  // Arched rear courtyard service gate in North wall (x = 178..206)
  g.clearBox(178, FLOOR_Y, 0, 206, 34, 8);
  g.box(174, FLOOR_Y, 0, 178, 39, 7, pal.ashlarTrim, 'ashlar');
  g.box(206, FLOOR_Y, 0, 210, 39, 7, pal.ashlarTrim, 'ashlar');
  g.box(174, 36, 0, 210, 41, 7, pal.timberDark, 'timber');
  // Dry closed-shell stone assay cistern / fountain basin centered at (x = 192, z = 64)
  addCourtyardDryBasin(g, 192, 64, FLOOR_Y, pal);

  // Half-timbered bracing & recessed mullioned windows on East (+X = sx1) & North (-Z = wz0) gable facades
  for (const yBeam of [84, 134, 180]) {
    g.box(sx1 - 2, yBeam, sz0 + 2, sx1 + 1, yBeam + 4, sz1 - 2, pal.timberDark, 'timber');
    g.box(wx0 + 2, yBeam, wz0 - 1, wx1 - 2, yBeam + 4, wz0 + 2, pal.timberDark, 'timber');
  }
  for (const tzB of [sz0 + 6, Math.floor((sz0 + sz1) * 0.5) - 2, sz1 - 10]) {
    g.box(sx1 - 2, 84, tzB, sx1 + 1, 184, tzB + 4, pal.timberDark, 'timber');
  }
  for (const txB of [wx0 + 6, Math.floor((wx0 + wx1) * 0.5) - 2, wx1 - 10]) {
    g.box(txB, 84, wz0 - 1, txB + 4, 184, wz0 + 2, pal.timberDark, 'timber');
  }
  for (const wy of [98, 148]) {
    for (const wz of [sz0 + 26, sz1 - 42]) {
      // Recessed warm mullioned gable window on East (+X) facade (carve aperture AFTER outer timber frame!)
      g.box(sx1 - 2, wy, wz, sx1 + 1, wy + 22, wz + 16, pal.timberDark, 'timber');
      g.clearBox(sx1 - 4, wy + 3, wz + 3, sx1 + 2, wy + 19, wz + 13);
      g.box(sx1 - 4, wy + 3, wz + 3, sx1 - 3, wy + 19, wz + 13, pal.lanternGlow, 'emissive_rune');
      g.box(sx1 - 1, wy + 3, wz + 7, sx1, wy + 19, wz + 9, pal.timberDark, 'timber');
      g.box(sx1 - 1, wy + 10, wz + 3, sx1, wy + 12, wz + 13, pal.timberDark, 'timber');
      // Projecting timber sill
      g.box(sx1, wy - 2, wz - 1, sx1 + 2, wy, wz + 17, pal.timberMid, 'timber');
    }
    for (const wx of [wx0 + 26, wx1 - 42]) {
      // Recessed warm mullioned gable window on North (-Z) facade (carve aperture AFTER outer timber frame!)
      g.box(wx, wy, wz0 - 1, wx + 16, wy + 22, wz0 + 2, pal.timberDark, 'timber');
      g.clearBox(wx + 3, wy + 3, wz0 - 2, wx + 13, wy + 19, wz0 + 4);
      g.box(wx + 3, wy + 3, wz0 + 3, wx + 13, wy + 19, wz0 + 4, pal.lanternGlow, 'emissive_rune');
      g.box(wx + 7, wy + 3, wz0, wx + 9, wy + 19, wz0 + 1, pal.timberDark, 'timber');
      g.box(wx + 3, wy + 10, wz0, wx + 13, wy + 12, wz0 + 1, pal.timberDark, 'timber');
      g.box(wx - 1, wy - 2, wz0 - 2, wx + 17, wy, wz0, pal.timberMid, 'timber');
    }
  }

  return g;
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const pal = createPalette();
  const gRaw = buildGuildhouseGrid(pal);
  // Inspect full-resolution 0.0625m grid for semantic material validation & VS fidelity
  ctx.inspectGrid?.(gRaw, 'root');
  const g = _pbDownsampleGridSmart(gRaw, 2);

  const innerCtx = { ...ctx, inspectGrid: undefined, lodLevel };
  const handle = finish(id, g, innerCtx, {
    kitId,
    entryId,
    voxelSizeMeters: VS,
    dryHydraulic: true,
    hasKineticParts: false,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    frontageSpec,
    moduleMeta,
    metadata: moduleMeta,
    spec,
    glassPanes: Object.freeze([]),
    clothParts: Object.freeze([]),
  });

  handle.interactionSockets = interactionSockets;
  handle.megacitySpec = megacitySpec;
  handle.atomicSpec = atomicSpec;
  handle.frontageSpec = frontageSpec;
  if (handle.stats && typeof handle.stats === 'object') {
    handle.stats = Object.freeze({ ...handle.stats, voxelSizeMeters: VS });
  }
  if (handle.object3D?.userData) {
    handle.object3D.userData.voxelSizeMeters = VS;
    handle.object3D.userData.frontageSpec = frontageSpec;
  }

  handle.parts = Object.freeze([
    Object.freeze({
      name: 'corner_inn_guildhouse_main',
      localOffset: Object.freeze({ x: 0, y: 0, z: 0 }),
      bounds: handle.bounds,
      stats: handle.stats,
    }),
  ]);

  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const child of (node.children ?? [])) {
          const hit = walk(child);
          if (hit) return hit;
        }
        return null;
      };
      return walk(handle.object3D);
    };
  }

  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,16,16],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":6.4,"floorY":0,"ceiling":13.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
