/**
 * @file src/content/packs/labyrinth_structures/p4s2_dwarven_runic_ward_stone_lodge.js
 * Phase 4 (Wave P4B23) Building Upgrade:
 * `c1_lab_dwarven_runic_ward_stone_lodge` (矮人符文护界矿灯石庐 / Dwarven Runic Ward-Monolith Mining-Lamp Stone Lodge).
 *
 * Copperanvil Dwarven Labyrinth Deep-Strata Sanctuary (`VS = 0.08m`, grounded at `minY = 0`):
 * - Grounded monolithic granite terrace plinth (`minY = 0`) with wide `+Z` beveled entry steps,
 *   stepped four-facade granite buttresses, and twin monumental flanking Runic Ward Obelisk
 *   Monoliths (`5.12m` tall) inlaid with bronze rings and `3x6x3` `emissive_rune` crystal cores.
 * - Heavy geometric granite ashlar lodge shell crowned with iconic Dwarven crow-stepped gables,
 *   dark slate & bronze-ribbed pitched roof, and a tall rear hearth chimney (`9.92m` peak).
 * - Walkable single-story interior (`1F 0.40m`) featuring a central octagonal Runic Ward Stone
 *   Dais (`emissive_rune` inlay + rotating bronze resonator crown), forged-bronze hearth & cooking
 *   station (`emissive_glow` 4x4x3), rune-master's journal archive desk, dwarven bunks, and a
 *   dry-carved subterranean sacred spring basin fed by a bronze spout (`waterLayout` v2).
 * - 10 bronze-mullioned recessed glazed windows (`glassPanes`), 6 Copperanvil clan banners
 *   (`clothParts`), glowing `+Z` runic ward lintel frieze & brass mining lanterns, and 4 separable
 *   kinetic submeshes (local pivot centered, zero double offset): `dwarven_vault_door`
 *   (`actuator` + `rotate`), `ward_resonator_ring` (`rotate`), `mine_vent_gear` (`gear`), and
 *   `copperanvil_guild_sign` (`oscillate`).
 */

// Pure-data math helpers (zero three import)
class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  toArray() { return [this.x, this.y, this.z]; }
}
class Euler {
  constructor(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
  set(x, y, z, order = this.order) { this.x = x; this.y = y; this.z = z; this.order = order; return this; }
}
class Quaternion {
  constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
  set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
  setFromAxisAngle(axis, angle) {
    const h = angle * 0.5, s = Math.sin(h);
    this.x = axis.x * s; this.y = axis.y * s; this.z = axis.z * s; this.w = Math.cos(h);
    return this;
  }
  setFromEuler(e) {
    const c1 = Math.cos(e.x * 0.5), c2 = Math.cos(e.y * 0.5), c3 = Math.cos(e.z * 0.5);
    const s1 = Math.sin(e.x * 0.5), s2 = Math.sin(e.y * 0.5), s3 = Math.sin(e.z * 0.5);
    this.x = s1 * c2 * c3 + c1 * s2 * s3;
    this.y = c1 * s2 * c3 - s1 * c2 * s3;
    this.z = c1 * c2 * s3 + s1 * s2 * c3;
    this.w = c1 * c2 * c3 - s1 * s2 * s3;
    return this;
  }
  clone() { return new Quaternion(this.x, this.y, this.z, this.w); }
}

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_dwarven_runic_ward_stone_lodge';

const OLD_VS = 0.08;
const VS = 0.0625;
const SCALE = OLD_VS / VS; // 1.28x native fine grid scale
const GRID_W = 148;
const GRID_H = 144;
const GRID_D = 128;
const FINE_W = Math.round(GRID_W * SCALE); // 189
const FINE_H = Math.round(GRID_H * SCALE); // 184
const FINE_D = Math.round(GRID_D * SCALE); // 164

// Grounded occupied footprint envelope: X = 12..135 (9.92m), Z = 12..115 (8.32m)
const ENV_X0 = 12;
const ENV_X1 = 135;
const ENV_Z0 = 12;
const ENV_Z1 = 115;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 74.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 64.0

const GRADE = 0;
const FLOOR1 = 5; // 0.40m walkable dwarven flagstone floor
const PLATE = 64; // 5.12m granite cornice height

const CX = 74;
const WALL_X0 = 22;
const WALL_X1 = 125;
const WALL_Z0 = 18;
const WALL_Z1 = 96;
const LODGE_MID_Z = 57;

// Interior East subterranean sacred spring stone basin (`waterLayout` v2, dry cavity in voxel grid)
const BASIN = Object.freeze({
  x0: 102,
  x1: 116,
  z0: 52,
  z1: 64,
  bottomVox: 7,
  rimVox: 13,
});

// Kinetic submesh anchor coordinates (voxel space)
const DOOR_NODE = 'dwarven_vault_door';
const DOOR_GX = 67;
const DOOR_GY = FLOOR1 + 1; // 6 -> 0.48m
const DOOR_GZ = WALL_Z0 + 1; // 19

const RESONATOR_NODE = 'ward_resonator_ring';
const RESONATOR_GX = CX;
const RESONATOR_GY = 16; // 8v tall -> 16..24, atop central ward dais spindle
const RESONATOR_GZ = LODGE_MID_Z;

const VENT_GEAR_NODE = 'mine_vent_gear';
const VENT_GEAR_GX = WALL_X1 + 2; // 127
const VENT_GEAR_GY = 42; // 12v tall -> 42..54, centered at 48
const VENT_GEAR_GZ = LODGE_MID_Z;

const SIGN_NODE = 'copperanvil_guild_sign';
const SIGN_GX = 55;
const SIGN_GY = 25; // 11v tall -> 25..36, hung from bronze bracket at Y=36
const SIGN_GZ = 101;

const PAL = Object.freeze({
  graniteDeep: 0x3f434c,
  graniteMid: 0x5c626e,
  graniteLight: 0x7a818f,
  graniteTrim: 0x9299a8,
  slateDark: 0x353b45,
  slateMid: 0x48505e,
  ironDark: 0x2a2e36,
  ironMid: 0x4d5460,
  bronzeDark: 0x7d5d2b,
  brassBright: 0xc29542,
  oakDark: 0x4a3525,
  oakMid: 0x6b4d35,
  mossCave: 0x436153,
  parchment: 0xd9ceb6,
  hearthEmber: 0xff8229,
  lampGold: 0xffc04d,
  runeCyan: 0x4ce0ff,
  glassTint: 0xe6b663,
  bannerGold: 0xb88635,
  bannerSlate: 0x3b4e63,
});

function toLocalX(gx) {
  return +((gx - OCC_MID_X) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +((gy - GRADE) * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - OCC_MID_Z) * OLD_VS).toFixed(4);
}

function createScaledGrid(fg, s) {
  const sc0 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round(v * s)));
  const sc1 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round((v + 1) * s) - 1));
  const norm = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const p0 = sc0(lo, lim);
    const p1 = Math.max(p0, sc1(hi, lim));
    return [p0, p1];
  };
  return {
    box(x0, y0, z0, x1, y1, z1, color, key) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, color, key);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
  };
}

// =============================================================================
// TOP-LEVEL STATIC METADATA EXPORTS (ZERO build() CALL AT MODULE LOAD)
// =============================================================================

export const spec = Object.freeze({
  id: entryId,
  shortName: 'dwarven_runic_ward_stone_lodge',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([WALL_X0, WALL_X1, WALL_Z0, WALL_Z1]),
  minY: 0,
});

export const facadePlan = Object.freeze({
  a: WALL_X0,
  b: WALL_X1,
  c: WALL_Z0,
  d: WALL_Z1,
  grade: GRADE,
  plate: PLATE,
  voxelSizeMeters: VS,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR1) * VS).toFixed(4)]),
  door: Object.freeze({
    x: toLocalX(CX),
    y: toLocalY(FLOOR1),
    z: toLocalZ(WALL_Z1),
    widthMeters: +(28 * VS).toFixed(4),
    heightMeters: +(33 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'dwarven_ward_sanctuary_hall',
      name: '矮人护界符文石台与矿灯议事厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(WALL_X0 + 4),
        maxX: toLocalX(WALL_X1 - 4),
        minZ: toLocalZ(WALL_Z0 + 4),
        maxZ: toLocalZ(WALL_Z1 - 4),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});



export const kineticParts = Object.freeze([
  Object.freeze({
    node: DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.48,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(DOOR_GX), toLocalY(DOOR_GY), toLocalZ(DOOR_GZ)]),
  }),
  Object.freeze({
    node: RESONATOR_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.58,
    pivot: Object.freeze([toLocalX(RESONATOR_GX), toLocalY(RESONATOR_GY), toLocalZ(RESONATOR_GZ)]),
  }),
  Object.freeze({
    node: VENT_GEAR_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.45,
    pivot: Object.freeze([toLocalX(VENT_GEAR_GX), toLocalY(VENT_GEAR_GY + 6), toLocalZ(VENT_GEAR_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.3,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_dwarven_runic_ward_stone_lodge',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_ward_main_portal',
      label: '矮人符文护界主拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(106) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(WALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(86) }) }),
    }),
    Object.freeze({
      id: 'sock_rear_vault_door',
      label: '后侧铜铆橡木密室门',
      part: DOOR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(28) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(DOOR_GX + 7), y: toLocalY(FLOOR1 + 12), z: toLocalZ(DOOR_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(14) }) }),
    }),
    Object.freeze({
      id: 'sock_hearth_cooking_station',
      label: '锻铜暖炉与炖菇大麦锅台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: toLocalY(FLOOR1), z: toLocalZ(42) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: toLocalY(FLOOR1 + 10), z: toLocalZ(32) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: toLocalY(FLOOR1), z: toLocalZ(44) }) }),
    }),
    Object.freeze({
      id: 'sock_sacred_spring_basin',
      label: '地下岩泉黄铜石槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: toLocalY(FLOOR1), z: toLocalZ(58) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(102), y: toLocalY(BASIN.rimVox), z: toLocalZ(58) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(94), y: toLocalY(FLOOR1), z: toLocalZ(58) }) }),
    }),
    Object.freeze({
      id: 'sock_rune_archive_chest',
      label: '符文石板与深井矿具储柜',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: toLocalY(FLOOR1), z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(106), y: toLocalY(FLOOR1 + 9), z: toLocalZ(30) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(104), y: toLocalY(FLOOR1), z: toLocalZ(40) }) }),
    }),
    Object.freeze({
      id: 'sock_copperanvil_sign',
      label: '铜砧矿工公会黄铜徽牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(106) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(30), z: toLocalZ(SIGN_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(SIGN_GX), y: toLocalY(FLOOR1), z: toLocalZ(108) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_ward_main_portal',
      kind: 'door',
      socket: 'sock_ward_main_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 16), toLocalZ(WALL_Z1)]),
    }),
    Object.freeze({
      id: 'control_rear_vault_door',
      kind: 'control',
      socket: 'sock_rear_vault_door',
      node: DOOR_NODE,
      at: Object.freeze([toLocalX(DOOR_GX + 7), toLocalY(FLOOR1 + 12), toLocalZ(DOOR_GZ)]),
    }),
    Object.freeze({
      id: 'station_dwarven_cooking_hearth',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_hearth_cooking_station',
      at: Object.freeze([toLocalX(42), toLocalY(FLOOR1 + 10), toLocalZ(32)]),
    }),
    Object.freeze({
      id: 'water_subterranean_spring',
      kind: 'water',
      socket: 'sock_sacred_spring_basin',
      at: Object.freeze([toLocalX(109), toLocalY(BASIN.rimVox - 1), toLocalZ(58)]),
    }),
    Object.freeze({
      id: 'storage_rune_archive',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['book', 'ore', 'tool', 'supply']),
      socket: 'sock_rune_archive_chest',
      at: Object.freeze([toLocalX(106), toLocalY(FLOOR1 + 9), toLocalZ(30)]),
    }),
    Object.freeze({
      id: 'text_copperanvil_sign',
      kind: 'text',
      socket: 'sock_copperanvil_sign',
      at: Object.freeze([toLocalX(SIGN_GX), toLocalY(30), toLocalZ(SIGN_GZ)]),
    }),
  ]),
});

// =============================================================================
// MATERIAL & ARCHITECTURAL HELPERS
// =============================================================================

function makeMats() {
  return {
    graniteDeep: paint('ashlar', PAL.graniteDeep),
    graniteMid: paint('ashlar', PAL.graniteMid),
    graniteLight: paint('ashlar', PAL.graniteLight),
    graniteTrim: paint('ashlar', PAL.graniteTrim),
    slateDark: paint('tile', PAL.slateDark),
    slateMid: paint('tile', PAL.slateMid),
    ironDark: paint('metal', PAL.ironDark),
    ironMid: paint('metal', PAL.ironMid),
    bronzeDark: paint('metal', PAL.bronzeDark),
    brassBright: paint('metal', PAL.brassBright),
    oakDark: paint('timber', PAL.oakDark),
    oakMid: paint('timber', PAL.oakMid),
    mossCave: paint('plaster', PAL.mossCave),
    parchment: paint('plaster', PAL.parchment),
    hearthEmber: PAL.hearthEmber,
    lampGold: PAL.lampGold,
    runeCyan: PAL.runeCyan,
  };
}

function addDwarvenBronzeWindow(g, paneRecords, mats, { face, plane, centerU, y0, halfW, height }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const outDir = (face === 'front' || face === 'right') ? 1 : -1;

  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(plane - 3, plane + outDir * 2);
    const zMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 2, mats.graniteTrim, 'ashlar');
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 3, plane + outDir * 2, mats.bronzeDark, 'metal');
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y1, plane + outDir, mats.graniteDeep, 'ashlar');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y1, plane + outDir, mats.graniteDeep, 'ashlar');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, mats.brassBright, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, mats.brassBright, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(centerU + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(plane + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.glassTint,
      opacity: 0.48,
    }));
  } else {
    const xMin = Math.min(plane - 3, plane + outDir * 2);
    const xMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 2, y0 - 1, centerU + halfW + 2, mats.graniteTrim, 'ashlar');
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 2, y1 + 3, centerU + halfW + 2, mats.bronzeDark, 'metal');
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir, y1, centerU - halfW, mats.graniteDeep, 'ashlar');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir, y1, centerU + halfW + 1, mats.graniteDeep, 'ashlar');
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, mats.brassBright, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, mats.brassBright, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassTint,
      opacity: 0.48,
    }));
  }
}

function buildWardObeliskMonolith(g, cx, cz, mats) {
  // Massive monolithic granite base solidly integrated into front terrace plinth down to Y = 0
  g.box(cx - 5, 0, cz - 5, cx + 5, 8, cz + 5, mats.graniteDeep, 'ashlar');
  g.box(cx - 4, 9, cz - 4, cx + 4, 18, cz + 4, mats.graniteMid, 'ashlar');
  g.box(cx - 5, 17, cz - 5, cx + 5, 19, cz + 5, mats.bronzeDark, 'metal');
  // Stepped obelisk shaft (Y = 20..52)
  g.box(cx - 3, 20, cz - 3, cx + 3, 32, cz + 3, mats.graniteLight, 'ashlar');
  g.box(cx - 4, 31, cz - 4, cx + 4, 33, cz + 4, mats.brassBright, 'metal');
  // Caged 3x6x3 emissive_rune ward crystal chamber (Y = 34..42)
  g.box(cx - 3, 34, cz - 3, cx - 2, 43, cz - 2, mats.bronzeDark, 'metal');
  g.box(cx + 2, 34, cz - 3, cx + 3, 43, cz - 2, mats.bronzeDark, 'metal');
  g.box(cx - 3, 34, cz + 2, cx - 2, 43, cz + 3, mats.bronzeDark, 'metal');
  g.box(cx + 2, 34, cz + 2, cx + 3, 43, cz + 3, mats.bronzeDark, 'metal');
  g.box(cx - 1, 34, cz - 1, cx + 1, 42, cz + 1, mats.runeCyan, 'emissive_rune');
  // Upper bronze cap & stepped pyramidion spire (Y = 43..62)
  g.box(cx - 4, 43, cz - 4, cx + 4, 45, cz + 4, mats.brassBright, 'metal');
  g.box(cx - 3, 46, cz - 3, cx + 3, 52, cz + 3, mats.graniteMid, 'ashlar');
  g.box(cx - 2, 53, cz - 2, cx + 2, 57, cz + 2, mats.graniteTrim, 'ashlar');
  g.box(cx - 1, 58, cz - 1, cx + 1, 62, cz + 1, mats.brassBright, 'metal');
  // Front banner mounting bar solidly embedded into monolith at Y = 29
  g.box(cx - 3, 29, cz + 2, cx + 3, 30, cz + 5, mats.ironDark, 'metal');
}

function buildDwarvenLodgeGrid(paneRecords) {
  const fg = new VoxelCraftGrid(FINE_W, FINE_H, FINE_D, { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED MONOLITHIC GRANITE TERRACE PLINTH & ENTRY STEPS (minY = 0)
  // ---------------------------------------------------------------------------
  g.box(WALL_X0 - 4, 0, WALL_Z0 - 2, WALL_X1 + 4, FLOOR1, WALL_Z1 + 17, mats.graniteDeep, 'ashlar');
  g.box(WALL_X0 - 4, 2, WALL_Z0 - 2, WALL_X1 + 4, 3, WALL_Z1 + 17, mats.graniteMid, 'ashlar');
  g.box(WALL_X0 - 2, FLOOR1, WALL_Z0, WALL_X1 + 2, FLOOR1, WALL_Z1 + 15, mats.graniteLight, 'ashlar');
  // Subtle damp subterranean cave moss pockets along plinth base
  g.box(WALL_X0 - 4, 0, 26, WALL_X0 - 3, 3, 42, mats.mossCave, 'plaster');
  g.box(WALL_X1 + 3, 0, 68, WALL_X1 + 4, 3, 84, mats.mossCave, 'plaster');

  // Front +Z wide beveled granite entry steps descending to Y = 0 (Z = 104..115, touching ENV_Z1=115)
  g.box(56, 0, 104, 91, 4, 106, mats.graniteTrim, 'ashlar');
  g.box(56, 0, 107, 91, 3, 109, mats.graniteLight, 'ashlar');
  g.box(56, 0, 110, 91, 2, 112, mats.graniteTrim, 'ashlar');
  g.box(56, 0, 113, 91, 1, ENV_Z1, mats.graniteMid, 'ashlar');
  // Stepped bronze-capped cheek walls flanking stairs
  g.box(54, 0, 97, 55, 7, 113, mats.graniteDeep, 'ashlar');
  g.box(92, 0, 97, 93, 7, 113, mats.graniteDeep, 'ashlar');

  // West & East stepped granite buttresses grounded down to Y = 0 (touching ENV_X0=12 & ENV_X1=135)
  for (const bz of [24, 57, 90]) {
    g.box(ENV_X0, 0, bz - 3, WALL_X0 - 1, 22, bz + 3, mats.graniteDeep, 'ashlar');
    g.box(ENV_X0 + 3, 23, bz - 3, WALL_X0 - 1, 46, bz + 3, mats.graniteMid, 'ashlar');
    g.box(ENV_X0 + 5, 47, bz - 2, WALL_X0 - 1, PLATE - 2, bz + 2, mats.graniteLight, 'ashlar');
    g.box(ENV_X0, 22, bz - 3, ENV_X0 + 3, 23, bz + 3, mats.brassBright, 'metal');

    g.box(WALL_X1 + 1, 0, bz - 3, ENV_X1, 22, bz + 3, mats.graniteDeep, 'ashlar');
    g.box(WALL_X1 + 1, 23, bz - 3, ENV_X1 - 3, 46, bz + 3, mats.graniteMid, 'ashlar');
    g.box(WALL_X1 + 1, 47, bz - 2, ENV_X1 - 5, PLATE - 2, bz + 2, mats.graniteLight, 'ashlar');
    g.box(ENV_X1 - 3, 22, bz - 3, ENV_X1, 23, bz + 3, mats.brassBright, 'metal');
  }

  // Rear -Z granite buttresses touching ENV_Z0 = 12 & Rear Service Steps
  for (const bx of [26, 54, 93, 121]) {
    g.box(bx - 3, 0, ENV_Z0, bx + 3, 22, WALL_Z0 - 1, mats.graniteDeep, 'ashlar');
    g.box(bx - 2, 23, ENV_Z0 + 2, bx + 2, 48, WALL_Z0 - 1, mats.graniteMid, 'ashlar');
    g.box(bx - 3, 22, ENV_Z0, bx + 3, 23, ENV_Z0 + 2, mats.brassBright, 'metal');
  }
  g.box(65, 0, 14, 82, 4, 17, mats.graniteLight, 'ashlar');
  g.box(65, 0, ENV_Z0, 82, 2, 13, mats.graniteMid, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. MAIN DWARVEN GRANITE ASHLAR SHELL & BRONZE RUNIC STRINGCOURSES
  // ---------------------------------------------------------------------------
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z0 + 3, mats.graniteMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z1 - 3, WALL_X1, PLATE, WALL_Z1, mats.graniteMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X0 + 3, PLATE, WALL_Z1, mats.graniteMid, 'ashlar');
  g.box(WALL_X1 - 3, FLOOR1 + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z1, mats.graniteMid, 'ashlar');

  // Geometric bronze & dressed-granite stringcourses on all 4 facades
  for (const [by, col, mat] of [
    [16, mats.graniteDeep, 'ashlar'],
    [18, mats.bronzeDark, 'metal'],
    [42, mats.graniteTrim, 'ashlar'],
    [44, mats.brassBright, 'metal'],
    [PLATE - 3, mats.bronzeDark, 'metal'],
    [PLATE, mats.graniteTrim, 'ashlar'],
  ]) {
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + 1, WALL_Z0 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z1 - 1, WALL_X1 + 1, by + 1, WALL_Z1 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X0 + 1, by + 1, WALL_Z1 + 1, col, mat);
    g.box(WALL_X1 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + 1, WALL_Z1 + 1, col, mat);
  }

  // Heavy geometric stone corner piers & front portal buttress pilasters
  for (const px of [WALL_X0 + 2, 56, 91, WALL_X1 - 2]) {
    g.box(px - 2, FLOOR1 + 1, WALL_Z1 - 3, px + 2, PLATE, WALL_Z1 + 2, mats.graniteDeep, 'ashlar');
    g.box(px - 2, 42, WALL_Z1 - 2, px + 2, 45, WALL_Z1 + 3, mats.brassBright, 'metal');
    g.box(px - 2, PLATE - 6, WALL_Z1 + 2, px + 2, PLATE - 1, WALL_Z1 + 4, mats.bronzeDark, 'metal');
  }

  // ---------------------------------------------------------------------------
  // 3. +Z MONUMENTAL CHAMFERED DWARVEN PORTAL, RUNE LINTEL & -Z VAULT DOORWAY
  // ---------------------------------------------------------------------------
  // Carve wide passable +Z beveled-trapezoid portal (X = 60..87, Y = FLOOR1+1..FLOOR1+33, zero glass)
  for (let dy = 0; dy <= 33; dy += 1) {
    const inset = dy > 24 ? Math.floor((dy - 24) * 0.65) : 0;
    g.clearBox(60 + inset, FLOOR1 + 1 + dy, WALL_Z1 - 4, 87 - inset, FLOOR1 + 1 + dy, WALL_Z1 + 4);
  }
  // Stepped granite & brass chamfered arch trim
  g.box(57, FLOOR1 + 1, WALL_Z1 - 1, 59, FLOOR1 + 36, WALL_Z1 + 3, mats.graniteTrim, 'ashlar');
  g.box(88, FLOOR1 + 1, WALL_Z1 - 1, 90, FLOOR1 + 36, WALL_Z1 + 3, mats.graniteTrim, 'ashlar');
  g.box(56, FLOOR1 + 34, WALL_Z1 - 1, 91, FLOOR1 + 41, WALL_Z1 + 4, mats.graniteDeep, 'ashlar');
  g.box(58, FLOOR1 + 35, WALL_Z1 + 3, 89, FLOOR1 + 36, WALL_Z1 + 4, mats.brassBright, 'metal');
  g.box(58, FLOOR1 + 40, WALL_Z1 + 3, 89, FLOOR1 + 41, WALL_Z1 + 4, mats.brassBright, 'metal');
  // Glowing Cyan Runic Ward Lintel Frieze above +Z portal (`emissive_rune` 12x3x2!)
  g.box(68, FLOOR1 + 37, WALL_Z1 + 3, 79, FLOOR1 + 39, WALL_Z1 + 4, mats.runeCyan, 'emissive_rune');
  // Twin Brass Mining Lanterns flanking +Z portal (`emissive_glow` 2x3x2)
  for (const lx of [58, 89]) {
    g.box(lx - 1, 24, WALL_Z1 + 3, lx + 1, 25, WALL_Z1 + 6, mats.bronzeDark, 'metal');
    g.box(lx - 1, 26, WALL_Z1 + 4, lx + 1, 28, WALL_Z1 + 6, mats.lampGold, 'emissive_glow');
    g.box(lx - 1, 29, WALL_Z1 + 3, lx + 1, 30, WALL_Z1 + 6, mats.bronzeDark, 'metal');
  }

  // Carve rear -Z vault-service doorway (X = 67..81, Y = FLOOR1+1..FLOOR1+26)
  g.clearBox(67, FLOOR1 + 1, WALL_Z0 - 2, 81, FLOOR1 + 26, WALL_Z0 + 5);
  g.box(65, FLOOR1 + 1, WALL_Z0 - 1, 66, FLOOR1 + 28, WALL_Z0 + 2, mats.graniteTrim, 'ashlar');
  g.box(82, FLOOR1 + 1, WALL_Z0 - 1, 83, FLOOR1 + 28, WALL_Z0 + 2, mats.graniteTrim, 'ashlar');
  g.box(64, FLOOR1 + 27, WALL_Z0 - 2, 84, FLOOR1 + 30, WALL_Z0 + 2, mats.bronzeDark, 'metal');

  // ---------------------------------------------------------------------------
  // 4. TWIN MONUMENTAL FLANKING RUNIC WARD OBELISK MONOLITHS (+Z TERRACE)
  // ---------------------------------------------------------------------------
  buildWardObeliskMonolith(g, 36, 106, mats);
  buildWardObeliskMonolith(g, 111, 106, mats);

  // ---------------------------------------------------------------------------
  // 5. RECESSED BRONZE-MULLIONED GLAZED WINDOWS (10 glassPanes)
  // ---------------------------------------------------------------------------
  for (const wx of [39, 108]) {
    addDwarvenBronzeWindow(g, paneRecords, mats, {
      face: 'front',
      plane: WALL_Z1,
      centerU: wx,
      y0: 23,
      halfW: 5,
      height: 14,
    });
    addDwarvenBronzeWindow(g, paneRecords, mats, {
      face: 'front',
      plane: WALL_Z1,
      centerU: wx,
      y0: 47,
      halfW: 5,
      height: 10,
    });
    addDwarvenBronzeWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wx,
      y0: 23,
      halfW: 5,
      height: 14,
    });
  }
  for (const wz of [38, 76]) {
    addDwarvenBronzeWindow(g, paneRecords, mats, {
      face: 'left',
      plane: WALL_X0,
      centerU: wz,
      y0: 23,
      halfW: 5,
      height: 14,
    });
    addDwarvenBronzeWindow(g, paneRecords, mats, {
      face: 'right',
      plane: WALL_X1,
      centerU: wz,
      y0: 23,
      halfW: 5,
      height: 14,
    });
  }

  // ---------------------------------------------------------------------------
  // 6. DWARVEN CROW-STEPPED GABLES, SLATE-AND-BRONZE PITCHED ROOF & CHIMNEY
  // ---------------------------------------------------------------------------
  const roofBaseY = PLATE + 1; // 65
  const roofHalfSpan = 42; // Z = 15..99
  const roofSteps = 18; // 18 x 2v = 36v -> Y = 65..100
  for (let s = 0; s < roofSteps; s += 1) {
    const gy0 = roofBaseY + s * 2;
    const gy1 = gy0 + 1;
    const span = Math.max(4, roofHalfSpan - Math.round(s * 2.1));
    const zMin = Math.max(ENV_Z0 + 1, LODGE_MID_Z - span);
    const zMax = Math.min(WALL_Z1 + 4, LODGE_MID_Z + span);
    const isBronzeRib = s % 4 === 0;
    const roofCol = s >= roofSteps - 2 ? mats.bronzeDark : (isBronzeRib ? mats.slateDark : mats.slateMid);
    g.box(WALL_X0 - 2, gy0, zMin, WALL_X1 + 2, gy1, zMax, roofCol, isBronzeRib ? 'metal' : 'tile');
    if (span > 8 && s < roofSteps - 3) {
      g.clearBox(WALL_X0 + 4, gy0, zMin + 4, WALL_X1 - 4, gy1, zMax - 4);
    }
    // Iconic Dwarven Crow-Stepped Granite Gables rising 4v above the slate roof on West & East ends
    const stepQuant = Math.floor(s / 3) * 3;
    const gableSpan = Math.max(6, roofHalfSpan - Math.round(stepQuant * 2.1));
    const gz0 = Math.max(ENV_Z0 + 2, LODGE_MID_Z - gableSpan);
    const gz1 = Math.min(WALL_Z1 + 3, LODGE_MID_Z + gableSpan);
    g.box(WALL_X0 - 3, gy0, gz0, WALL_X0 + 3, gy1 + 3, gz1, mats.graniteMid, 'ashlar');
    g.box(WALL_X1 - 3, gy0, gz0, WALL_X1 + 3, gy1 + 3, gz1, mats.graniteMid, 'ashlar');
    if (s % 3 === 0) {
      g.box(WALL_X0 - 4, gy1 + 3, gz0, WALL_X0 + 3, gy1 + 4, gz1, mats.brassBright, 'metal');
      g.box(WALL_X1 - 3, gy1 + 3, gz0, WALL_X1 + 4, gy1 + 4, gz1, mats.brassBright, 'metal');
    }
  }
  // Heavy bronze-and-granite central roof ridge beam & twin anvil finials (Y = 100..108)
  g.box(WALL_X0 - 3, 100, LODGE_MID_Z - 3, WALL_X1 + 3, 104, LODGE_MID_Z + 3, mats.bronzeDark, 'metal');
  g.box(WALL_X0 - 2, 105, LODGE_MID_Z - 1, WALL_X1 + 2, 106, LODGE_MID_Z + 1, mats.brassBright, 'metal');
  for (const fx of [WALL_X0, CX, WALL_X1]) {
    g.box(fx - 2, 104, LODGE_MID_Z - 2, fx + 2, 110, LODGE_MID_Z + 2, mats.brassBright, 'metal');
  }

  // Rear-West Forged-Bronze & Granite Hearth Chimney (X = 36..48, Z = 13..25, Y = 0..124)
  g.box(36, 0, 13, 48, 64, 25, mats.graniteDeep, 'ashlar');
  g.box(37, 65, 14, 47, 120, 24, mats.graniteMid, 'ashlar');
  for (const cy of [78, 96, 114, 120]) {
    g.box(36, cy, 13, 48, cy + 2, 25, cy === 120 ? mats.brassBright : mats.bronzeDark, 'metal');
  }
  g.clearBox(40, 96, 17, 44, 124, 21); // hollow open flue at top

  // ---------------------------------------------------------------------------
  // 7. INTERIOR: RUNIC WARD DAIS, BRONZE HEARTH, SACRED SPRING BASIN & ARCHIVE
  // ---------------------------------------------------------------------------
  // Central Octagonal Runic Ward Stone Dais (X = 68..80, Z = 51..63, Y = FLOOR1+1..16)
  g.box(68, FLOOR1 + 1, 51, 80, FLOOR1 + 3, 63, mats.graniteDeep, 'ashlar');
  g.box(70, FLOOR1 + 4, 53, 78, FLOOR1 + 5, 61, mats.graniteTrim, 'ashlar');
  // Flush 4x2x4 emissive_rune ward crystal inlay + central bronze resonator spindle (Y = 10..16)
  g.box(72, FLOOR1 + 5, 55, 76, FLOOR1 + 6, 59, mats.runeCyan, 'emissive_rune');
  g.box(73, FLOOR1 + 7, 56, 75, 16, 58, mats.bronzeDark, 'metal');

  // Rear-West Forged-Bronze Hearth & Cooking Station (X = 34..50, Z = 22..32)
  g.box(34, FLOOR1 + 1, 22, 50, FLOOR1 + 20, 32, mats.graniteDeep, 'ashlar');
  g.box(33, FLOOR1 + 18, 22, 51, FLOOR1 + 20, 33, mats.bronzeDark, 'metal');
  g.clearBox(38, FLOOR1 + 2, 25, 46, FLOOR1 + 13, 33);
  // Blazing 4x4x3 emissive_glow hearth ember core
  g.box(40, FLOOR1 + 2, 26, 44, FLOOR1 + 5, 29, mats.hearthEmber, 'emissive_glow');
  g.box(41, FLOOR1 + 5, 27, 43, FLOOR1 + 7, 28, mats.lampGold, 'emissive_glow');

  // Interior East Subterranean Sacred Spring Stone Basin (DRY cavity for waterLayout v2!)
  g.box(BASIN.x0 - 2, FLOOR1 + 1, BASIN.z0 - 2, BASIN.x1 + 2, BASIN.rimVox, BASIN.z1 + 2, mats.graniteDeep, 'ashlar');
  g.box(BASIN.x0 - 2, BASIN.rimVox, BASIN.z0 - 2, BASIN.x1 + 2, BASIN.rimVox, BASIN.z1 + 2, mats.brassBright, 'metal');
  g.clearBox(BASIN.x0, BASIN.bottomVox + 1, BASIN.z0, BASIN.x1, BASIN.rimVox, BASIN.z1);
  g.box(BASIN.x0, FLOOR1 + 1, BASIN.z0, BASIN.x1, BASIN.bottomVox, BASIN.z1, mats.slateDark, 'tile');
  // Carved bronze dwarven spring spout built into East wall (X = 117..122, Z = 56..60)
  g.box(118, FLOOR1 + 1, 56, WALL_X1 - 3, 19, 60, mats.graniteTrim, 'ashlar');
  g.box(116, 15, 57, 120, 17, 59, mats.brassBright, 'metal');

  // Rear-East Rune-Master's Journal Archive Desk & Tablet Shelves (X = 96..118, Z = 24..34)
  g.box(96, FLOOR1 + 1, 24, 118, FLOOR1 + 8, 33, mats.oakDark, 'timber');
  g.box(98, FLOOR1 + 9, 26, 105, FLOOR1 + 10, 31, mats.parchment, 'plaster'); // inspection journal
  g.box(109, FLOOR1 + 9, 26, 115, FLOOR1 + 11, 31, mats.brassBright, 'metal'); // tuning tools

  // West Wall Dwarven Miner Bunk & Iron-Bound Tool Chests (X = 27..38, Z = 64..86)
  g.box(27, FLOOR1 + 1, 64, 37, FLOOR1 + 6, 84, mats.oakMid, 'timber');
  g.box(28, FLOOR1 + 7, 66, 36, FLOOR1 + 8, 82, mats.parchment, 'plaster');

  // ---------------------------------------------------------------------------
  // 8. EXTERIOR VENT GEAR MOUNT, BANNER CROSSBARS & GUILD SIGN BRACKET
  // ---------------------------------------------------------------------------
  // East wall bronze axle mount for MINE_VENT_GEAR (X = 125..128, Y = 46..50, Z = 55..59)
  g.box(WALL_X1, 46, LODGE_MID_Z - 2, WALL_X1 + 2, 50, LODGE_MID_Z + 2, mats.bronzeDark, 'metal');

  // Front & Rear banner iron crossbars
  for (const bx of [56, 91]) {
    g.box(bx - 3, 50, WALL_Z1 + 1, bx + 3, 51, WALL_Z1 + 3, mats.ironDark, 'metal');
  }
  for (const bx of [54, 93]) {
    g.box(bx - 3, 48, WALL_Z0 - 3, bx + 3, 49, WALL_Z0 - 1, mats.ironDark, 'metal');
  }

  // Hanging Copperanvil Guild Sign Bracket on +Z West Portal Pier (X = 54..56, Y = 36..38, Z = 97..102)
  g.box(54, 36, WALL_Z1 + 1, 56, 38, SIGN_GZ + 1, mats.bronzeDark, 'metal');
  g.box(54, 33, WALL_Z1 + 1, 56, 35, WALL_Z1 + 3, mats.brassBright, 'metal');

  // ---------------------------------------------------------------------------
  // 9. NATIVE 6.25CM ARCHITECTURAL RELIEF & DWARVEN MASONRY DETAILING
  // ---------------------------------------------------------------------------
  const fWallX0 = Math.round(WALL_X0 * SCALE); // 28
  const fWallX1 = Math.round((WALL_X1 + 1) * SCALE) - 1; // 160
  const fWallZ0 = Math.round(WALL_Z0 * SCALE); // 23
  const fWallZ1 = Math.round((WALL_Z1 + 1) * SCALE) - 1; // 123
  const fCX = Math.round(CX * SCALE); // 95
  const fMidZ = Math.round(LODGE_MID_Z * SCALE); // 73
  const fFloor1 = Math.round(FLOOR1 * SCALE); // 6
  const fPlate = Math.round(PLATE * SCALE); // 82

  // Front +Z facade: stepped granite corner & portal piers + runic portal voussoir arch
  const frontFrame = wallFrame(fg, 'front', fWallZ1);
  steppedPier(frontFrame, { center: fWallX0 + 4, base: fFloor1, spring: fPlate - 4, half: 3, stone: mats.graniteDeep, trim: mats.brassBright });
  steppedPier(frontFrame, { center: fWallX1 - 4, base: fFloor1, spring: fPlate - 4, half: 3, stone: mats.graniteDeep, trim: mats.brassBright });
  steppedPier(frontFrame, { center: Math.round(56 * SCALE), base: fFloor1, spring: fPlate - 4, half: 3, stone: mats.graniteMid, trim: mats.brassBright });
  steppedPier(frontFrame, { center: Math.round(91 * SCALE), base: fFloor1, spring: fPlate - 4, half: 3, stone: mats.graniteMid, trim: mats.brassBright });
  archRing(frontFrame, { center: fCX, spring: 56, radius: 14, thickness: 3, depth: 3, stone: mats.graniteTrim, joint: mats.bronzeDark, key: 'ashlar' });

  // Rear -Z facade: stepped corner piers + rear vault doorway stone arch
  const rearFrame = wallFrame(fg, 'rear', fWallZ0);
  steppedPier(rearFrame, { center: fWallX0 + 4, base: fFloor1, spring: fPlate - 4, half: 3, stone: mats.graniteDeep, trim: mats.brassBright });
  steppedPier(rearFrame, { center: fWallX1 - 4, base: fFloor1, spring: fPlate - 4, half: 3, stone: mats.graniteDeep, trim: mats.brassBright });
  archRing(rearFrame, { center: fCX, spring: 40, radius: 11, thickness: 3, depth: 3, stone: mats.graniteTrim, joint: mats.bronzeDark, key: 'ashlar' });

  // West -X facade: stepped buttress pilasters & central relief arch
  const westFrame = wallFrame(fg, 'left', fWallX0);
  steppedPier(westFrame, { center: Math.round(24 * SCALE), base: 1, spring: fPlate - 6, half: 3, stone: mats.graniteDeep, trim: mats.brassBright });
  steppedPier(westFrame, { center: Math.round(90 * SCALE), base: 1, spring: fPlate - 6, half: 3, stone: mats.graniteDeep, trim: mats.brassBright });
  archRing(westFrame, { center: fMidZ, spring: 46, radius: 9, thickness: 2, depth: 2, stone: mats.graniteTrim, joint: mats.bronzeDark, key: 'ashlar' });

  // East +X facade: stepped buttress pilasters & mine-vent hood arch
  const eastFrame = wallFrame(fg, 'right', fWallX1);
  steppedPier(eastFrame, { center: Math.round(24 * SCALE), base: 1, spring: fPlate - 6, half: 3, stone: mats.graniteDeep, trim: mats.brassBright });
  steppedPier(eastFrame, { center: Math.round(90 * SCALE), base: 1, spring: fPlate - 6, half: 3, stone: mats.graniteDeep, trim: mats.brassBright });
  archRing(eastFrame, { center: fMidZ, spring: 60, radius: 8, thickness: 2, depth: 2, stone: mats.graniteTrim, joint: mats.bronzeDark, key: 'ashlar' });

  // Fine 6.25cm dwarven bronze-and-granite eave dentil blocks along all 4 cornices
  for (let fx = fWallX0 + 2; fx <= fWallX1 - 2; fx += 7) {
    fg.box(fx, fPlate - 2, fWallZ1 + 1, fx + 2, fPlate, fWallZ1 + 2, mats.graniteTrim, 'ashlar');
    fg.box(fx, fPlate - 2, fWallZ0 - 2, fx + 2, fPlate, fWallZ0 - 1, mats.graniteTrim, 'ashlar');
  }
  for (let fz = fWallZ0 + 2; fz <= fWallZ1 - 2; fz += 7) {
    fg.box(fWallX0 - 2, fPlate - 2, fz, fWallX0 - 1, fPlate, fz + 2, mats.graniteTrim, 'ashlar');
    fg.box(fWallX1 + 1, fPlate - 2, fz, fWallX1 + 2, fPlate, fz + 2, mats.graniteTrim, 'ashlar');
  }

  // Re-ensure primary +Z chamfered portal remains 100% unobstructed
  for (let dy = 0; dy <= 33; dy += 1) {
    const inset = dy > 24 ? Math.floor((dy - 24) * 0.65) : 0;
    g.clearBox(60 + inset, FLOOR1 + 1 + dy, WALL_Z1 - 4, 87 - inset, FLOOR1 + 1 + dy, WALL_Z1 + 4);
  }

  return fg;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildVaultDoorSubGrid() {
  const fsg = new VoxelCraftGrid(Math.round(15 * SCALE), Math.round(25 * SCALE), Math.round(4 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  const oakDark = paint('timber', PAL.oakDark);
  const ironDark = paint('metal', PAL.ironDark);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassBright = paint('metal', PAL.brassBright);

  sg.box(0, 0, 1, 14, 24, 2, oakDark, 'timber');
  for (const y of [2, 11, 20]) {
    sg.box(0, y, 0, 14, y + 1, 3, bronzeDark, 'metal');
  }
  sg.box(0, 0, 0, 1, 24, 3, ironDark, 'metal');
  sg.box(13, 0, 0, 14, 24, 3, ironDark, 'metal');
  sg.box(6, 9, 0, 8, 15, 3, brassBright, 'metal');
  return fsg;
}

function buildResonatorRingSubGrid() {
  const fsg = new VoxelCraftGrid(Math.round(10 * SCALE), Math.round(8 * SCALE), Math.round(10 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassBright = paint('metal', PAL.brassBright);
  const c = 4.5;

  // Central hub
  sg.box(4, 0, 4, 5, 7, 5, bronzeDark, 'metal');
  // Outer rotating brass astrolabe ring
  for (let x = 0; x < 10; x += 1) {
    for (let z = 0; z < 10; z += 1) {
      const dx = x - c;
      const dz = z - c;
      const r = Math.sqrt(dx * dx + dz * dz);
      if (r >= 3.3 && r <= 4.7) {
        sg.box(x, 3, z, x, 4, z, brassBright, 'metal');
      }
    }
  }
  sg.box(1, 3, 4, 8, 4, 5, bronzeDark, 'metal');
  sg.box(4, 3, 1, 5, 4, 8, bronzeDark, 'metal');
  return fsg;
}

function buildVentGearSubGrid() {
  const fsg = new VoxelCraftGrid(Math.round(4 * SCALE), Math.round(12 * SCALE), Math.round(12 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  const ironDark = paint('metal', PAL.ironDark);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassBright = paint('metal', PAL.brassBright);
  const c = 5.5;

  for (let y = 0; y < 12; y += 1) {
    for (let z = 0; z < 12; z += 1) {
      const dy = y - c;
      const dz = z - c;
      const r = Math.sqrt(dy * dy + dz * dz);
      if (r <= 1.8) {
        sg.box(0, y, z, 3, y, z, ironDark, 'metal');
      } else if (r >= 3.2 && r <= 4.7) {
        sg.box(1, y, z, 2, y, z, brassBright, 'metal');
      } else if (r > 4.7 && r <= 5.9 && (Math.abs(dy) < 1.2 || Math.abs(dz) < 1.2 || Math.abs(Math.abs(dy) - Math.abs(dz)) < 1.2)) {
        sg.box(1, y, z, 2, y, z, bronzeDark, 'metal');
      } else if (r < 3.2 && (Math.abs(dy) < 1.0 || Math.abs(dz) < 1.0)) {
        sg.box(1, y, z, 2, y, z, ironDark, 'metal');
      }
    }
  }
  return fsg;
}

function buildGuildSignSubGrid() {
  const fsg = new VoxelCraftGrid(Math.round(10 * SCALE), Math.round(11 * SCALE), Math.round(4 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const brassBright = paint('metal', PAL.brassBright);
  const bannerSlate = paint('tile', PAL.bannerSlate);

  sg.box(2, 9, 1, 3, 10, 2, bronzeDark, 'metal');
  sg.box(6, 9, 1, 7, 10, 2, bronzeDark, 'metal');
  sg.box(1, 0, 1, 8, 8, 2, bronzeDark, 'metal');
  sg.box(2, 1, 1, 7, 7, 2, bannerSlate, 'tile');
  sg.box(3, 2, 1, 6, 3, 2, brassBright, 'metal');
  sg.box(4, 4, 1, 5, 6, 2, brassBright, 'metal');
  return fsg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.54, metalness: 0.52, groundOffsetY: 0, lodLevel }
  );
  const buffers = subHandle.object3D?.buffers ?? [];
  for (const buf of buffers) {
    buf.materialKey = nodeName;
    buf.name = nodeName;
  }
  const [px, py, pz] = worldPos;
  const childGroup = {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name: nodeName,
    position: new Vector3(px, py, pz),
    pivot: Object.freeze([...pivotLocal]),
    rotation: new Euler(0, 0, 0),
    quaternion: new Quaternion(0, 0, 0, 1),
    scale: new Vector3(1, 1, 1),
    buffers,
    children: [],
    userData: Object.freeze({
      kineticNode: nodeName,
      localVoxelBounds: Object.freeze([subGrid.dimX, subGrid.dimY, subGrid.dimZ]),
    }),
  };
  if (!Array.isArray(handle.object3D.children)) {
    handle.object3D.children = [];
  }
  handle.object3D.children.push(childGroup);
}

// =============================================================================
// EXPORTED LAZY BUILD ENTRYPOINT
// =============================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "dwarven_spring_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 599,
    spillRimY: 1.04,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "dwarven_spring_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.84,
          y: 1.04,
          z: -0.44,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.416,
      }),
      Object.freeze({
        id: "dwarven_spring_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.84,
          y: 1.19,
          z: -0.81,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "dwarven_spring_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.84,
      y: 1.29,
      z: -0.44,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const lodLevel = effectiveCtx.lodLevel;
  const paneRecords = [];
  const g = buildDwarvenLodgeGrid(paneRecords);

  const doorGrid = buildVaultDoorSubGrid();
  const resonatorGrid = buildResonatorRingSubGrid();
  const ventGearGrid = buildVentGearSubGrid();
  const signGrid = buildGuildSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(doorGrid, DOOR_NODE);
  ctx?.inspectGrid?.(resonatorGrid, RESONATOR_NODE);
  ctx?.inspectGrid?.(ventGearGrid, VENT_GEAR_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(56), toLocalY(40), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.64, 1.60]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(91), toLocalY(40), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.64, 1.60]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(36), toLocalY(21), toLocalZ(111.2)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerSlate,
      amplitude: 0.08,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(111), toLocalY(21), toLocalZ(111.2)]),
      size: Object.freeze([0.56, 1.28]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerSlate,
      amplitude: 0.08,
      phase: 2.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(54), toLocalY(39), toLocalZ(WALL_Z0 - 3.2)]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 2.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(93), toLocalY(39), toLocalZ(WALL_Z0 - 3.2)]),
      size: Object.freeze([0.64, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 3.4,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.30,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes: Object.freeze(paneRecords),
    clothParts,
    kineticParts,
  });

  // Attach 4 separable kinetic submeshes (local pivot centered, ZERO double offset)
  attachKineticChild(
    handle,
    DOOR_NODE,
    doorGrid,
    [toLocalX(DOOR_GX + 7.5), toLocalY(DOOR_GY), toLocalZ(DOOR_GZ)],
    [toLocalX(DOOR_GX), toLocalY(DOOR_GY), toLocalZ(DOOR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    RESONATOR_NODE,
    resonatorGrid,
    [toLocalX(RESONATOR_GX), toLocalY(RESONATOR_GY), toLocalZ(RESONATOR_GZ)],
    [toLocalX(RESONATOR_GX), toLocalY(RESONATOR_GY), toLocalZ(RESONATOR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    VENT_GEAR_NODE,
    ventGearGrid,
    [toLocalX(VENT_GEAR_GX), toLocalY(VENT_GEAR_GY), toLocalZ(VENT_GEAR_GZ)],
    [toLocalX(VENT_GEAR_GX), toLocalY(VENT_GEAR_GY + 6), toLocalZ(VENT_GEAR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SIGN_NODE,
    signGrid,
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY), toLocalZ(SIGN_GZ)],
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)],
    lodLevel
  );

  return handle;
}

export default build;

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,9.875,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3.35,"floorY":0,"ceiling":8.3937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
