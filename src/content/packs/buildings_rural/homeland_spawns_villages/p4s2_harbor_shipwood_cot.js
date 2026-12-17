/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_harbor_shipwood_cot.js
 * Phase 4 Upgrade: `c6_homeland_harbor_shipwood_cot` (船木渔屋 / Salvaged-Shipwood Coastal Fisher Cot)
 *
 * Authentic old-harbor starter-village fisherman cottage rebuilt from salvaged ship timbers:
 *  - Grounded coastal rubble pad & tar-soaked timber wharf deck (y = 0..6, 0.56m walkable) with
 *    broad +Z boarding steps, rope-wrapped mooring bollards, and front veranda canopy.
 *  - Lapstrake salvaged-shipwood walls with salt-washed teal trim, heavy ship-rib corner knees,
 *    and 8 brass-rimmed porthole & cabin mullion glazed windows (glassPanes: 8).
 *  - Signature inverted ship-keel & curved-rib tarred-shingle hull roof with projecting timber
 *    prow finials and copper hull-sheathing bands.
 *  - West-rear sea-galley stone hearth with glowing driftwood embers (emissive_glow >= 3x3x3) and
 *    a true hollow coastal stone chimney flue rising cleanly above the hull roof.
 *  - Dry-cavity stone fish-washing basin on the front wharf deck & iron-hooped oak rainwater
 *    barrel on the East flank mounted via `waterLayout` v2 (strictly ZERO baked voxel water).
 *  - Walkable fisherman cabin with shipwood bunk, dining table, gear chest, 4 sailcloth/net drapes
 *    (clothParts: 4), and 3 separable kinetic submeshes (hinged cabin door actuator, wind-swaying
 *    brass bow lantern with emissive_glow core, and turning brass fish weathervane).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_harbor_shipwood_cot';

const VS = 0.08;
const GRID_W = 152; // 12.16m
const GRID_H = 116; // 9.28m
const GRID_D = 136; // 10.88m

const EXT_X0 = 6;
const EXT_X1 = 146;
const EXT_Z0 = 10;
const EXT_Z1 = 126;
const MID_X = 76;
const MID_Z = 68;

const BODY_X0 = 24;
const BODY_X1 = 128;
const BODY_Z0 = 24;
const BODY_Z1 = 96;

const GRADE = 0;
const PLINTH_TOP = 6; // 0.56m walkable timber deck
const PLATE_Y = 56;
const RIDGE_Y = 90;

const DOOR_X0 = 68;
const DOOR_X1 = 84;
const DOOR_H = 30;

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 76.5
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 68.5

const staticToX = (gx) => +((gx - TIGHT_CX) * VS).toFixed(4);
const staticToY = (gy) => +(gy * VS).toFixed(4);
const staticToZ = (gz) => +((gz - TIGHT_CZ) * VS).toFixed(4);

const MAT_SOLID = 'default';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

const r3 = (n) => Number(n.toFixed(3));

export const facadePlan = Object.freeze({
  a: BODY_X0,
  b: BODY_X1,
  c: BODY_Z0,
  d: BODY_Z1,
  grade: PLINTH_TOP,
  plate: PLATE_Y,
});

// Strict waterLayout v2 for dry-cavity fish-washing basin & coastal rainwater barrel (ZERO baked water)
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'harbor_fish_washing_basin',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(26), staticToZ(102)]),
        Object.freeze([staticToX(44), staticToZ(102)]),
        Object.freeze([staticToX(44), staticToZ(108)]),
        Object.freeze([staticToX(26), staticToZ(108)]),
      ]),
      bottomY: staticToY(9),
      levelY: staticToY(13.5),
      rimY: staticToY(15),
      waveM: 0.02,
    }),
    Object.freeze({
      id: 'coastal_rainwater_barrel',
      outlineXZ: Object.freeze([
        Object.freeze([staticToX(132), staticToZ(46)]),
        Object.freeze([staticToX(138), staticToZ(46)]),
        Object.freeze([staticToX(138), staticToZ(52)]),
        Object.freeze([staticToX(132), staticToZ(52)]),
      ]),
      bottomY: staticToY(5),
      levelY: staticToY(13.5),
      rimY: staticToY(15),
      waveM: 0.015,
    }),
  ]),
  flows: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'cot_cabin_door',
    node: 'cot_cabin_door',
    label: '船木舷窗正门',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    angleRad: 1.48,
    speed: 1.35,
    pivot: Object.freeze([staticToX(DOOR_X0 + 1), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z1)]),
  }),
  Object.freeze({
    id: 'cot_bow_lantern',
    node: 'cot_bow_lantern',
    label: '前廊黄铜船首灯笼',
    mode: 'wind',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.1,
    phase: 0.0,
    pivot: Object.freeze([staticToX(MID_X + 0.5), staticToY(43), staticToZ(112.5)]),
  }),
  Object.freeze({
    id: 'cot_fish_weathervane',
    node: 'cot_fish_weathervane',
    label: '屋脊黄铜海鱼风向标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.55,
    speed: 0.4,
    phase: 0.8,
    pivot: Object.freeze([staticToX(BODY_X1 + 4), staticToY(RIDGE_Y + 4), staticToZ(60.5)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({
    kind: 'fisher_gear_chest',
    slots: 12,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'cot_cabin_door_socket',
      part: 'cot_cabin_door',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(106) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 - 8) }) }),
    }),
    Object.freeze({
      id: 'fish_washing_basin_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(35), y: staticToY(PLINTH_TOP + 1), z: staticToZ(113) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(35), y: staticToY(14), z: staticToZ(106) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(35), y: staticToY(PLINTH_TOP + 1), z: staticToZ(116) }) }),
    }),
    Object.freeze({
      id: 'cabin_dining_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(75), y: staticToY(PLINTH_TOP + 1), z: staticToZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(75), y: staticToY(PLINTH_TOP + 5), z: staticToZ(69) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(75), y: staticToY(PLINTH_TOP + 1), z: staticToZ(76) }) }),
    }),
    Object.freeze({
      id: 'fisher_gear_chest_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(106), y: staticToY(PLINTH_TOP + 1), z: staticToZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(106), y: staticToY(PLINTH_TOP + 7), z: staticToZ(82) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(106), y: staticToY(PLINTH_TOP + 1), z: staticToZ(71) }) }),
    }),
    Object.freeze({
      id: 'cot_bow_lantern_socket',
      part: 'cot_bow_lantern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(116) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(39), z: staticToZ(112) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(119) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cot_entry_door',
      kind: 'station',
      domain: 'residence_entry',
      node: 'cot_cabin_door',
      socket: 'cot_cabin_door_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(PLINTH_TOP + 1), staticToZ(BODY_Z1)]),
    }),
    Object.freeze({
      id: 'fish_washing_station',
      kind: 'station',
      domain: 'fishing_prep',
      socket: 'fish_washing_basin_socket',
      at: Object.freeze([staticToX(35), staticToY(14), staticToZ(106)]),
    }),
    Object.freeze({
      id: 'cabin_dining_seat',
      kind: 'seat',
      socket: 'cabin_dining_bench_socket',
      at: Object.freeze([staticToX(75), staticToY(PLINTH_TOP + 5), staticToZ(69)]),
    }),
    Object.freeze({
      id: 'fisher_gear_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['fish', 'rope', 'net', 'tool']),
      socket: 'fisher_gear_chest_socket',
      at: Object.freeze([staticToX(106), staticToY(PLINTH_TOP + 7), staticToZ(82)]),
    }),
    Object.freeze({
      id: 'cot_bow_lantern_light',
      kind: 'light',
      node: 'cot_bow_lantern',
      socket: 'cot_bow_lantern_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(39), staticToZ(112)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '船木渔屋',
  nameZh: '船木渔屋',
  nameEn: 'Salvaged-Shipwood Coastal Fisher Cot',
  lore: '海港渔户拆取退役老船樟木板拼建的船木渔屋，倒扣船龙骨瓦顶压住海风，前廊木甲板配系缆桩、洗渔石盆与黄铜船首灯笼，屋内设暖炉石烟囱、船长卧铺与渔具木箱。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: r3((EXT_X1 - EXT_X0 + 1) * VS),
  footprintD: r3((EXT_Z1 - EXT_Z0 + 1) * VS),
  wallHeightM: r3(PLATE_Y * VS),
  totalHeightM: r3(104 * VS),
  roofStyle: 'inverted_ship_keel_hull_roof',
  massingTopology: 'coastal_shipwood_cottage_with_wharf_deck',
  signatureFeature: 'inverted_ship_keel_roof_brass_portholes_and_fish_basin',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  waterLayout,
  tags: Object.freeze(['homeland', 'harbor', 'fisher', 'shipwood', 'greyharbor_south']),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - PLINTH_TOP) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'fisherman_living_cabin',
      name: '船木渔夫起居室',
      floor: 1,
      floorYMeters: r3((PLINTH_TOP + 1) * VS),
      boundsVoxels: Object.freeze({ x0: BODY_X0 + 4, x1: BODY_X1 - 4, y0: PLINTH_TOP + 1, y1: PLATE_Y - 4, z0: BODY_Z0 + 4, z1: BODY_Z1 - 4 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'sea_galley_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 28, x1: 42, y0: PLINTH_TOP + 1, y1: 22, z0: 28, z1: 44 }),
      boundsVoxels: Object.freeze({ x0: 21, x1: 25, y0: 14, y1: 104, z0: 35, z1: 39 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

// =========================================================================
// Surface Palette (integer hex, immediately evaluated via paint)
// =========================================================================

const PAL = Object.freeze({
  seaStoneDark: 0x4b5359,
  seaStoneMid: 0x6b747a,
  seaStoneLight: 0x8d9699,
  tarWood: 0x3b2c22,
  shipOakDark: 0x573e2a,
  shipOakMid: 0x7a5739,
  shipPlankSalt: 0x997a58,
  hullTeal: 0x3f6b73,
  hullTealFade: 0x57838a,
  shingleDark: 0x39454f,
  shingleMid: 0x4d5d6b,
  copperPatina: 0x51857a,
  brass: 0xc29542,
  brassDark: 0x8f6b2c,
  iron: 0x33383e,
  ropeTan: 0xb89c6c,
  kelpGreen: 0x4b6e4a,
  buoyGlass: 0x5aa39a,
  linenWhite: 0xded5c0,
  blanketRed: 0x963a2e,
  hearthGlow: 0xff7b29,
  lanternGlow: 0xffcf6e,
  portholeGlass: 0xcce4ed,
  sailCanvas: 0xd4c7ab,
  netHemp: 0x9c8867,
  pennantNavy: 0x2b4d70,
});

const painterCache = new Map();
function getPainter(surface, hex) {
  const key = `${surface}_${hex}`;
  let fn = painterCache.get(key);
  if (!fn) {
    fn = paint(surface, hex);
    painterCache.set(key, fn);
  }
  return fn;
}

function fillBox(g, x0, y0, z0, x1, y1, z1, surface, hex, mat = MAT_SOLID) {
  const xa = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  const fn = getPainter(surface, hex);
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const c = mat === MAT_GLOW ? hex : fn(x & ~1, y & ~1, z & ~1);
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function computeTightMapper(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return {
    toX: (gx) => +((gx - cx) * VS).toFixed(4),
    toY: (gy) => +((gy - minY) * VS).toFixed(4),
    toZ: (gz) => +((gz - cz) * VS).toFixed(4),
  };
}

function buildKineticChild(name, gChild, offCellsX, offCellsY, offCellsZ, worldPos, lodLevel) {
  const childRes = buildCraftAssetHandle(`${entryId}_${name}`, gChild, {
    lodLevel,
    groundOffsetY: 0,
  });
  const rawBuffers = childRes?.object3D?.buffers ?? [];
  const offX = offCellsX * VS;
  const offY = offCellsY * VS;
  const offZ = offCellsZ * VS;

  const buffers = rawBuffers.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - offX;
      pos[i + 1] = b.positions[i + 1] - offY;
      pos[i + 2] = b.positions[i + 2] - offZ;
    }
    return {
      ...b,
      name: b.materialKey,
      positions: pos,
    };
  });

  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
}

// =========================================================================
// Coastal Architectural Sub-Assemblies
// =========================================================================

function addPortholeWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassSpecs, isFar, isPorthole = true) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  clearBox(g, x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut);
  const frameSurf = isPorthole ? 'metal' : 'timber';
  const frameHex = isPorthole ? PAL.brass : PAL.tarWood;
  const frameMat = isPorthole ? MAT_METAL : MAT_SOLID;
  fillBox(g, x0 - 1, y0 - 1, zIn, x1 + 1, y0, wallZ + outDir * 2, frameSurf, frameHex, frameMat);
  fillBox(g, x0 - 1, y1, zIn, x1 + 1, y1 + 1, wallZ + outDir * 2, frameSurf, frameHex, frameMat);
  fillBox(g, x0 - 1, y0, zIn, x0, y1, wallZ + outDir * 2, frameSurf, frameHex, frameMat);
  fillBox(g, x1, y0, zIn, x1 + 1, y1, wallZ + outDir * 2, frameSurf, frameHex, frameMat);
  if (isPorthole && !isFar) {
    fillBox(g, x0 + 1, y0 + 1, wallZ + outDir, x0 + 1, y0 + 1, wallZ + outDir * 2, 'metal', PAL.brassDark, MAT_METAL);
    fillBox(g, x1 - 1, y0 + 1, wallZ + outDir, x1 - 1, y0 + 1, wallZ + outDir * 2, 'metal', PAL.brassDark, MAT_METAL);
    fillBox(g, x0 + 1, y1 - 1, wallZ + outDir, x0 + 1, y1 - 1, wallZ + outDir * 2, 'metal', PAL.brassDark, MAT_METAL);
    fillBox(g, x1 - 1, y1 - 1, wallZ + outDir, x1 - 1, y1 - 1, wallZ + outDir * 2, 'metal', PAL.brassDark, MAT_METAL);
  }
  if (!isFar) {
    const mx = Math.floor((x0 + x1) * 0.5);
    const my = Math.floor((y0 + y1) * 0.5);
    fillBox(g, mx, y0 + 1, wallZ - (outDir > 0 ? 1 : 0), mx, y1 - 1, wallZ - (outDir > 0 ? 1 : 0), 'metal', PAL.brassDark, MAT_METAL);
    fillBox(g, x0 + 1, my, wallZ - (outDir > 0 ? 1 : 0), x1 - 1, my, wallZ - (outDir > 0 ? 1 : 0), 'metal', PAL.brassDark, MAT_METAL);
  }
  glassSpecs.push({
    cellX: (x0 + x1 + 1) * 0.5,
    cellY: (y0 + y1 + 1) * 0.5,
    cellZ: wallZ + (outDir > 0 ? -1.5 : 1.5),
    rot: [0, 0, 0],
    wCells: Math.max(2, x1 - x0 - 1),
    hCells: Math.max(2, y1 - y0 - 1),
    tint: PAL.portholeGlass,
  });
}

function addPortholeWindowX(g, z0, z1, y0, y1, wallX, outDir, glassSpecs, isFar) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  clearBox(g, xIn, y0 + 1, z0 + 1, xOut, y1 - 1, z1 - 1);
  fillBox(g, xIn, y0 - 1, z0 - 1, wallX + outDir * 2, y0, z1 + 1, 'metal', PAL.brass, MAT_METAL);
  fillBox(g, xIn, y1, z0 - 1, wallX + outDir * 2, y1 + 1, z1 + 1, 'metal', PAL.brass, MAT_METAL);
  fillBox(g, xIn, y0, z0 - 1, wallX + outDir * 2, y1, z0, 'metal', PAL.brass, MAT_METAL);
  fillBox(g, xIn, y0, z1, wallX + outDir * 2, y1, z1 + 1, 'metal', PAL.brass, MAT_METAL);
  if (!isFar) {
    const mz = Math.floor((z0 + z1) * 0.5);
    const my = Math.floor((y0 + y1) * 0.5);
    fillBox(g, wallX - (outDir > 0 ? 1 : 0), y0 + 1, mz, wallX - (outDir > 0 ? 1 : 0), y1 - 1, mz, 'metal', PAL.brassDark, MAT_METAL);
    fillBox(g, wallX - (outDir > 0 ? 1 : 0), my, z0 + 1, wallX - (outDir > 0 ? 1 : 0), my, z1 - 1, 'metal', PAL.brassDark, MAT_METAL);
  }
  glassSpecs.push({
    cellX: wallX + (outDir > 0 ? -1.5 : 1.5),
    cellY: (y0 + y1 + 1) * 0.5,
    cellZ: (z0 + z1 + 1) * 0.5,
    rot: [0, Math.PI * 0.5, 0],
    wCells: Math.max(2, z1 - z0 - 1),
    hCells: Math.max(2, y1 - y0 - 1),
    tint: PAL.portholeGlass,
  });
}

// =========================================================================
// Main Lazy Builder
// =========================================================================

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED COASTAL RUBBLE PAD & OVERHANGING SHIP-PLANK WHARF DECK (y = 0..6)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 2, EXT_Z1, 'ashlar', PAL.seaStoneDark);
  fillBox(g, EXT_X0 + 1, 2, EXT_Z0 + 1, EXT_X1 - 1, 2, EXT_Z1 - 1, 'ashlar', PAL.seaStoneMid);
  fillBox(g, 20, 3, 20, 132, 5, 114, 'timber', PAL.tarWood);
  fillBox(g, 20, PLINTH_TOP, 20, 132, PLINTH_TOP, 114, 'timber', PAL.shipPlankSalt);
  // Wide front (+Z) timber boarding steps (x = 58..94, z = 115..122)
  fillBox(g, 58, 3, 115, 94, 5, 117, 'timber', PAL.shipOakMid);
  fillBox(g, 58, 3, 118, 94, 4, 120, 'timber', PAL.shipPlankSalt);
  fillBox(g, 58, 3, 121, 94, 3, 122, 'timber', PAL.tarWood);

  // Twin rope-wrapped harbor mooring bollards at front deck corners (x = 24 & 128, z = 112)
  for (const mx of [24, 128]) {
    fillBox(g, mx - 2, PLINTH_TOP + 1, 110, mx + 2, PLINTH_TOP + 10, 114, 'timber', PAL.tarWood);
    fillBox(g, mx - 3, PLINTH_TOP + 4, 109, mx + 3, PLINTH_TOP + 7, 115, 'timber', PAL.ropeTan);
    fillBox(g, mx - 2, PLINTH_TOP + 11, 110, mx + 2, PLINTH_TOP + 11, 114, 'metal', PAL.iron, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 2. LAPSTRAKE SHIPWOOD CABIN SHELL, CORNER KNEES & FRONT VERANDA (y = 7..56)
  // -------------------------------------------------------------------------
  const wallT = 4;
  for (const [x0, z0, x1, z1] of [
    [BODY_X0, BODY_Z1 - wallT + 1, BODY_X1, BODY_Z1],
    [BODY_X0, BODY_Z0, BODY_X1, BODY_Z0 + wallT - 1],
    [BODY_X0, BODY_Z0, BODY_X0 + wallT - 1, BODY_Z1],
    [BODY_X1 - wallT + 1, BODY_Z0, BODY_X1, BODY_Z1],
  ]) {
    fillBox(g, x0, PLINTH_TOP + 1, z0, x1, 17, z1, 'timber', PAL.tarWood);
    fillBox(g, x0, 18, z0, x1, 34, z1, 'timber', PAL.shipOakMid);
    fillBox(g, x0, 35, z0, x1, 41, z1, 'timber', PAL.hullTeal);
    fillBox(g, x0, 42, z0, x1, PLATE_Y, z1, 'timber', PAL.shipPlankSalt);
  }

  // Heavy salvaged ship-rib corner posts & horizontal hull wales
  for (const [cx, cz] of [[BODY_X0, BODY_Z0], [BODY_X1, BODY_Z0], [BODY_X0, BODY_Z1], [BODY_X1, BODY_Z1]]) {
    fillBox(g, cx - 2, PLINTH_TOP + 1, cz - 2, cx + 2, PLATE_Y, cz + 2, 'timber', PAL.tarWood);
    fillBox(g, cx - 2, 18, cz - 2, cx + 2, 19, cz + 2, 'metal', PAL.iron, MAT_METAL);
    fillBox(g, cx - 2, 42, cz - 2, cx + 2, 43, cz + 2, 'metal', PAL.iron, MAT_METAL);
  }
  for (const by of [18, 42, PLATE_Y - 1]) {
    fillBox(g, BODY_X0 - 1, by, BODY_Z1 - 1, BODY_X1 + 1, by + 1, BODY_Z1 + 1, 'timber', PAL.tarWood);
    fillBox(g, BODY_X0 - 1, by, BODY_Z0 - 1, BODY_X1 + 1, by + 1, BODY_Z0 + 1, 'timber', PAL.tarWood);
    fillBox(g, BODY_X0 - 1, by, BODY_Z0 - 1, BODY_X0 + 1, by + 1, BODY_Z1 + 1, 'timber', PAL.tarWood);
    fillBox(g, BODY_X1 - 1, by, BODY_Z0 - 1, BODY_X1 + 1, by + 1, BODY_Z1 + 1, 'timber', PAL.tarWood);
  }

  // Front (+Z) main ship-cabin doorway (x = 68..84, y = 7..36) + timber hatch frame
  clearBox(g, DOOR_X0, PLINTH_TOP + 1, BODY_Z1 - 5, DOOR_X1, PLINTH_TOP + DOOR_H, BODY_Z1 + 2);
  fillBox(g, DOOR_X0 - 2, PLINTH_TOP + 1, BODY_Z1 - 2, DOOR_X0, PLINTH_TOP + DOOR_H + 2, BODY_Z1 + 2, 'timber', PAL.tarWood);
  fillBox(g, DOOR_X1, PLINTH_TOP + 1, BODY_Z1 - 2, DOOR_X1 + 2, PLINTH_TOP + DOOR_H + 2, BODY_Z1 + 2, 'timber', PAL.tarWood);
  fillBox(g, DOOR_X0 - 2, PLINTH_TOP + DOOR_H + 1, BODY_Z1 - 2, DOOR_X1 + 2, PLINTH_TOP + DOOR_H + 3, BODY_Z1 + 2, 'timber', PAL.tarWood);

  // 8 Brass-Rimmed Porthole & Cabin Windows across all 4 facades (glassPanes: 8)
  addPortholeWindowZ(g, 38, 50, 22, 34, BODY_Z1, 1, glassSpecs, isFar, true);
  addPortholeWindowZ(g, 102, 114, 22, 34, BODY_Z1, 1, glassSpecs, isFar, true);
  addPortholeWindowZ(g, 52, 66, 22, 34, BODY_Z0, -1, glassSpecs, isFar, false);
  addPortholeWindowZ(g, 96, 110, 22, 34, BODY_Z0, -1, glassSpecs, isFar, false);
  addPortholeWindowX(g, 54, 66, 22, 34, BODY_X0, -1, glassSpecs, isFar);
  addPortholeWindowX(g, 74, 86, 22, 34, BODY_X0, -1, glassSpecs, isFar);
  addPortholeWindowX(g, 42, 54, 22, 34, BODY_X1, 1, glassSpecs, isFar);
  addPortholeWindowX(g, 70, 82, 22, 34, BODY_X1, 1, glassSpecs, isFar);

  // Front (+Z) Overhanging Ship-Deck Veranda Canopy, Posts & Kelp/Buoy Drying Rail
  for (const vx of [54, 98]) {
    fillBox(g, vx - 2, PLINTH_TOP + 1, 110, vx + 2, 44, 114, 'timber', PAL.tarWood);
    fillBox(g, vx - 2, 43, BODY_Z1, vx + 2, 45, 114, 'timber', PAL.shipOakDark);
  }
  fillBox(g, 52, 43, 110, 100, 45, 114, 'timber', PAL.tarWood);
  for (let dy = 0; dy <= 7; dy += 1) {
    fillBox(g, 50, 45 + dy, BODY_Z1 - 1, 102, 46 + dy, 116 - dy * 2, 'tile', dy % 2 === 0 ? PAL.shingleMid : PAL.shingleDark);
  }
  // Horizontal drying rail along front-East deck hung with glass fishing buoys & dried kelp
  fillBox(g, 99, 34, 111, 128, 35, 113, 'timber', PAL.shipOakMid);
  fillBox(g, 126, PLINTH_TOP + 1, 111, 128, 35, 113, 'timber', PAL.tarWood);
  for (const bx of [104, 112, 120]) {
    fillBox(g, bx, 30, 112, bx + 2, 33, 112, 'plaster', bx === 112 ? PAL.kelpGreen : PAL.buoyGlass);
    fillBox(g, bx + 1, 33, 112, bx + 1, 34, 112, 'timber', PAL.ropeTan);
  }

  // -------------------------------------------------------------------------
  // 3. INVERTED SHIP-KEEL & CURVED-RIB TARRED-SHINGLE HULL ROOF (y = 54..94)
  // -------------------------------------------------------------------------
  for (let y = PLATE_Y + 1; y <= RIDGE_Y - 2; y += 1) {
    const t = (y - PLATE_Y) / (RIDGE_Y - PLATE_Y);
    const halfZ = Math.max(0, Math.round(36 * Math.pow(Math.max(0, 1 - t), 0.72)));
    if (halfZ > 0) {
      fillBox(g, BODY_X0, y, 60 - halfZ, BODY_X0 + 3, y, 60 + halfZ, 'timber', PAL.shipPlankSalt);
      fillBox(g, BODY_X1 - 3, y, 60 - halfZ, BODY_X1, y, 60 + halfZ, 'timber', PAL.shipPlankSalt);
    }
  }
  fillBox(g, BODY_X0 - 4, PLATE_Y - 1, BODY_Z0 - 4, BODY_X1 + 4, PLATE_Y, BODY_Z0 + 2, 'timber', PAL.tarWood);
  fillBox(g, BODY_X0 - 4, PLATE_Y - 1, BODY_Z1 - 2, BODY_X1 + 4, PLATE_Y, BODY_Z1 + 4, 'timber', PAL.tarWood);

  const shingleMidFn = getPainter('tile', PAL.shingleMid);
  const shingleDarkFn = getPainter('tile', PAL.shingleDark);
  const patinaFn = getPainter('metal', PAL.copperPatina);
  const tarFn = getPainter('timber', PAL.tarWood);

  for (let dy = 0; dy <= RIDGE_Y - PLATE_Y + 1; dy += 1) {
    const y = PLATE_Y - 1 + dy;
    const t = dy / Math.max(1, RIDGE_Y - PLATE_Y + 1);
    const spanZ = Math.max(1, Math.round(42 * Math.pow(Math.max(0, 1 - t), 0.72)));
    for (let x = BODY_X0 - 5; x <= BODY_X1 + 5; x += 1) {
      const isBarge = x <= BODY_X0 - 3 || x >= BODY_X1 + 3;
      const isCopperRib = (x - BODY_X0) % 16 === 0;
      for (const side of [-1, 1]) {
        for (let k = 0; k < 5; k += 1) {
          const z = 60 + side * Math.max(0, spanZ - k);
          if (z >= 0 && z < GRID_D) {
            if (isBarge && k <= 1) {
              g.set(x, y, z, tarFn(x & ~1, y & ~1, z & ~1), MAT_SOLID);
            } else if (isCopperRib && k === 0) {
              g.set(x, y, z, patinaFn(x & ~1, y & ~1, z & ~1), MAT_METAL);
            } else {
              g.set(x, y, z, (dy % 2 === 0 ? shingleMidFn : shingleDarkFn)(x & ~1, y & ~1, z & ~1), MAT_SOLID);
            }
          }
        }
      }
    }
  }
  // Proud inverted ship-keel ridge beam + projecting timber prow finials at West & East ends
  fillBox(g, BODY_X0 - 7, RIDGE_Y, 59, BODY_X1 + 7, RIDGE_Y + 2, 61, 'timber', PAL.tarWood);
  fillBox(g, BODY_X0 - 9, RIDGE_Y + 2, 59, BODY_X0 - 6, RIDGE_Y + 5, 61, 'timber', PAL.shipOakDark);
  fillBox(g, BODY_X1 + 6, RIDGE_Y + 2, 59, BODY_X1 + 9, RIDGE_Y + 5, 61, 'timber', PAL.shipOakDark);
  fillBox(g, BODY_X1 + 3, RIDGE_Y + 3, 59, BODY_X1 + 5, RIDGE_Y + 4, 61, 'metal', PAL.brass, MAT_METAL);

  // -------------------------------------------------------------------------
  // 4. SEA-GALLEY HEARTH, HOLLOW CHIMNEY & DRY-CAVITY WATER BASINS (waterLayout v2)
  // -------------------------------------------------------------------------
  fillBox(g, 18, 3, 32, 28, 102, 42, 'ashlar', PAL.seaStoneMid);
  fillBox(g, 17, 101, 31, 29, 103, 43, 'ashlar', PAL.seaStoneLight);
  fillBox(g, 28, PLINTH_TOP + 1, 30, 38, 22, 44, 'ashlar', PAL.seaStoneDark);
  clearBox(g, 23, PLINTH_TOP + 2, 33, 39, 18, 41);
  fillBox(g, 26, PLINTH_TOP + 1, 34, 34, PLINTH_TOP + 5, 40, 'metal', PAL.hearthGlow, MAT_GLOW);
  clearBox(g, 21, 14, 35, 25, 105, 39);

  // Dry-cavity stone fish-washing basin on front-West wharf deck (x = 24..46, z = 100..110, y = 7..15)
  fillBox(g, 24, PLINTH_TOP + 1, 100, 46, 15, 110, 'ashlar', PAL.seaStoneMid);
  fillBox(g, 24, 14, 100, 46, 15, 110, 'ashlar', PAL.seaStoneLight);
  clearBox(g, 26, 9, 102, 44, 15, 108);

  // Dry-cavity iron-hooped oak coastal rainwater barrel on East exterior flank (x = 130..140, z = 44..54)
  fillBox(g, 130, 3, 44, 140, 15, 54, 'timber', PAL.shipOakDark);
  fillBox(g, 130, 6, 44, 140, 6, 54, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, 130, 12, 44, 140, 12, 54, 'metal', PAL.iron, MAT_METAL);
  clearBox(g, 132, 5, 46, 138, 15, 52);

  // East exterior timber fishing-net drying frame (x = 135..138, z = 64..92, y = 3..34)
  fillBox(g, 135, 3, 64, 137, 34, 66, 'timber', PAL.tarWood);
  fillBox(g, 135, 3, 90, 137, 34, 92, 'timber', PAL.tarWood);
  fillBox(g, 135, 32, 64, 137, 34, 92, 'timber', PAL.shipOakMid);

  // -------------------------------------------------------------------------
  // 5. WALKABLE FISHERMAN CABIN INTERIOR: BUNK, DINING TABLE & GEAR CHEST
  // -------------------------------------------------------------------------
  fillBox(g, 96, PLINTH_TOP + 1, 29, 122, PLINTH_TOP + 5, 45, 'timber', PAL.shipOakDark);
  fillBox(g, 97, PLINTH_TOP + 6, 30, 121, PLINTH_TOP + 7, 44, 'plaster', PAL.linenWhite);
  fillBox(g, 104, PLINTH_TOP + 7, 30, 121, PLINTH_TOP + 8, 44, 'plaster', PAL.blanketRed);
  fillBox(g, 64, PLINTH_TOP + 8, 56, 86, PLINTH_TOP + 9, 64, 'timber', PAL.shipPlankSalt);
  for (const [lx, lz] of [[66, 57], [84, 57], [66, 63], [84, 63]]) {
    fillBox(g, lx, PLINTH_TOP + 1, lz, lx + 1, PLINTH_TOP + 7, lz + 1, 'timber', PAL.tarWood);
  }
  fillBox(g, 66, PLINTH_TOP + 4, 67, 84, PLINTH_TOP + 5, 70, 'timber', PAL.shipOakMid);
  fillBox(g, 68, PLINTH_TOP + 1, 68, 69, PLINTH_TOP + 3, 69, 'timber', PAL.tarWood);
  fillBox(g, 81, PLINTH_TOP + 1, 68, 82, PLINTH_TOP + 3, 69, 'timber', PAL.tarWood);
  fillBox(g, 96, PLINTH_TOP + 1, 80, 118, PLINTH_TOP + 9, 88, 'timber', PAL.shipOakDark);
  fillBox(g, 95, PLINTH_TOP + 9, 79, 119, PLINTH_TOP + 10, 89, 'timber', PAL.shipOakMid);
  fillBox(g, 105, PLINTH_TOP + 6, 79, 109, PLINTH_TOP + 8, 79, 'metal', PAL.brass, MAT_METAL);

  // -------------------------------------------------------------------------
  // 6. TIGHT BBOX MAPPER, CHANNEL REGISTRATION & FINISH HOOK
  // -------------------------------------------------------------------------
  const map = computeTightMapper(g);

  const glassPanes = glassSpecs.map((sp) => ({
    position: [map.toX(sp.cellX), map.toY(sp.cellY), map.toZ(sp.cellZ)],
    rotation: sp.rot,
    size: [+(sp.wCells * VS).toFixed(4), +(sp.hCells * VS).toFixed(4)],
    tint: sp.tint,
    opacity: 0.34,
  }));

  const clothParts = [
    {
      id: 'front_sailcloth_awning',
      position: [map.toX(MID_X + 0.5), map.toY(45), map.toZ(115.5)],
      rotation: [0, 0, 0],
      size: [+(42 * VS).toFixed(4), +(7 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.sailCanvas,
    },
    {
      id: 'east_drying_net_drape',
      position: [map.toX(136.5), map.toY(32.5), map.toZ(78)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [+(24 * VS).toFixed(4), +(22 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.netHemp,
    },
    {
      id: 'west_keel_pennant',
      position: [map.toX(BODY_X0 - 8), map.toY(RIDGE_Y + 3), map.toZ(60.5)],
      rotation: [0, 0, 0],
      size: [+(5 * VS).toFixed(4), +(14 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.pennantNavy,
    },
    {
      id: 'east_keel_pennant',
      position: [map.toX(BODY_X1 + 8), map.toY(RIDGE_Y + 3), map.toZ(60.5)],
      rotation: [0, 0, 0],
      size: [+(5 * VS).toFixed(4), +(14 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.pennantNavy,
    },
  ];

  // Child 1: Hinged shipwood cabin door with brass porthole ring (pivot on West hinge edge)
  const gDoor = new VoxelCraftGrid(16, DOOR_H, 4, { voxelSizeMeters: VS });
  fillBox(gDoor, 0, 0, 1, 15, DOOR_H - 1, 2, 'timber', PAL.shipOakMid);
  fillBox(gDoor, 0, 0, 1, 15, 1, 2, 'timber', PAL.tarWood);
  fillBox(gDoor, 0, DOOR_H - 2, 1, 15, DOOR_H - 1, 2, 'timber', PAL.tarWood);
  fillBox(gDoor, 0, 13, 1, 15, 14, 2, 'timber', PAL.tarWood);
  fillBox(gDoor, 5, 18, 0, 10, 23, 3, 'metal', PAL.brass, MAT_METAL);
  fillBox(gDoor, 6, 19, 0, 9, 22, 3, 'plaster', PAL.portholeGlass);
  fillBox(gDoor, 12, 12, 0, 14, 15, 3, 'metal', PAL.iron, MAT_METAL);

  // Child 2: Brass-caged ship's bow lantern with warm emissive_glow core (>= 2x2x2, top pivot y = 11)
  const gLantern = new VoxelCraftGrid(8, 13, 8, { voxelSizeMeters: VS });
  fillBox(gLantern, 3, 9, 3, 4, 11, 4, 'metal', PAL.iron, MAT_METAL);
  fillBox(gLantern, 2, 8, 2, 5, 8, 5, 'metal', PAL.brass, MAT_METAL);
  fillBox(gLantern, 2, 3, 2, 5, 7, 5, 'metal', PAL.lanternGlow, MAT_GLOW);
  for (const lx of [1, 6]) {
    for (const lz of [1, 6]) {
      fillBox(gLantern, lx, 3, lz, lx, 7, lz, 'metal', PAL.brassDark, MAT_METAL);
    }
  }
  fillBox(gLantern, 2, 2, 2, 5, 2, 5, 'metal', PAL.brass, MAT_METAL);

  // Child 3: Turning brass fish weathervane atop East keel ridge (bottom pivot y = 0)
  const gVane = new VoxelCraftGrid(14, 10, 4, { voxelSizeMeters: VS });
  fillBox(gVane, 6, 0, 1, 7, 8, 2, 'metal', PAL.iron, MAT_METAL);
  fillBox(gVane, 2, 4, 1, 11, 7, 2, 'metal', PAL.brass, MAT_METAL);
  fillBox(gVane, 0, 3, 1, 2, 8, 2, 'metal', PAL.brassDark, MAT_METAL);
  fillBox(gVane, 12, 5, 1, 13, 6, 2, 'metal', PAL.brass, MAT_METAL);

  const doorWorldPos = [map.toX(DOOR_X0 + 0.5), map.toY(PLINTH_TOP + 1), map.toZ(BODY_Z1 - 1)];
  const lanternWorldPos = [map.toX(MID_X + 0.5), map.toY(43), map.toZ(112.5)];
  const vaneWorldPos = [map.toX(BODY_X1 + 4.5), map.toY(RIDGE_Y + 4), map.toZ(60.5)];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: doorWorldPos },
    { ...kineticParts[1], pivot: lanternWorldPos },
    { ...kineticParts[2], pivot: vaneWorldPos },
  ];

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    atomicSpec,
    furnishingMeta,
    waterLayout,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Attach separable kinetic children with ZERO double offset
  const doorNode = buildKineticChild('cot_cabin_door', gDoor, -8, 0, 0, doorWorldPos, lodLevel);
  const lanternNode = buildKineticChild('cot_bow_lantern', gLantern, 0, 9.5, 0, lanternWorldPos, lodLevel);
  const vaneNode = buildKineticChild('cot_fish_weathervane', gVane, 0, 0, 0, vaneWorldPos, lodLevel);

  if (handle?.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(doorNode, lanternNode, vaneNode);
    if (!handle.object3D.getObjectByName) {
      handle.object3D.getObjectByName = (targetName) =>
        handle.object3D.children.find((ch) => ch.name === targetName) ?? null;
    }
  }

  if (isFar && handle?.object3D?.buffers) {
    handle.groundOffsetY = 0;
  }

  return handle;
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  waterLayout,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};
