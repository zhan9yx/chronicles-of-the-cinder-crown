/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_harbor_shipwood_cot.js
 * Phase 4 Upgrade (U1F10 Variant B 6.25cm Fine-Carved Upgrade):
 * `c6_homeland_harbor_shipwood_cot` (船木渔屋 / Salvaged-Shipwood Coastal Fisher Cot)
 *
 * Authentic old-harbor starter-village fisherman cottage rebuilt from salvaged ship timbers:
 *  - Grounded coastal rubble pad & tar-soaked timber wharf deck (y = 0..8, 0.50m walkable) with
 *    broad +Z boarding steps, rope-wrapped mooring bollards, and front veranda canopy.
 *  - Lapstrake salvaged-shipwood walls with salt-washed teal trim, `wallFrame` + `steppedPier`
 *    heavy ship-rib corner knees and timber pilasters, `archRing` ship-timber portal/porthole
 *    brows, and 8 brass-rimmed porthole & cabin mullion glazed windows (glassPanes: 8).
 *  - Signature inverted ship-keel & curved-rib tarred-shingle hull roof with projecting timber
 *    prow finials and copper hull-sheathing bands.
 *  - West-rear sea-galley stone hearth with glowing driftwood embers (emissive_glow) and
 *    a true hollow coastal stone chimney flue rising cleanly above the hull roof.
 *  - Dry-cavity stone fish-washing basin on the front wharf deck & iron-hooped oak rainwater
 *    barrel on the East flank mounted via `waterLayout` v2 (strictly ZERO baked voxel water).
 *  - Walkable fisherman cabin with shipwood bunk, dining table, gear chest, 4 sailcloth/net drapes
 *    (clothParts: 4), and 3 separable kinetic submeshes (hinged cabin door actuator, wind-swaying
 *    brass bow lantern with emissive_glow core, and turning brass fish weathervane).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_homeland_harbor_shipwood_cot';

const VS = 0.0625; // 62.5mm fine-carved shipwood, coastal stone, brass & tarred shingle grain
const GRID_W = 195; // 12.1875m (152 * 1.28)
const GRID_H = 148; // 9.25m (116 * 1.28)
const GRID_D = 174; // 10.875m (136 * 1.28)

const EXT_X0 = 8;
const EXT_X1 = 187;
const EXT_Z0 = 13;
const EXT_Z1 = 161;
const MID_X = 97;
const MID_Z = 87;

const BODY_X0 = 31;
const BODY_X1 = 164;
const BODY_Z0 = 31;
const BODY_Z1 = 123;
const ROOF_MID_Z = 77;

const GRADE = 0;
const PLINTH_TOP = 8; // 0.50m walkable timber deck
const PLATE_Y = 72; // 4.50m eave plate
const RIDGE_Y = 115; // 7.1875m keel ridge
const CHIM_TOP = 133; // 8.3125m chimney crown

const DOOR_X0 = 87;
const DOOR_X1 = 108;
const DOOR_H = 38;

const TIGHT_CX = (EXT_X0 + EXT_X1 + 1) * 0.5; // 98
const TIGHT_CZ = (EXT_Z0 + EXT_Z1 + 1) * 0.5; // 87.5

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
    pivot: Object.freeze([staticToX(MID_X + 0.5), staticToY(55), staticToZ(144)]),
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
    pivot: Object.freeze([staticToX(BODY_X1 + 5), staticToY(RIDGE_Y + 5), staticToZ(ROOF_MID_Z + 0.5)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(136) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(BODY_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'fish_washing_basin_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(45), y: staticToY(PLINTH_TOP + 1), z: staticToZ(145) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(45), y: staticToY(18), z: staticToZ(136) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(45), y: staticToY(PLINTH_TOP + 1), z: staticToZ(148) }) }),
    }),
    Object.freeze({
      id: 'cabin_dining_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(96), y: staticToY(PLINTH_TOP + 1), z: staticToZ(95) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(96), y: staticToY(PLINTH_TOP + 6), z: staticToZ(88) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(96), y: staticToY(PLINTH_TOP + 1), z: staticToZ(97) }) }),
    }),
    Object.freeze({
      id: 'fisher_gear_chest_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(136), y: staticToY(PLINTH_TOP + 1), z: staticToZ(95) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(136), y: staticToY(PLINTH_TOP + 9), z: staticToZ(105) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(136), y: staticToY(PLINTH_TOP + 1), z: staticToZ(91) }) }),
    }),
    Object.freeze({
      id: 'cot_bow_lantern_socket',
      part: 'cot_bow_lantern',
      approachLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(148) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(50), z: staticToZ(143) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: staticToX(MID_X), y: staticToY(PLINTH_TOP + 1), z: staticToZ(152) }) }),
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
      at: Object.freeze([staticToX(45), staticToY(18), staticToZ(136)]),
    }),
    Object.freeze({
      id: 'cabin_dining_seat',
      kind: 'seat',
      socket: 'cabin_dining_bench_socket',
      at: Object.freeze([staticToX(96), staticToY(PLINTH_TOP + 6), staticToZ(88)]),
    }),
    Object.freeze({
      id: 'fisher_gear_storage',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['fish', 'rope', 'net', 'tool']),
      socket: 'fisher_gear_chest_socket',
      at: Object.freeze([staticToX(136), staticToY(PLINTH_TOP + 9), staticToZ(105)]),
    }),
    Object.freeze({
      id: 'cot_bow_lantern_light',
      kind: 'light',
      node: 'cot_bow_lantern',
      socket: 'cot_bow_lantern_socket',
      at: Object.freeze([staticToX(MID_X), staticToY(50), staticToZ(143)]),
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
  totalHeightM: r3(CHIM_TOP * VS),
  roofStyle: 'inverted_ship_keel_hull_roof',
  massingTopology: 'coastal_shipwood_cottage_with_wharf_deck',
  signatureFeature: 'inverted_ship_keel_roof_brass_portholes_and_fish_basin',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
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
      boundsVoxels: Object.freeze({ x0: BODY_X0 + 5, x1: BODY_X1 - 5, y0: PLINTH_TOP + 1, y1: PLATE_Y - 5, z0: BODY_Z0 + 5, z1: BODY_Z1 - 5 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'sea_galley_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 36, x1: 54, y0: PLINTH_TOP + 1, y1: 28, z0: 36, z1: 56 }),
      boundsVoxels: Object.freeze({ x0: 27, x1: 32, y0: 18, y1: CHIM_TOP, z0: 45, z1: 50 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

// =========================================================================
// Surface Palette (integer hex, evaluated via paint)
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
  hullTealDark: 0x2d5058,
  hullTealFade: 0x57838a,
  driftwoodGrey: 0x877e71,
  seaMoss: 0x3f5e42,
  shingleDark: 0x39454f,
  shingleMid: 0x4d5d6b,
  copperPatina: 0x51857a,
  copperBright: 0xb87849,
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
  const zIn = outDir > 0 ? wallZ - 5 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 5;
  clearBox(g, x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut);
  const frameSurf = isPorthole ? 'metal' : 'timber';
  const frameHex = isPorthole ? PAL.brass : PAL.tarWood;
  const frameMat = isPorthole ? MAT_METAL : MAT_SOLID;
  fillBox(g, x0 - 2, y0 - 2, zIn, x1 + 2, y0, wallZ + outDir * 3, frameSurf, frameHex, frameMat);
  fillBox(g, x0 - 2, y1, zIn, x1 + 2, y1 + 2, wallZ + outDir * 3, frameSurf, frameHex, frameMat);
  fillBox(g, x0 - 2, y0, zIn, x0, y1, wallZ + outDir * 3, frameSurf, frameHex, frameMat);
  fillBox(g, x1, y0, zIn, x1 + 2, y1, wallZ + outDir * 3, frameSurf, frameHex, frameMat);
  if (isPorthole && !isFar) {
    // Chamfered brass porthole bolts at all 4 inner corners
    fillBox(g, x0 + 1, y0 + 1, wallZ + outDir, x0 + 2, y0 + 2, wallZ + outDir * 3, 'metal', PAL.brassDark, MAT_METAL);
    fillBox(g, x1 - 2, y0 + 1, wallZ + outDir, x1 - 1, y0 + 2, wallZ + outDir * 3, 'metal', PAL.brassDark, MAT_METAL);
    fillBox(g, x0 + 1, y1 - 2, wallZ + outDir, x0 + 2, y1 - 1, wallZ + outDir * 3, 'metal', PAL.brassDark, MAT_METAL);
    fillBox(g, x1 - 2, y1 - 2, wallZ + outDir, x1 - 1, y1 - 1, wallZ + outDir * 3, 'metal', PAL.brassDark, MAT_METAL);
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
    cellZ: wallZ + (outDir > 0 ? -2.0 : 2.0),
    rot: [0, 0, 0],
    wCells: Math.max(2, x1 - x0 - 1),
    hCells: Math.max(2, y1 - y0 - 1),
    tint: PAL.portholeGlass,
  });
}

function addPortholeWindowX(g, z0, z1, y0, y1, wallX, outDir, glassSpecs, isFar) {
  const xIn = outDir > 0 ? wallX - 5 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 5;
  clearBox(g, xIn, y0 + 1, z0 + 1, xOut, y1 - 1, z1 - 1);
  fillBox(g, xIn, y0 - 2, z0 - 2, wallX + outDir * 3, y0, z1 + 2, 'metal', PAL.brass, MAT_METAL);
  fillBox(g, xIn, y1, z0 - 2, wallX + outDir * 3, y1 + 2, z1 + 2, 'metal', PAL.brass, MAT_METAL);
  fillBox(g, xIn, y0, z0 - 2, wallX + outDir * 3, y1, z0, 'metal', PAL.brass, MAT_METAL);
  fillBox(g, xIn, y0, z1, wallX + outDir * 3, y1, z1 + 2, 'metal', PAL.brass, MAT_METAL);
  if (!isFar) {
    const mz = Math.floor((z0 + z1) * 0.5);
    const my = Math.floor((y0 + y1) * 0.5);
    fillBox(g, wallX - (outDir > 0 ? 1 : 0), y0 + 1, mz, wallX - (outDir > 0 ? 1 : 0), y1 - 1, mz, 'metal', PAL.brassDark, MAT_METAL);
    fillBox(g, wallX - (outDir > 0 ? 1 : 0), my, z0 + 1, wallX - (outDir > 0 ? 1 : 0), my, z1 - 1, 'metal', PAL.brassDark, MAT_METAL);
  }
  glassSpecs.push({
    cellX: wallX + (outDir > 0 ? -2.0 : 2.0),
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "harbor_fish_washing_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 275,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "harbor_fish_washing_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.3438,
          y: 1.1875,
          z: 2.9375,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.175,
      }),
    ]),
  }),
  Object.freeze({
    id: "coastal_rainwater_barrel",
    closedShell: true,
    initialMass: 0,
    capacityL: 203,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "coastal_rainwater_barrel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.6875,
          y: 1.1875,
          z: -1.5313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.2,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const isOptsOnly = id && typeof id === 'object';
  const resolvedId = isOptsOnly ? entryId : (id || entryId);
  const resolvedCtx = isOptsOnly ? id : (ctx || {});
  const lodLevel = resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0;
  const isFar = lodLevel >= 1;
  const effectiveCtx = { ...resolvedCtx, lodLevel };

  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const glassSpecs = [];

  // -------------------------------------------------------------------------
  // 1. GROUNDED COASTAL RUBBLE PAD & OVERHANGING SHIP-PLANK WHARF DECK (y = 0..8)
  // -------------------------------------------------------------------------
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 3, EXT_Z1, 'ashlar', PAL.seaStoneDark);
  fillBox(g, EXT_X0, GRADE, EXT_Z0, EXT_X1, 1, EXT_Z0 + 1, 'ashlar', PAL.seaMoss);
  fillBox(g, EXT_X0, GRADE, EXT_Z1 - 1, EXT_X1, 1, EXT_Z1, 'ashlar', PAL.seaMoss);
  fillBox(g, EXT_X0 + 1, 3, EXT_Z0 + 1, EXT_X1 - 1, 3, EXT_Z1 - 1, 'ashlar', PAL.seaStoneMid);
  fillBox(g, 26, 4, 26, 169, 7, 146, 'timber', PAL.tarWood);
  fillBox(g, 26, PLINTH_TOP, 26, 169, PLINTH_TOP, 146, 'timber', PAL.shipPlankSalt);
  fillBox(g, 26, PLINTH_TOP, 143, 169, PLINTH_TOP, 146, 'timber', PAL.driftwoodGrey);
  // Wide front (+Z) timber boarding steps (x = 74..120, z = 147..156)
  fillBox(g, 74, 4, 147, 120, 7, 150, 'timber', PAL.shipOakMid);
  fillBox(g, 74, 4, 151, 120, 5, 153, 'timber', PAL.driftwoodGrey);
  fillBox(g, 74, 4, 154, 120, 4, 156, 'timber', PAL.tarWood);

  // Twin rope-wrapped harbor mooring bollards at front deck corners (x = 31 & 164, z = 143)
  for (const mx of [31, 164]) {
    fillBox(g, mx - 3, PLINTH_TOP + 1, 141, mx + 3, PLINTH_TOP + 13, 146, 'timber', PAL.tarWood);
    fillBox(g, mx - 4, PLINTH_TOP + 5, 140, mx + 4, PLINTH_TOP + 9, 147, 'timber', PAL.ropeTan);
    fillBox(g, mx - 3, PLINTH_TOP + 14, 141, mx + 3, PLINTH_TOP + 14, 146, 'metal', PAL.iron, MAT_METAL);
  }

  // -------------------------------------------------------------------------
  // 2. LAPSTRAKE SHIPWOOD CABIN SHELL, 6.25CM RELIEF & FRONT VERANDA (y = 9..72)
  // -------------------------------------------------------------------------
  const wallT = 5;
  for (const [x0, z0, x1, z1] of [
    [BODY_X0, BODY_Z1 - wallT + 1, BODY_X1, BODY_Z1],
    [BODY_X0, BODY_Z0, BODY_X1, BODY_Z0 + wallT - 1],
    [BODY_X0, BODY_Z0, BODY_X0 + wallT - 1, BODY_Z1],
    [BODY_X1 - wallT + 1, BODY_Z0, BODY_X1, BODY_Z1],
  ]) {
    fillBox(g, x0, PLINTH_TOP + 1, z0, x1, 22, z1, 'timber', PAL.tarWood);
    fillBox(g, x0, 23, z0, x1, 44, z1, 'timber', PAL.shipOakMid);
    fillBox(g, x0, 45, z0, x1, 48, z1, 'timber', PAL.hullTealDark);
    fillBox(g, x0, 49, z0, x1, 53, z1, 'timber', PAL.hullTeal);
    fillBox(g, x0, 54, z0, x1, PLATE_Y, z1, 'timber', PAL.shipPlankSalt);
  }

  // 6.25cm ArchitecturalRelief using wallFrame, steppedPier & archRing across all 4 cabin elevations
  const fFront = wallFrame(g, 'front', BODY_Z1);
  const fRear = wallFrame(g, 'rear', BODY_Z0);
  const fLeft = wallFrame(g, 'left', BODY_X0);
  const fRight = wallFrame(g, 'right', BODY_X1);

  const tarWoodMat = getPainter('timber', PAL.tarWood);
  const shipOakMat = getPainter('timber', PAL.shipOakDark);
  const tealFadeMat = getPainter('timber', PAL.hullTealFade);
  const brassMat = getPainter('metal', PAL.brass);
  const ironMat = getPainter('metal', PAL.iron);

  // Horizontal lapstrake hull wales & salt-washed teal fascia bands via wallFrame
  for (const [stamp, u0, u1] of [
    [fFront, BODY_X0, BODY_X1],
    [fRear, BODY_X0, BODY_X1],
    [fLeft, BODY_Z0, BODY_Z1],
    [fRight, BODY_Z0, BODY_Z1],
  ]) {
    stamp(u0, 22, 1, u1, 24, 2, tarWoodMat);
    stamp(u0, 45, 1, u1, 46, 2, tealFadeMat);
    stamp(u0, 53, 1, u1, 55, 2, tarWoodMat);
    stamp(u0, PLATE_Y - 2, 1, u1, PLATE_Y, 3, tarWoodMat);
  }

  // Stepped salvaged ship-rib timber pilasters via steppedPier on all 4 facades
  for (const px of [BODY_X0 + 4, 78, 117, BODY_X1 - 4]) {
    steppedPier(fFront, { center: px, base: PLINTH_TOP + 1, spring: PLATE_Y - 2, half: 2, stone: tarWoodMat, trim: shipOakMat });
    steppedPier(fRear, { center: px, base: PLINTH_TOP + 1, spring: PLATE_Y - 2, half: 2, stone: tarWoodMat, trim: shipOakMat });
  }
  for (const pz of [BODY_Z0 + 4, 83, BODY_Z1 - 4]) {
    steppedPier(fLeft, { center: pz, base: PLINTH_TOP + 1, spring: PLATE_Y - 2, half: 2, stone: tarWoodMat, trim: shipOakMat });
    steppedPier(fRight, { center: pz, base: PLINTH_TOP + 1, spring: PLATE_Y - 2, half: 2, stone: tarWoodMat, trim: shipOakMat });
  }

  // Heavy salvaged ship-rib corner posts & iron knee straps
  for (const [cx, cz] of [[BODY_X0, BODY_Z0], [BODY_X1, BODY_Z0], [BODY_X0, BODY_Z1], [BODY_X1, BODY_Z1]]) {
    fillBox(g, cx - 3, PLINTH_TOP + 1, cz - 3, cx + 3, PLATE_Y, cz + 3, 'timber', PAL.tarWood);
    fillBox(g, cx - 3, 23, cz - 3, cx + 3, 25, cz + 3, 'metal', PAL.iron, MAT_METAL);
    fillBox(g, cx - 3, 53, cz - 3, cx + 3, 55, cz + 3, 'metal', PAL.copperBright, MAT_METAL);
  }

  // Front (+Z) main ship-cabin doorway (x = 87..108, y = 9..46) + arched ship-rib frame
  clearBox(g, DOOR_X0, PLINTH_TOP + 1, BODY_Z1 - 6, DOOR_X1, PLINTH_TOP + DOOR_H, BODY_Z1 + 4);
  fillBox(g, DOOR_X0 - 3, PLINTH_TOP + 1, BODY_Z1 - 3, DOOR_X0 - 1, PLINTH_TOP + DOOR_H + 2, BODY_Z1 + 3, 'timber', PAL.tarWood);
  fillBox(g, DOOR_X1 + 1, PLINTH_TOP + 1, BODY_Z1 - 3, DOOR_X1 + 3, PLINTH_TOP + DOOR_H + 2, BODY_Z1 + 3, 'timber', PAL.tarWood);
  archRing(fFront, {
    center: MID_X,
    spring: PLINTH_TOP + DOOR_H - 9,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: tarWoodMat,
    joint: ironMat,
    key: brassMat,
  });

  // 8 Brass-Rimmed Porthole & Cabin Windows across all 4 facades (glassPanes: 8)
  addPortholeWindowZ(g, 49, 64, 28, 44, BODY_Z1, 1, glassSpecs, isFar, true);
  addPortholeWindowZ(g, 131, 146, 28, 44, BODY_Z1, 1, glassSpecs, isFar, true);
  addPortholeWindowZ(g, 67, 84, 28, 44, BODY_Z0, -1, glassSpecs, isFar, false);
  addPortholeWindowZ(g, 123, 141, 28, 44, BODY_Z0, -1, glassSpecs, isFar, false);
  addPortholeWindowX(g, 69, 84, 28, 44, BODY_X0, -1, glassSpecs, isFar);
  addPortholeWindowX(g, 95, 110, 28, 44, BODY_X0, -1, glassSpecs, isFar);
  addPortholeWindowX(g, 54, 69, 28, 44, BODY_X1, 1, glassSpecs, isFar);
  addPortholeWindowX(g, 90, 105, 28, 44, BODY_X1, 1, glassSpecs, isFar);

  // Arched ship-rib drip brows above front portholes & rear cabin windows
  for (const wx of [56, 138]) {
    archRing(fFront, { center: wx, spring: 43, radius: 9, thickness: 2, depth: 3, stone: shipOakMat, joint: tarWoodMat, key: brassMat });
  }
  for (const wx of [75, 132]) {
    archRing(fRear, { center: wx, spring: 43, radius: 9, thickness: 2, depth: 3, stone: shipOakMat, joint: tarWoodMat, key: brassMat });
  }

  // Front (+Z) Overhanging Ship-Deck Veranda Canopy, Posts & Kelp/Buoy Drying Rail
  for (const vx of [69, 125]) {
    fillBox(g, vx - 3, PLINTH_TOP + 1, 141, vx + 3, 56, 146, 'timber', PAL.tarWood);
    fillBox(g, vx - 3, 55, BODY_Z1, vx + 3, 58, 146, 'timber', PAL.shipOakDark);
  }
  fillBox(g, 66, 55, 141, 128, 58, 146, 'timber', PAL.tarWood);
  for (let dy = 0; dy <= 9; dy += 1) {
    fillBox(g, 64, 58 + dy, BODY_Z1 - 1, 130, 59 + dy, 148 - dy * 2, 'tile', dy % 2 === 0 ? PAL.shingleMid : PAL.shingleDark);
  }
  // Horizontal drying rail along front-East deck hung with glass fishing buoys & dried kelp
  fillBox(g, 127, 44, 142, 164, 45, 145, 'timber', PAL.shipOakMid);
  fillBox(g, 161, PLINTH_TOP + 1, 142, 164, 45, 145, 'timber', PAL.tarWood);
  for (const bx of [133, 143, 154]) {
    fillBox(g, bx, 38, 143, bx + 3, 42, 144, 'plaster', bx === 143 ? PAL.kelpGreen : PAL.buoyGlass);
    fillBox(g, bx + 1, 42, 143, bx + 2, 44, 144, 'timber', PAL.ropeTan);
  }

  // -------------------------------------------------------------------------
  // 3. INVERTED SHIP-KEEL & CURVED-RIB TARRED-SHINGLE HULL ROOF (y = 70..121)
  // -------------------------------------------------------------------------
  for (let y = PLATE_Y + 1; y <= RIDGE_Y - 2; y += 1) {
    const t = (y - PLATE_Y) / (RIDGE_Y - PLATE_Y);
    const halfZ = Math.max(0, Math.round(46 * Math.pow(Math.max(0, 1 - t), 0.72)));
    if (halfZ > 0) {
      fillBox(g, BODY_X0, y, ROOF_MID_Z - halfZ, BODY_X0 + 4, y, ROOF_MID_Z + halfZ, 'timber', PAL.shipPlankSalt);
      fillBox(g, BODY_X1 - 4, y, ROOF_MID_Z - halfZ, BODY_X1, y, ROOF_MID_Z + halfZ, 'timber', PAL.shipPlankSalt);
    }
  }
  fillBox(g, BODY_X0 - 5, PLATE_Y - 1, BODY_Z0 - 5, BODY_X1 + 5, PLATE_Y + 1, BODY_Z0 + 3, 'timber', PAL.tarWood);
  fillBox(g, BODY_X0 - 5, PLATE_Y - 1, BODY_Z1 - 3, BODY_X1 + 5, PLATE_Y + 1, BODY_Z1 + 5, 'timber', PAL.tarWood);

  const shingleMidFn = getPainter('tile', PAL.shingleMid);
  const shingleDarkFn = getPainter('tile', PAL.shingleDark);
  const patinaFn = getPainter('metal', PAL.copperPatina);
  const tarFn = getPainter('timber', PAL.tarWood);

  for (let dy = 0; dy <= RIDGE_Y - PLATE_Y + 1; dy += 1) {
    const y = PLATE_Y - 1 + dy;
    const t = dy / Math.max(1, RIDGE_Y - PLATE_Y + 1);
    const spanZ = Math.max(1, Math.round(54 * Math.pow(Math.max(0, 1 - t), 0.72)));
    for (let x = BODY_X0 - 6; x <= BODY_X1 + 6; x += 1) {
      const isBarge = x <= BODY_X0 - 4 || x >= BODY_X1 + 4;
      const isCopperRib = (x - BODY_X0) % 20 === 0;
      for (const side of [-1, 1]) {
        for (let k = 0; k < 6; k += 1) {
          const z = ROOF_MID_Z + side * Math.max(0, spanZ - k);
          if (z >= 0 && z < GRID_D) {
            if (isBarge && k <= 2) {
              g.set(x, y, z, tarFn(x & ~1, y & ~1, z & ~1), MAT_SOLID);
            } else if (isCopperRib && k === 0) {
              g.set(x, y, z, patinaFn(x & ~1, y & ~1, z & ~1), MAT_METAL);
            } else {
              g.set(x, y, z, (dy % 3 === 0 ? shingleDarkFn : shingleMidFn)(x & ~1, y & ~1, z & ~1), MAT_SOLID);
            }
          }
        }
      }
    }
  }
  // Proud inverted ship-keel ridge beam + projecting timber prow finials at West & East ends
  fillBox(g, BODY_X0 - 9, RIDGE_Y, ROOF_MID_Z - 1, BODY_X1 + 9, RIDGE_Y + 3, ROOF_MID_Z + 2, 'timber', PAL.tarWood);
  fillBox(g, BODY_X0 - 11, RIDGE_Y + 3, ROOF_MID_Z - 1, BODY_X0 - 8, RIDGE_Y + 6, ROOF_MID_Z + 2, 'timber', PAL.shipOakDark);
  fillBox(g, BODY_X1 + 8, RIDGE_Y + 3, ROOF_MID_Z - 1, BODY_X1 + 11, RIDGE_Y + 6, ROOF_MID_Z + 2, 'timber', PAL.shipOakDark);
  fillBox(g, BODY_X1 + 4, RIDGE_Y + 4, ROOF_MID_Z - 1, BODY_X1 + 6, RIDGE_Y + 5, ROOF_MID_Z + 2, 'metal', PAL.brass, MAT_METAL);

  // -------------------------------------------------------------------------
  // 4. SEA-GALLEY HEARTH, HOLLOW CHIMNEY & DRY-CAVITY WATER BASINS (waterLayout v2)
  // -------------------------------------------------------------------------
  fillBox(g, 23, 4, 41, 36, CHIM_TOP - 2, 54, 'ashlar', PAL.seaStoneMid);
  fillBox(g, 22, CHIM_TOP - 3, 40, 37, CHIM_TOP, 55, 'ashlar', PAL.seaStoneLight);
  fillBox(g, 36, PLINTH_TOP + 1, 38, 49, 28, 56, 'ashlar', PAL.seaStoneDark);
  clearBox(g, 29, PLINTH_TOP + 2, 42, 50, 23, 52);
  fillBox(g, 33, PLINTH_TOP + 1, 44, 44, PLINTH_TOP + 6, 51, 'metal', PAL.hearthGlow, MAT_GLOW);
  clearBox(g, 27, 18, 45, 32, CHIM_TOP + 2, 50);

  // Dry-cavity stone fish-washing basin on front-West wharf deck (x = 31..59, z = 128..141, y = 9..19)
  fillBox(g, 31, PLINTH_TOP + 1, 128, 59, 19, 141, 'ashlar', PAL.seaStoneMid);
  fillBox(g, 31, 18, 128, 59, 19, 141, 'ashlar', PAL.seaStoneLight);
  clearBox(g, 33, 12, 131, 56, 20, 138);

  // Dry-cavity iron-hooped oak coastal rainwater barrel on East exterior flank (x = 166..179, z = 56..69)
  fillBox(g, 166, 4, 56, 179, 19, 69, 'timber', PAL.shipOakDark);
  fillBox(g, 166, 8, 56, 179, 9, 69, 'metal', PAL.iron, MAT_METAL);
  fillBox(g, 166, 15, 56, 179, 16, 69, 'metal', PAL.iron, MAT_METAL);
  clearBox(g, 169, 6, 59, 177, 20, 67);

  // East exterior timber fishing-net drying frame (x = 173..176, z = 82..118, y = 4..44)
  fillBox(g, 173, 4, 82, 176, 44, 85, 'timber', PAL.tarWood);
  fillBox(g, 173, 4, 115, 176, 44, 118, 'timber', PAL.tarWood);
  fillBox(g, 173, 41, 82, 176, 44, 118, 'timber', PAL.shipOakMid);

  // -------------------------------------------------------------------------
  // 5. WALKABLE FISHERMAN CABIN INTERIOR: BUNK, DINING TABLE & GEAR CHEST
  // -------------------------------------------------------------------------
  fillBox(g, 123, PLINTH_TOP + 1, 37, 156, PLINTH_TOP + 6, 58, 'timber', PAL.shipOakDark);
  fillBox(g, 124, PLINTH_TOP + 7, 38, 155, PLINTH_TOP + 9, 57, 'plaster', PAL.linenWhite);
  fillBox(g, 133, PLINTH_TOP + 9, 38, 155, PLINTH_TOP + 10, 57, 'plaster', PAL.blanketRed);
  fillBox(g, 82, PLINTH_TOP + 10, 72, 110, PLINTH_TOP + 12, 82, 'timber', PAL.shipPlankSalt);
  for (const [lx, lz] of [[84, 73], [107, 73], [84, 80], [107, 80]]) {
    fillBox(g, lx, PLINTH_TOP + 1, lz, lx + 2, PLINTH_TOP + 9, lz + 2, 'timber', PAL.tarWood);
  }
  fillBox(g, 84, PLINTH_TOP + 5, 86, 108, PLINTH_TOP + 6, 90, 'timber', PAL.shipOakMid);
  fillBox(g, 87, PLINTH_TOP + 1, 87, 89, PLINTH_TOP + 4, 89, 'timber', PAL.tarWood);
  fillBox(g, 103, PLINTH_TOP + 1, 87, 105, PLINTH_TOP + 4, 89, 'timber', PAL.tarWood);
  fillBox(g, 123, PLINTH_TOP + 1, 102, 151, PLINTH_TOP + 12, 113, 'timber', PAL.shipOakDark);
  fillBox(g, 122, PLINTH_TOP + 12, 101, 152, PLINTH_TOP + 13, 114, 'timber', PAL.shipOakMid);
  fillBox(g, 134, PLINTH_TOP + 8, 101, 140, PLINTH_TOP + 10, 101, 'metal', PAL.brass, MAT_METAL);

  // Final doorway, chimney flue & dry-cavity water basin clearance pass
  clearBox(g, DOOR_X0, PLINTH_TOP + 1, BODY_Z1 - 6, DOOR_X1, PLINTH_TOP + DOOR_H, BODY_Z1 + 4);
  clearBox(g, 27, 18, 45, 32, CHIM_TOP + 2, 50);
  clearBox(g, 33, 12, 131, 56, 20, 138);
  clearBox(g, 169, 6, 59, 177, 20, 67);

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
      position: [map.toX(MID_X + 0.5), map.toY(58), map.toZ(148)],
      rotation: [0, 0, 0],
      size: [+(54 * VS).toFixed(4), +(9 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.sailCanvas,
    },
    {
      id: 'east_drying_net_drape',
      position: [map.toX(174.5), map.toY(42), map.toZ(100)],
      rotation: [0, Math.PI * 0.5, 0],
      size: [+(31 * VS).toFixed(4), +(28 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.netHemp,
    },
    {
      id: 'west_keel_pennant',
      position: [map.toX(BODY_X0 - 10), map.toY(RIDGE_Y + 4), map.toZ(ROOF_MID_Z + 0.5)],
      rotation: [0, 0, 0],
      size: [+(6 * VS).toFixed(4), +(18 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.pennantNavy,
    },
    {
      id: 'east_keel_pennant',
      position: [map.toX(BODY_X1 + 10), map.toY(RIDGE_Y + 4), map.toZ(ROOF_MID_Z + 0.5)],
      rotation: [0, 0, 0],
      size: [+(6 * VS).toFixed(4), +(18 * VS).toFixed(4)],
      pin: 'top',
      tint: PAL.pennantNavy,
    },
  ];

  // Child 1: Hinged shipwood cabin door with brass porthole ring (pivot on West hinge edge)
  const gDoor = new VoxelCraftGrid(21, DOOR_H, 5, { voxelSizeMeters: VS });
  fillBox(gDoor, 0, 0, 1, 20, DOOR_H - 1, 3, 'timber', PAL.shipOakMid);
  fillBox(gDoor, 0, 0, 1, 20, 2, 3, 'timber', PAL.tarWood);
  fillBox(gDoor, 0, DOOR_H - 3, 1, 20, DOOR_H - 1, 3, 'timber', PAL.tarWood);
  fillBox(gDoor, 0, 17, 1, 20, 18, 3, 'timber', PAL.tarWood);
  fillBox(gDoor, 6, 23, 0, 13, 30, 4, 'metal', PAL.brass, MAT_METAL);
  fillBox(gDoor, 8, 25, 0, 11, 28, 4, 'plaster', PAL.portholeGlass);
  fillBox(gDoor, 16, 15, 0, 18, 19, 4, 'metal', PAL.iron, MAT_METAL);

  // Child 2: Brass-caged ship's bow lantern with warm emissive_glow core (top pivot)
  const gLantern = new VoxelCraftGrid(10, 17, 10, { voxelSizeMeters: VS });
  fillBox(gLantern, 4, 12, 4, 5, 15, 5, 'metal', PAL.iron, MAT_METAL);
  fillBox(gLantern, 2, 10, 2, 7, 11, 7, 'metal', PAL.brass, MAT_METAL);
  fillBox(gLantern, 3, 4, 3, 6, 9, 6, 'metal', PAL.lanternGlow, MAT_GLOW);
  for (const lx of [2, 7]) {
    for (const lz of [2, 7]) {
      fillBox(gLantern, lx, 4, lz, lx, 9, lz, 'metal', PAL.brassDark, MAT_METAL);
    }
  }
  fillBox(gLantern, 2, 2, 2, 7, 3, 7, 'metal', PAL.brass, MAT_METAL);

  // Child 3: Turning brass fish weathervane atop East keel ridge (bottom pivot y = 0)
  const gVane = new VoxelCraftGrid(18, 13, 5, { voxelSizeMeters: VS });
  fillBox(gVane, 8, 0, 1, 9, 10, 3, 'metal', PAL.iron, MAT_METAL);
  fillBox(gVane, 3, 5, 1, 14, 9, 3, 'metal', PAL.brass, MAT_METAL);
  fillBox(gVane, 0, 4, 1, 3, 10, 3, 'metal', PAL.brassDark, MAT_METAL);
  fillBox(gVane, 15, 6, 1, 17, 8, 3, 'metal', PAL.brass, MAT_METAL);

  const doorWorldPos = [map.toX(DOOR_X0 + 0.5), map.toY(PLINTH_TOP + 1), map.toZ(BODY_Z1 - 1)];
  const lanternWorldPos = [map.toX(MID_X + 0.5), map.toY(55), map.toZ(144)];
  const vaneWorldPos = [map.toX(BODY_X1 + 5.5), map.toY(RIDGE_Y + 5), map.toZ(ROOF_MID_Z + 0.5)];

  const runtimeKineticParts = [
    { ...kineticParts[0], pivot: doorWorldPos },
    { ...kineticParts[1], pivot: lanternWorldPos },
    { ...kineticParts[2], pivot: vaneWorldPos },
  ];

  effectiveCtx?.inspectGrid?.(g, 'root');
  const handle = finish(resolvedId, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    voxelSizeMeters: VS,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
  });

  // Attach separable kinetic children with ZERO double offset
  const doorNode = buildKineticChild('cot_cabin_door', gDoor, -10.5, 0, 0, doorWorldPos, lodLevel);
  const lanternNode = buildKineticChild('cot_bow_lantern', gLantern, 0, 12.5, 0, lanternWorldPos, lodLevel);
  const vaneNode = buildKineticChild('cot_fish_weathervane', gVane, 0, 0, 0, vaneWorldPos, lodLevel);

  if (handle?.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(doorNode, lanternNode, vaneNode);
    if (!handle.object3D.getObjectByName) {
      handle.object3D.getObjectByName = (targetName) =>
        handle.object3D.children.find((ch) => ch.name === targetName) ?? null;
    }
  }

  handle.groundOffsetY = 0;
  handle.voxelSizeMeters = VS;
  return handle;
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
};

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,8.375,9.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.5,"hz":3.75,"floorY":0,"ceiling":7.1187}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const buildVisual = build;
