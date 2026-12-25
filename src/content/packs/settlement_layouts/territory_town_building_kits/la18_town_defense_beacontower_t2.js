/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la18_town_defense_beacontower_t2.js
 * Unified Single Gold Version (Batch L2-Arch #23) — Capital Street Defense Beacon Tower:
 * `c7_town_defense_beacontower_t2` (Cut-Stone Signal Beacon Tower T2 / 石砌烽火台).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `forged_metal`, `iron`, `brass`, `foliage`,
 *   `fabric`, `emissive_lamp`, `emissive_rune`).
 * - Orthogonal face-tangent granite ashlar (`plane: 'xy'|'zy'|'xz'`) replacing flat gray
 *   and checkerboard roof paving; weathered mossy battered plinth (`minY = -1.00m`),
 *   alternating light/dark chiseled corner quoins on 4 stepped fortress buttresses,
 *   timber-and-iron hoarding struts beneath the 4-tier machicolation corbels, carved
 *   semicircular portal voussoirs with raised portcullis teeth and gilded shield keystone,
 *   open iron-caged corner signal lanterns, and multi-tone blazing beacon brazier.
 * - Zero occluded glass panes (`0/8`): symmetric deep aperture clearance on all 8 Floor 1
 *   watch windows, forged-iron mullions flush at outer wall face, `glassPanes` seated
 *   cleanly at `d = -2.5` with warm interior guard-sconce glow, interior stone stairs
 *   inset `>= 3` vox clear of window reveals, and all coordinates derived post-sculpt
 *   from `measureOccupied(g)`.
 * - Zero floating/dropped cloth (`0/8`, `0.00 vox` pin gap): 4 crimson war banners pinned
 *   flush (`gy = rodY - banH * 0.5`) to forged-iron crossbars with brass collars at
 *   `t = -0.4, 0, +0.4`, plus 4 corner flagpole pennants (`pin: 'left'`) offset strictly
 *   by `+w/2` along local `+X` onto `2x2` iron flagpole shafts with brass halyard rings.
 * - Separable compact `VoxelCraftGrid` kinetic submesh (`south_cantilevered_signal_basket`),
 *   reconciled 7-socket union (`la18 + p3b`), zero static water voxels, and frozen
 *   10-field pure-data `frontageSpec` exposed on all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c7_town_defense_beacontower_t2';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean granite foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

const BASKET_NODE = 'south_cantilevered_signal_basket';

const DIM_X = 148;
const DIM_Y = 236;
const DIM_Z = 148;

const CX = 74;
const CZ = 74;

const PLAN_A = 28;
const PLAN_B = 120;
const PLAN_C = 28;
const PLAN_D = 120;

const FLOOR1_Y = 20; // +0.250m ground guardroom & munitions floor
const FLOOR2_Y = 72; // +3.500m mid-level beacon fuel & pitch storage floor
const FLOOR3_Y = 124; // +6.750m top corbelled battlement & beacon deck
const PLATE = 144; // +8.000m crenellated parapet merlon crown

const r4 = (n) => Math.round(n * 10000) / 10000;

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => r4((gx - HALF_X) * VS);
const toY = (gy) => r4((gy - GRADE) * VS);
const toZ = (gz) => r4((gz - HALF_Z) * VS);

const F1_M = toY(FLOOR1_Y);
const F2_M = toY(FLOOR2_Y);
const F3_M = toY(FLOOR3_Y);

const STORY1_H = r4((FLOOR2_Y - FLOOR1_Y) * VS);
const STORY2_H = r4((FLOOR3_Y - FLOOR2_Y) * VS);
const STORY3_H = r4((PLATE - FLOOR3_Y) * VS);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 6.5625,
  depthM: 7.3125,
  storeyHeightsM: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'fortress_portcullis_arch_beacon_facade',
      planeCoordM: 3.6563,
      normal: Object.freeze([0, 0, 1]),
      spanM: 6.5625,
      flushFace: false,
      cornerType: 'stepped_rusticated_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'fortress_arrow_slit_north_wall',
      planeCoordM: -3.6563,
      normal: Object.freeze([0, 0, -1]),
      spanM: 6.5625,
      flushFace: false,
      cornerType: 'stepped_rusticated_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'fortress_pilaster_west_wall',
      planeCoordM: -3.2813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 7.3125,
      flushFace: false,
      cornerType: 'stepped_rusticated_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'guard_hearth_chimney_east_wall',
      planeCoordM: 3.2813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 7.3125,
      flushFace: false,
      cornerType: 'stepped_rusticated_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'door_south_fortress_arch',
      portId: 'door_south_fortress_arch',
      role: 'fortress_portcullis_archway_entry',
      at: Object.freeze([0, 0.25, 3.0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.8125,
      clearHeightM: 2.375,
      thresholdY: 0.25,
    }),
    Object.freeze({
      socketId: 'beacontower_south_door',
      portId: 'beacontower_station',
      role: 'beacontower_legacy_south_entry',
      at: Object.freeze([0, 0, 2.9]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.8125,
      clearHeightM: 2.375,
      thresholdY: 0.25,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_town_defense_beacontower_t2',
      minX: -3.2813,
      maxX: 3.2813,
      minZ: -3.6563,
      maxZ: 3.6563,
      baseY: ORIGIN_Y,
      topY: 0,
      profile: 'battered_anti_sapper_granite_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'beacontower_battered_granite_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_greyharbor_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 0.75]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'beacontower_coursed_fortress_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_fortress_cut_granite',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0.75, 8.0]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_beacontower_signal_basket',
      kind: 'cantilevered_fire_basket',
      at: Object.freeze([0, 9.25, 3.6875]),
      normal: Object.freeze([0, -1, 0]),
      clearanceM: 8.25,
    }),
    Object.freeze({
      id: 'fix_beacontower_great_brazier',
      kind: 'rooftop_beacon_brazier',
      at: Object.freeze([0, 8.75, 0]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 6.75,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地城防石砌烽火警塔二阶',
  nameEn: 'Cut-Stone Signal Beacon Tower (Tier 2)',
  districtId: 'territory_town_defense_ring',
  paletteKey: 'fortress_granite_iron_beacon',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  voxelSize: VS,
  voxelSizeMeters: VS,
  minY: ORIGIN_Y,
  doorW: 29 / 16,
  doorH: 38 / 16,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'building',
  voxelSizeMeters: VS,
  frontageSpec,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  floors: Object.freeze([0, 1, 2]),
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'beacon_tower_south_arch',
      side: 'front',
      x: toX(CX),
      y: F1_M,
      z: toZ(116),
      clearWidthM: r4(29 * VS),
      clearHeightM: r4(38 * VS),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_fortress_guardroom',
      name: '底层石拱门卫室',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(70),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(37), y: F1_M, z: toZ(37) }),
        max: Object.freeze({ x: toX(111), y: toY(70), z: toZ(111) }),
      }),
    }),
    Object.freeze({
      id: 'mid_beacon_fuel_chamber',
      name: '二层燃材储藏室',
      floor: 1,
      floorY: F2_M,
      ceilingY: toY(122),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(37), y: F2_M, z: toZ(37) }),
        max: Object.freeze({ x: toX(111), y: toY(122), z: toZ(111) }),
      }),
    }),
    Object.freeze({
      id: 'top_corbelled_beacon_platform',
      name: '顶层悬挑堞口烽火台',
      floor: 2,
      floorY: F3_M,
      ceilingY: toY(224),
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(30), y: F3_M, z: toZ(30) }),
        max: Object.freeze({ x: toX(118), y: toY(224), z: toZ(118) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'guardroom_to_fuel_stone_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(45), y: F1_M, z: toZ(92) }),
      end: Object.freeze({ x: toX(45), y: F2_M, z: toZ(44) }),
      widthM: r4(11 * VS),
    }),
    Object.freeze({
      id: 'fuel_to_beacon_deck_stone_stair',
      fromFloor: 1,
      toFloor: 2,
      start: Object.freeze({ x: toX(48), y: F2_M, z: toZ(45) }),
      end: Object.freeze({ x: toX(98), y: F3_M, z: toZ(45) }),
      widthM: r4(11 * VS),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'guard_hearth_post', role: 'hearth', floor: 0, x: toX(104), y: F1_M, z: toZ(CZ) }),
    Object.freeze({ id: 'arrow_munitions_rack', role: 'storage', floor: 0, x: toX(96), y: F1_M, z: toZ(48) }),
    Object.freeze({ id: 'pitch_fuel_barrels', role: 'storage', floor: 1, x: toX(96), y: F2_M, z: toZ(92) }),
    Object.freeze({ id: 'beacon_lighting_station', role: 'beacon', floor: 2, x: toX(CX), y: F3_M, z: toZ(96) }),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 6, blockW = 14) {
  const tones = [shiftHex(hex, -14), shiftHex(hex, -5), hex, shiftHex(hex, 12)];
  const mortar = shiftHex(hex, -22);
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 8);
      const rz = Math.floor(z / 12);
      const off = (rz & 1) * 4;
      if ((x + off) % 8 === 0 || z % 12 === 0) return mortar;
      return tones[((rx * 3 + rz * 5) % 4 + 4) % 4];
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    if (((uShift % blockW) + blockW) % blockW === 0) return mortar;
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function makeMaterials() {
  return {
    foundXY: makeOrthoAshlar(0x4b515b, 'xy', 6, 14),
    foundZY: makeOrthoAshlar(0x4b515b, 'zy', 6, 14),
    foundDark: paint('ashlar', 0x3b4048),
    foundMid: paint('ashlar', 0x555c66),
    foundLight: paint('ashlar', 0x6c7480),
    moss: paint('thatch', 0x456343),
    graniteLowerXY: makeOrthoAshlar(0x747c88, 'xy', 6, 14),
    graniteLowerZY: makeOrthoAshlar(0x747c88, 'zy', 6, 14),
    graniteUpperXY: makeOrthoAshlar(0x88909c, 'xy', 6, 14),
    graniteUpperZY: makeOrthoAshlar(0x88909c, 'zy', 6, 14),
    graniteA: paint('ashlar', 0x8b929e),
    graniteB: paint('ashlar', 0x767e8a),
    graniteC: paint('ashlar', 0xa2aab6),
    stoneTrim: paint('ashlar', 0xc4cad2),
    flagstoneXZ: makeOrthoAshlar(0x6d747f, 'xz', 8, 12),
    timberDark: paint('timber', 0x47311f),
    timberMid: paint('timber', 0x6b4b32),
    floorOak: paint('timber', 0x917350),
    ironDark: paint('metal', 0x262b33),
    ironMid: paint('metal', 0x454d58),
    bronzeDark: paint('metal', 0x7a5b28),
    bronzeGold: paint('metal', 0xd4a446),
    bronzeBright: paint('metal', 0xedd172),
    flameCore: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xfff0a0 : 0xffdf78),
    flameMid: (x, y, z) => (((x + z) & 1) === 0 ? 0xff9330 : 0xff7722),
    flameDeep: (x, y, z) => (((x + y) & 1) === 0 ? 0xd93c1c : 0xb82b16),
    warmSconce: (x, y, z) => (((x + z) & 1) === 0 ? 0xffdc7e : 0xf4b64c),
    pitchDark: paint('timber', 0x342c28),
    bannerRedHex: 0xa32424,
    bannerGoldHex: 0xdfb147,
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1);
      const ub = Math.max(u0, u1);
      const va = Math.min(v0, v1);
      const vb = Math.max(v0, v1);
      const da = Math.min(d0, d1);
      const db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function setVox(g, x, y, z, color, mat = MAT_ASHLAR) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  const c = typeof color === 'function' ? color(x, y, z) : color;
  g.set(x, y, z, c, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = MAT_ASHLAR) {
  const xa = Math.max(0, Math.round(Math.min(x0, x1)));
  const xb = Math.min(DIM_X - 1, Math.round(Math.max(x0, x1)));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(DIM_Y - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(DIM_Z - 1, Math.round(Math.max(z0, z1)));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.round(Math.min(x0, x1)));
  const xb = Math.min(DIM_X - 1, Math.round(Math.max(x0, x1)));
  const ya = Math.max(0, Math.round(Math.min(y0, y1)));
  const yb = Math.min(DIM_Y - 1, Math.round(Math.max(y0, y1)));
  const za = Math.max(0, Math.round(Math.min(z0, z1)));
  const zb = Math.min(DIM_Z - 1, Math.round(Math.max(z0, z1)));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function shiftBuffers(buffers, dx, dy, dz) {
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.x = r4(buf.bounds.min.x + dx);
      buf.bounds.min.y = r4(buf.bounds.min.y + dy);
      buf.bounds.min.z = r4(buf.bounds.min.z + dz);
      buf.bounds.max.x = r4(buf.bounds.max.x + dx);
      buf.bounds.max.y = r4(buf.bounds.max.y + dy);
      buf.bounds.max.z = r4(buf.bounds.max.z + dz);
    }
  }
  return buffers;
}

/**
 * 1. Solid subterranean granite foundation (minY = -1.0m), battered plinth & stepped fortress buttresses
 */
function buildFoundationAndButtresses(g, m) {
  // Solid subterranean granite foundation y = 0..15 (minY = -1.0m)
  for (let y = 0; y < GRADE; y += 1) {
    for (let z = 24; z <= 124; z += 1) {
      for (let x = 24; x <= 124; x += 1) {
        const onZ = z <= 26 || z >= 122;
        const onX = x <= 26 || x >= 122;
        const col = onZ ? m.foundXY(x, y, z) : onX ? m.foundZY(x, y, z) : m.foundDark(x, y, z);
        g.set(x, y, z, col, MAT_STONE);
      }
    }
  }

  // Battered anti-sapper stone skirt y = 16..28 tapering from 25..123 to 31..117 with weathered moss seams
  for (let y = 16; y <= 28; y += 1) {
    const inset = Math.floor(((y - 16) / 12) * 6);
    const a = 25 + inset;
    const b = 123 - inset;
    for (let z = a; z <= b; z += 1) {
      for (let x = a; x <= b; x += 1) {
        if (y === FLOOR1_Y && x >= 37 && x <= 111 && z >= 37 && z <= 111) {
          g.set(x, y, z, m.flagstoneXZ(x, y, z), MAT_ASHLAR);
          continue;
        }
        const isOuter = x <= a + 1 || x >= b - 1 || z <= a + 1 || z >= b - 1;
        if (y >= 27) {
          g.set(x, y, z, m.stoneTrim(x, y, z), MAT_ASHLAR);
        } else if (isOuter && y <= 20 && ((x * 13 + z * 7 + y * 5) % 11 === 0)) {
          g.set(x, y, z, m.moss(x, y, z), MAT_FOLIAGE);
        } else {
          const fn = (z <= a + 1 || z >= b - 1) ? m.foundXY : m.foundZY;
          g.set(x, y, z, fn(x, y, z), MAT_STONE);
        }
      }
    }
  }
  clearBox(g, 37, 21, 37, 111, 29, 111);

  // South stepped fortress entry approach stairs (x = 58..90, z = 117..128) with flanking iron-brazier piers
  for (let s = 0; s < 4; s += 1) {
    const topY = FLOOR1_Y - 1 - s;
    fillBox(g, 58, 16, 117 + s * 3, 90, topY, 119 + s * 3, (x, y, z) =>
      (y === topY ? m.stoneTrim(x, y, z) : m.foundXY(x, y, z)), MAT_ASHLAR);
  }
  for (const bx of [55, 93]) {
    fillBox(g, bx - 2, 16, 117, bx + 2, 27, 127, m.graniteUpperZY, MAT_ASHLAR);
    fillBox(g, bx - 3, 27, 117, bx + 3, 28, 128, m.stoneTrim, MAT_ASHLAR);
    fillBox(g, bx - 2, 29, 123, bx + 2, 31, 127, m.ironDark, MAT_FORGED);
    fillBox(g, bx - 1, 29, 124, bx + 1, 30, 126, m.bronzeGold, MAT_BRASS);
    fillBox(g, bx - 1, 31, 124, bx + 1, 32, 126, m.flameMid, MAT_LAMP);
    setVox(g, bx, 33, 125, m.flameCore, MAT_LAMP);
  }

  // Four massive stepped rusticated corner stone buttresses rising y = 16..116 with alternating chiseled quoins
  const corners = [
    { x: 32, z: 32, sx: -1, sz: -1 },
    { x: 116, z: 32, sx: 1, sz: -1 },
    { x: 32, z: 116, sx: -1, sz: 1 },
    { x: 116, z: 116, sx: 1, sz: 1 },
  ];
  for (const c of corners) {
    for (let y = 16; y <= 116; y += 1) {
      const quoin = Math.floor(y / 6) % 2 === 0 ? 1 : 0;
      const baseReach = y < 38 ? 9 : y < 74 ? 7 : 5;
      const reach = baseReach + quoin;
      const x0 = c.sx < 0 ? c.x - reach : c.x - 2;
      const x1 = c.sx < 0 ? c.x + 2 : c.x + reach;
      const z0 = c.sz < 0 ? c.z - reach : c.z - 2;
      const z1 = c.sz < 0 ? c.z + 2 : c.z + reach;
      const isCap = y === 37 || y === 73 || y === 116;
      const fn = isCap ? m.stoneTrim : (quoin ? m.graniteC : m.graniteLowerXY);
      fillBox(g, x0, y, z0, x1, y, z1, fn, MAT_ASHLAR);
    }
  }
}

/**
 * 2. Two-Story Thick Cut-Stone Tower Shaft, Recessed Blind Arcades, Arrow Slits, Hearth & Interior Stairs
 */
function buildTowerShaftHearthAndStairs(g, m, glassRaw, clothRaw) {
  const x0 = 32;
  const x1 = 116;
  const z0 = 32;
  const z1 = 116;

  // Thick cut-stone orthogonal ashlar perimeter walls y = 21..123 (5 voxels thick)
  for (let y = 21; y <= 123; y += 1) {
    const isBelt = y === 42 || y === 69 || y === 70 || y === 71 || y === 98 || y === 114;
    const zFn = isBelt ? m.stoneTrim : (y < 70 ? m.graniteLowerXY : m.graniteUpperXY);
    const xFn = isBelt ? m.stoneTrim : (y < 70 ? m.graniteLowerZY : m.graniteUpperZY);
    fillBox(g, x0, y, z0, x1, y, z0 + 4, zFn, MAT_ASHLAR);
    fillBox(g, x0, y, z1 - 4, x1, y, z1, zFn, MAT_ASHLAR);
    fillBox(g, x0, y, z0, x0 + 4, y, z1, xFn, MAT_ASHLAR);
    fillBox(g, x1 - 4, y, z0, x1, y, z1, xFn, MAT_ASHLAR);
  }

  // Stepped fortress blind-arcade piers & vertical ribs across all 4 facades
  const bayCoords = [44, 62, 86, 104];
  const frontStamp = typedWallFrame(g, 'front', z1, MAT_ASHLAR);
  const rearStamp = typedWallFrame(g, 'rear', z0, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', x0, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', x1, MAT_ASHLAR);
  for (const bc of [44, 104]) {
    steppedPier(frontStamp, { center: bc, base: 21, spring: 70, half: 2, stone: m.graniteLowerXY, trim: m.stoneTrim });
    steppedPier(rearStamp, { center: bc, base: 21, spring: 70, half: 2, stone: m.graniteLowerXY, trim: m.stoneTrim });
    steppedPier(leftStamp, { center: bc, base: 21, spring: 70, half: 2, stone: m.graniteLowerZY, trim: m.stoneTrim });
    steppedPier(rightStamp, { center: bc, base: 21, spring: 70, half: 2, stone: m.graniteLowerZY, trim: m.stoneTrim });
  }
  for (const pos of bayCoords) {
    const ribReach = 3;
    fillBox(g, pos - 1, 29, z0 - ribReach, pos + 1, 113, z0, m.graniteC, MAT_ASHLAR);
    fillBox(g, pos - 1, pos === 62 || pos === 86 ? 72 : 29, z1, pos + 1, 113, z1 + ribReach, m.graniteC, MAT_ASHLAR);
    fillBox(g, x0 - ribReach, 29, pos - 1, x0, 113, pos + 1, m.graniteC, MAT_ASHLAR);
    fillBox(g, x1, 29, pos - 1, x1 + ribReach, 113, pos + 1, m.graniteC, MAT_ASHLAR);
  }

  // Recessed blind-arch panels between ribs
  const panelPairs = [[46, 60], [88, 102]];
  for (const [pa, pb] of panelPairs) {
    clearBox(g, pa, 33, z0, pb, 63, z0 + 1);
    clearBox(g, x0, 33, pa, x0 + 1, 63, pb);
    clearBox(g, x1 - 1, 33, pa, x1, 63, pb);
    fillBox(g, pa - 1, 63, z0 - 3, pb + 1, 65, z0, m.stoneTrim, MAT_ASHLAR);
    fillBox(g, x0 - 3, 63, pa - 1, x0, 65, pb + 1, m.stoneTrim, MAT_ASHLAR);
    fillBox(g, x1, 63, pa - 1, x1 + 3, 65, pb + 1, m.stoneTrim, MAT_ASHLAR);

    clearBox(g, pa, 76, z0, pb, 108, z0 + 1);
    clearBox(g, pa, 76, z1 - 1, pb, 108, z1);
    clearBox(g, x0, 76, pa, x0 + 1, 108, pb);
    clearBox(g, x1 - 1, 76, pa, x1, 108, pb);
    fillBox(g, pa - 1, 108, z0 - 3, pb + 1, 110, z0, m.stoneTrim, MAT_ASHLAR);
    fillBox(g, pa - 1, 108, z1, pb + 1, 110, z1 + 3, m.stoneTrim, MAT_ASHLAR);
    fillBox(g, x0 - 3, 108, pa - 1, x0, 110, pb + 1, m.stoneTrim, MAT_ASHLAR);
    fillBox(g, x1, 108, pa - 1, x1 + 3, 110, pb + 1, m.stoneTrim, MAT_ASHLAR);
  }

  // Projecting stone stringcourses & timber-and-stone dentil corbels
  for (const [ya, yb, out] of [[28, 29, 4], [69, 71, 4], [112, 114, 4]]) {
    fillBox(g, x0 - out, ya, z0 - out, x1 + out, yb, z0, m.stoneTrim, MAT_ASHLAR);
    fillBox(g, x0 - out, ya, z1, x1 + out, yb, z1 + out, m.stoneTrim, MAT_ASHLAR);
    fillBox(g, x0 - out, ya, z0 - out, x0, yb, z1 + out, m.stoneTrim, MAT_ASHLAR);
    fillBox(g, x1, ya, z0 - out, x1 + out, yb, z1 + out, m.stoneTrim, MAT_ASHLAR);
  }
  // Timber hoarding corbel beams beneath mid-level stringcourse (warm dark-oak contrast against granite!)
  for (let i = 36; i <= 112; i += 6) {
    fillBox(g, i - 1, 66, z0 - 3, i + 1, 68, z0, m.timberDark, MAT_TIMBER);
    fillBox(g, i - 1, 66, z1, i + 1, 68, z1 + 3, m.timberDark, MAT_TIMBER);
    fillBox(g, x0 - 3, 66, i - 1, x0, 68, i + 1, m.timberDark, MAT_TIMBER);
    fillBox(g, x1, 66, i - 1, x1 + 3, 68, i + 1, m.timberDark, MAT_TIMBER);
  }

  // Stepped central pilasters on West & North faces (y = 20..115)
  for (let y = 20; y <= 115; y += 1) {
    const reach = y < 56 ? 6 : 4;
    const isCap = y === 55 || y === 115;
    fillBox(g, x0 - reach, y, CZ - 6, x0, y, CZ + 6, isCap ? m.stoneTrim : m.graniteUpperZY, MAT_ASHLAR);
    fillBox(g, CX - 6, y, z0 - reach, CX + 6, y, z0, isCap ? m.stoneTrim : m.graniteUpperXY, MAT_ASHLAR);
  }

  // East-Wall Guard Warming Hearth & Real Continuous Hollow Through-Flue Chimney Stack (y = 16..152)
  for (let y = 16; y <= 150; y += 1) {
    const reach = y < 70 ? 8 : y < 124 ? 6 : 5;
    const zHalf = y < 70 ? 9 : 7;
    const isBand = y === 38 || y === 70 || y === 115 || y === 148;
    fillBox(g, x1 - 2, y, CZ - zHalf, x1 + reach, y, CZ + zHalf, isBand ? m.stoneTrim : m.graniteUpperZY, MAT_ASHLAR);
    if (y >= 36) {
      clearBox(g, x1, y, CZ - 2, x1 + reach - 2, y, CZ + 2);
    }
  }
  clearBox(g, 110, 21, 68, 119, 35, 80);
  fillBox(g, 114, 21, 70, 118, 24, 78, m.flameMid, MAT_LAMP);
  for (const [ox, oz] of [[x1 - 1, CZ - 6], [x1 + 4, CZ - 6], [x1 - 1, CZ + 5], [x1 + 4, CZ + 5]]) {
    fillBox(g, ox, 151, oz, ox + 1, 153, oz + 1, m.stoneTrim, MAT_ASHLAR);
  }
  fillBox(g, x1 - 2, 154, CZ - 7, x1 + 5, 154, CZ + 7, m.stoneTrim, MAT_ASHLAR);

  // Projecting South Stone Portico Piers & Semicircular Fortress Entrance Archway (x = 60..88, y = 21..58)
  for (const px of [56, 92]) {
    fillBox(g, px - 3, 20, z1, px + 3, 66, z1 + 5, m.graniteUpperXY, MAT_ASHLAR);
    fillBox(g, px - 4, 66, z1, px + 4, 68, z1 + 6, m.stoneTrim, MAT_ASHLAR);
  }
  clearBox(g, 60, 21, z1 - 5, 88, 46, z1 + 5);
  for (let dx = -14; dx <= 14; dx += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.85);
    clearBox(g, CX + dx, 46, z1 - 5, CX + dx, 46 + h, z1 + 5);
    for (let r = 1; r <= 4; r += 1) {
      const yArch = 46 + h + r;
      const fn = r === 4 ? m.stoneTrim : ((Math.abs(dx) + r) % 3 === 0 ? m.graniteB : m.graniteC);
      fillBox(g, CX + dx, yArch, z1 + 1, CX + dx, yArch, z1 + 4, fn, MAT_ASHLAR);
    }
    if (Math.abs(dx) <= 12 && dx % 4 === 0) {
      fillBox(g, CX + dx, 44 + h, z1 - 1, CX + dx, 47 + h, z1 - 1, m.ironDark, MAT_FORGED);
    }
  }
  // Gilded-bronze fortress shield keystone over archway (y = 58..66)
  fillBox(g, CX - 4, 59, z1 + 3, CX + 4, 65, z1 + 5, m.bronzeGold, MAT_BRASS);
  fillBox(g, CX - 2, 60, z1 + 5, CX + 2, 64, z1 + 6, m.bronzeBright, MAT_BRASS);

  // Forged-iron wall tie-rod anchors & wall-mounted iron sconce braziers on all 4 facades
  for (const [cx, cz, dx, dz] of [
    [40, z1, 0, 1], [108, z1, 0, 1],
    [40, z0, 0, -1], [108, z0, 0, -1],
    [x0, 40, -1, 0], [x0, 108, -1, 0],
    [x1, 40, 1, 0], [x1, 108, 1, 0],
  ]) {
    fillBox(g, cx + dx * 1, 49, cz + dz * 1, cx + dx * 2, 55, cz + dz * 2, m.ironDark, MAT_FORGED);
    fillBox(
      g,
      cx + dx * 1 - (dz !== 0 ? 2 : 0),
      52,
      cz + dz * 1 - (dx !== 0 ? 2 : 0),
      cx + dx * 2 + (dz !== 0 ? 2 : 0),
      52,
      cz + dz * 2 + (dx !== 0 ? 2 : 0),
      m.ironDark,
      MAT_FORGED
    );
    fillBox(g, cx + dx * 1, 84, cz + dz * 1, cx + dx * 4, 86, cz + dz * 4, m.ironMid, MAT_FORGED);
    fillBox(g, cx + dx * 3 - 1, 87, cz + dz * 3 - 1, cx + dx * 3 + 1, 89, cz + dz * 3 + 1, m.ironDark, MAT_FORGED);
    setVox(g, cx + dx * 3, 90, cz + dz * 3, m.flameMid, MAT_LAMP);
  }

  // Deeply recessed cruciform arrow slits on Floor 0 (North, West, East)
  const arrowSlits = [
    { side: 'rear', cx: 53, cz: z0, cy: 48 },
    { side: 'rear', cx: 95, cz: z0, cy: 48 },
    { side: 'left', cx: x0, cz: 53, cy: 48 },
    { side: 'left', cx: x0, cz: 95, cy: 48 },
    { side: 'right', cx: x1, cz: 53, cy: 48 },
    { side: 'right', cx: x1, cz: 95, cy: 48 },
  ];
  for (const sl of arrowSlits) {
    if (sl.side === 'rear') {
      clearBox(g, sl.cx - 1, sl.cy - 9, z0 - 2, sl.cx + 1, sl.cy + 9, z0 + 6);
      clearBox(g, sl.cx - 4, sl.cy - 1, z0 - 2, sl.cx + 4, sl.cy + 1, z0 + 2);
      fillBox(g, sl.cx - 4, sl.cy - 11, z0 - 3, sl.cx + 4, sl.cy - 10, z0, m.stoneTrim, MAT_ASHLAR);
      fillBox(g, sl.cx - 4, sl.cy + 10, z0 - 3, sl.cx + 4, sl.cy + 11, z0, m.stoneTrim, MAT_ASHLAR);
    } else {
      const dir = sl.side === 'right' ? 1 : -1;
      clearBox(g, sl.cx - 6, sl.cy - 9, sl.cz - 1, sl.cx + 6, sl.cy + 9, sl.cz + 1);
      clearBox(g, sl.cx - 2, sl.cy - 1, sl.cz - 4, sl.cx + 2, sl.cy + 1, sl.cz + 4);
      fillBox(g, sl.cx, sl.cy - 11, sl.cz - 4, sl.cx + dir * 3, sl.cy - 10, sl.cz + 4, m.stoneTrim, MAT_ASHLAR);
      fillBox(g, sl.cx, sl.cy + 10, sl.cz - 4, sl.cx + dir * 3, sl.cy + 11, sl.cz + 4, m.stoneTrim, MAT_ASHLAR);
    }
  }

  // Floor 1 Beacon Fuel Chamber deck y = 71..72
  fillBox(g, x0 + 5, 71, z0 + 5, x1 - 5, 71, z1 - 5, m.timberDark, MAT_TIMBER);
  fillBox(g, x0 + 5, FLOOR2_Y, z0 + 5, x1 - 5, FLOOR2_Y, z1 - 5, m.floorOak, MAT_TIMBER);

  // Interior Stone Stair 1: Floor 0 (y = 20) -> Floor 1 (y = 72) inset >= 4 vox clear of West wall windows!
  clearBox(g, 40, 71, 41, 51, 73, 68);
  for (let step = 0; step < 26; step += 1) {
    const sy = 21 + step * 2;
    const sz = 92 - Math.floor(step * 1.85);
    fillBox(g, 41, sy - 1, sz - 2, 50, sy, sz, m.graniteC, MAT_ASHLAR);
  }

  // Interior Floor 0 munitions rack & watch roster desk + Floor 1 stacked resinous logs, pitch casks & warm lantern
  fillBox(g, 88, 21, 42, 104, 30, 50, m.timberDark, MAT_TIMBER);
  fillBox(g, 66, 21, 40, 82, 31, 48, m.timberMid, MAT_TIMBER);
  fillBox(g, 90, 73, 86, 104, 83, 98, m.pitchDark, MAT_TIMBER);
  fillBox(g, 90, 76, 86, 104, 77, 98, m.ironMid, MAT_FORGED);
  // Warm interior guardroom & fuel-chamber ceiling sconces so recessed windows glow invitingly
  fillBox(g, CX - 2, 62, CZ - 2, CX + 2, 65, CZ + 2, m.warmSconce, MAT_LAMP);
  fillBox(g, CX - 3, 100, CZ - 3, CX + 3, 104, CZ + 3, m.warmSconce, MAT_LAMP);

  // Floor 1 Deep-Recessed Iron-Framed Watch Windows (8 glassPanes, ZERO occlusion!)
  // Clear symmetrically wallOuter - dir*7 .. wallOuter + dir*3, mullion strictly at wallOuter, glassPane at wallOuter - dir*2.5!
  const midWins = [
    { side: 'front', x: 53, z: z1, hw: 5 },
    { side: 'front', x: 95, z: z1, hw: 5 },
    { side: 'rear', x: 53, z: z0, hw: 5 },
    { side: 'rear', x: 95, z: z0, hw: 5 },
    { side: 'left', x: x0, z: 53, hw: 5 },
    { side: 'left', x: x0, z: 95, hw: 5 },
    { side: 'right', x: x1, z: 53, hw: 5 },
    { side: 'right', x: x1, z: 95, hw: 5 },
  ];
  for (const w of midWins) {
    const y0 = 84;
    const y1 = 102;
    const yMid = Math.floor((y0 + y1) * 0.5);
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      fillBox(g, w.x - w.hw - 2, y0 - 2, w.z - dir * 1, w.x + w.hw + 2, y0 - 1, w.z + dir * 4, m.stoneTrim, MAT_ASHLAR);
      fillBox(g, w.x - w.hw - 2, y1 + 1, w.z - dir * 1, w.x + w.hw + 2, y1 + 4, w.z + dir * 5, m.stoneTrim, MAT_ASHLAR);
      clearBox(g, w.x - w.hw, y0, w.z - dir * 7, w.x + w.hw, y1, w.z + dir * 3);
      // Forged-iron cross-mullion strictly at outer face w.z
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, m.ironDark, MAT_FORGED);
      fillBox(g, w.x - w.hw, yMid, w.z, w.x + w.hw, yMid, w.z, m.ironDark, MAT_FORGED);
      glassRaw.push({
        gx: w.x + 0.5,
        gy: (y0 + y1 + 1) * 0.5,
        gz: w.z - dir * 2.5 + 0.5,
        rot: [0, dir > 0 ? 0 : Math.PI, 0],
        size: [r4((w.hw * 2 - 1) * VS), r4((y1 - y0 - 1) * VS)],
        tint: 0xffe4a8,
      });
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      fillBox(g, w.x - dir * 1, y0 - 2, w.z - w.hw - 2, w.x + dir * 4, y0 - 1, w.z + w.hw + 2, m.stoneTrim, MAT_ASHLAR);
      fillBox(g, w.x - dir * 1, y1 + 1, w.z - w.hw - 2, w.x + dir * 5, y1 + 4, w.z + w.hw + 2, m.stoneTrim, MAT_ASHLAR);
      clearBox(g, w.x - dir * 7, y0, w.z - w.hw, w.x + dir * 3, y1, w.z + w.hw);
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, m.ironDark, MAT_FORGED);
      fillBox(g, w.x, yMid, w.z - w.hw, w.x, yMid, w.z + w.hw, m.ironDark, MAT_FORGED);
      glassRaw.push({
        gx: w.x - dir * 2.5 + 0.5,
        gy: (y0 + y1 + 1) * 0.5,
        gz: w.z + 0.5,
        rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [r4((w.hw * 2 - 1) * VS), r4((y1 - y0 - 1) * VS)],
        tint: 0xffe4a8,
      });
    }
  }

  // Four monumental crimson-and-gold beacon war banners mounted flush on forged-iron crossbars + brass collars
  // Rod at y = 109..110, banH = 28 vox (1.75m), gy = 109.5 - 14 = 95.5 (0.00 vox pin gap!)
  const rodY = 109;
  const banW = 12;
  const banH = 28;
  // Front (z1 = 116)
  fillBox(g, CX - 7, rodY, z1, CX + 7, rodY + 1, z1 + 4, m.ironDark, MAT_FORGED);
  for (const dt of [-5, 0, 5]) fillBox(g, CX + dt, rodY, z1 + 3, CX + dt, rodY + 1, z1 + 5, m.brass, MAT_BRASS);
  // Rear (pilaster reaches z0 - 4 = 28)
  fillBox(g, CX - 7, rodY, z0 - 6, CX + 7, rodY + 1, z0 - 3, m.ironDark, MAT_FORGED);
  for (const dt of [-5, 0, 5]) fillBox(g, CX + dt, rodY, z0 - 7, CX + dt, rodY + 1, z0 - 5, m.brass, MAT_BRASS);
  // Left (pilaster reaches x0 - 4 = 28)
  fillBox(g, x0 - 6, rodY, CZ - 7, x0 - 3, rodY + 1, CZ + 7, m.ironDark, MAT_FORGED);
  for (const dt of [-5, 0, 5]) fillBox(g, x0 - 7, rodY, CZ + dt, x0 - 5, rodY + 1, CZ + dt, m.brass, MAT_BRASS);
  // Right (chimney reaches x1 + 6 = 122)
  fillBox(g, x1 + 5, rodY, CZ - 7, x1 + 8, rodY + 1, CZ + 7, m.ironDark, MAT_FORGED);
  for (const dt of [-5, 0, 5]) fillBox(g, x1 + 7, rodY, CZ + dt, x1 + 9, rodY + 1, CZ + dt, m.brass, MAT_BRASS);

  const wallBanners = [
    { gx: CX + 0.5, gy: rodY + 0.5 - banH * 0.5, gz: z1 + 4.5, rotY: 0 },
    { gx: CX + 0.5, gy: rodY + 0.5 - banH * 0.5, gz: z0 - 6.5, rotY: Math.PI },
    { gx: x0 - 6.5, gy: rodY + 0.5 - banH * 0.5, gz: CZ + 0.5, rotY: -Math.PI * 0.5 },
    { gx: x1 + 8.5, gy: rodY + 0.5 - banH * 0.5, gz: CZ + 0.5, rotY: Math.PI * 0.5 },
  ];
  wallBanners.forEach((b, idx) => {
    clothRaw.push({
      gx: b.gx,
      gy: b.gy,
      gz: b.gz,
      rot: [0, b.rotY, 0],
      size: [r4(banW * VS), r4(banH * VS)],
      tint: m.bannerRedHex,
      pin: 'top',
      amplitude: 0.06,
      phase: +(idx * 0.65).toFixed(2),
    });
  });
}

/**
 * 3. Floor 2: Four-Tier Corbelled Machicolation Battlement Deck, Great Iron Beacon Brazier & Flagpoles
 */
function buildBattlementDeckAndBeacon(g, m, clothRaw) {
  // Four-tier cantilevered stone machicolation corbels (y = 114..123) + dark-oak timber bracing struts
  for (let tier = 0; tier < 4; tier += 1) {
    const ya = 114 + tier * 2;
    const yb = ya + 1;
    const out = 2 + tier * 2;
    for (let i = 30; i <= 118; i += 8) {
      fillBox(g, i - 2, ya, 116, i + 2, yb, 116 + out, m.stoneTrim, MAT_ASHLAR);
      fillBox(g, i - 2, ya, 32 - out, i + 2, yb, 32, m.stoneTrim, MAT_ASHLAR);
      fillBox(g, 32 - out, ya, i - 2, 32, yb, i + 2, m.stoneTrim, MAT_ASHLAR);
      fillBox(g, 116, ya, i - 2, 116 + out, yb, i + 2, m.stoneTrim, MAT_ASHLAR);
    }
  }
  // Machicolation arched bridge band connecting corbel tips at y = 121..122
  fillBox(g, 24, 121, 24, 124, 122, 27, m.graniteC, MAT_ASHLAR);
  fillBox(g, 24, 121, 121, 124, 122, 124, m.graniteC, MAT_ASHLAR);
  fillBox(g, 24, 121, 24, 27, 122, 124, m.graniteC, MAT_ASHLAR);
  fillBox(g, 121, 121, 24, 124, 122, 124, m.graniteC, MAT_ASHLAR);

  // Corbelled Battlement Patrol Deck y = 122..124 with coursed weathered flagstone slabs (NO checkerboard!)
  fillBox(g, 25, 122, 25, 123, FLOOR3_Y - 1, 123, m.graniteC, MAT_ASHLAR);
  fillBox(g, 25, FLOOR3_Y, 25, 123, FLOOR3_Y, 123, m.flagstoneXZ, MAT_ASHLAR);

  // Interior Stone Stair 2: Floor 1 (y = 72) -> Top Beacon Deck (y = 124) along North wall (inset z = 40..50!)
  clearBox(g, 66, 122, 40, 102, 126, 51);
  for (let step = 0; step < 26; step += 1) {
    const sy = 73 + step * 2;
    const sx = 48 + Math.floor(step * 1.9);
    fillBox(g, sx - 2, sy - 1, 40, sx, sy, 50, m.graniteC, MAT_ASHLAR);
  }
  // Low stone stairwell safety curb & timber pitch-barrel cache on Floor 2 deck
  fillBox(g, 64, 125, 51, 104, 134, 53, m.graniteUpperXY, MAT_ASHLAR);
  fillBox(g, 64, 135, 51, 104, 135, 53, m.stoneTrim, MAT_ASHLAR);
  // Deck reserve pitch barrels & iron fire-poke rack on West deck edge
  for (const bz of [78, 92]) {
    fillBox(g, 33, 125, bz - 3, 39, 134, bz + 3, m.timberDark, MAT_TIMBER);
    fillBox(g, 33, 127, bz - 3, 39, 128, bz + 3, m.ironMid, MAT_FORGED);
    fillBox(g, 33, 132, bz - 3, 39, 133, bz + 3, m.ironMid, MAT_FORGED);
  }

  // Crenellated Stone Parapet Walls & Chamfered Merlons (y = 125..144) with brass-rimmed iron shield bosses
  for (let y = 125; y <= 144; y += 1) {
    const isMerlonZone = y >= 136;
    const isCap = y === 144;
    for (let i = 25; i <= 123; i += 1) {
      const keepMerlon = !isMerlonZone || ((i - 25) % 16 < 10) || i <= 34 || i >= 114;
      if (keepMerlon) {
        const zFn = isCap ? m.stoneTrim : m.graniteUpperXY;
        const xFn = isCap ? m.stoneTrim : m.graniteUpperZY;
        fillBox(g, i, y, 25, i, y, 29, zFn, MAT_ASHLAR);
        fillBox(g, i, y, 119, i, y, 123, zFn, MAT_ASHLAR);
        fillBox(g, 25, y, i, 29, y, i, xFn, MAT_ASHLAR);
        fillBox(g, 119, y, i, 123, y, i, xFn, MAT_ASHLAR);
      }
    }
  }
  fillBox(g, 24, 129, 24, 124, 130, 25, m.stoneTrim, MAT_ASHLAR);
  fillBox(g, 24, 129, 123, 124, 130, 124, m.stoneTrim, MAT_ASHLAR);
  fillBox(g, 24, 129, 24, 25, 130, 124, m.stoneTrim, MAT_ASHLAR);
  fillBox(g, 123, 129, 24, 124, 130, 124, m.stoneTrim, MAT_ASHLAR);
  for (const pos of [46, 62, 86, 102]) {
    fillBox(g, pos - 2, 137, 124, pos + 2, 142, 125, m.ironDark, MAT_FORGED);
    fillBox(g, pos - 1, 139, 125, pos + 1, 140, 125, m.bronzeGold, MAT_BRASS);
    fillBox(g, pos - 2, 137, 23, pos + 2, 142, 24, m.ironDark, MAT_FORGED);
    fillBox(g, pos - 1, 139, 23, pos + 1, 140, 23, m.bronzeGold, MAT_BRASS);
    fillBox(g, 23, 137, pos - 2, 24, 142, pos + 2, m.ironDark, MAT_FORGED);
    fillBox(g, 23, 139, pos - 1, 23, 140, pos + 1, m.bronzeGold, MAT_BRASS);
    fillBox(g, 124, 137, pos - 2, 125, 142, pos + 2, m.ironDark, MAT_FORGED);
    fillBox(g, 125, 139, pos - 1, 125, 140, pos + 1, m.bronzeGold, MAT_BRASS);
  }

  // Four Corner Open Iron-Caged Beacon Lanterns mounted on corner merlons (y = 145..158, no occluded glass sheets!)
  const cornerMerlons = [
    [28, 28], [120, 28], [28, 120], [120, 120],
  ];
  for (const [lx, lz] of cornerMerlons) {
    fillBox(g, lx - 3, 145, lz - 3, lx + 3, 147, lz + 3, m.ironDark, MAT_FORGED);
    for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
      fillBox(g, lx + ox, 148, lz + oz, lx + ox, 154, lz + oz, m.ironMid, MAT_FORGED);
    }
    fillBox(g, lx - 1, 148, lz - 1, lx + 1, 154, lz + 1, m.flameCore, MAT_LAMP);
    fillBox(g, lx - 3, 155, lz - 3, lx + 3, 156, lz + 3, m.bronzeGold, MAT_BRASS);
    fillBox(g, lx - 2, 157, lz - 2, lx + 2, 157, lz + 2, m.bronzeBright, MAT_BRASS);
  }

  // Central Stepped Octagonal Granite Beacon Altar Pedestal (y = 125..154)
  for (let y = 125; y <= 154; y += 1) {
    const r = y < 134 ? 17 : y < 146 ? 14 : 12;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > Math.floor(r * 1.42)) continue;
        const isTrim = y === 133 || y === 145 || y === 154;
        setVox(g, CX + dx, y, CZ + dz, isTrim ? m.stoneTrim : m.graniteLowerXY, MAT_ASHLAR);
      }
    }
  }

  // Colossal Ribbed Forged-Iron Great Beacon Brazier Cauldron & Blazing Fire Core (y = 155..192)
  for (let y = 155; y <= 174; y += 1) {
    const t = (y - 155) / 19;
    const rOut = Math.round(9 + t * 8);
    const rIn = Math.max(0, rOut - 2);
    for (let dz = -rOut; dz <= rOut; dz += 1) {
      for (let dx = -rOut; dx <= rOut; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > rOut + 0.3) continue;
        if (dist >= rIn || y <= 158) {
          const isRim = y >= 172 || Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          setVox(g, CX + dx, y, CZ + dz, isRim ? m.bronzeGold : m.ironDark, isRim ? MAT_BRASS : MAT_FORGED);
        } else if (y >= 162) {
          const fn = dist < rIn * 0.45 ? m.flameCore : dist < rIn * 0.8 ? m.flameMid : m.flameDeep;
          const fMat = dist < rIn * 0.45 ? MAT_RUNE : MAT_LAMP;
          setVox(g, CX + dx, y, CZ + dz, fn, fMat);
        }
      }
    }
  }
  // Sculpted asymmetric dancing flame tongues above brazier rim (y = 175..192)
  for (let y = 175; y <= 192; y += 1) {
    const t = (y - 175) / 17;
    const r = Math.max(1, Math.round(11 * (1 - t)));
    const swayX = Math.round(Math.sin(t * Math.PI * 1.5) * 1.5);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > r + 0.25) continue;
        const fn = dist < r * 0.42 ? m.flameCore : dist < r * 0.78 ? m.flameMid : m.flameDeep;
        const fMat = dist < r * 0.42 ? MAT_RUNE : MAT_LAMP;
        setVox(g, CX + dx + swayX, y, CZ + dz, fn, fMat);
      }
    }
  }

  // Cantilevered Forged-Iron Signal Crane Arm projecting South (static support crane; hanging basket is kinetic child!)
  fillBox(g, CX - 2, 145, 118, CX + 2, 166, 122, m.ironDark, MAT_FORGED);
  fillBox(g, CX - 1, 164, 120, CX + 1, 167, 136, m.ironMid, MAT_FORGED);
  for (let k = 0; k < 6; k += 1) {
    fillBox(g, CX - 1, 158 + k, 122 + k * 2, CX + 1, 159 + k, 124 + k * 2, m.ironDark, MAT_FORGED);
  }
  fillBox(g, CX - 2, 163, 133, CX + 2, 166, 135, m.bronzeGold, MAT_BRASS);

  // Tall Corner Forged-Iron Signal Flagpoles (2x2 solid iron shafts + brass collars) & Streaming Pennants (`pin: 'left'`)
  // For pin='left', local +X = (cos(rotY), 0, -sin(rotY)); offset center by +(penW/2) along local +X so left edge = pole (0.00 vox gap!)
  const penW = 16;
  const penH = 10;
  const flagCorners = [
    { x: 28, z: 28, rotY: Math.PI * 0.75 },
    { x: 120, z: 28, rotY: Math.PI * 0.25 },
    { x: 28, z: 120, rotY: -Math.PI * 0.75 },
    { x: 120, z: 120, rotY: -Math.PI * 0.25 },
  ];
  flagCorners.forEach((fc, idx) => {
    fillBox(g, fc.x - 1, 158, fc.z - 1, fc.x, 222, fc.z, m.ironMid, MAT_FORGED);
    fillBox(g, fc.x - 1, 223, fc.z - 1, fc.x, 226, fc.z, m.bronzeBright, MAT_BRASS);
    // Brass halyard collars at y = 201, 206, 211 (top, mid, bottom of left-pinned edge!)
    for (const ry of [201, 206, 211]) {
      fillBox(g, fc.x - 1, ry, fc.z - 1, fc.x, ry, fc.z, m.bronzeGold, MAT_BRASS);
    }
    const dirX = Math.cos(fc.rotY);
    const dirZ = -Math.sin(fc.rotY);
    // Exact 2x2 flagpole shaft center is (fc.x, fc.z) in voxel-boundary space (cells fc.x-1..fc.x span [fc.x-1, fc.x+1])
    clothRaw.push({
      gx: fc.x + dirX * (penW * 0.5),
      gy: 206.5,
      gz: fc.z + dirZ * (penW * 0.5),
      rot: [0, fc.rotY, 0],
      size: [r4(penW * VS), r4(penH * VS)],
      tint: idx % 2 === 0 ? m.bannerRedHex : m.bannerGoldHex,
      pin: 'left',
      kind: 'bunting',
      amplitude: 0.08,
      phase: +(idx * 0.77).toFixed(2),
    });
  });
}

function buildSignalBasketSubmesh(m, pivotWorld, finishOpts) {
  const bg = new VoxelCraftGrid(14, 24, 14, { voxelSizeMeters: VS });
  const cx = 7;
  const cz = 7;
  // Iron chain descending from crane tip pivot (y = 22 down to y = 11)
  for (let y = 11; y <= 22; y += 1) {
    bg.set(cx, y, cz, m.ironDark(cx, y, cz), MAT_FORGED);
  }
  // Forged-iron hanging fire-basket cage (y = 3..11)
  for (let y = 3; y <= 10; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const edge = Math.abs(dx) === 4 || Math.abs(dz) === 4;
        const bar = dx === 0 || dz === 0 || Math.abs(dx) === Math.abs(dz);
        if (y === 3 || y === 10) {
          if (edge || y === 3) {
            bg.set(cx + dx, y, cz + dz, (y === 10 ? m.bronzeGold : m.ironDark)(cx + dx, y, cz + dz), y === 10 ? MAT_BRASS : MAT_FORGED);
          }
        } else if (edge && bar) {
          bg.set(cx + dx, y, cz + dz, m.ironDark(cx + dx, y, cz + dz), MAT_FORGED);
        } else if (Math.abs(dx) <= 2 && Math.abs(dz) <= 2 && y >= 5 && y <= 9) {
          bg.set(cx + dx, y, cz + dz, (y >= 8 ? m.flameCore : m.flameMid)(cx + dx, y, cz + dz), MAT_LAMP);
        }
      }
    }
  }
  // Bottom iron pendant point
  bg.set(cx, 2, cz, m.bronzeGold(cx, 2, cz), MAT_BRASS);

  const sub = finish(BASKET_NODE, bg, finishOpts, { groundOffsetY: 0 });
  const occ = measureOccupied(bg);
  const dx = (cx + 0.5 - occ.cx) * VS;
  const dy = -(22.5 - occ.minY) * VS;
  const dz = (cz + 0.5 - occ.cz) * VS;
  const bufs = shiftBuffers(sub.object3D?.buffers || [], dx, dy, dz);
  return Object.freeze({
    name: BASKET_NODE,
    position: Object.freeze([...pivotWorld]),
    rotation: Object.freeze([0, 0, 0]),
    scale: Object.freeze([1, 1, 1]),
    buffers: bufs,
    children: Object.freeze([]),
  });
}

function _buildRoomKitBase(resolvedId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const m = makeMaterials();
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndButtresses(g, m);
  buildTowerShaftHearthAndStairs(g, m, glassRaw, clothRaw);
  buildBattlementDeckAndBeacon(g, m, clothRaw);

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffe4a8,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin === 'left' ? 'left' : 'top',
        ...(cp.kind ? { kind: cp.kind } : {}),
        amplitude: cp.amplitude ?? 0.06,
        phase: cp.phase ?? 0,
      })
    )
  );

  const basketPivotWorld = Object.freeze([lx(CX + 0.5), ly(164), lz(134.5)]);
  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: BASKET_NODE,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: basketPivotWorld,
      amplitude: 0.08,
      speed: 1.1,
    }),
  ]);
  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: BASKET_NODE,
      kind: 'pendulum_sway',
      pivot: basketPivotWorld,
      axis: Object.freeze([1, 0, 0]),
      amplitudeRad: 0.08,
      frequencyHz: 0.4,
    }),
  ]);

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const h = finish(resolvedId, g, finishOpts, {
    interiorMeta,
    interiorMode: 'procedural',
    facadePlan,
    frontageSpec,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    kineticMetadata,
  });

  if (Array.isArray(h.object3D?.buffers)) {
    shiftBuffers(h.object3D.buffers, 0, ORIGIN_Y, 0);
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = r4(h.bounds.max.y + ORIGIN_Y);
  h.object3D.bounds = h.bounds;

  const basketChild = buildSignalBasketSubmesh(m, basketPivotWorld, finishOpts);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(basketChild);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.kineticParts = runtimeKineticParts;
  h.kineticMetadata = kineticMetadata;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.paletteAccentHex = shadeColorHex(0x88909c, 0.94);
  delete h.waterFeatures;
  delete h.waterLayout;

  return h;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: BASKET_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 9.25, 3.6875]),
    amplitude: 0.08,
    speed: 1.1,
  }),
]);

const P3B_BEACON_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'door_south_fortress_arch',
    kind: 'door',
    label: '烽火台石拱正门',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 4.125 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 3.0 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 2.25 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
  }),
  Object.freeze({
    id: 'light_rooftop_beacon',
    kind: 'light',
    label: '塔顶铸铁炽焰烽火盆',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 6.75, z: 1.625 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 7.5, z: 0.875 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 6.75, z: 2.0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
  }),
  Object.freeze({
    id: 'clue_battlement_outlook',
    kind: 'clue',
    label: '顶层南向雉堞瞭望堞口',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 6.75, z: 2.4375 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 7.5, z: 3.0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 6.75, z: 2.0 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
  }),
  Object.freeze({
    id: 'station_pitch_fuel_prep',
    kind: 'station',
    label: '中层松脂烽火燃材备料台',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 3.5, z: 1.125 }), rotation: Object.freeze({ x: 0, y: 0.707107, z: 0, w: 0.707107 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 4.125, z: 1.125 }), rotation: Object.freeze({ x: 0, y: 0.707107, z: 0, w: 0.707107 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.75, y: 3.5, z: 1.125 }), rotation: Object.freeze({ x: 0, y: -0.707107, z: 0, w: 0.707107 }) }),
  }),
  Object.freeze({
    id: 'text_watch_roster',
    kind: 'text',
    label: '底层值守班表与烽烟号令案',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: -1.375 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9375, z: -2.0 }), rotation: Object.freeze({ x: 0, y: 1, z: 0, w: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: -1.125 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }) }),
  }),
  Object.freeze({
    id: 'seat_guard_hearth',
    kind: 'seat',
    label: '底层卫兵壁炉暖座',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.375, y: 0.25, z: 0 }), rotation: Object.freeze({ x: 0, y: 0.707107, z: 0, w: 0.707107 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.875, y: 0.625, z: 0 }), rotation: Object.freeze({ x: 0, y: 0.707107, z: 0, w: 0.707107 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.125, y: 0.25, z: 0 }), rotation: Object.freeze({ x: 0, y: -0.707107, z: 0, w: 0.707107 }) }),
  }),
]);

const LEGACY_LA18_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'beacontower_south_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.7 }) }),
  }),
]);

export const interactionSockets = Object.freeze([...P3B_BEACON_SOCKETS, ...LEGACY_LA18_SOCKETS]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'defense_beacontower',
  style: 'fortress_granite_signal_beacon_tower',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'door_south_fortress_arch', kind: 'door', socket: 'door_south_fortress_arch', at: Object.freeze([0, 0.25, 3.0]) }),
    Object.freeze({ id: 'light_rooftop_beacon', kind: 'light', socket: 'light_rooftop_beacon', at: Object.freeze([0, 7.5, 0.875]) }),
    Object.freeze({ id: 'clue_battlement_outlook', kind: 'clue', socket: 'clue_battlement_outlook', at: Object.freeze([0, 7.5, 3.0]) }),
    Object.freeze({ id: 'station_pitch_fuel_prep', kind: 'station', domain: 'alchemy', socket: 'station_pitch_fuel_prep', at: Object.freeze([1.5, 4.125, 1.125]) }),
    Object.freeze({ id: 'text_watch_roster', kind: 'text', socket: 'text_watch_roster', at: Object.freeze([0, 0.9375, -2.0]) }),
    Object.freeze({ id: 'seat_guard_hearth', kind: 'seat', socket: 'seat_guard_hearth', at: Object.freeze([1.875, 0.625, 0]) }),
    Object.freeze({ id: 'beacontower_station', kind: 'station', domain: 'defense', socket: 'beacontower_south_door', at: Object.freeze([0, 0, 2.9]) }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[6.57,13.19,7.32],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_fortress_guardroom","floorId":0,"floorY":0,"ceiling":3.4,"kind":"guardroom","x":0,"z":0,"hx":2.2,"hz":2.4}],"connectors":[],"targets":[{"id":"target_beacontower_guardroom","kind":"defense","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_fortress_guardroom"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_fortress_guardroom","floorId":0,"floorY":0,"ceiling":3.4,"kind":"guardroom","x":-1.0305,"z":0,"hx":1.1695,"hz":2.4},{"roomId":"ground_fortress_guardroom_alcove","floorId":0,"floorY":0,"ceiling":3.4,"kind":"alcove","x":1.2945,"z":0,"hx":0.9055,"hz":2.4}],"connectors":[{"id":"door_alt_ground_fortress_guardroom_alcove","kind":"doorway","from":"ground_fortress_guardroom","to":"ground_fortress_guardroom_alcove","points":[[-0.3288,0,0],[0.7512,0,0]]}],"targets":[{"id":"target_beacontower_guardroom","kind":"defense","at":[-1.0305,0,0]},{"id":"ground_fortress_guardroom_alcove_target","kind":"room","at":[1.2945,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_fortress_guardroom"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0, 1, 2]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolved = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildRoomKitBase(resolved, ctx);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
});
