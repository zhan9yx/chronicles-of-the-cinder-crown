/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc01_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-01
 * Twin-Arch Sea Gate and Flanking Defense Towers (双拱海门与左右防卫箭塔).
 *
 * Nominal size: 32m (W) x 16m (D) x 24m (H), Tier 0 Harbor Basalt/Granite Fortress.
 * Open tidal sea channel underneath twin 12m-wide x 14m-tall semicircular arches
 * (zero static water voxels). Twin wrought-iron kinetic portcullis gates with 8m
 * vertical winch actuator travel.
 *
 * Strictly zero `three` imports, zero top-level sync builds, VS = 0.0625m everywhere.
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
  // Copy material table from src to dst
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

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'mc01_twin_arch_sea_gate';
export const kitId = 'MC-01';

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

// Tier 0 Harbor Basalt/Granite Fortress Palette
const PAL = Object.freeze({
  basaltWet: 0x464d56,
  basaltMain: 0x4f5761,
  ashlarTrim: 0x5e6670,
  ashlarKey: 0x67707a,
  mortarDark: 0x3b4149,
  oakDark: 0x594230,
  oakMid: 0x674e39,
  oakLight: 0x73563e,
  slateTile: 0x4a525c,
  ridgeTile: 0x7c5042,
  ironDark: 0x2f343a,
  brassGold: 0xb58d46,
  beaconGlow: 0xff9a3c,
});

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_seagate_portcullis_w',
    node: 'kp_seagate_portcullis_w',
    mode: 'actuator',
    driveMode: 'winch_actuator',
    axis: Object.freeze([0, 1, 0]),
    travelM: 8.0,
    pivot: Object.freeze({ x: -7.0, y: 5.5, z: 0.0 }),
    description: 'West ship-channel wrought-iron portcullis gate raised and lowered by the gatehouse winch chamber.',
  }),
  Object.freeze({
    id: 'kp_seagate_portcullis_e',
    node: 'kp_seagate_portcullis_e',
    mode: 'actuator',
    driveMode: 'winch_actuator',
    axis: Object.freeze([0, 1, 0]),
    travelM: 8.0,
    pivot: Object.freeze({ x: 7.0, y: 5.5, z: 0.0 }),
    description: 'East ship-channel wrought-iron portcullis gate raised and lowered by the gatehouse winch chamber.',
  }),
]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zone: 'Zone A',
  landmarkSlot: 'L01',
  tier: 'Tier 0',
  structuralBayM: 4.0,
  nominalFootprintM: Object.freeze({ width: 32, depth: 16, height: 24 }),
  origin: 'bottom_center',
  archChannels: Object.freeze([
    Object.freeze({ id: 'west_channel', centerX: -7.0, clearWidthM: 12.0, springHeightM: 8.0, crownHeightM: 14.0 }),
    Object.freeze({ id: 'east_channel', centerX: 7.0, clearWidthM: 12.0, springHeightM: 8.0, crownHeightM: 14.0 }),
  ]),
  subParts: Object.freeze([
    'west_gate_lower',
    'east_gate_lower',
    'west_gate_upper',
    'east_gate_upper',
    'kp_seagate_portcullis_w',
    'kp_seagate_portcullis_e',
  ]),
  dryHydraulic: false,
  hasKineticParts: true,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_portcullis_winch_w',
    part: 'kp_seagate_portcullis_w',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -7.0, y: 16.0, z: 2.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -7.0, y: 16.0, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -7.0, y: 16.0, z: 3.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_portcullis_winch_e',
    part: 'kp_seagate_portcullis_e',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 16.0, z: 2.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 16.0, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 16.0, z: 3.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_west_beacon_brazier',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -14.0, y: 20.625, z: 5.3125 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -15.125, y: 22.0, z: 5.3125 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -13.5, y: 20.625, z: 5.3125 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_east_beacon_brazier',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 14.0, y: 20.625, z: 5.3125 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 15.125, y: 22.0, z: 5.3125 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 13.5, y: 20.625, z: 5.3125 }), yaw: -Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_portcullis_winch_w',
      kind: 'control',
      socket: 'sock_portcullis_winch_w',
      node: 'kp_seagate_portcullis_w',
      at: Object.freeze([-7.0, 16.0, 0.0]),
    }),
    Object.freeze({
      id: 'port_portcullis_winch_e',
      kind: 'control',
      socket: 'sock_portcullis_winch_e',
      node: 'kp_seagate_portcullis_e',
      at: Object.freeze([7.0, 16.0, 0.0]),
    }),
    Object.freeze({
      id: 'port_west_beacon_brazier',
      kind: 'light',
      socket: 'sock_west_beacon_brazier',
      at: Object.freeze([-15.125, 22.0, 5.3125]),
    }),
    Object.freeze({
      id: 'port_east_beacon_brazier',
      kind: 'light',
      socket: 'sock_east_beacon_brazier',
      at: Object.freeze([15.125, 22.0, 5.3125]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '双拱海门与左右防卫箭塔',
  nameEn: 'Twin-Arch Sea Gate and Flanking Defense Towers',
  tierRange: Object.freeze(['Tier 0']),
  nominalSizeM: Object.freeze([32, 16, 24]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  dryHydraulic: false,
  hasKineticParts: true,
  semanticMaterials: Object.freeze({
    stone: Object.freeze({ role: 'harbor_basalt_masonry', baseHex: '#4f5761', wetHex: '#464d56' }),
    ashlar: Object.freeze({ role: 'dressed_granite_voussoirs_and_quoins', baseHex: '#5e6670' }),
    timber: Object.freeze({ role: 'aged_oak_watch_cap_and_winch_frames', baseHex: '#674e39' }),
    tile: Object.freeze({ role: 'harbor_slate_roof_and_terracotta_ridge', baseHex: '#4a525c', accentHex: '#7c5042' }),
    iron: Object.freeze({ role: 'wrought_iron_portcullis_and_braziers', baseHex: '#2f343a' }),
    brass: Object.freeze({ role: 'capstan_fittings_rivets_and_finials', baseHex: '#b58d46' }),
    emissive_rune: Object.freeze({ role: 'beacon_brazier_embers_and_signal_lanterns', baseHex: '#ff9a3c' }),
  }),
  mateSockets: Object.freeze([
    Object.freeze({ id: 'mate_west_seawall', side: 'west', position: Object.freeze({ x: -16, y: 0, z: 0 }), normal: Object.freeze([-1, 0, 0]), spanM: 16 }),
    Object.freeze({ id: 'mate_east_seawall', side: 'east', position: Object.freeze({ x: 16, y: 0, z: 0 }), normal: Object.freeze([1, 0, 0]), spanM: 16 }),
    Object.freeze({ id: 'mate_south_sea_approach', side: 'south', position: Object.freeze({ x: 0, y: 0, z: 8 }), normal: Object.freeze([0, 0, 1]), spanM: 32 }),
    Object.freeze({ id: 'mate_north_harbor_basin', side: 'north', position: Object.freeze({ x: 0, y: 0, z: -8 }), normal: Object.freeze([0, 0, -1]), spanM: 32 }),
    Object.freeze({ id: 'mate_west_rampart_walk', side: 'west', position: Object.freeze({ x: -16, y: 16, z: 0 }), normal: Object.freeze([-1, 0, 0]), spanM: 12 }),
    Object.freeze({ id: 'mate_east_rampart_walk', side: 'east', position: Object.freeze({ x: 16, y: 16, z: 0 }), normal: Object.freeze([1, 0, 0]), spanM: 12 }),
  ]),
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
});

export const spec = moduleMeta;

function makePainters() {
  return {
    basaltWet: paint('ashlar', PAL.basaltWet),
    basaltMain: paint('ashlar', PAL.basaltMain),
    ashlarTrim: paint('ashlar', PAL.ashlarTrim),
    ashlarKey: paint('ashlar', PAL.ashlarKey),
    oakDark: paint('timber', PAL.oakDark),
    oakMid: paint('timber', PAL.oakMid),
    oakLight: paint('timber', PAL.oakLight),
    slateTile: paint('tile', PAL.slateTile),
    ridgeTile: paint('tile', PAL.ridgeTile),
    ironDark: paint('metal', PAL.ironDark),
    brassGold: paint('metal', PAL.brassGold),
  };
}

/**
 * Paint a solid masonry block with a fast flat-filled occluded interior core
 * and full 1-voxel paint() on all 6 exterior shells.
 */
function paintMasonryBlock(g, x0, y0, z0, x1, y1, z1, painter, flatCoreHex, matKey, shell = 6) {
  const ax = Math.min(x0, x1);
  const bx = Math.max(x0, x1);
  const ay = Math.min(y0, y1);
  const by = Math.max(y0, y1);
  const az = Math.min(z0, z1);
  const bz = Math.max(z0, z1);

  if (bx - ax > shell * 2 && by - ay > shell * 2 && bz - az > shell * 2) {
    g.box(ax + shell, ay + shell, az + shell, bx - shell, by - shell, bz - shell, flatCoreHex, matKey);
    g.box(ax, ay, az, ax + shell - 1, by, bz, painter, matKey);
    g.box(bx - shell + 1, ay, az, bx, by, bz, painter, matKey);
    g.box(ax + shell, ay, az, bx - shell, ay + shell - 1, bz, painter, matKey);
    g.box(ax + shell, by - shell + 1, az, bx - shell, by, bz, painter, matKey);
    g.box(ax + shell, ay + shell, az, bx - shell, by - shell, az + shell - 1, painter, matKey);
    g.box(ax + shell, ay + shell, bz - shell + 1, bx - shell, by - shell, bz, painter, matKey);
  } else {
    g.box(ax, ay, az, bx, by, bz, painter, matKey);
  }
}

function carveArrowSlitZ(g, cx, y0, y1, zOuter, zInner) {
  const zMin = Math.min(zOuter, zInner);
  const zMax = Math.max(zOuter, zInner);
  const yMid = Math.floor((y0 + y1) * 0.5);
  g.clearBox(cx - 1, y0, zMin, cx + 1, y1, zMax);
  g.clearBox(cx - 4, yMid - 1, zMin, cx + 4, yMid + 1, zMax);
  const dir = zInner > zOuter ? 1 : -1;
  g.clearBox(cx - 5, y0 - 2, zOuter + dir * 4, cx + 5, y1 + 2, zInner);
}

function carveArrowSlitX(g, xOuter, xInner, y0, y1, cz) {
  const xMin = Math.min(xOuter, xInner);
  const xMax = Math.max(xOuter, xInner);
  const yMid = Math.floor((y0 + y1) * 0.5);
  g.clearBox(xMin, y0, cz - 1, xMax, y1, cz + 1);
  g.clearBox(xMin, yMid - 1, cz - 4, xMax, yMid + 1, cz + 4);
  const dir = xInner > xOuter ? 1 : -1;
  g.clearBox(xOuter + dir * 4, y0 - 2, cz - 5, xInner, y1 + 2, cz + 5);
}

/**
 * Mirror or clone a BuiltAssetHandle's meshed buffers in O(V) time
 * so symmetric east/west fortress halves build in half the time with exact winding.
 */
function transformPartHandle(srcHandle, newAssetId, mirrorX) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const buffers = [];
  const children = [];

  for (const buf of srcBuffers) {
    const positions = new Float32Array(buf.positions);
    const normals = new Float32Array(buf.normals);
    const colors = new Float32Array(buf.colors);
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = new IndexCtor(buf.indices);

    if (mirrorX) {
      for (let i = 0; i < positions.length; i += 3) {
        positions[i] = -positions[i];
        normals[i] = -normals[i];
      }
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
        index: { array: indices, count: indices.length },
        vertexCount: buf.vertexCount,
        quadCount: buf.quadCount,
        dispose() {},
      },
      castShadow: true,
      receiveShadow: true,
    });
  }

  const sb = srcHandle.bounds;
  const bounds = mirrorX
    ? {
        min: { x: -sb.max.x, y: sb.min.y, z: sb.min.z },
        max: { x: -sb.min.x, y: sb.max.y, z: sb.max.z },
      }
    : {
        min: { ...sb.min },
        max: { ...sb.max },
      };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${newAssetId}_craft_v2`,
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds,
    buffers,
    children,
    stats: srcHandle.stats,
    userData: {
      assetId: newAssetId,
      craftTier: srcHandle.craftTier,
      hasBakedAO: true,
      stats: srcHandle.stats,
    },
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
    bounds,
    stats: srcHandle.stats,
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

/**
 * Build the west lower gate half (16m x 16m x 16m = 256 x 256 x 256).
 * Covers world X in [-16, 0], Y in [0, 16], Z in [-8, +8].
 */
function buildWestLowerGate(P, options) {
  const g = new VoxelCraftGrid(256, 256, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // 1. Outer flanking tower pier (local x: 0..47 => 3.0m wide, full z: 0..255 at plinth)
  paintMasonryBlock(g, 0, 0, 0, 47, 16, 255, P.basaltWet, PAL.basaltWet, 'stone', 5);
  paintMasonryBlock(g, 0, 17, 6, 47, 38, 249, P.basaltWet, PAL.basaltWet, 'stone', 5);
  paintMasonryBlock(g, 0, 39, 12, 47, 255, 243, P.basaltMain, PAL.basaltMain, 'stone', 6);

  // Hollow interior guard chambers inside outer pier
  g.clearBox(12, 48, 40, 36, 120, 215);
  g.clearBox(12, 134, 40, 36, 220, 215);
  g.box(12, 121, 40, 36, 125, 215, P.oakDark, 'timber');

  // Arrow slits on outer tower face (x = 0..12) and front/rear faces
  for (const cz of [76, 128, 180]) {
    carveArrowSlitX(g, 0, 12, 68, 102, cz);
    carveArrowSlitX(g, 0, 12, 156, 194, cz);
  }
  carveArrowSlitZ(g, 24, 154, 192, 243, 215);
  carveArrowSlitZ(g, 24, 154, 192, 12, 40);

  // Ashlar corner quoins on outer tower corners
  for (let y = 40; y < 248; y += 14) {
    const longX = (Math.floor(y / 14) % 2 === 0) ? 10 : 6;
    g.box(0, y, 12, longX, y + 8, 22, P.ashlarTrim, 'ashlar');
    g.box(0, y, 233, longX, y + 8, 243, P.ashlarTrim, 'ashlar');
  }

  // 2. Central cutwater pier half (local x: 240..255 => 1.0m half-width; 2.0m combined)
  paintMasonryBlock(g, 240, 0, 16, 255, 38, 239, P.basaltWet, PAL.basaltWet, 'stone', 4);
  paintMasonryBlock(g, 240, 39, 18, 255, 255, 237, P.basaltMain, PAL.basaltMain, 'stone', 4);

  // Pointed triangular cutwater prows on both south (+Z: 240..255) and north (-Z: 0..15) ends
  for (let step = 0; step < 16; step += 1) {
    const xStart = 240 + step;
    const zSouth = 240 + step;
    const zNorth = 15 - step;
    const capH = 128 + Math.floor(step * 0.5);
    g.box(xStart, 0, zSouth, 255, 38, zSouth, P.basaltWet, 'stone');
    g.box(xStart, 39, zSouth, 255, 124, zSouth, P.basaltMain, 'stone');
    g.box(xStart, 125, zSouth, 255, capH, zSouth, P.ashlarTrim, 'ashlar');

    g.box(xStart, 0, zNorth, 255, 38, zNorth, P.basaltWet, 'stone');
    g.box(xStart, 39, zNorth, 255, 124, zNorth, P.basaltMain, 'stone');
    g.box(xStart, 125, zNorth, 255, capH, zNorth, P.ashlarTrim, 'ashlar');
  }

  // 3. Central bridge spandrel wall above the 12m x 14m semicircular arch (x: 48..239, z: 24..231)
  const archCx = 144;
  const springY = 128;
  const archR = 96;
  const archR2 = archR * archR;

  paintMasonryBlock(g, 48, 224, 24, 239, 255, 231, P.basaltMain, PAL.basaltMain, 'stone', 6);

  for (let x = 48; x <= 239; x += 1) {
    const dx = x - archCx;
    const archY = springY + Math.ceil(Math.sqrt(Math.max(0, archR2 - dx * dx)));
    if (archY <= 223) {
      g.box(x, archY, 226, x, 223, 231, P.basaltMain, 'stone');
      g.box(x, archY, 24, x, 223, 29, P.basaltMain, 'stone');
      const soffitTop = Math.min(223, archY + 4);
      g.box(x, archY, 30, x, soffitTop, 225, P.basaltMain, 'stone');
      if (soffitTop + 1 <= 223) {
        g.box(x, soffitTop + 1, 30, x, 223, 225, PAL.basaltMain, 'stone');
      }
    }
  }

  // Transverse stone vault ribs inside the ship-passage barrel vault
  for (const rz of [48, 84, 168, 204]) {
    for (let x = 48; x <= 239; x += 1) {
      const dx = x - archCx;
      const archY = springY + Math.ceil(Math.sqrt(Math.max(0, archR2 - dx * dx)));
      if (archY - 2 >= springY && archY <= 223) {
        g.box(x, archY - 2, rz - 2, x, archY + 1, rz + 2, P.ashlarTrim, 'ashlar');
      }
    }
    g.box(46, 32, rz - 2, 48, 128, rz + 2, P.ashlarTrim, 'ashlar');
    g.box(239, 32, rz - 2, 241, 128, rz + 2, P.ashlarTrim, 'ashlar');
  }

  // Portcullis drop-slot & side guide grooves (z: 123..132)
  g.clearBox(48, 220, 123, 239, 255, 132);
  g.clearBox(44, 0, 123, 47, 226, 132);
  g.clearBox(240, 0, 123, 243, 226, 132);

  // Murder-hole openings in vault crown flanking portcullis slot
  for (const mz of [98, 156]) {
    for (const mxOff of [-28, 0, 28]) {
      g.clearBox(archCx + mxOff - 3, 218, mz - 3, archCx + mxOff + 3, 255, mz + 3);
    }
  }

  // 4. ArchitecturalRelief facades: wallFrame + archRing + steppedPier on front (+Z) & rear (-Z)
  const frontRaw = wallFrame(g, 'front', 231);
  const rearRaw = wallFrame(g, 'rear', 24);
  const stampFront = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, color, key);
  const stampRear = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => rearRaw(u0, v0, d0, u1, v1, d1, color, key);

  archRing(stampFront, {
    center: archCx,
    spring: springY,
    radius: archR,
    thickness: 10,
    depth: 6,
    stone: P.ashlarTrim,
    joint: PAL.mortarDark,
    key: P.ashlarKey,
  });
  archRing(stampRear, {
    center: archCx,
    spring: springY,
    radius: archR,
    thickness: 10,
    depth: 6,
    stone: P.ashlarTrim,
    joint: PAL.mortarDark,
    key: P.ashlarKey,
  });

  steppedPier(stampFront, {
    center: 24,
    base: 0,
    spring: 128,
    half: 16,
    stone: P.basaltMain,
    trim: P.ashlarTrim,
  });
  steppedPier(stampRear, {
    center: 24,
    base: 0,
    spring: 128,
    half: 16,
    stone: P.basaltMain,
    trim: P.ashlarTrim,
  });

  // 5. Projecting upper cornice & machicolation corbel brackets (y: 236..255)
  g.box(0, 248, 228, 255, 255, 241, P.ashlarTrim, 'ashlar');
  g.box(0, 248, 14, 255, 255, 27, P.ashlarTrim, 'ashlar');
  for (let x = 8; x <= 248; x += 16) {
    g.box(x - 3, 244, 232, x + 3, 247, 239, P.ashlarTrim, 'ashlar');
    g.box(x - 3, 240, 232, x + 3, 243, 236, P.basaltMain, 'stone');
    g.box(x - 3, 236, 232, x + 3, 239, 234, P.basaltMain, 'stone');

    g.box(x - 3, 244, 16, x + 3, 247, 23, P.ashlarTrim, 'ashlar');
    g.box(x - 3, 240, 19, x + 3, 243, 23, P.basaltMain, 'stone');
    g.box(x - 3, 236, 21, x + 3, 239, 23, P.basaltMain, 'stone');
  }

  // Iron mooring rings on inner channel piers above tide line
  for (const mz of [64, 192]) {
    g.box(46, 28, mz - 3, 49, 34, mz + 3, P.ironDark, 'iron');
    g.box(238, 28, mz - 3, 241, 34, mz + 3, P.ironDark, 'iron');
  }

  options.inspectGrid?.(g, 'west_gate_lower');
  const gDs = _pbDownsampleGridSmart(g, 3);
  return buildCraftAssetHandle(`${entryId}_west_gate_lower`, gDs, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Build the west upper gatehouse + watchtower (16m x 8m x 13.75m = 256 x 128 x 220).
 * Covers world X in [-16, 0], Y in [16, 24], Z centered at 0.
 */
function buildWestUpperGate(P, options) {
  const dimZ = 220;
  const zOff = -18; // Maps 256-space Z [18..237] -> local [0..219], centered at 109.5
  const Z = (z) => z + zOff;

  const g = new VoxelCraftGrid(256, 128, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // 1. Flanking Watchtower Upper Shaft (x: 0..95 => 6.0m wide, z: 32..223 => 12.0m deep, y: 0..70)
  const tw = 14;
  g.box(0, 0, Z(32), tw - 1, 70, Z(223), P.basaltMain, 'stone');
  g.box(96 - tw, 0, Z(32), 95, 70, Z(223), P.basaltMain, 'stone');
  g.box(tw, 0, Z(32), 95 - tw, 70, Z(32 + tw - 1), P.basaltMain, 'stone');
  g.box(tw, 0, Z(224 - tw), 95 - tw, 70, Z(223), P.basaltMain, 'stone');
  g.box(tw, 0, Z(32 + tw), 95 - tw, 5, Z(223 - tw), P.ashlarTrim, 'ashlar');
  g.box(6, 66, Z(36), 89, 73, Z(219), P.ashlarTrim, 'ashlar');

  // Arched portal from parapet walkway into watchtower
  g.clearBox(80, 6, Z(114), 95, 34, Z(141));
  for (let z = 114; z <= 141; z += 1) {
    const dz = z - 127.5;
    const topY = 34 + Math.round(Math.sqrt(Math.max(0, 14 * 14 - dz * dz)));
    g.clearBox(80, 34, Z(z), 95, topY, Z(z));
  }

  // Ashlar corner quoins on watchtower
  for (let y = 0; y < 64; y += 12) {
    const ext = (Math.floor(y / 12) % 2 === 0) ? 10 : 6;
    g.box(0, y, Z(32), ext, y + 7, Z(42), P.ashlarTrim, 'ashlar');
    g.box(0, y, Z(213), ext, y + 7, Z(223), P.ashlarTrim, 'ashlar');
    g.box(95 - ext, y, Z(32), 95, y + 7, Z(42), P.ashlarTrim, 'ashlar');
    g.box(95 - ext, y, Z(213), 95, y + 7, Z(223), P.ashlarTrim, 'ashlar');
  }

  // Recessed arrow slits on outer, north, and south tower faces
  for (const cz of [80, 128, 176]) {
    carveArrowSlitX(g, 0, tw, 18, 52, Z(cz));
  }
  carveArrowSlitZ(g, 48, 18, 52, Z(223), Z(223 - tw));
  carveArrowSlitZ(g, 48, 18, 52, Z(32), Z(32 + tw));

  // 2. Tower Machicolation Collar & Corbels (y: 62..75)
  g.box(0, 70, Z(26), 99, 75, Z(229), P.ashlarTrim, 'ashlar');
  g.clearBox(10, 72, Z(36), 89, 75, Z(219));
  for (let z = 34; z <= 222; z += 16) {
    g.box(0, 62, Z(z - 3), 4, 69, Z(z + 3), P.ashlarTrim, 'ashlar');
    g.box(96, 66, Z(z - 3), 99, 69, Z(z + 3), P.ashlarTrim, 'ashlar');
  }
  for (let x = 8; x <= 90; x += 16) {
    g.box(x - 3, 66, Z(26), x + 3, 69, Z(31), P.ashlarTrim, 'ashlar');
    g.box(x - 3, 62, Z(28), x + 3, 65, Z(31), P.basaltMain, 'stone');
    g.box(x - 3, 66, Z(224), x + 3, 69, Z(229), P.ashlarTrim, 'ashlar');
    g.box(x - 3, 62, Z(224), x + 3, 65, Z(227), P.basaltMain, 'stone');
  }

  // 3. Crenellated Tower Battlements (y: 76..93)
  g.box(0, 76, Z(26), 8, 82, Z(229), P.basaltMain, 'stone');
  g.box(91, 76, Z(26), 99, 82, Z(229), P.basaltMain, 'stone');
  g.box(8, 76, Z(26), 91, 82, Z(34), P.basaltMain, 'stone');
  g.box(8, 76, Z(221), 91, 82, Z(229), P.basaltMain, 'stone');

  for (let z = 26; z <= 218; z += 22) {
    const z1 = Math.min(229, z + 12);
    g.box(0, 83, Z(z), 8, 91, Z(z1), P.basaltMain, 'stone');
    g.box(0, 92, Z(z), 9, 93, Z(z1), P.ashlarTrim, 'ashlar');
    g.box(91, 83, Z(z), 99, 91, Z(z1), P.basaltMain, 'stone');
    g.box(90, 92, Z(z), 99, 93, Z(z1), P.ashlarTrim, 'ashlar');
  }
  for (let x = 14; x <= 84; x += 22) {
    const x1 = Math.min(91, x + 12);
    g.box(x, 83, Z(26), x1, 91, Z(34), P.basaltMain, 'stone');
    g.box(x, 92, Z(26), x1, 93, Z(35), P.ashlarTrim, 'ashlar');
    g.box(x, 83, Z(221), x1, 91, Z(229), P.basaltMain, 'stone');
    g.box(x, 92, Z(220), x1, 93, Z(229), P.ashlarTrim, 'ashlar');
  }

  // 4. Twin Harbor Beacon Braziers with emissive_rune embers on outer tower corners
  for (const bz of [42, 213]) {
    const bx = 14;
    g.box(bx - 6, 74, Z(bz - 6), bx + 6, 83, Z(bz + 6), P.ashlarTrim, 'ashlar');
    g.box(bx - 5, 84, Z(bz - 5), bx - 3, 94, Z(bz - 3), P.ironDark, 'iron');
    g.box(bx + 3, 84, Z(bz - 5), bx + 5, 94, Z(bz - 3), P.ironDark, 'iron');
    g.box(bx - 5, 84, Z(bz + 3), bx - 3, 94, Z(bz + 5), P.ironDark, 'iron');
    g.box(bx + 3, 84, Z(bz + 3), bx + 5, 94, Z(bz + 5), P.ironDark, 'iron');
    g.box(bx - 7, 94, Z(bz - 7), bx + 7, 97, Z(bz + 7), P.ironDark, 'iron');
    for (const d of [-6, 0, 6]) {
      g.box(bx + d, 98, Z(bz - 6), bx + d, 103, Z(bz - 6), P.ironDark, 'iron');
      g.box(bx + d, 98, Z(bz + 6), bx + d, 103, Z(bz + 6), P.ironDark, 'iron');
      g.box(bx - 6, 98, Z(bz + d), bx - 6, 103, Z(bz + d), P.ironDark, 'iron');
      g.box(bx + 6, 98, Z(bz + d), bx + 6, 103, Z(bz + d), P.ironDark, 'iron');
    }
    g.box(bx - 4, 97, Z(bz - 4), bx + 4, 103, Z(bz + 4), PAL.beaconGlow, 'emissive_rune');
    g.box(bx - 2, 104, Z(bz - 2), bx + 2, 107, Z(bz + 2), PAL.beaconGlow, 'emissive_rune');
  }

  // 5. Timber-Roofed Watch Cap (rising to exact y=127 => 24.0m total height)
  const capX0 = 20;
  const capX1 = 78;
  const capZ0 = 62;
  const capZ1 = 193;
  for (const px of [capX0, Math.floor((capX0 + capX1) * 0.5), capX1]) {
    for (const pz of [capZ0, 106, 149, capZ1]) {
      if (px !== capX0 && px !== capX1 && pz !== capZ0 && pz !== capZ1) continue;
      g.box(px - 2, 74, Z(pz - 2), px + 2, 99, Z(pz + 2), P.oakDark, 'timber');
    }
  }
  g.box(capX0 - 3, 96, Z(capZ0 - 3), capX1 + 3, 100, Z(capZ0 + 2), P.oakMid, 'timber');
  g.box(capX0 - 3, 96, Z(capZ1 - 2), capX1 + 3, 100, Z(capZ1 + 3), P.oakMid, 'timber');
  g.box(capX0 - 3, 96, Z(capZ0), capX0 + 2, 100, Z(capZ1), P.oakMid, 'timber');
  g.box(capX1 - 2, 96, Z(capZ0), capX1 + 3, 100, Z(capZ1), P.oakMid, 'timber');
  g.box(capX0 + 2, 74, Z(capZ0 + 2), capX1 - 2, 82, Z(capZ0 + 5), P.oakLight, 'timber');
  g.box(capX0 + 2, 74, Z(capZ1 - 5), capX1 - 2, 82, Z(capZ1 - 2), P.oakLight, 'timber');

  // Pitched hip slate-tile roof (y: 101..121)
  const roofH = 20;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    const rx0 = Math.round((capX0 - 7) + t * 28);
    const rx1 = Math.round((capX1 + 7) - t * 28);
    const rz0 = Math.round((capZ0 - 7) + t * 28);
    const rz1 = Math.round((capZ1 + 7) - t * 28);
    const y = 101 + dy;
    if (rx0 <= rx1 && rz0 <= rz1) {
      g.box(rx0, y, Z(rz0), rx1, y, Z(Math.min(rz1, rz0 + 3)), P.slateTile, 'tile');
      g.box(rx0, y, Z(Math.max(rz0, rz1 - 3)), rx1, y, Z(rz1), P.slateTile, 'tile');
      g.box(rx0, y, Z(rz0), Math.min(rx1, rx0 + 3), y, Z(rz1), P.slateTile, 'tile');
      g.box(Math.max(rx0, rx1 - 3), y, Z(rz0), rx1, y, Z(rz1), P.slateTile, 'tile');
    }
  }
  const ridgeX = Math.floor((capX0 + capX1) * 0.5);
  g.box(ridgeX - 2, 121, Z(capZ0 + 20), ridgeX + 2, 123, Z(capZ1 - 20), P.ridgeTile, 'tile');
  for (const fz of [capZ0 + 24, capZ1 - 24]) {
    g.box(ridgeX - 1, 123, Z(fz - 1), ridgeX + 1, 127, Z(fz + 1), P.brassGold, 'brass');
    g.box(ridgeX - 3, 125, Z(fz), ridgeX + 3, 126, Z(fz), P.brassGold, 'brass');
  }

  // 6. Central Gatehouse Bridge Parapet Walkway (x: 96..255, z: 24..231)
  g.box(96, 0, Z(24), 255, 3, Z(231), P.ashlarTrim, 'ashlar');
  g.clearBox(120, 0, Z(124), 168, 3, Z(131));

  g.box(96, 4, Z(224), 255, 16, Z(235), P.basaltMain, 'stone');
  g.box(96, 4, Z(20), 255, 16, Z(31), P.basaltMain, 'stone');
  for (let x = 104; x <= 236; x += 22) {
    const x1 = Math.min(238, x + 12);
    g.box(x, 17, Z(224), x1, 25, Z(235), P.basaltMain, 'stone');
    g.box(x, 26, Z(223), x1, 27, Z(236), P.ashlarTrim, 'ashlar');
    g.box(x, 17, Z(20), x1, 25, Z(31), P.basaltMain, 'stone');
    g.box(x, 26, Z(19), x1, 27, Z(32), P.ashlarTrim, 'ashlar');
  }

  // 7. Portcullis Winch Chamber centered above archway (x: 112..176, z: 96..159)
  g.box(112, 4, Z(96), 120, 36, Z(159), P.basaltMain, 'stone');
  g.box(168, 4, Z(96), 176, 36, Z(159), P.basaltMain, 'stone');
  g.box(120, 4, Z(96), 168, 12, Z(102), P.basaltMain, 'stone');
  g.box(120, 4, Z(153), 168, 12, Z(159), P.basaltMain, 'stone');
  g.box(120, 30, Z(96), 168, 36, Z(102), P.oakDark, 'timber');
  g.box(120, 30, Z(153), 168, 36, Z(159), P.oakDark, 'timber');
  for (const wx of [120, 144, 168]) {
    g.box(wx - 2, 12, Z(97), wx + 2, 32, Z(101), P.oakMid, 'timber');
    g.box(wx - 2, 12, Z(154), wx + 2, 32, Z(158), P.oakMid, 'timber');
  }
  g.box(116, 20, Z(125), 172, 24, Z(130), P.ironDark, 'iron');
  g.box(124, 18, Z(123), 164, 26, Z(132), P.oakLight, 'timber');
  g.box(160, 15, Z(120), 165, 29, Z(135), P.brassGold, 'brass');
  for (const cx of [130, 158]) {
    g.box(cx - 1, 0, Z(126), cx + 1, 20, Z(129), P.ironDark, 'iron');
  }
  for (let dy = 0; dy <= 16; dy += 1) {
    const zIn = Math.round(dy * 1.9);
    const rz0 = 92 + zIn;
    const rz1 = 163 - zIn;
    if (rz0 <= rz1) {
      g.box(108, 37 + dy, Z(rz0), 180, 37 + dy, Z(Math.min(rz1, rz0 + 3)), P.slateTile, 'tile');
      g.box(108, 37 + dy, Z(Math.max(rz0, rz1 - 3)), 180, 37 + dy, Z(rz1), P.slateTile, 'tile');
    }
  }
  g.box(108, 53, Z(125), 180, 55, Z(130), P.ridgeTile, 'tile');

  // 8. Central Harbor Heraldic Crest Wall & Signal Lanterns at X=0 seam (x: 240..255)
  g.box(240, 17, Z(224), 255, 42, Z(236), P.ashlarTrim, 'ashlar');
  g.box(240, 17, Z(19), 255, 42, Z(31), P.ashlarTrim, 'ashlar');
  g.box(246, 43, Z(224), 255, 48, Z(236), P.ashlarKey, 'ashlar');
  g.box(246, 43, Z(19), 255, 48, Z(31), P.ashlarKey, 'ashlar');
  g.box(246, 24, Z(236), 255, 36, Z(237), P.brassGold, 'brass');
  g.box(246, 24, Z(18), 255, 36, Z(19), P.brassGold, 'brass');
  for (const lz of [234, 21]) {
    g.box(241, 43, Z(lz - 2), 245, 45, Z(lz + 2), P.ironDark, 'iron');
    g.box(242, 46, Z(lz - 1), 244, 51, Z(lz + 1), PAL.beaconGlow, 'emissive_rune');
    g.box(241, 52, Z(lz - 2), 245, 54, Z(lz + 2), P.brassGold, 'brass');
  }

  options.inspectGrid?.(g, 'west_gate_upper');
  const gDs = _pbDownsampleGridSmart(g, 3);
  return buildCraftAssetHandle(`${entryId}_west_gate_upper`, gDs, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Build a kinetic wrought-iron lattice portcullis gate (12m W x 8.5m H x 0.5m D = 192 x 136 x 8).
 */
function buildPortcullisGate(nodeName, P, options) {
  const dimX = 192;
  const dimY = 136;
  const dimZ = 8;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 95.5;
  const springY = 40;
  const archR = 95;

  const maxYAtX = (x) => {
    const dx = x - cx;
    const inside = archR * archR - dx * dx;
    if (inside <= 0) return springY;
    return Math.min(dimY - 1, springY + Math.floor(Math.sqrt(inside)));
  };

  for (let x = 2; x < dimX - 2; x += 16) {
    const barX0 = Math.max(0, x);
    const barX1 = Math.min(dimX - 1, x + 3);
    const topY = maxYAtX(x + 1);
    g.box(barX0, 10, 2, barX1, topY, 5, P.ironDark, 'iron');
    g.box(barX0 + 1, 4, 3, barX1 - 1, 9, 4, P.ironDark, 'iron');
    g.box(barX0 + 1, 0, 3, barX0 + 2, 3, 4, P.ironDark, 'iron');
  }
  g.box(0, 8, 1, 4, springY + 6, 6, P.ironDark, 'iron');
  g.box(dimX - 5, 8, 1, dimX - 1, springY + 6, 6, P.ironDark, 'iron');

  for (const cy of [12, 32, 52, 72, 92, 112]) {
    for (let x = 0; x < dimX; x += 1) {
      if (maxYAtX(x) >= cy + 3) {
        g.box(x, cy, 1, x, cy + 3, 6, P.ironDark, 'iron');
      }
    }
    for (let x = 2; x < dimX - 2; x += 16) {
      if (maxYAtX(x + 1) >= cy + 4) {
        g.box(x + 1, cy + 1, 0, x + 2, cy + 2, 0, P.brassGold, 'brass');
        g.box(x + 1, cy + 1, 7, x + 2, cy + 2, 7, P.brassGold, 'brass');
      }
    }
  }

  for (let x = 0; x < dimX; x += 1) {
    const topY = maxYAtX(x);
    const botY = Math.max(springY, topY - 4);
    g.box(x, botY, 1, x, topY, 6, P.ironDark, 'iron');
  }

  for (const hx of [66, 126]) {
    const ty = Math.min(dimY - 1, maxYAtX(hx));
    g.box(hx - 3, ty - 6, 2, hx + 3, ty, 5, P.brassGold, 'brass');
  }

  options.inspectGrid?.(g, nodeName);
  const gDs = _pbDownsampleGridSmart(g, 2);
  return buildCraftAssetHandle(`${entryId}_${nodeName}`, gDs, {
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
    const ox = part.localOffset.x;
    const oy = part.localOffset.y;
    const oz = part.localOffset.z;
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

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const P = makePainters();

  const westLower = buildWestLowerGate(P, options);
  const eastLower = transformPartHandle(westLower, `${entryId}_east_gate_lower`, true);
  const westUpper = buildWestUpperGate(P, options);
  const eastUpper = transformPartHandle(westUpper, `${entryId}_east_gate_upper`, true);
  const portcullisW = buildPortcullisGate('kp_seagate_portcullis_w', P, options);
  const portcullisE = transformPartHandle(portcullisW, `${entryId}_kp_seagate_portcullis_e`, false);

  const specs = [
    { name: 'west_gate_lower', localOffset: { x: -8, y: 0, z: 0 }, handle: westLower },
    { name: 'east_gate_lower', localOffset: { x: 8, y: 0, z: 0 }, handle: eastLower },
    { name: 'west_gate_upper', localOffset: { x: -8, y: 16, z: 0 }, handle: westUpper },
    { name: 'east_gate_upper', localOffset: { x: 8, y: 16, z: 0 }, handle: eastUpper },
    { name: 'kp_seagate_portcullis_w', localOffset: { x: -7.0, y: 5.5, z: 0 }, handle: portcullisW, isKinetic: true },
    { name: 'kp_seagate_portcullis_e', localOffset: { x: 7.0, y: 5.5, z: 0 }, handle: portcullisE, isKinetic: true },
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

  const bounds = computeAssembledBounds(parts);
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalSolidVoxels = 0;
  for (const p of parts) {
    totalVertices += p.stats?.vertexCount || 0;
    totalTriangles += p.stats?.triangleCount || 0;
    totalSolidVoxels += p.stats?.solidVoxels || 0;
  }

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    kitId,
    bounds,
    buffers: [],
    children,
    userData: {
      assetId: entryId,
      kitId,
      voxelSizeMeters: VS,
      metadata: moduleMeta,
    },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    assetId: entryId,
    kitId,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds,
    stats: Object.freeze({
      vertexCount: totalVertices,
      triangleCount: totalTriangles,
      solidVoxels: totalSolidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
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

export const buildVisual = build;
export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[32,24,16],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":12.8,"hz":6.4,"floorY":0,"ceiling":20.4}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
