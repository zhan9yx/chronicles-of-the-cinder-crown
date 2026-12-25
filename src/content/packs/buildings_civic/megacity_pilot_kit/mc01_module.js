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
  const srcMatKeys = Array.isArray(src.materialKeys) && src.materialKeys.length > 0
    ? [...src.materialKeys]
    : ['stone'];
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
              if (c > topCount) { topCount = c; best = v; }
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

// Tier 0 Harbor Basalt/Granite Fortress Palette (rich tidal + dressed-granite contrast)
const PAL = Object.freeze({
  basaltWet: 0x333c44,
  algaeTide: 0x3f5447,
  barnacleCrust: 0x8e968b,
  basaltMain: 0x4f5863,
  ashlarTrim: 0x767f89,
  ashlarKey: 0x8d959f,
  mortarDark: 0x323840,
  oakDark: 0x563f2d,
  oakMid: 0x694f39,
  oakLight: 0x7c5d43,
  slateTile: 0x45505d,
  ridgeTile: 0x845242,
  ironDark: 0x2b3036,
  brassGold: 0xc29849,
  brassBright: 0xd8b25e,
  beaconGlow: 0xffa63f,
  beaconCore: 0xffd778,
  windowGlow: 0xffcb68,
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

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 32.0,
  depthM: 16.0,
  storeyHeightsM: Object.freeze([16.0, 8.0]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 14.0,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'sea_channel_portal',
      planeCoordM: 8.0,
      normal: Object.freeze([0, 0, 1]),
      spanM: 32.0,
      flushFace: false,
      cornerType: 'sea_bastion_tower',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'harbor_basin_portal',
      planeCoordM: -8.0,
      normal: Object.freeze([0, 0, -1]),
      spanM: 32.0,
      flushFace: false,
      cornerType: 'sea_bastion_tower',
    }),
    Object.freeze({
      side: 'left',
      kind: 'seawall_party_wall',
      planeCoordM: -16.0,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 16.0,
      flushFace: true,
      cornerType: 'seawall_join',
    }),
    Object.freeze({
      side: 'right',
      kind: 'seawall_party_wall',
      planeCoordM: 16.0,
      normal: Object.freeze([1, 0, 0]),
      spanM: 16.0,
      flushFace: true,
      cornerType: 'seawall_join',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_portcullis_winch_w',
      portId: 'port_portcullis_winch_w',
      role: 'west_ship_channel_gate',
      at: Object.freeze([-7.0, 16.0, 0.0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 12.0,
      clearHeightM: 14.0,
      thresholdY: 0.0,
    }),
    Object.freeze({
      socketId: 'sock_portcullis_winch_e',
      portId: 'port_portcullis_winch_e',
      role: 'east_ship_channel_gate',
      at: Object.freeze([7.0, 16.0, 0.0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 12.0,
      clearHeightM: 14.0,
      thresholdY: 0.0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_mc01_west_tower_pier',
      minX: -16.0,
      maxX: -13.0,
      minZ: -8.0,
      maxZ: 8.0,
      baseY: 0.0,
      topY: 2.6875,
      profile: 'tidal_sea_pier_sockle',
    }),
    Object.freeze({
      id: 'plinth_mc01_center_cutwater_pier',
      minX: -1.0,
      maxX: 1.0,
      minZ: -8.0,
      maxZ: 8.0,
      baseY: 0.0,
      topY: 2.6875,
      profile: 'triangular_cutwater_sockle',
    }),
    Object.freeze({
      id: 'plinth_mc01_east_tower_pier',
      minX: 13.0,
      maxX: 16.0,
      minZ: -8.0,
      maxZ: 8.0,
      baseY: 0.0,
      topY: 2.6875,
      profile: 'tidal_sea_pier_sockle',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'tidal_waterline_sockle',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_ashlar_plinth_damp_moss',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 2.6875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'lower_harbor_basalt_fortress',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_harbor_basalt_ashlar',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([2.6875, 16.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'upper_watchtower_granite_parapet',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([16.0, 21.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'watchtower_slate_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_slate_roof_shingles_layered',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([21.5, 24.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_seagate_brazier_w_south', kind: 'brazier', at: Object.freeze([-15.125, 22.0, 5.3125]), normal: Object.freeze([0, 1, 0]), clearanceM: 22.0 }),
    Object.freeze({ id: 'fix_seagate_brazier_e_south', kind: 'brazier', at: Object.freeze([15.125, 22.0, 5.3125]), normal: Object.freeze([0, 1, 0]), clearanceM: 22.0 }),
    Object.freeze({ id: 'fix_seagate_brazier_w_north', kind: 'brazier', at: Object.freeze([-15.125, 22.0, -5.3125]), normal: Object.freeze([0, 1, 0]), clearanceM: 22.0 }),
    Object.freeze({ id: 'fix_seagate_brazier_e_north', kind: 'brazier', at: Object.freeze([15.125, 22.0, -5.3125]), normal: Object.freeze([0, 1, 0]), clearanceM: 22.0 }),
    Object.freeze({ id: 'fix_seagate_crest_south', kind: 'heraldic_crest', at: Object.freeze([0.0, 11.75, 6.9375]), normal: Object.freeze([0, 0, 1]), clearanceM: 11.75 }),
    Object.freeze({ id: 'fix_seagate_crest_north', kind: 'heraldic_crest', at: Object.freeze([0.0, 11.75, -6.9375]), normal: Object.freeze([0, 0, -1]), clearanceM: 11.75 }),
  ]),
});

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
  frontageSpec,
});

export const spec = moduleMeta;

function makePainters() {
  return {
    basaltWet: paint('ashlar', PAL.basaltWet, { plane: 'xy', courseH: 8, blockW: 18, variance: 0.072 }),
    basaltWetZY: paint('ashlar', PAL.basaltWet, { plane: 'zy', courseH: 8, blockW: 18, variance: 0.072 }),
    algaeTide: paint('ashlar', PAL.algaeTide, { plane: 'xy', courseH: 7, blockW: 16, variance: 0.088 }),
    algaeTideZY: paint('ashlar', PAL.algaeTide, { plane: 'zy', courseH: 7, blockW: 16, variance: 0.088 }),
    barnacleCrust: paint('ashlar', PAL.barnacleCrust, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.085, mortar: false }),
    basaltMain: paint('ashlar', PAL.basaltMain, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.078 }),
    basaltMainZY: paint('ashlar', PAL.basaltMain, { plane: 'zy', courseH: 6, blockW: 16, variance: 0.078 }),
    ashlarTrim: paint('ashlar', PAL.ashlarTrim, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.072 }),
    ashlarTrimZY: paint('ashlar', PAL.ashlarTrim, { plane: 'zy', courseH: 6, blockW: 16, variance: 0.072 }),
    ashlarDeckXZ: paint('ashlar', PAL.ashlarTrim, { plane: 'xz', blockW: 18, blockD: 18, variance: 0.07 }),
    ashlarKey: paint('ashlar', PAL.ashlarKey, { plane: 'xy', courseH: 8, blockW: 16, variance: 0.06 }),
    oakDark: paint('timber', PAL.oakDark, { plane: 'xy', variance: 0.065 }),
    oakMid: paint('timber', PAL.oakMid, { plane: 'xy', variance: 0.065 }),
    oakLight: paint('timber', PAL.oakLight, { plane: 'xy', variance: 0.065 }),
    slateTile: paint('tile', PAL.slateTile, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.07 }),
    ridgeTile: paint('tile', PAL.ridgeTile, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.065 }),
    ironDark: paint('metal', PAL.ironDark, { variance: 0.055 }),
    brassGold: paint('metal', PAL.brassGold, { variance: 0.065 }),
    brassBright: paint('metal', PAL.brassBright, { variance: 0.06 }),
  };
}

/**
 * Paint a solid masonry block with a fast flat-filled occluded interior core
 * and orthogonal 1-voxel paint() on front/rear (XY), side (ZY), and top/bottom (XZ) shells.
 */
function paintMasonryBlock(g, x0, y0, z0, x1, y1, z1, painterXY, flatCoreHex, matKey, shell = 6, painterZY = painterXY) {
  const ax = Math.min(x0, x1);
  const bx = Math.max(x0, x1);
  const ay = Math.min(y0, y1);
  const by = Math.max(y0, y1);
  const az = Math.min(z0, z1);
  const bz = Math.max(z0, z1);

  if (bx - ax > shell * 2 && by - ay > shell * 2 && bz - az > shell * 2) {
    g.box(ax + shell, ay + shell, az + shell, bx - shell, by - shell, bz - shell, flatCoreHex, matKey);
    g.box(ax, ay, az, ax + shell - 1, by, bz, painterZY, matKey);
    g.box(bx - shell + 1, ay, az, bx, by, bz, painterZY, matKey);
    g.box(ax + shell, ay, az, bx - shell, ay + shell - 1, bz, painterXY, matKey);
    g.box(ax + shell, by - shell + 1, az, bx - shell, by, bz, painterXY, matKey);
    g.box(ax + shell, ay + shell, az, bx - shell, by - shell, az + shell - 1, painterXY, matKey);
    g.box(ax + shell, ay + shell, bz - shell + 1, bx - shell, by - shell, bz, painterXY, matKey);
  } else {
    g.box(ax, ay, az, bx, by, bz, painterXY, matKey);
  }
}

function carveArrowSlitZ(g, cx, y0, y1, zOuter, zInner, P) {
  const zMin = Math.min(zOuter, zInner);
  const zMax = Math.max(zOuter, zInner);
  const yMid = Math.floor((y0 + y1) * 0.5);
  const dir = zInner > zOuter ? 1 : -1;
  // Dressed granite embrasure frame surrounding the slit
  if (P) {
    g.box(cx - 5, y0 - 3, zOuter, cx + 5, y1 + 3, zOuter + dir * 2, P.ashlarTrim, 'ashlar');
    g.box(cx - 6, y0 - 4, zOuter - dir, cx + 6, y0 - 2, zOuter + dir, P.ashlarKey, 'ashlar');
  }
  // Factor-3 proof 5-vox vertical arrow slot + 11-vox crossbar embrasure
  g.clearBox(cx - 2, y0, zMin, cx + 2, y1, zMax);
  g.clearBox(cx - 5, yMid - 2, zMin, cx + 5, yMid + 2, zMax);
  g.clearBox(cx - 6, y0 - 2, zOuter + dir * 5, cx + 6, y1 + 2, zInner);
}

function carveArrowSlitX(g, xOuter, xInner, y0, y1, cz, P) {
  const xMin = Math.min(xOuter, xInner);
  const xMax = Math.max(xOuter, xInner);
  const yMid = Math.floor((y0 + y1) * 0.5);
  const dir = xInner > xOuter ? 1 : -1;
  if (P) {
    g.box(xOuter, y0 - 3, cz - 5, xOuter + dir * 2, y1 + 3, cz + 5, P.ashlarTrimZY, 'ashlar');
    g.box(xOuter - dir, y0 - 4, cz - 6, xOuter + dir, y0 - 2, cz + 6, P.ashlarKey, 'ashlar');
  }
  g.clearBox(xMin, y0, cz - 2, xMax, y1, cz + 2);
  g.clearBox(xMin, yMid - 2, cz - 5, xMax, yMid + 2, cz + 5);
  g.clearBox(xOuter + dir * 5, y0 - 2, cz - 6, xInner, y1 + 2, cz + 6);
}

/**
 * Factor-3 proof recessed glowing mullioned watchtower window with 4-vox empty air reveal,
 * dressed granite sill & hood lintel, iron cruciform mullions, and deep warm emissive glow.
 */
function carveMullionedWatchWindowZ(g, cx, y0, y1, zOuter, dirIn, P) {
  const hw = 8;
  // Moulded outer granite surround & projecting sill/lintel
  g.box(cx - hw - 3, y0 - 3, zOuter - dirIn, cx + hw + 3, y0 - 1, zOuter + dirIn * 2, P.ashlarKey, 'ashlar');
  g.box(cx - hw - 3, y1 + 1, zOuter - dirIn, cx + hw + 3, y1 + 4, zOuter + dirIn * 2, P.ashlarKey, 'ashlar');
  g.box(cx - hw - 3, y0, zOuter, cx - hw - 1, y1, zOuter + dirIn * 2, P.ashlarTrim, 'ashlar');
  g.box(cx + hw + 1, y0, zOuter, cx + hw + 3, y1, zOuter + dirIn * 2, P.ashlarTrim, 'ashlar');

  // Carve deep empty air recess AFTER outer frame (d = -1..9 inwards)
  const zA = zOuter - dirIn;
  const zB = zOuter + dirIn * 10;
  g.clearBox(cx - hw, y0, Math.min(zA, zB), cx + hw, y1, Math.max(zA, zB));

  // Warm glowing interior watch-chamber backing (3 vox deep at d = 7..9)
  const zGlow0 = zOuter + dirIn * 7;
  const zGlow1 = zOuter + dirIn * 9;
  g.box(cx - hw, y0, Math.min(zGlow0, zGlow1), cx + hw, y1, Math.max(zGlow0, zGlow1), PAL.windowGlow, 'emissive_rune');

  // Dark wrought-iron cruciform mullions separated by 3-vox air gap from glow (d = 3..4)
  const zMul0 = zOuter + dirIn * 3;
  const zMul1 = zOuter + dirIn * 4;
  const yMid = Math.floor((y0 + y1) * 0.5);
  g.box(cx - 1, y0, Math.min(zMul0, zMul1), cx + 1, y1, Math.max(zMul0, zMul1), P.ironDark, 'iron');
  g.box(cx - hw, yMid - 1, Math.min(zMul0, zMul1), cx + hw, yMid + 1, Math.max(zMul0, zMul1), P.ironDark, 'iron');
}

function carveMullionedWatchWindowX(g, xOuter, dirIn, y0, y1, cz, P) {
  const hw = 8;
  g.box(xOuter - dirIn, y0 - 3, cz - hw - 3, xOuter + dirIn * 2, y0 - 1, cz + hw + 3, P.ashlarKey, 'ashlar');
  g.box(xOuter - dirIn, y1 + 1, cz - hw - 3, xOuter + dirIn * 2, y1 + 4, cz + hw + 3, P.ashlarKey, 'ashlar');
  g.box(xOuter, y0, cz - hw - 3, xOuter + dirIn * 2, y1, cz - hw - 1, P.ashlarTrimZY, 'ashlar');
  g.box(xOuter, y0, cz + hw + 1, xOuter + dirIn * 2, y1, cz + hw + 3, P.ashlarTrimZY, 'ashlar');

  const xA = xOuter - dirIn;
  const xB = xOuter + dirIn * 10;
  g.clearBox(Math.min(xA, xB), y0, cz - hw, Math.max(xA, xB), y1, cz + hw);

  const xGlow0 = xOuter + dirIn * 7;
  const xGlow1 = xOuter + dirIn * 9;
  g.box(Math.min(xGlow0, xGlow1), y0, cz - hw, Math.max(xGlow0, xGlow1), y1, cz + hw, PAL.windowGlow, 'emissive_rune');

  const xMul0 = xOuter + dirIn * 3;
  const xMul1 = xOuter + dirIn * 4;
  const yMid = Math.floor((y0 + y1) * 0.5);
  g.box(Math.min(xMul0, xMul1), y0, cz - 1, Math.max(xMul0, xMul1), y1, cz + 1, P.ironDark, 'iron');
  g.box(Math.min(xMul0, xMul1), yMid - 1, cz - hw, Math.max(xMul0, xMul1), yMid + 1, cz + hw, P.ironDark, 'iron');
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
  paintMasonryBlock(g, 0, 0, 0, 47, 16, 255, P.basaltWet, PAL.basaltWet, 'stone', 5, P.basaltWetZY);
  paintMasonryBlock(g, 0, 17, 6, 47, 38, 249, P.basaltWet, PAL.basaltWet, 'stone', 5, P.basaltWetZY);
  paintMasonryBlock(g, 0, 39, 12, 47, 255, 243, P.basaltMain, PAL.basaltMain, 'stone', 6, P.basaltMainZY);

  // Sculpted tidal waterline damp/algae/barnacle sockle on outer sea pier (y = 18..38)
  for (let z = 6; z <= 249; z += 3) {
    const wave = Math.round(3 * Math.sin(z * 0.09) + 1.5 * Math.cos(z * 0.21));
    const algaeTop = Math.min(41, 31 + wave);
    g.box(0, 19, z, 2, algaeTop, Math.min(249, z + 2), P.algaeTideZY, 'stone');
    g.box(45, 19, z, 47, algaeTop, Math.min(249, z + 2), P.algaeTideZY, 'stone');
    // Clustered pale barnacle/salt crust along tidal high-water line
    if (((z * 7) % 19) < 7) {
      g.box(0, 23, z, 1, 27, Math.min(249, z + 2), P.barnacleCrust, 'ashlar');
      g.box(46, 23, z, 47, 27, Math.min(249, z + 2), P.barnacleCrust, 'ashlar');
    }
  }
  for (let x = 0; x <= 47; x += 3) {
    const wave = Math.round(3 * Math.sin(x * 0.17));
    const algaeTop = Math.min(41, 31 + wave);
    g.box(x, 19, 6, Math.min(47, x + 2), algaeTop, 8, P.algaeTide, 'stone');
    g.box(x, 19, 247, Math.min(47, x + 2), algaeTop, 249, P.algaeTide, 'stone');
    if (((x * 11) % 17) < 6) {
      g.box(x, 23, 6, Math.min(47, x + 2), 27, 7, P.barnacleCrust, 'ashlar');
      g.box(x, 23, 248, Math.min(47, x + 2), 27, 249, P.barnacleCrust, 'ashlar');
    }
  }
  // Projecting granite tidal water-table stringcourse separating wet sockle from dry masonry
  g.box(0, 39, 8, 49, 43, 247, P.ashlarTrim, 'ashlar');
  g.box(0, 128, 10, 48, 133, 245, P.ashlarTrimZY, 'ashlar');

  // Outer side-wall stepped stone buttress pilasters (breaks up blank SIDE +X/+Z flank)
  for (const bz of [50, 102, 154, 206]) {
    g.box(0, 44, bz - 5, 4, 128, bz + 5, P.ashlarTrimZY, 'ashlar');
    g.box(0, 134, bz - 4, 3, 244, bz + 4, P.ashlarTrimZY, 'ashlar');
  }

  // Hollow interior guard chambers inside outer pier
  g.clearBox(12, 48, 40, 36, 120, 215);
  g.clearBox(12, 134, 40, 36, 220, 215);
  g.box(12, 121, 40, 36, 125, 215, P.oakDark, 'timber');

  // Recessed framed arrow slits on outer tower face (x = 0..12) and front/rear faces
  for (const cz of [76, 128, 180]) {
    carveArrowSlitX(g, 0, 12, 66, 106, cz, P);
    carveArrowSlitX(g, 0, 12, 154, 198, cz, P);
  }
  carveArrowSlitZ(g, 24, 152, 196, 243, 215, P);
  carveArrowSlitZ(g, 24, 152, 196, 12, 40, P);

  // Ashlar corner quoins on outer tower corners (alternating long-short dressed granite blocks)
  for (let y = 44; y < 246; y += 14) {
    const longX = (Math.floor(y / 14) % 2 === 0) ? 12 : 7;
    const longZ = (Math.floor(y / 14) % 2 === 0) ? 10 : 14;
    g.box(0, y, 11, longX, y + 9, 11 + longZ, P.ashlarKey, 'ashlar');
    g.box(0, y, 244 - longZ, longX, y + 9, 244, P.ashlarKey, 'ashlar');
  }

  // 2. Central cutwater pier half (local x: 240..255 => 1.0m half-width; 2.0m combined)
  paintMasonryBlock(g, 240, 0, 16, 255, 38, 239, P.basaltWet, PAL.basaltWet, 'stone', 4, P.basaltWetZY);
  paintMasonryBlock(g, 240, 39, 18, 255, 255, 237, P.basaltMain, PAL.basaltMain, 'stone', 4, P.basaltMainZY);
  // Tidal algae & barnacle band along central cutwater flanks
  for (let z = 18; z <= 237; z += 3) {
    const wave = Math.round(3 * Math.sin(z * 0.11));
    g.box(240, 19, z, 242, Math.min(41, 31 + wave), Math.min(237, z + 2), P.algaeTideZY, 'stone');
    if (((z * 5) % 17) < 6) {
      g.box(240, 23, z, 241, 27, Math.min(237, z + 2), P.barnacleCrust, 'ashlar');
    }
  }
  g.box(238, 39, 15, 255, 43, 240, P.ashlarTrim, 'ashlar');

  // Pointed triangular cutwater prows on both south (+Z: 240..255) and north (-Z: 0..15) ends
  for (let step = 0; step < 16; step += 1) {
    const xStart = 240 + step;
    const zSouth = 240 + step;
    const zNorth = 15 - step;
    const capH = 128 + Math.floor(step * 0.65);
    const wave = Math.round(2 * Math.sin(step * 0.45));
    g.box(xStart, 0, zSouth, 255, 20, zSouth, P.basaltWet, 'stone');
    g.box(xStart, 21, zSouth, 255, 33 + wave, zSouth, P.algaeTide, 'stone');
    if (step % 3 === 0) g.box(xStart, 24, zSouth, Math.min(255, xStart + 2), 27, zSouth, P.barnacleCrust, 'ashlar');
    g.box(xStart, 34 + wave, zSouth, 255, 123, zSouth, P.basaltMain, 'stone');
    g.box(xStart, 124, zSouth, 255, capH, zSouth, P.ashlarKey, 'ashlar');

    g.box(xStart, 0, zNorth, 255, 20, zNorth, P.basaltWet, 'stone');
    g.box(xStart, 21, zNorth, 255, 33 + wave, zNorth, P.algaeTide, 'stone');
    if (step % 3 === 0) g.box(xStart, 24, zNorth, Math.min(255, xStart + 2), 27, zNorth, P.barnacleCrust, 'ashlar');
    g.box(xStart, 34 + wave, zNorth, 255, 123, zNorth, P.basaltMain, 'stone');
    g.box(xStart, 124, zNorth, 255, capH, zNorth, P.ashlarKey, 'ashlar');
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
    thickness: 12,
    depth: 7,
    stone: P.ashlarTrim,
    joint: PAL.mortarDark,
    key: P.ashlarKey,
  });
  archRing(stampRear, {
    center: archCx,
    spring: springY,
    radius: archR,
    thickness: 12,
    depth: 7,
    stone: P.ashlarTrim,
    joint: PAL.mortarDark,
    key: P.ashlarKey,
  });
  // Outer stepped hood-moulding archivolt + prominent triple-stepped keystone with brass boss
  archRing(stampFront, {
    center: archCx,
    spring: springY,
    radius: archR + 11,
    thickness: 4,
    depth: 8,
    stone: P.ashlarKey,
    joint: PAL.mortarDark,
    key: P.ashlarKey,
  });
  archRing(stampRear, {
    center: archCx,
    spring: springY,
    radius: archR + 11,
    thickness: 4,
    depth: 8,
    stone: P.ashlarKey,
    joint: PAL.mortarDark,
    key: P.ashlarKey,
  });
  for (const [zK0, zK1, zBoss] of [[232, 241, 242], [14, 23, 13]]) {
    g.box(archCx - 7, 222, zK0, archCx + 7, 239, zK1, P.ashlarKey, 'ashlar');
    g.box(archCx - 9, 234, zK0, archCx + 9, 241, zK1, P.ashlarKey, 'ashlar');
    g.box(archCx - 3, 227, zBoss, archCx + 3, 233, zBoss, P.brassGold, 'brass');
  }

  // Carved Maritime Crest Relief on central pier spandrel between twin passages (mirrored at X=255 -> 36-vox wide crest!)
  for (const [zFace, dirOut] of [[237, 1], [18, -1]]) {
    const z1 = zFace + dirOut;
    const z2 = zFace + dirOut * 3;
    const z3 = zFace + dirOut * 5;
    const zMin12 = Math.min(z1, z2);
    const zMax12 = Math.max(z1, z2);
    const zMin13 = Math.min(z1, z3);
    const zMax13 = Math.max(z1, z3);
    // Moulded granite crest frame & pediment cap (x = 236..255, y = 152..226)
    g.box(236, 152, zMin12, 255, 224, zMax12, P.ashlarTrim, 'ashlar');
    g.box(234, 222, zMin13, 255, 228, zMax13, P.ashlarKey, 'ashlar');
    g.box(234, 148, zMin13, 255, 153, zMax13, P.ashlarKey, 'ashlar');
    // Recessed dark basalt shield niche
    g.box(241, 158, zMin12, 255, 216, zMax12, P.basaltWet, 'stone');
    // Sculpted gilded brass maritime trident / harbor crown crest relief (factor-3 proof >= 3 vox bars)
    g.box(252, 164, zMin13, 255, 212, zMax13, P.brassBright, 'brass');
    g.box(243, 188, zMin13, 255, 193, zMax13, P.brassGold, 'brass');
    g.box(243, 193, zMin13, 246, 208, zMax13, P.brassBright, 'brass');
    g.box(245, 166, zMin13, 255, 171, zMax13, P.brassGold, 'brass');
  }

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

  // 5. Projecting upper cornice & deep machicolation corbel brackets (y: 232..255)
  g.box(0, 248, 228, 255, 255, 243, P.ashlarKey, 'ashlar');
  g.box(0, 248, 12, 255, 255, 27, P.ashlarKey, 'ashlar');
  for (let x = 8; x <= 248; x += 16) {
    g.box(x - 3, 243, 232, x + 3, 247, 241, P.ashlarTrim, 'ashlar');
    g.box(x - 3, 238, 232, x + 3, 242, 238, P.ashlarTrim, 'ashlar');
    g.box(x - 3, 233, 232, x + 3, 237, 235, P.basaltMain, 'stone');

    g.box(x - 3, 243, 14, x + 3, 247, 23, P.ashlarTrim, 'ashlar');
    g.box(x - 3, 238, 17, x + 3, 242, 23, P.ashlarTrim, 'ashlar');
    g.box(x - 3, 233, 20, x + 3, 237, 23, P.basaltMain, 'stone');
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
  g.box(0, 0, Z(32), tw - 1, 70, Z(223), P.basaltMainZY, 'stone');
  g.box(96 - tw, 0, Z(32), 95, 70, Z(223), P.basaltMainZY, 'stone');
  g.box(tw, 0, Z(32), 95 - tw, 70, Z(32 + tw - 1), P.basaltMain, 'stone');
  g.box(tw, 0, Z(224 - tw), 95 - tw, 70, Z(223), P.basaltMain, 'stone');
  g.box(tw, 0, Z(32 + tw), 95 - tw, 5, Z(223 - tw), P.ashlarDeckXZ, 'ashlar');
  g.box(6, 66, Z(36), 89, 73, Z(219), P.ashlarDeckXZ, 'ashlar');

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
    g.box(0, y, Z(32), ext, y + 7, Z(42), P.ashlarKey, 'ashlar');
    g.box(0, y, Z(213), ext, y + 7, Z(223), P.ashlarKey, 'ashlar');
    g.box(95 - ext, y, Z(32), 95, y + 7, Z(42), P.ashlarKey, 'ashlar');
    g.box(95 - ext, y, Z(213), 95, y + 7, Z(223), P.ashlarKey, 'ashlar');
  }

  // Glowing recessed mullioned watchtower windows on Front (+Z), Rear (-Z), and Outer Side (-X)
  carveMullionedWatchWindowZ(g, 48, 20, 52, Z(223), -1, P);
  carveMullionedWatchWindowZ(g, 48, 20, 52, Z(32), 1, P);
  carveMullionedWatchWindowX(g, 0, 1, 20, 52, Z(128), P);
  for (const cz of [76, 180]) {
    carveArrowSlitX(g, 0, tw, 18, 54, Z(cz), P);
  }

  // 2. Tower Machicolation Collar & Corbels (y: 60..75)
  g.box(0, 70, Z(26), 99, 75, Z(229), P.ashlarKey, 'ashlar');
  g.clearBox(10, 72, Z(36), 89, 75, Z(219));
  for (let z = 34; z <= 222; z += 16) {
    g.box(0, 60, Z(z - 3), 5, 69, Z(z + 3), P.ashlarTrimZY, 'ashlar');
    g.box(95, 64, Z(z - 3), 99, 69, Z(z + 3), P.ashlarTrimZY, 'ashlar');
  }
  for (let x = 8; x <= 90; x += 16) {
    g.box(x - 3, 65, Z(26), x + 3, 69, Z(31), P.ashlarTrim, 'ashlar');
    g.box(x - 3, 60, Z(28), x + 3, 64, Z(31), P.basaltMain, 'stone');
    g.box(x - 3, 65, Z(224), x + 3, 69, Z(229), P.ashlarTrim, 'ashlar');
    g.box(x - 3, 60, Z(224), x + 3, 64, Z(227), P.basaltMain, 'stone');
  }

  // 3. Crenellated Tower Battlements (y: 76..93)
  g.box(0, 76, Z(26), 8, 82, Z(229), P.basaltMainZY, 'stone');
  g.box(91, 76, Z(26), 99, 82, Z(229), P.basaltMainZY, 'stone');
  g.box(8, 76, Z(26), 91, 82, Z(34), P.basaltMain, 'stone');
  g.box(8, 76, Z(221), 91, 82, Z(229), P.basaltMain, 'stone');

  for (let z = 26; z <= 218; z += 22) {
    const z1 = Math.min(229, z + 12);
    g.box(0, 83, Z(z), 8, 91, Z(z1), P.basaltMainZY, 'stone');
    g.box(0, 92, Z(z), 9, 93, Z(z1), P.ashlarKey, 'ashlar');
    g.box(91, 83, Z(z), 99, 91, Z(z1), P.basaltMainZY, 'stone');
    g.box(90, 92, Z(z), 99, 93, Z(z1), P.ashlarKey, 'ashlar');
  }
  for (let x = 14; x <= 84; x += 22) {
    const x1 = Math.min(91, x + 12);
    g.box(x, 83, Z(26), x1, 91, Z(34), P.basaltMain, 'stone');
    g.box(x, 92, Z(26), x1, 93, Z(35), P.ashlarKey, 'ashlar');
    g.box(x, 83, Z(221), x1, 91, Z(229), P.basaltMain, 'stone');
    g.box(x, 92, Z(220), x1, 93, Z(229), P.ashlarKey, 'ashlar');
  }

  // 4. Twin Harbor Beacon Braziers with sculpted iron cages & rich multi-tone embers
  for (const bz of [42, 213]) {
    const bx = 14;
    g.box(bx - 7, 74, Z(bz - 7), bx + 7, 83, Z(bz + 7), P.ashlarKey, 'ashlar');
    g.box(bx - 5, 84, Z(bz - 5), bx - 3, 94, Z(bz - 3), P.ironDark, 'iron');
    g.box(bx + 3, 84, Z(bz - 5), bx + 5, 94, Z(bz - 3), P.ironDark, 'iron');
    g.box(bx - 5, 84, Z(bz + 3), bx - 3, 94, Z(bz + 5), P.ironDark, 'iron');
    g.box(bx + 3, 84, Z(bz + 3), bx + 5, 94, Z(bz + 5), P.ironDark, 'iron');
    g.box(bx - 8, 93, Z(bz - 8), bx + 8, 97, Z(bz + 8), P.ironDark, 'iron');
    g.box(bx - 9, 95, Z(bz - 9), bx + 9, 96, Z(bz + 9), P.brassGold, 'brass');
    for (const d of [-7, 0, 7]) {
      g.box(bx + d - 1, 98, Z(bz - 7), bx + d + 1, 105, Z(bz - 6), P.ironDark, 'iron');
      g.box(bx + d - 1, 98, Z(bz + 6), bx + d + 1, 105, Z(bz + 7), P.ironDark, 'iron');
      g.box(bx - 7, 98, Z(bz + d - 1), bx - 6, 105, Z(bz + d + 1), P.ironDark, 'iron');
      g.box(bx + 6, 98, Z(bz + d - 1), bx + 7, 105, Z(bz + d + 1), P.ironDark, 'iron');
    }
    g.box(bx - 5, 97, Z(bz - 5), bx + 5, 104, Z(bz + 5), PAL.beaconGlow, 'emissive_rune');
    g.box(bx - 3, 104, Z(bz - 3), bx + 3, 109, Z(bz + 3), PAL.beaconCore, 'emissive_rune');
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
  g.box(ridgeX - 3, 120, Z(capZ0 + 21), ridgeX + 3, 123, Z(capZ1 - 21), P.ridgeTile, 'tile');
  // Crisp anchored ridge finials seated 3 vox into the hipped ridge (factor-3 proof >= 3x3 cores)
  for (const fz of [capZ0 + 26, capZ1 - 26]) {
    g.box(ridgeX - 2, 119, Z(fz - 2), ridgeX + 2, 124, Z(fz + 2), P.brassGold, 'brass');
    g.box(ridgeX - 1, 124, Z(fz - 1), ridgeX + 1, 127, Z(fz + 1), P.brassBright, 'brass');
  }

  // 6. Central Gatehouse Bridge Parapet Walkway (x: 96..255, z: 24..231) — orthogonal XZ paving
  g.box(96, 0, Z(24), 255, 3, Z(231), P.ashlarDeckXZ, 'ashlar');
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

  // 8. Central Harbor Heraldic Crest Wall & Signal Lanterns at X=0 seam (x: 238..255)
  g.box(238, 17, Z(224), 255, 44, Z(236), P.ashlarTrim, 'ashlar');
  g.box(238, 17, Z(19), 255, 44, Z(31), P.ashlarTrim, 'ashlar');
  g.box(244, 45, Z(223), 255, 52, Z(237), P.ashlarKey, 'ashlar');
  g.box(244, 45, Z(18), 255, 52, Z(32), P.ashlarKey, 'ashlar');
  g.box(250, 53, Z(225), 255, 58, Z(235), P.brassBright, 'brass');
  g.box(250, 53, Z(20), 255, 58, Z(30), P.brassBright, 'brass');
  g.box(244, 24, Z(236), 255, 39, Z(238), P.brassGold, 'brass');
  g.box(244, 24, Z(17), 255, 39, Z(19), P.brassGold, 'brass');
  for (const lz of [234, 21]) {
    g.box(238, 44, Z(lz - 3), 244, 47, Z(lz + 3), P.ironDark, 'iron');
    g.box(239, 48, Z(lz - 2), 243, 54, Z(lz + 2), PAL.beaconCore, 'emissive_rune');
    g.box(238, 55, Z(lz - 3), 244, 58, Z(lz + 3), P.brassBright, 'brass');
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
      frontageSpec,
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
    frontageSpec,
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
