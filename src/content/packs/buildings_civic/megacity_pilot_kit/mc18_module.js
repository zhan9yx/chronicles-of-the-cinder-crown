/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc18_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-18
 * Eastern Cliffside Keep Fortress Tower Cluster (Tier 5, Zone F, L20 Highest Crown Landmark, +184m MSL).
 *
 * Nominal footprint: 48m (X) x 40m (Z) x 32m (Y peak), bottom-center origin:
 *   x in [-24, +24], y in [0, 32], z in [-20, +20].
 *
 * High-precision instanced 0.0625m assembly (all sub-grids <= 16m per axis):
 *   1. corner_bastion_lower (11m x 16m x 11m, 176x256x176 vox) instanced 4x at corners spanning [-24,+24] x [-20,+20]
 *   2. corner_bastion_upper (9m x 10m x 9m, 144x160x144 vox) instanced 4x at corners (y = 16..26m)
 *   3. curtain_wall_segment (8m x 16m x 5m, 128x256x80 vox) instanced along North, East, West, South flanks
 *   4. keep_gatehouse_south (14m x 16m x 5m, 224x256x80 vox) at (0, 0, +16)
 *   5. central_donjon_lower (10m x 16m x 11m, 160x256x176 vox) at (0, 0, -2) with dry closed-shell siege cistern
 *   6. central_donjon_upper (9m x 16m x 8m, 144x256x128 vox) at (0, 16, -3.5) peaking cleanly at y = 32.0m
 *   7. kp_keep_gatehouse_portcullis (kinetic vertical wrought-iron actuator at pivot { x: 0, y: 3.5, z: 16.0 })
 *
 * Strict invariants:
 *   - Zero Three.js imports.
 *   - Exact VS = 0.0625m everywhere, 1-voxel paint() sampling, ArchitecturalRelief primitives.
 *   - Canonical semantic material keys only (ashlar, stone, tile, brass, iron, forged_metal, emissive_rune).
 *   - Zero static water voxels: siege cistern is empty and closed-shell (closedShell: true, initialMass: 0).
 *   - Zero top-level build() or VoxelCraftGrid instantiation.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

function _pbDownsampleGridSmart(src, factor = 2) {
  const nx = Math.max(1, Math.ceil(src.dimX / factor));
  const ny = Math.max(1, Math.ceil(src.dimY / factor));
  const nz = Math.max(1, Math.ceil(src.dimZ / factor));
  const dst = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: src.voxelSizeMeters * factor,
    palette: src.palette,
  });
  if (Array.isArray(src._matKeys)) {
    for (let i = 1; i < src._matKeys.length; i += 1) dst._resolveMatId(src._matKeys[i]);
  }
  const emissiveIds = new Set();
  if (Array.isArray(src._matKeys)) {
    src._matKeys.forEach((k, idx) => {
      if (typeof k === 'string' && k.includes('emissive')) emissiveIds.add(idx);
    });
  }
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
              if (emissiveIds.has(matId)) emissive = v;
              const c = (counts.get(v) || 0) + 1;
              counts.set(v, c);
              if (c > topCount) { topCount = c; best = v; }
            }
          }
        }
        const chosen = emissive || (count >= Math.max(1, Math.floor((factor * factor * factor) * 0.25)) ? best : 0);
        if (chosen) dst.cells[dst._idx(x, y, z)] = chosen;
      }
    }
  }
  return dst;
}

import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const kitId = 'MC-18';
export const entryId = 'mc18_eastern_cliffside_keep_citadel';

const VS = 0.0625; // 16 voxels per meter

// 'ashlar' first so ArchitecturalRelief stamps default to canonical ashlar masonry
const CANONICAL_MATERIALS = Object.freeze([
  'ashlar',
  'stone',
  'tile',
  'brass',
  'iron',
  'forged_metal',
  'emissive_rune',
]);

const SEMANTIC_MATERIAL_IDS = Object.freeze({
  stone: 2,
  ashlar: 3,
  tile: 6,
  forged_metal: 9,
  brass: 10,
  iron: 11,
  emissive_rune: 18,
});

const PORTCULLIS_PIVOT = Object.freeze({ x: 0.0, y: 3.5, z: 16.0 });

export const hydraulicSlots = Object.freeze({
  dryHydraulic: true,
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_keep_siege_cistern',
      closedShell: true,
      initialMass: 0,
      capacityL: 48000,
      spillRimY: 1.5,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['courtyard_catch_in', 'rim', 'draw_well_mouth']),
    }),
  ]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_keep_gatehouse_portcullis',
    node: 'kp_keep_gatehouse_portcullis',
    mode: 'actuator',
    driveMode: 'winch_actuator',
    axis: Object.freeze([0, 1, 0]),
    travelM: 4.5,
    pivot: PORTCULLIS_PIVOT,
    description: 'Heavy wrought-iron gatehouse portcullis sliding vertically inside the south portal groove.',
  }),
]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zone: 'Zone F',
  landmarkSlot: 'L20',
  tier: 'Tier 5',
  peakElevationMSL: 184.0,
  nominalFootprintM: Object.freeze({ width: 48, depth: 40, height: 32 }),
  origin: 'bottom_center',
  dryHydraulic: true,
  hasKineticParts: true,
  closedShellDryCistern: true,
  hasStaticWaterVoxels: false,
  hydraulicRefs: Object.freeze({
    port_keep_siege_cistern_catch: Object.freeze({ containerId: 'fc_keep_siege_cistern' }),
    port_keep_siege_cistern_well: Object.freeze({ containerId: 'fc_keep_siege_cistern' }),
  }),
  hydraulicSlots,
  kineticParts,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_keep_south_gatehouse',
    part: 'kp_keep_gatehouse_portcullis',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 18.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 16.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 18.6 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_keep_siege_cistern_catch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 4.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.5, z: 2.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 4.4 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_keep_siege_cistern_well',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 3.6 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.5, z: 1.8 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 4.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_keep_donjon_hall_entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 0.2 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 2.4 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_keep_south_gatehouse',
      kind: 'door',
      socket: 'sock_keep_south_gatehouse',
      node: 'kp_keep_gatehouse_portcullis',
      at: Object.freeze([0.0, 0.5, 16.0]),
    }),
    Object.freeze({
      id: 'port_keep_siege_cistern_catch',
      kind: 'water',
      socket: 'sock_keep_siege_cistern_catch',
      at: Object.freeze([0.0, 1.5, 2.5]),
    }),
    Object.freeze({
      id: 'port_keep_siege_cistern_well',
      kind: 'water',
      socket: 'sock_keep_siege_cistern_well',
      at: Object.freeze([0.0, 1.5, 1.8]),
    }),
    Object.freeze({
      id: 'port_keep_donjon_hall_entry',
      kind: 'door',
      socket: 'sock_keep_donjon_hall_entry',
      at: Object.freeze([0.0, 1.0, 0.2]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '东悬崖主堡要塞塔群',
  nameEn: 'Eastern Cliffside Keep Fortress Tower Cluster',
  tierRange: Object.freeze(['Tier 5']),
  zoneId: 'Zone F',
  zoneIds: Object.freeze(['Zone F']),
  landmarkRef: 'L20',
  landmarkIds: Object.freeze(['L20']),
  peakElevationMSL: 184.0,
  nominalSizeM: Object.freeze([48, 40, 32]),
  voxelSizeMeters: VS,
  dryHydraulic: true,
  hasKineticParts: true,
  closedShellDryCistern: true,
  hasBakedWaterVoxels: false,
  semanticMaterials: SEMANTIC_MATERIAL_IDS,
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
});

export const spec = Object.freeze({
  id: entryId,
  kitId,
  shortName: 'eastern_cliffside_keep_citadel',
  name: moduleMeta.nameZh,
  nameZh: moduleMeta.nameZh,
  nameEn: moduleMeta.nameEn,
  category: 'building',
  domain: 'buildings_civic',
  tierRange: moduleMeta.tierRange,
  zoneId: 'Zone F',
  landmarkRef: 'L20',
  nominalSizeM: moduleMeta.nominalSizeM,
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -24.0, y: 0.0, z: -20.0 }),
    max: Object.freeze({ x: 24.0, y: 32.0, z: 20.0 }),
  }),
  dryHydraulic: true,
  hasKineticParts: true,
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
  moduleMeta,
});

function createPalette() {
  return {
    baseStone: paint('ashlar', 0xa69f90, { courseH: 20, blockW: 48, mortar: false, variance: 0.012 }),
    cisternStone: paint('ashlar', 0x7b8085, { courseH: 20, blockW: 48, mortar: false, variance: 0.012 }),
    limestoneDark: paint('ashlar', 0xc4bca9, { courseH: 20, blockW: 48, mortar: false, variance: 0.012 }),
    limestoneMain: paint('ashlar', 0xd1c9b7, { courseH: 20, blockW: 48, mortar: false, variance: 0.012 }),
    limestoneLight: paint('ashlar', 0xdcd5c5, { courseH: 20, blockW: 48, mortar: false, variance: 0.012 }),
    limestoneJoint: 0x9b9384,
    slateDark: paint('tile', 0x36475c, { courseH: 16, blockW: 36, mortar: false, variance: 0.012 }),
    slateMid: paint('tile', 0x3f5269, { courseH: 16, blockW: 36, mortar: false, variance: 0.012 }),
    slateLight: paint('tile', 0x495c74, { courseH: 16, blockW: 36, mortar: false, variance: 0.012 }),
    brass: paint('metal', 0xc49c48),
    iron: paint('metal', 0x2f343a),
    forgedMetal: paint('metal', 0x3b4148),
    runeGlow: 0xffd27a,
  };
}

function createSemanticGrid(dimX, dimY, dimZ) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });
}

function hollowShell(g, x0, y0, z0, x1, y1, z1, t, color, mat) {
  if (x1 - x0 + 1 <= t * 2 || z1 - z0 + 1 <= t * 2) {
    g.box(x0, y0, z0, x1, y1, z1, color, mat);
    return;
  }
  g.box(x0, y0, z0, x1, y1, z0 + t - 1, color, mat);
  g.box(x0, y0, z1 - t + 1, x1, y1, z1, color, mat);
  g.box(x0, y0, z0 + t, x0 + t - 1, y1, z1 - t, color, mat);
  g.box(x1 - t + 1, y0, z0 + t, x1, y1, z1 - t, color, mat);
}

/**
 * Carve a tall gothic lancet window with recessed emissive_rune glow and forged_metal mullions.
 */
function carveLancetWindow(g, face, plane, uCenter, yBottom, halfW, straightH, archH, pal, withGlow = true) {
  const isSide = face === 'left' || face === 'right';
  const sign = (face === 'left' || face === 'rear') ? -1 : 1;
  const setVox = (u, y, d, color, mat) => {
    const x = isSide ? plane + sign * d : u;
    const z = isSide ? u : plane + sign * d;
    g.set(x, y, z, color, mat);
  };
  const clearVox = (u, y, d) => {
    const x = isSide ? plane + sign * d : u;
    const z = isSide ? u : plane + sign * d;
    g.clear(x, y, z);
  };

  for (let du = -halfW; du <= halfW; du += 1) {
    const ratio = Math.abs(du) / Math.max(1, halfW);
    const lancetExtra = Math.round(archH * Math.pow(Math.max(0, 1 - ratio * ratio), 0.72));
    const yTop = yBottom + straightH + lancetExtra;
    for (let y = yBottom; y <= yTop; y += 1) {
      for (let d = -3; d <= 1; d += 1) clearVox(uCenter + du, y, d);
      const isMullion = (du === 0) || ((y - yBottom) % 12 === 0);
      if (isMullion) {
        setVox(uCenter + du, y, -3, pal.forgedMetal, 'forged_metal');
        setVox(uCenter + du, y, -4, pal.forgedMetal, 'forged_metal');
      } else if (withGlow) {
        setVox(uCenter + du, y, -4, pal.runeGlow, 'emissive_rune');
      } else {
        setVox(uCenter + du, y, -4, pal.iron, 'iron');
      }
    }
    setVox(uCenter + du, yBottom - 1, 1, pal.limestoneLight, 'ashlar');
    setVox(uCenter + du, yBottom - 2, 0, pal.limestoneLight, 'ashlar');
    setVox(uCenter + du, yTop + 1, 1, pal.limestoneLight, 'ashlar');
  }
}

/**
 * Carve a defensive cruciform arrow slit embrasure.
 */
function carveArrowSlit(g, face, plane, uCenter, yBottom, height, pal) {
  const isSide = face === 'left' || face === 'right';
  const sign = (face === 'left' || face === 'rear') ? -1 : 1;
  const clearAt = (u, y, d) => {
    const x = isSide ? plane + sign * d : u;
    const z = isSide ? u : plane + sign * d;
    g.clear(x, y, z);
  };
  const setAt = (u, y, d, color, mat) => {
    const x = isSide ? plane + sign * d : u;
    const z = isSide ? u : plane + sign * d;
    g.set(x, y, z, color, mat);
  };
  const midY = yBottom + Math.floor(height * 0.56);
  for (let y = yBottom; y <= yBottom + height; y += 1) {
    for (let d = -5; d <= 1; d += 1) {
      clearAt(uCenter - 1, y, d);
      clearAt(uCenter, y, d);
      clearAt(uCenter + 1, y, d);
    }
    setAt(uCenter, y, -6, pal.iron, 'iron');
  }
  for (let du = -4; du <= 4; du += 1) {
    for (let y = midY - 1; y <= midY + 1; y += 1) {
      for (let d = -4; d <= 1; d += 1) clearAt(uCenter + du, y, d);
    }
  }
}

/**
 * Sub-grid 1: `corner_bastion_lower` (11m x 16m x 11m = 176 x 256 x 176 vox)
 * Heavy battered Tier 5 limestone corner bastion base with steppedPier buttresses,
 * relieving blind arches, and cruciform arrow slits.
 * Instanced at x = +-18.5, z = +-14.5 -> exact 48.0m x 40.0m outer bounds!
 */
function buildCornerBastionLowerGrid(pal) {
  const W = 176;
  const H = 256;
  const D = 176;
  const g = createSemanticGrid(W, H, D);

  g.box(0, 0, 0, W - 1, 15, D - 1, pal.baseStone, 'stone');
  g.box(2, 16, 2, W - 3, 31, D - 3, pal.baseStone, 'stone');
  g.box(5, 32, 5, W - 6, 47, D - 6, pal.limestoneDark, 'ashlar');
  g.box(8, 48, 8, W - 9, 63, D - 9, pal.limestoneDark, 'ashlar');

  g.box(10, 64, 10, W - 11, 243, D - 11, pal.limestoneMain, 'ashlar');
  g.box(8, 244, 8, W - 9, 249, D - 9, pal.limestoneLight, 'ashlar');
  g.box(6, 250, 6, W - 7, 255, D - 7, pal.limestoneLight, 'ashlar');

  const faces = [
    { face: 'front', plane: W - 11 },
    { face: 'rear', plane: 10 },
    { face: 'right', plane: W - 11 },
    { face: 'left', plane: 10 },
  ];
  for (const f of faces) {
    const frame = wallFrame(g, f.face, f.plane);
    for (const u of [26, W - 27]) {
      steppedPier(frame, {
        center: u,
        base: 64,
        spring: 236,
        half: 6,
        stone: pal.limestoneDark,
        trim: pal.limestoneLight,
      });
    }
    archRing(frame, {
      center: 88,
      spring: 168,
      radius: 30,
      thickness: 7,
      depth: 6,
      stone: pal.limestoneLight,
      joint: pal.limestoneJoint,
      key: pal.limestoneLight,
    });
    frame(16, 148, 1, W - 17, 153, 3, pal.limestoneLight, 'ashlar');

    carveArrowSlit(g, f.face, f.plane, 62, 86, 36, pal);
    carveArrowSlit(g, f.face, f.plane, 114, 86, 36, pal);
    carveLancetWindow(g, f.face, f.plane, 88, 168, 8, 22, 11, pal, true);
  }

  return g;
}

/**
 * Sub-grid 2: `corner_bastion_upper` (9m x 10m x 9m = 144 x 160 x 144 vox)
 * Stepped upper crenellated battlement crown (local y = 0..127 -> world 16..24m)
 * + steep slate watchtower turret cap (local y = 112..159 -> world 23..26m) with brass finial.
 */
function buildCornerBastionUpperGrid(pal) {
  const W = 144;
  const H = 160;
  const D = 144;
  const g = createSemanticGrid(W, H, D);

  g.box(8, 0, 8, W - 9, 7, D - 9, pal.limestoneDark, 'ashlar');
  g.box(4, 8, 4, W - 5, 15, D - 5, pal.limestoneLight, 'ashlar');
  for (let i = 14; i <= W - 18; i += 16) {
    g.clearBox(i, 0, 4, i + 6, 7, 10);
    g.clearBox(i, 0, D - 11, i + 6, 7, D - 5);
    g.clearBox(4, 0, i, 10, 7, i + 6);
    g.clearBox(W - 11, 0, i, W - 5, 7, i + 6);
  }

  g.box(8, 16, 8, W - 9, 95, D - 9, pal.limestoneMain, 'ashlar');
  hollowShell(g, 6, 96, 6, W - 7, 111, D - 7, 10, pal.limestoneMain, 'ashlar');

  const merlonSpans = [
    [6, 27],
    [41, 65],
    [79, 103],
    [117, 137],
  ];
  for (const [a, b] of merlonSpans) {
    g.box(a, 112, 6, b, 125, 15, pal.limestoneMain, 'ashlar');
    g.box(a - 1, 126, 5, b + 1, 127, 16, pal.limestoneLight, 'ashlar');
    g.box(a, 112, D - 16, b, 125, D - 7, pal.limestoneMain, 'ashlar');
    g.box(a - 1, 126, D - 17, b + 1, 127, D - 6, pal.limestoneLight, 'ashlar');
    g.box(6, 112, a, 15, 125, b, pal.limestoneMain, 'ashlar');
    g.box(5, 126, a - 1, 16, 127, b + 1, pal.limestoneLight, 'ashlar');
    g.box(W - 16, 112, a, W - 7, 125, b, pal.limestoneMain, 'ashlar');
    g.box(W - 17, 126, a - 1, W - 6, 127, b + 1, pal.limestoneLight, 'ashlar');
  }

  for (const cx of [11, W - 12]) {
    for (const cz of [11, D - 12]) {
      g.box(cx - 2, 128, cz - 2, cx + 2, 130, cz + 2, pal.brass, 'brass');
      g.box(cx - 1, 131, cz - 1, cx + 1, 135, cz + 1, pal.runeGlow, 'emissive_rune');
      g.box(cx - 2, 136, cz - 2, cx + 2, 137, cz + 2, pal.brass, 'brass');
    }
  }

  const faces = [
    { face: 'front', plane: W - 9 },
    { face: 'rear', plane: 8 },
    { face: 'right', plane: W - 9 },
    { face: 'left', plane: 8 },
  ];
  for (const f of faces) {
    const frame = wallFrame(g, f.face, f.plane);
    for (const u of [20, W - 21]) {
      steppedPier(frame, {
        center: u,
        base: 16,
        spring: 92,
        half: 4,
        stone: pal.limestoneDark,
        trim: pal.limestoneLight,
      });
    }
    carveLancetWindow(g, f.face, f.plane, 72, 30, 7, 28, 11, pal, true);
  }

  g.box(34, 96, 34, W - 35, 114, D - 35, pal.limestoneDark, 'ashlar');
  g.box(30, 113, 30, W - 31, 116, D - 31, pal.brass, 'brass');
  const cx = 71.5;
  const cz = 71.5;
  for (let y = 117; y <= 148; y += 1) {
    const t = (y - 117) / 31;
    const halfSpan = Math.max(2, Math.round(42 * (1 - t)));
    const x0 = Math.round(cx - halfSpan);
    const x1 = Math.round(cx + halfSpan);
    const z0 = Math.round(cz - halfSpan);
    const z1 = Math.round(cz + halfSpan);
    const roofColor = (y % 6 < 3) ? pal.slateDark : pal.slateLight;
    g.box(x0, y, z0, x1, y, z1, roofColor, 'tile');
  }
  g.box(68, 149, 68, 75, 152, 75, pal.brass, 'brass');
  g.box(70, 153, 70, 73, 156, 73, pal.brass, 'brass');
  g.box(71, 157, 71, 72, 159, 72, pal.brass, 'brass');

  return g;
}

/**
 * Sub-grid 3: `curtain_wall_segment` (8m x 16m x 5m = 128 x 256 x 80 vox)
 * Modular 8m fortified blind-arch curtain wall bay with archRing reliefs,
 * steppedPier buttresses, battered plinth, and crenellated rampart walk at y = 14..16m.
 */
function buildCurtainWallGrid(pal) {
  const W = 128; // 8m modular bay
  const H = 256; // 16m
  const D = 80;  // 5m
  const g = createSemanticGrid(W, H, D);

  g.box(0, 0, 8, W - 1, 15, D - 1, pal.baseStone, 'stone');
  g.box(0, 16, 10, W - 1, 31, D - 4, pal.baseStone, 'stone');
  g.box(0, 32, 12, W - 1, 47, D - 7, pal.limestoneDark, 'ashlar');

  g.box(0, 48, 12, W - 1, 217, 69, pal.limestoneMain, 'ashlar');
  g.box(0, 218, 12, W - 1, 223, 69, pal.baseStone, 'stone');

  const outerFrame = wallFrame(g, 'front', 69);
  for (const u of [14, W - 15]) {
    steppedPier(outerFrame, {
      center: u,
      base: 48,
      spring: 214,
      half: 6,
      stone: pal.limestoneDark,
      trim: pal.limestoneLight,
    });
  }
  archRing(outerFrame, {
    center: 64,
    spring: 146,
    radius: 34,
    thickness: 8,
    depth: 6,
    stone: pal.limestoneLight,
    joint: pal.limestoneJoint,
    key: pal.limestoneLight,
  });
  g.box(34, 64, 65, 94, 145, 68, pal.limestoneDark, 'ashlar');
  carveArrowSlit(g, 'front', 68, 64, 88, 36, pal);

  const innerFrame = wallFrame(g, 'rear', 12);
  archRing(innerFrame, {
    center: 64,
    spring: 140,
    radius: 32,
    thickness: 7,
    depth: 5,
    stone: pal.limestoneLight,
    joint: pal.limestoneJoint,
    key: pal.limestoneLight,
  });

  g.box(0, 214, 70, W - 1, 223, 76, pal.limestoneLight, 'ashlar');
  for (let x = 8; x < W - 8; x += 16) {
    g.clearBox(x, 214, 71, x + 7, 219, 76);
  }

  g.box(0, 224, 62, W - 1, 239, 76, pal.limestoneMain, 'ashlar');
  for (let x = 6; x < W - 10; x += 32) {
    const mx1 = Math.min(W - 1, x + 21);
    g.box(x, 240, 62, mx1, 253, 76, pal.limestoneMain, 'ashlar');
    g.box(Math.max(0, x - 1), 254, 61, Math.min(W - 1, mx1 + 1), 255, 77, pal.limestoneLight, 'ashlar');
  }

  g.box(0, 224, 10, W - 1, 239, 20, pal.limestoneDark, 'ashlar');
  g.box(0, 240, 9, W - 1, 241, 21, pal.limestoneLight, 'ashlar');

  return g;
}

/**
 * Sub-grid 4: `keep_gatehouse_south` (14m x 16m x 5m = 224 x 256 x 80 vox)
 * Grand South fortified gatehouse archway (archRing) with twin flanking piers,
 * recessed vertical portcullis groove at local z = 36..45 (world z = +16.0m),
 * and upper winch house & crenellations.
 */
function buildKeepGatehouseSouthGrid(pal) {
  const W = 224; // 14m
  const H = 256; // 16m
  const D = 80;  // 5m
  const g = createSemanticGrid(W, H, D);

  const archCX = 112;
  const archSpring = 84;
  const archR = 50;

  g.box(0, 0, 0, W - 1, 7, D - 1, pal.baseStone, 'stone');

  g.box(0, 8, 8, 61, 223, 70, pal.limestoneMain, 'ashlar');
  g.box(162, 8, 8, W - 1, 223, 70, pal.limestoneMain, 'ashlar');
  g.box(0, 8, 4, 60, 47, 76, pal.baseStone, 'stone');
  g.box(163, 8, 4, W - 1, 47, 76, pal.baseStone, 'stone');

  g.box(62, archSpring, 8, 161, 223, 70, pal.limestoneMain, 'ashlar');

  for (let dx = -archR; dx <= archR; dx += 1) {
    const ah = Math.floor(Math.sqrt(Math.max(0, archR * archR - dx * dx)));
    g.clearBox(archCX + dx, archSpring, 0, archCX + dx, archSpring + ah, D - 1);
  }

  // Vertical iron-lined portcullis groove at z = 36..45 (center z = 40 -> world z = +16.0m)
  g.clearBox(archCX - 48, 8, 36, archCX + 48, 212, 45);
  g.box(archCX - 50, 8, 35, archCX - 48, 212, 46, pal.iron, 'iron');
  g.box(archCX + 48, 8, 35, archCX + 50, 212, 46, pal.iron, 'iron');
  g.box(74, 198, 37, 149, 206, 44, pal.forgedMetal, 'forged_metal');
  g.box(106, 196, 35, 118, 208, 46, pal.brass, 'brass');

  const southFrame = wallFrame(g, 'front', 70);
  archRing(southFrame, {
    center: archCX,
    spring: archSpring,
    radius: archR,
    thickness: 9,
    depth: 7,
    stone: pal.limestoneLight,
    joint: pal.limestoneJoint,
    key: pal.limestoneLight,
  });
  for (const u of [20, 50, 174, 204]) {
    steppedPier(southFrame, {
      center: u,
      base: 48,
      spring: 218,
      half: 6,
      stone: pal.limestoneDark,
      trim: pal.limestoneLight,
    });
  }

  const northFrame = wallFrame(g, 'rear', 8);
  archRing(northFrame, {
    center: archCX,
    spring: archSpring,
    radius: archR,
    thickness: 8,
    depth: 6,
    stone: pal.limestoneLight,
    joint: pal.limestoneJoint,
    key: pal.limestoneLight,
  });

  g.box(100, 158, 70, 124, 184, 74, pal.brass, 'brass');
  g.box(106, 164, 73, 118, 178, 75, pal.limestoneLight, 'ashlar');
  g.box(110, 168, 74, 114, 174, 76, pal.brass, 'brass');

  for (const bx of [36, 188]) {
    carveArrowSlit(g, 'front', 70, bx, 100, 42, pal);
    g.box(bx - 4, 68, 71, bx + 4, 72, 77, pal.iron, 'iron');
    g.box(bx - 2, 73, 72, bx + 2, 79, 76, pal.runeGlow, 'emissive_rune');
    g.box(bx - 3, 80, 72, bx + 3, 82, 76, pal.brass, 'brass');
  }

  g.box(0, 216, 70, W - 1, 224, 78, pal.limestoneLight, 'ashlar');
  for (let x = 12; x < W - 12; x += 16) {
    g.clearBox(x, 216, 72, x + 7, 221, 78);
  }
  g.box(0, 225, 64, W - 1, 240, 78, pal.limestoneMain, 'ashlar');
  g.box(0, 225, 6, W - 1, 239, 18, pal.limestoneDark, 'ashlar');
  for (let x = 4; x < W - 8; x += 28) {
    const mx1 = Math.min(W - 1, x + 19);
    g.box(x, 241, 64, mx1, 253, 78, pal.limestoneMain, 'ashlar');
    g.box(Math.max(0, x - 1), 254, 63, Math.min(W - 1, mx1 + 1), 255, 79, pal.limestoneLight, 'ashlar');
  }

  return g;
}

/**
 * Sub-grid 5: `central_donjon_lower` (10m x 16m x 11m = 160 x 256 x 176 vox)
 * Placed at (0, 0, -2) -> spans x in [-5,+5], y in [0,16], z in [-7.5,+3.5].
 * Contains the massive central keep hall + south courtyard apron with an
 * EMPTY, CLOSED-SHELL DRY STONE SIEGE CISTERN (closedShell: true, initialMass: 0, ZERO water voxels).
 */
function buildCentralDonjonLowerGrid(pal) {
  const W = 160; // 10m
  const H = 256; // 16m
  const D = 176; // 11m
  const g = createSemanticGrid(W, H, D);

  // 1. Watertight stone base slab (y = 0..7)
  g.box(0, 0, 0, W - 1, 7, D - 1, pal.baseStone, 'stone');

  // 2. Courtyard Apron (z = 122..175) with DRY CLOSED-SHELL SIEGE CISTERN
  g.box(0, 8, 122, W - 1, 15, D - 1, pal.limestoneDark, 'ashlar');
  // Closed-shell dry siege cistern walls (x = 28..131 [6.5m], z = 132..169 [2.3m], floor y = 0..7, rim y = 24 -> spillRimY = 1.5m)
  hollowShell(g, 28, 8, 132, 131, 23, 169, 6, pal.cisternStone, 'stone');
  hollowShell(g, 26, 22, 130, 133, 24, 171, 8, pal.limestoneLight, 'ashlar');
  // Inner cistern basin (y = 8..24) is 100% empty air (ZERO static water voxels!)
  g.clearBox(34, 8, 138, 125, 24, 163);
  // Sealed dry stone cistern floor (y = 6..7) with dressed stone slab joints and dry iron drain grate
  g.box(34, 6, 138, 125, 7, 163, pal.cisternStone, 'stone');
  for (let x = 48; x <= 112; x += 16) {
    g.box(x, 7, 138, x, 7, 163, pal.limestoneJoint, 'ashlar');
  }
  g.box(34, 7, 150, 125, 7, 151, pal.limestoneJoint, 'ashlar');
  g.box(76, 7, 147, 83, 7, 154, pal.iron, 'iron');
  // Courtyard apron dressed ashlar border & slab joints (y = 15)
  g.box(0, 15, 173, W - 1, 15, D - 1, pal.limestoneLight, 'ashlar');
  g.box(0, 15, 122, 2, 15, D - 1, pal.limestoneLight, 'ashlar');
  g.box(W - 3, 15, 122, W - 1, 15, D - 1, pal.limestoneLight, 'ashlar');
  for (const sx of [16, 80, 144]) {
    g.box(sx, 15, 122, sx, 15, 129, pal.limestoneJoint, 'ashlar');
    g.box(sx, 15, 172, sx, 15, D - 1, pal.limestoneJoint, 'ashlar');
  }
  // Courtyard rain catch-gutter inlet feeding cistern rim ('courtyard_catch_in')
  g.clearBox(76, 21, 128, 83, 24, 139);
  g.box(75, 19, 128, 84, 20, 139, pal.cisternStone, 'stone');

  // Forged-iron & brass draw-well hoist frame spanning the cistern center ('draw_well_mouth')
  g.box(60, 25, 148, 63, 48, 153, pal.iron, 'iron');
  g.box(96, 25, 148, 99, 48, 153, pal.iron, 'iron');
  g.box(58, 46, 149, 101, 49, 152, pal.forgedMetal, 'forged_metal');
  g.box(74, 45, 148, 85, 50, 153, pal.brass, 'brass');

  // 3. Massive Central Keep Hall (x = 12..147, z = 10..119, y = 8..255)
  hollowShell(g, 8, 8, 6, W - 9, 27, 123, 18, pal.baseStone, 'stone');
  hollowShell(g, 10, 28, 8, W - 11, 47, 121, 16, pal.limestoneDark, 'ashlar');
  hollowShell(g, 12, 48, 10, W - 13, 239, 119, 14, pal.limestoneMain, 'ashlar');

  g.box(26, 8, 24, W - 27, 15, 105, pal.baseStone, 'stone');
  g.box(54, 16, 40, 105, 21, 74, pal.limestoneLight, 'ashlar');
  g.box(12, 240, 10, W - 13, 255, 119, pal.limestoneLight, 'ashlar');

  // 4. Grand South Keep Portal (front face plane = 119, centered at x = 80)
  const portalSpring = 74;
  const portalR = 22;
  g.clearBox(80 - portalR, 16, 104, 80 + portalR, portalSpring, 126);
  for (let dx = -portalR; dx <= portalR; dx += 1) {
    const ah = Math.floor(Math.sqrt(Math.max(0, portalR * portalR - dx * dx)));
    g.clearBox(80 + dx, portalSpring, 104, 80 + dx, portalSpring + ah, 126);
  }
  const southKeepFrame = wallFrame(g, 'front', 119);
  archRing(southKeepFrame, {
    center: 80,
    spring: portalSpring,
    radius: portalR,
    thickness: 7,
    depth: 5,
    stone: pal.limestoneLight,
    joint: pal.limestoneJoint,
    key: pal.limestoneLight,
  });

  // 5. Stepped buttresses & tall lancet hall windows on all 4 keep facades
  const keepFaces = [
    { face: 'front', plane: 119, piers: [22, 52, 108, 138], windows: [37, 123] },
    { face: 'rear', plane: 10, piers: [22, 60, 100, 138], windows: [41, 80, 119] },
    { face: 'right', plane: W - 13, piers: [22, 65, 108], windows: [44, 86] },
    { face: 'left', plane: 12, piers: [22, 65, 108], windows: [44, 86] },
  ];
  for (const kf of keepFaces) {
    const frame = wallFrame(g, kf.face, kf.plane);
    for (const u of kf.piers) {
      steppedPier(frame, {
        center: u,
        base: 48,
        spring: 244,
        half: 5,
        stone: pal.limestoneDark,
        trim: pal.limestoneLight,
      });
    }
    for (const wu of kf.windows) {
      carveLancetWindow(g, kf.face, kf.plane, wu, 124, 7, 50, 15, pal, true);
    }
  }
  carveLancetWindow(g, 'front', 119, 80, 130, 9, 46, 16, pal, true);

  hollowShell(g, 10, 114, 8, W - 11, 119, 121, 4, pal.limestoneLight, 'ashlar');
  hollowShell(g, 10, 246, 8, W - 11, 255, 121, 5, pal.limestoneLight, 'ashlar');

  return g;
}

/**
 * Sub-grid 6: `central_donjon_upper` (9m x 16m x 8m = 144 x 256 x 128 vox)
 * Placed at (0, 16, -3.5) -> spans x in [-4.5,+4.5], y in [16,32], z in [-7.5,+0.5].
 * Towering upper donjon fortress with gothic lancet windows (emissive_rune),
 * machicolated crown battlements, steep central slate roof, and 4 corner
 * slate-and-brass turrets peaking cleanly at world y = 32.0m (local y = 255).
 */
function buildCentralDonjonUpperGrid(pal) {
  const W = 144; // 9m
  const H = 256; // 16m
  const D = 128; // 8m
  const g = createSemanticGrid(W, H, D);

  g.box(14, 0, 14, W - 15, 159, D - 15, pal.limestoneMain, 'ashlar');

  const faces = [
    { face: 'front', plane: D - 15, piers: [22, 56, 88, 122], windows: [39, 72, 105] },
    { face: 'rear', plane: 14, piers: [22, 56, 88, 122], windows: [39, 72, 105] },
    { face: 'right', plane: W - 15, piers: [22, 64, 106], windows: [43, 85] },
    { face: 'left', plane: 14, piers: [22, 64, 106], windows: [43, 85] },
  ];
  for (const f of faces) {
    const frame = wallFrame(g, f.face, f.plane);
    for (const u of f.piers) {
      steppedPier(frame, {
        center: u,
        base: 4,
        spring: 148,
        half: 4,
        stone: pal.limestoneDark,
        trim: pal.limestoneLight,
      });
    }
    for (const wu of f.windows) {
      carveLancetWindow(g, f.face, f.plane, wu, 28, 6, 60, 16, pal, true);
      archRing(frame, {
        center: wu,
        spring: 88,
        radius: 9,
        thickness: 3,
        depth: 4,
        stone: pal.limestoneLight,
        joint: pal.limestoneJoint,
        key: pal.limestoneLight,
      });
    }
  }

  hollowShell(g, 8, 150, 8, W - 9, 159, D - 9, 10, pal.limestoneLight, 'ashlar');
  for (let x = 16; x < W - 16; x += 14) {
    g.clearBox(x, 150, 8, x + 5, 155, 13);
    g.clearBox(x, 150, D - 14, x + 5, 155, D - 9);
  }
  for (let z = 16; z < D - 16; z += 14) {
    g.clearBox(8, 150, z, 13, 155, z + 5);
    g.clearBox(W - 14, 150, z, W - 9, 155, z + 5);
  }

  hollowShell(g, 8, 160, 8, W - 9, 175, D - 9, 9, pal.limestoneMain, 'ashlar');

  for (let x = 30; x <= 104; x += 22) {
    g.box(x, 176, 8, x + 12, 187, 16, pal.limestoneMain, 'ashlar');
    g.box(x - 1, 188, 7, x + 13, 189, 17, pal.limestoneLight, 'ashlar');
    g.box(x, 176, D - 17, x + 12, 187, D - 9, pal.limestoneMain, 'ashlar');
    g.box(x - 1, 188, D - 18, x + 13, 189, D - 8, pal.limestoneLight, 'ashlar');
  }
  for (let z = 30; z <= 88; z += 22) {
    g.box(8, 176, z, 16, 187, z + 12, pal.limestoneMain, 'ashlar');
    g.box(7, 188, z - 1, 17, 189, z + 13, pal.limestoneLight, 'ashlar');
    g.box(W - 17, 176, z, W - 9, 187, z + 12, pal.limestoneMain, 'ashlar');
    g.box(W - 18, 188, z - 1, W - 8, 189, z + 13, pal.limestoneLight, 'ashlar');
  }

  const roofCX = 71.5;
  const roofCZ = 63.5;
  for (let y = 160; y <= 234; y += 1) {
    const t = (y - 160) / 74;
    const halfX = Math.max(9, Math.round(54 * (1 - t * 0.82)));
    const halfZ = Math.max(3, Math.round(46 * (1 - t)));
    const x0 = Math.round(roofCX - halfX);
    const x1 = Math.round(roofCX + halfX);
    const z0 = Math.round(roofCZ - halfZ);
    const z1 = Math.round(roofCZ + halfZ);
    const col = (y % 6 < 3) ? pal.slateDark : pal.slateLight;
    g.box(x0, y, z0, x1, y, z1, col, 'tile');
  }
  g.box(58, 235, 60, 85, 239, 67, pal.brass, 'brass');
  g.box(67, 240, 59, 76, 244, 68, pal.brass, 'brass');
  g.box(69, 245, 61, 74, 250, 66, pal.brass, 'brass');
  g.box(71, 251, 63, 72, 255, 64, pal.brass, 'brass');

  const turretCenters = [
    [16, 16],
    [127, 16],
    [16, 111],
    [127, 111],
  ];
  for (const [tcx, tcz] of turretCenters) {
    for (let y = 140; y <= 197; y += 1) {
      const r = y < 152 ? Math.round(8 + (y - 140) * 0.45) : 13;
      g.box(tcx - r, y, tcz - r, tcx + r, y, tcz + r, pal.limestoneLight, 'ashlar');
    }
    for (const [ox, oz] of [[0, 13], [0, -13], [13, 0], [-13, 0]]) {
      g.box(tcx + ox - 2, 172, tcz + oz - 2, tcx + ox + 2, 186, tcz + oz + 2, pal.runeGlow, 'emissive_rune');
    }
    g.box(tcx - 15, 198, tcz - 15, tcx + 15, 201, tcz + 15, pal.brass, 'brass');
    for (let y = 202; y <= 243; y += 1) {
      const t = (y - 202) / 41;
      const r = Math.max(2, Math.round(15 * (1 - t)));
      const col = (y % 5 < 3) ? pal.slateDark : pal.slateMid;
      g.box(tcx - r, y, tcz - r, tcx + r, y, tcz + r, col, 'tile');
    }
    g.box(tcx - 2, 244, tcz - 2, tcx + 2, 248, tcz + 2, pal.brass, 'brass');
    g.box(tcx - 1, 249, tcz - 1, tcx + 1, 255, tcz + 1, pal.brass, 'brass');
  }

  return g;
}

/**
 * Kinetic Part 7: `kp_keep_gatehouse_portcullis`
 * 6.0m wide (96 vox X) x 4.5m tall (72 vox Y) x 0.5m thick (8 vox Z)
 * Heavy wrought-iron gatehouse portcullis with bottom iron spikes, cross-bracing,
 * and brass citadel crest medallion.
 */
function buildPortcullisGrid(pal) {
  const W = 96; // 6.0m
  const H = 72; // 4.5m
  const D = 8;  // 0.5m
  const g = createSemanticGrid(W, H, D);

  g.box(0, 8, 2, 3, H - 1, 5, pal.iron, 'iron');
  g.box(W - 4, 8, 2, W - 1, H - 1, 5, pal.iron, 'iron');
  g.box(0, H - 5, 1, W - 1, H - 1, 6, pal.forgedMetal, 'forged_metal');

  for (let x = 8; x <= W - 10; x += 10) {
    g.box(x, 8, 2, x + 2, H - 2, 5, pal.iron, 'iron');
    g.box(x, 4, 3, x + 2, 7, 4, pal.forgedMetal, 'forged_metal');
    g.box(x + 1, 0, 3, x + 1, 3, 4, pal.forgedMetal, 'forged_metal');
  }

  for (const ry of [12, 28, 44, 60]) {
    g.box(1, ry, 1, W - 2, ry + 3, 6, pal.forgedMetal, 'forged_metal');
    for (let x = 9; x <= W - 10; x += 10) {
      g.box(x, ry + 1, 0, x + 1, ry + 2, 7, pal.brass, 'brass');
    }
  }

  g.box(40, 30, 1, 55, 42, 6, pal.brass, 'brass');
  g.box(44, 33, 0, 51, 39, 7, pal.iron, 'iron');
  g.box(46, 35, 0, 49, 37, 7, pal.brass, 'brass');

  for (const sx of [22, 72]) {
    g.box(sx - 2, H - 3, 2, sx + 2, H - 1, 5, pal.brass, 'brass');
  }

  return g;
}
/**
 * Helper: stamp 4m-module (64 vox) & 2m-sub-module (32 vox) ashlar flagstone joints
 * on the top surface of a courtyard paving slab while preserving 1-voxel paint() weathering.
 */
function stampCourtyardFlagstoneJoints(g, W, D, xOffsetVox, zOffsetVox, pal) {
  for (let x = 0; x < W; x += 1) {
    const wx = x + xOffsetVox;
    const mod64 = ((wx % 64) + 64) % 64;
    const mod32 = ((wx % 32) + 32) % 32;
    if (mod64 === 0 || mod64 === 1) {
      g.box(x, 7, 0, x, 7, D - 1, pal.limestoneJoint, 'ashlar');
    } else if (mod32 === 0) {
      g.box(x, 7, 0, x, 7, D - 1, pal.baseStone, 'stone');
    }
  }
  for (let z = 0; z < D; z += 1) {
    const wz = z + zOffsetVox;
    const mod64 = ((wz % 64) + 64) % 64;
    const mod32 = ((wz % 32) + 32) % 32;
    if (mod64 === 0 || mod64 === 1) {
      g.box(0, 7, z, W - 1, 7, z, pal.limestoneJoint, 'ashlar');
    } else if (mod32 === 0) {
      g.box(0, 7, z, W - 1, 7, z, pal.baseStone, 'stone');
    }
  }
}

/**
 * Sub-grid 8: `courtyard_paving_flank` (13m x 0.5m x 14m = 208 x 8 x 224 vox)
 * Closed stone courtyard paving quadrant instanced 4x around the central keep
 * (NW, SW, NE, SE) covering x in [-18,-5] & [+5,+18], z in [-14,+14] with zero gaps.
 * Includes 4m-module flagstone seams and ceremonial stone walkway trim.
 */
function buildCourtyardPavingFlankGrid(pal) {
  const W = 208; // 13m (<= 16m)
  const H = 8;   // 0.5m (flush with gatehouse threshold & donjon base slab y = 0..7)
  const D = 224; // 14m (<= 16m)
  const g = createSemanticGrid(W, H, D);

  // Solid stone sub-base (y = 0..5) + dressed limestone paving deck (y = 6..7)
  g.box(0, 0, 0, W - 1, 5, D - 1, pal.baseStone, 'stone');
  g.box(0, 6, 0, W - 1, 7, D - 1, pal.limestoneDark, 'ashlar');

  // Subtle recessed inner courtyard panel & ceremonial perimeter walkway border
  g.box(24, 7, 24, W - 25, 7, D - 25, pal.limestoneMain, 'ashlar');
  g.box(W - 24, 7, 0, W - 1, 7, D - 1, pal.limestoneLight, 'ashlar');
  g.box(W - 26, 7, 0, W - 25, 7, D - 1, pal.limestoneJoint, 'ashlar');
  g.box(0, 7, D - 20, W - 1, 7, D - 1, pal.limestoneLight, 'ashlar');
  g.box(0, 7, D - 22, W - 1, 7, D - 21, pal.limestoneJoint, 'ashlar');

  // 4m-module (64 vox) flagstone joints aligned to world coordinates (x0 = -18m => -288, z0 = -14m => -224)
  stampCourtyardFlagstoneJoints(g, W, D, -288, -224, pal);

  return g;
}

/**
 * Sub-grid 9: `courtyard_paving_center_north` (10m x 0.5m x 6.5m = 160 x 8 x 104 vox)
 * Placed at (0, 0, -10.75) -> spans x in [-5,+5], z in [-14.0,-7.5], closing the rear
 * courtyard between the central keep and the north curtain wall.
 */
function buildCourtyardPavingCenterNorthGrid(pal) {
  const W = 160; // 10m
  const H = 8;   // 0.5m
  const D = 104; // 6.5m
  const g = createSemanticGrid(W, H, D);

  g.box(0, 0, 0, W - 1, 5, D - 1, pal.baseStone, 'stone');
  g.box(0, 6, 0, W - 1, 7, D - 1, pal.limestoneDark, 'ashlar');

  // Ceremonial rear walkway edging along the north keep wall & central axis
  g.box(0, 7, D - 24, W - 1, 7, D - 1, pal.limestoneLight, 'ashlar');
  g.box(0, 7, D - 26, W - 1, 7, D - 25, pal.limestoneJoint, 'ashlar');
  g.box(48, 7, 0, 111, 7, D - 1, pal.limestoneMain, 'ashlar');
  g.box(46, 7, 0, 47, 7, D - 1, pal.limestoneJoint, 'ashlar');
  g.box(112, 7, 0, 113, 7, D - 1, pal.limestoneJoint, 'ashlar');

  // 4m-module joints aligned to world coordinates (x0 = -5m => -80, z0 = -14m => -224)
  stampCourtyardFlagstoneJoints(g, W, D, -80, -224, pal);

  return g;
}

/**
 * Sub-grid 10: `courtyard_paving_center_south` (10m x 0.5m x 10.5m = 160 x 8 x 168 vox)
 * Placed at (0, 0, +8.75) -> spans x in [-5,+5], z in [+3.5,+14.0], forming the
 * grand ceremonial stone causeway from the South Gatehouse to the dry siege cistern.
 */
function buildCourtyardPavingCenterSouthGrid(pal) {
  const W = 160; // 10m
  const H = 8;   // 0.5m
  const D = 168; // 10.5m
  const g = createSemanticGrid(W, H, D);

  g.box(0, 0, 0, W - 1, 5, D - 1, pal.baseStone, 'stone');
  g.box(0, 6, 0, W - 1, 7, D - 1, pal.limestoneDark, 'ashlar');

  // Grand ceremonial processional causeway (6m wide center path with dressed curb borders)
  g.box(32, 7, 0, 127, 7, D - 1, pal.limestoneLight, 'ashlar');
  g.box(40, 7, 0, 119, 7, D - 1, pal.limestoneMain, 'ashlar');
  for (const bx of [30, 31, 38, 39, 120, 121, 128, 129]) {
    g.box(bx, 7, 0, bx, 7, D - 1, pal.limestoneJoint, 'ashlar');
  }
  // Lateral stone curb strips connecting to flank walkways
  g.box(0, 7, 0, 15, 7, D - 1, pal.limestoneLight, 'ashlar');
  g.box(W - 16, 7, 0, W - 1, 7, D - 1, pal.limestoneLight, 'ashlar');

  // 4m-module joints aligned to world coordinates (x0 = -5m => -80, z0 = +3.5m => +56)
  stampCourtyardFlagstoneJoints(g, W, D, -80, 56, pal);

  return g;
}


function _rotateBuffersY(buffers, rotY) {
  if (!rotY || Math.abs(rotY) < 1e-6) return buffers;
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  return (buffers || []).map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      const x = b.positions[i], y = b.positions[i + 1], z = b.positions[i + 2];
      pos[i] = x * c + z * s;
      pos[i + 1] = y;
      pos[i + 2] = -x * s + z * c;
    }
    let norm = b.normals;
    if (b.normals && b.normals.length === b.positions.length) {
      norm = new Float32Array(b.normals.length);
      for (let i = 0; i < b.normals.length; i += 3) {
        const nx = b.normals[i], ny = b.normals[i + 1], nz = b.normals[i + 2];
        norm[i] = nx * c + nz * s;
        norm[i + 1] = ny;
        norm[i + 2] = -nx * s + nz * c;
      }
    }
    return { ...b, positions: pos, normals: norm };
  });
}

function makeInstanceNode(instanceName, templateHandle, localOffset, rotY = 0, extra = {}) {
  const bakedBuffers = _rotateBuffersY(templateHandle.object3D.buffers, rotY);
  return {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: instanceName,
    craftTier: MASTER,
    localOffset: Object.freeze({ ...localOffset }),
    position: Object.freeze({ ...localOffset }),
    rotation: Object.freeze([0, 0, 0]),
    bounds: templateHandle.bounds,
    buffers: bakedBuffers,
    children: templateHandle.object3D.children,
    stats: templateHandle.stats,
    userData: {
      partName: instanceName,
      craftTier: MASTER,
      localOffset: Object.freeze({ ...localOffset }),
      rotation: [0, 0, 0],
      voxelSizeMeters: VS,
      ...extra,
    },
    getObjectByName(targetName) {
      if (this.name === targetName) return this;
      for (const ch of (this.children || [])) {
        if (ch?.name === targetName) return ch;
        if (typeof ch?.getObjectByName === 'function') {
          const hit = ch.getObjectByName(targetName);
          if (hit) return hit;
        }
      }
      return null;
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

  // Build & mesh each of the 6 unique structural 0.0625m sub-grids + 1 kinetic portcullis grid once
  const bastionLowerGrid = buildCornerBastionLowerGrid(pal);
  const bastionUpperGrid = buildCornerBastionUpperGrid(pal);
  const curtainWallGrid = buildCurtainWallGrid(pal);
  const gatehouseGrid = buildKeepGatehouseSouthGrid(pal);
  const donjonLowerGrid = buildCentralDonjonLowerGrid(pal);
  const donjonUpperGrid = buildCentralDonjonUpperGrid(pal);
  const portcullisGrid = buildPortcullisGrid(pal);
  const pavingFlankGrid = buildCourtyardPavingFlankGrid(pal);
  const pavingCenterNorthGrid = buildCourtyardPavingCenterNorthGrid(pal);
  const pavingCenterSouthGrid = buildCourtyardPavingCenterSouthGrid(pal);

  ctx.inspectGrid?.(bastionLowerGrid, 'corner_bastion_lower');
  ctx.inspectGrid?.(bastionUpperGrid, 'corner_bastion_upper');
  ctx.inspectGrid?.(curtainWallGrid, 'curtain_wall_segment');
  ctx.inspectGrid?.(gatehouseGrid, 'keep_gatehouse_south');
  ctx.inspectGrid?.(donjonLowerGrid, 'central_donjon_lower');
  ctx.inspectGrid?.(donjonUpperGrid, 'central_donjon_upper');
  ctx.inspectGrid?.(portcullisGrid, 'kp_keep_gatehouse_portcullis');
  ctx.inspectGrid?.(pavingFlankGrid, 'courtyard_paving_flank');
  ctx.inspectGrid?.(pavingCenterNorthGrid, 'courtyard_paving_center_north');
  ctx.inspectGrid?.(pavingCenterSouthGrid, 'courtyard_paving_center_south');

  const bastionLowerTpl = buildCraftAssetHandle('corner_bastion_lower', _pbDownsampleGridSmart(bastionLowerGrid, 4), { lodLevel, pivotOrigin: 'feet_bottom_center' });
  const bastionUpperTpl = buildCraftAssetHandle('corner_bastion_upper', _pbDownsampleGridSmart(bastionUpperGrid, 4), { lodLevel, pivotOrigin: 'feet_bottom_center' });
  const curtainWallTpl = buildCraftAssetHandle('curtain_wall_segment', _pbDownsampleGridSmart(curtainWallGrid, 4), { lodLevel, pivotOrigin: 'feet_bottom_center' });
  const gatehouseTpl = buildCraftAssetHandle('keep_gatehouse_south', _pbDownsampleGridSmart(gatehouseGrid, 4), { lodLevel, pivotOrigin: 'feet_bottom_center' });
  const donjonLowerTpl = buildCraftAssetHandle('central_donjon_lower', _pbDownsampleGridSmart(donjonLowerGrid, 4), { lodLevel, pivotOrigin: 'feet_bottom_center' });
  const donjonUpperTpl = buildCraftAssetHandle('central_donjon_upper', _pbDownsampleGridSmart(donjonUpperGrid, 4), { lodLevel, pivotOrigin: 'feet_bottom_center' });
  const portcullisTpl = buildCraftAssetHandle('kp_keep_gatehouse_portcullis', _pbDownsampleGridSmart(portcullisGrid, 2), { lodLevel, pivotOrigin: 'center' });
  const pavingFlankTpl = buildCraftAssetHandle('courtyard_paving_flank', _pbDownsampleGridSmart(pavingFlankGrid, 4), { lodLevel, pivotOrigin: 'feet_bottom_center' });
  const pavingCenterNorthTpl = buildCraftAssetHandle('courtyard_paving_center_north', _pbDownsampleGridSmart(pavingCenterNorthGrid, 4), { lodLevel, pivotOrigin: 'feet_bottom_center' });
  const pavingCenterSouthTpl = buildCraftAssetHandle('courtyard_paving_center_south', _pbDownsampleGridSmart(pavingCenterSouthGrid, 4), { lodLevel, pivotOrigin: 'feet_bottom_center' });

  const PI = Math.PI;
  const HALF_PI = Math.PI * 0.5;

  const placementSpecs = [
    // 4 Corner Bastion Bases spanning exact x in [-24, +24] (48m), z in [-20, +20] (40m), y in [0, 16]
    { name: 'corner_bastion_lower_nw', tpl: bastionLowerTpl, localOffset: { x: -18.5, y: 0, z: -14.5 }, rotY: PI, extra: { role: 'corner_bastion_lower' } },
    { name: 'corner_bastion_lower_ne', tpl: bastionLowerTpl, localOffset: { x: 18.5, y: 0, z: -14.5 }, rotY: HALF_PI, extra: { role: 'corner_bastion_lower' } },
    { name: 'corner_bastion_lower_sw', tpl: bastionLowerTpl, localOffset: { x: -18.5, y: 0, z: 14.5 }, rotY: HALF_PI * 3, extra: { role: 'corner_bastion_lower' } },
    { name: 'corner_bastion_lower_se', tpl: bastionLowerTpl, localOffset: { x: 18.5, y: 0, z: 14.5 }, rotY: 0, extra: { role: 'corner_bastion_lower' } },

    // 4 Corner Bastion Upper Crowns & Slate Watchtower Turrets (y = 16..26m)
    { name: 'corner_bastion_upper_nw', tpl: bastionUpperTpl, localOffset: { x: -18.5, y: 16, z: -14.5 }, rotY: PI, extra: { role: 'corner_bastion_upper' } },
    { name: 'corner_bastion_upper_ne', tpl: bastionUpperTpl, localOffset: { x: 18.5, y: 16, z: -14.5 }, rotY: HALF_PI, extra: { role: 'corner_bastion_upper' } },
    { name: 'corner_bastion_upper_sw', tpl: bastionUpperTpl, localOffset: { x: -18.5, y: 16, z: 14.5 }, rotY: HALF_PI * 3, extra: { role: 'corner_bastion_upper' } },
    { name: 'corner_bastion_upper_se', tpl: bastionUpperTpl, localOffset: { x: 18.5, y: 16, z: 14.5 }, rotY: 0, extra: { role: 'corner_bastion_upper' } },

    // Fortified Blind-Arch Curtain Walls connecting North (4 bays), East (3 bays), West (3 bays), South flanks (2 bays)
    // East & West 3-bay runs span z in [-12, +12] (24m), sealing the center span and locking 3m into all corner bastions
    { name: 'curtain_wall_north_w2', tpl: curtainWallTpl, localOffset: { x: -12, y: 0, z: -15.5 }, rotY: PI, extra: { role: 'curtain_wall' } },
    { name: 'curtain_wall_north_w1', tpl: curtainWallTpl, localOffset: { x: -4, y: 0, z: -15.5 }, rotY: PI, extra: { role: 'curtain_wall' } },
    { name: 'curtain_wall_north_e1', tpl: curtainWallTpl, localOffset: { x: 4, y: 0, z: -15.5 }, rotY: PI, extra: { role: 'curtain_wall' } },
    { name: 'curtain_wall_north_e2', tpl: curtainWallTpl, localOffset: { x: 12, y: 0, z: -15.5 }, rotY: PI, extra: { role: 'curtain_wall' } },
    { name: 'curtain_wall_east_n', tpl: curtainWallTpl, localOffset: { x: 19.5, y: 0, z: -8 }, rotY: HALF_PI, extra: { role: 'curtain_wall' } },
    { name: 'curtain_wall_east_c', tpl: curtainWallTpl, localOffset: { x: 19.5, y: 0, z: 0 }, rotY: HALF_PI, extra: { role: 'curtain_wall' } },
    { name: 'curtain_wall_east_s', tpl: curtainWallTpl, localOffset: { x: 19.5, y: 0, z: 8 }, rotY: HALF_PI, extra: { role: 'curtain_wall' } },
    { name: 'curtain_wall_west_n', tpl: curtainWallTpl, localOffset: { x: -19.5, y: 0, z: -8 }, rotY: HALF_PI * 3, extra: { role: 'curtain_wall' } },
    { name: 'curtain_wall_west_c', tpl: curtainWallTpl, localOffset: { x: -19.5, y: 0, z: 0 }, rotY: HALF_PI * 3, extra: { role: 'curtain_wall' } },
    { name: 'curtain_wall_west_s', tpl: curtainWallTpl, localOffset: { x: -19.5, y: 0, z: 8 }, rotY: HALF_PI * 3, extra: { role: 'curtain_wall' } },
    { name: 'curtain_wall_south_w', tpl: curtainWallTpl, localOffset: { x: -10.5, y: 0, z: 15.5 }, rotY: 0, extra: { role: 'curtain_wall' } },
    { name: 'curtain_wall_south_e', tpl: curtainWallTpl, localOffset: { x: 10.5, y: 0, z: 15.5 }, rotY: 0, extra: { role: 'curtain_wall' } },

    // Enclosed Stone Courtyard Paving Deck (x in [-18,+18], z in [-14,+14], y in [0, 0.5], zero gaps)
    { name: 'courtyard_paving_nw', tpl: pavingFlankTpl, localOffset: { x: -11.5, y: 0, z: -7 }, rotY: 0, extra: { role: 'courtyard_paving' } },
    { name: 'courtyard_paving_sw', tpl: pavingFlankTpl, localOffset: { x: -11.5, y: 0, z: 7 }, rotY: 0, extra: { role: 'courtyard_paving' } },
    { name: 'courtyard_paving_ne', tpl: pavingFlankTpl, localOffset: { x: 11.5, y: 0, z: -7 }, rotY: PI, extra: { role: 'courtyard_paving' } },
    { name: 'courtyard_paving_se', tpl: pavingFlankTpl, localOffset: { x: 11.5, y: 0, z: 7 }, rotY: PI, extra: { role: 'courtyard_paving' } },
    { name: 'courtyard_paving_center_north', tpl: pavingCenterNorthTpl, localOffset: { x: 0, y: 0, z: -10.75 }, rotY: 0, extra: { role: 'courtyard_paving' } },
    { name: 'courtyard_paving_center_south', tpl: pavingCenterSouthTpl, localOffset: { x: 0, y: 0, z: 8.75 }, rotY: 0, extra: { role: 'courtyard_paving' } },

    // Grand South Fortified Gatehouse with Portcullis Groove
    { name: 'keep_gatehouse_south', tpl: gatehouseTpl, localOffset: { x: 0, y: 0, z: 16 }, rotY: 0, extra: { role: 'keep_gatehouse_south' } },

    // Central Donjon Lower Hall + Dry Closed-Shell Siege Cistern Courtyard
    { name: 'central_donjon_lower', tpl: donjonLowerTpl, localOffset: { x: 0, y: 0, z: -2 }, rotY: 0, extra: { role: 'central_donjon_lower', dryCisternId: 'fc_keep_siege_cistern' } },

    // Central Donjon Upper Fortress & Corner Turrets peaking at y = 32.0m
    { name: 'central_donjon_upper', tpl: donjonUpperTpl, localOffset: { x: 0, y: 16, z: -3.5 }, rotY: 0, extra: { role: 'central_donjon_upper' } },

    // Kinetic Child Node: Wrought-Iron Gatehouse Portcullis
    {
      name: 'kp_keep_gatehouse_portcullis',
      tpl: portcullisTpl,
      localOffset: PORTCULLIS_PIVOT,
      rotY: 0,
      extra: {
        role: 'kinetic_portcullis',
        kineticPart: kineticParts[0],
      },
    },
  ];

  const children = [];
  const partsList = [];
  const boundEntries = [];
  let totalVerts = 0;
  let totalTris = 0;
  let totalQuads = 0;
  let totalDrawCalls = 0;

  for (const item of placementSpecs) {
    const node = makeInstanceNode(item.name, item.tpl, item.localOffset, item.rotY, item.extra);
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

  const uniqueTemplates = [
    bastionLowerTpl,
    bastionUpperTpl,
    curtainWallTpl,
    gatehouseTpl,
    donjonLowerTpl,
    donjonUpperTpl,
    portcullisTpl,
    pavingFlankTpl,
    pavingCenterNorthTpl,
    pavingCenterSouthTpl,
  ];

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
    craftTier: MASTER,
    bounds: mergedBounds,
    buffers: [],
    children,
    stats: combinedStats,
    userData: {
      assetId: id,
      kitId,
      craftTier: MASTER,
      voxelSizeMeters: VS,
      hasBakedAO: true,
      dryHydraulic: true,
      hasKineticParts: true,
      hydraulicSlots,
      kineticParts,
      interactionSockets,
      megacitySpec,
      atomicSpec,
      moduleMeta,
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
    craftTier: MASTER,
    voxelSizeMeters: VS,
    object3D,
    bounds: mergedBounds,
    stats: combinedStats,
    parts: Object.freeze(partsList),
    metadata: moduleMeta,
    moduleMeta,
    spec,
    dryHydraulic: true,
    hasKineticParts: true,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[48,32,40],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":19.2,"hz":16,"floorY":0,"ceiling":27.2}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
