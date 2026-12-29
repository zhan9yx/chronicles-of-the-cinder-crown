/**
 * LA23 Seat 7 - Tiefling Darkiron Gothic Spire House
 * (c7_homeb_tiefling_darkiron_spire_house / 提夫林暗铁尖塔民居)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Volcanic Obsidian Plinth & Ember Entry Braziers (minY = -1.0m):
 *     1.0m solid subterranean obsidian foundation, chamfered plinth base, South
 *     ceremonial stone steps flanked by bronze-caged ember braziers, and stepped
 *     gothic corner buttresses topped with black-iron pinnacles.
 *  2. Gothic Obsidian, Crimson Masonry & Black-Iron Filigree Two-Story House:
 *     - Pointed gothic lancet windows filled with crimson and amber stained glass
 *       (`glassPanes`) and delicate black-iron mullions across all four facades.
 *     - South pointed gothic entrance portal with gilded-bronze horn keystone,
 *       upper cantilevered cast-iron stargazing balcony on curved iron corbels,
 *       crimson-gold gothic drapes and wall banners (`clothParts`), and a swaying
 *       wrought-iron gable stargazing lantern (`kineticParts`).
 *  3. West-Wall Cinder Hearth with True Continuous Hollow Through-Flue Chimney:
 *     Stepped obsidian-and-iron chimney breast with thorn tension rings rising
 *     cleanly past the steep gothic roof, featuring an unobstructed vertical hollow
 *     flue from the Floor 0 firebox throat right through the iron chimney crown.
 *  4. Steep Gothic Spire Roof, Horned Iron Eaves & Thorn Ridge Cresting:
 *     Sharp pitched obsidian-slate roof with upturned horned black-iron corner
 *     eaves, forged-iron thorn ridge cresting, and a crowning octagonal spirelet
 *     over a walkable two-story parlor and stargazing study interior.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, plaster, tile, iron, brass (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_tiefling_darkiron_spire_house';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean obsidian foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_rune';

const DIM_X = 160;
const DIM_Y = 224;
const DIM_Z = 148;

const CX = 80;
const CZ = 72;

const PLAN_A = 20;
const PLAN_B = 140;
const PLAN_C = 20;
const PLAN_D = 124;

const FLOOR1_Y = 20; // +0.250m ground cinder parlor
const FLOOR2_Y = 72; // +3.500m upper gothic stargazing study
const PLATE = 118; // +6.375m gothic horned-iron eave plate

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const F1_M = toY(FLOOR1_Y);
const F2_M = toY(FLOOR2_Y);
const PLATE_M = toY(PLATE);

const STORY1_H = +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR2_Y) * VS).toFixed(4);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '提夫林暗铁尖塔民居',
  nameEn: 'Tiefling Darkiron Gothic Spire House',
  districtId: 'homeland_micro_villages_b',
  paletteKey: 'tiefling_obsidian_darkiron_crimson',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 28 / 16,
  doorH: 38 / 16,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'darkiron_spire_south_portal',
      side: 'front',
      x: toX(CX),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(28 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_darkiron_cinder_parlor',
      name: '一层暗铁壁炉会客厅',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(70),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: F1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(134), y: toY(70), z: toZ(118) }),
      }),
    }),
    Object.freeze({
      id: 'upper_spire_stargazing_chamber',
      name: '二层尖顶观星书房',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(26), y: F2_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(134), y: PLATE_M, z: toZ(118) }),
      }),
    }),
    Object.freeze({
      id: 'south_cantilevered_stargazing_balcony',
      name: '南侧悬挑铸铁观星阳台',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(54), y: F2_M, z: toZ(125) }),
        max: Object.freeze({ x: toX(106), y: PLATE_M, z: toZ(136) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'spire_house_obsidian_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(120), y: F1_M, z: toZ(104) }),
      end: Object.freeze({ x: toX(120), y: F2_M, z: toZ(48) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'west_cinder_hearth', role: 'hearth', floor: 0, x: toX(30), y: F1_M, z: toZ(CZ) }),
    Object.freeze({ id: 'parlor_obsidian_table', role: 'table', floor: 0, x: toX(CX), y: F1_M, z: toZ(76) }),
    Object.freeze({ id: 'stargazing_telescope_post', role: 'observatory', floor: 1, x: toX(CX), y: F2_M, z: toZ(130) }),
    Object.freeze({ id: 'upper_study_cabinet', role: 'storage', floor: 1, x: toX(CX), y: F2_M, z: toZ(30) }),
  ]),
});

// Gothic obsidian, ochre-crimson masonry, forged black iron, gilded bronze & crimson-amber stained glass palette
const PAL = Object.freeze({
  foundDark: 0x262022,
  foundMid: 0x362d30,
  obsidianQuoin: 0x5e4649,
  obsidianLight: 0x7d6367,
  wallCrimsonA: 0x9c4c44,
  wallCrimsonB: 0x7d3a34,
  floorA: 0x73524d,
  floorB: 0x573d39,
  ironDark: 0x1f1e24,
  ironMid: 0x3b3842,
  roofObsidian: 0x2b2930,
  roofAlt: 0x3b3842,
  ridgeCrimson: 0x993338,
  bronzeGold: 0xd4a24c,
  bronzeDark: 0x8a6429,
  drapeCrimson: 0x8f2932,
  drapeCream: 0xdec296,
  emberCore: 0xffd36e,
  emberMid: 0xff7729,
  emberDeep: 0xc92c1c,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function blockTone(base, x, y, z, amp = 0.05, sx = 6, sy = 4, sz = 6) {
  const bx = Math.floor(x / sx);
  const by = Math.floor(y / sy);
  const bz = Math.floor(z / sz);
  const q = Math.round(hash3(bx, by, bz) * 4) / 4;
  return shadeColorHex(base, 1 + (q * 2 - 1) * amp);
}

const SEM_MAT_BY_HEX = new Map([
  [PAL.foundDark, 'stone'],
  [PAL.foundMid, 'stone'],
  [PAL.obsidianQuoin, 'ashlar'],
  [PAL.obsidianLight, 'ashlar'],
  [PAL.wallCrimsonA, 'ashlar'],
  [PAL.wallCrimsonB, 'ashlar'],
  [PAL.floorA, 'timber'],
  [PAL.floorB, 'timber'],
  [PAL.ironDark, 'iron'],
  [PAL.ironMid, 'forged_metal'],
  [PAL.roofObsidian, 'tile'],
  [PAL.roofAlt, 'tile'],
  [PAL.ridgeCrimson, 'tile'],
  [PAL.bronzeGold, 'brass'],
  [PAL.bronzeDark, 'brass'],
  [PAL.drapeCrimson, 'fabric'],
  [PAL.drapeCream, 'fabric'],
  [PAL.emberCore, 'emissive_rune'],
  [PAL.emberMid, 'emissive_rune'],
  [PAL.emberDeep, 'emissive_rune'],
]);

function setVox(g, x, y, z, color, mat = null) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, color, mat || SEM_MAT_BY_HEX.get(color) || 'ashlar');
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, mat || SEM_MAT_BY_HEX.get(c) || 'ashlar');
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

/**
 * 1. Solid Subterranean Obsidian Foundation (minY = -1.0m), Plinth & Ember Entry Braziers
 */
function buildObsidianFoundation(g) {
  // Solid subterranean obsidian foundation y = 0..15
  fillBox(g, 14, 0, 14, 146, GRADE - 1, 134, (x, y, z) => {
    const outer = x <= 17 || x >= 143 || z <= 17 || z >= 131;
    return outer ? blockTone(y % 4 === 0 ? PAL.foundDark : PAL.foundMid, x, y, z, 0.05) : PAL.foundDark;
  });

  // Chamfered volcanic obsidian plinth & Ground Floor parquet deck y = 16..20
  fillBox(g, 18, 16, 18, 142, FLOOR1_Y, 126, (x, y, z) => {
    const isInner = x >= 25 && x <= 135 && z >= 25 && z <= 119;
    if (y === FLOOR1_Y && isInner) {
      return (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? PAL.floorA : PAL.floorB;
    }
    return y === FLOOR1_Y ? PAL.obsidianLight : blockTone(PAL.foundMid, x, y, z, 0.05);
  });

  // South ceremonial obsidian entrance steps (x = 62..98, z = 127..134)
  for (let s = 0; s < 3; s++) {
    const topY = FLOOR1_Y - 1 - s;
    fillBox(g, 62, 16, 127 + s * 3, 98, topY, 129 + s * 3, (x, y, z) =>
      y === topY ? PAL.obsidianLight : PAL.foundMid);
  }
  // Flanking bronze-caged ember entry braziers
  for (const bx of [59, 101]) {
    fillBox(g, bx - 2, 16, 127, bx + 2, 27, 133, PAL.obsidianQuoin);
    fillBox(g, bx - 3, 27, 126, bx + 3, 28, 134, PAL.ironDark, MAT_METAL);
    fillBox(g, bx - 2, 29, 128, bx + 2, 32, 132, PAL.bronzeDark, MAT_METAL);
    fillBox(g, bx - 1, 31, 129, bx + 1, 34, 131, PAL.emberMid, MAT_LAMP);
  }
}

/**
 * 2. Two-Story Gothic Obsidian & Crimson Masonry Shell, Stained Lancet Windows, Balcony & West Hearth Chimney
 */
function buildGothicShellBalconyAndChimney(g, glassPanes, clothParts) {
  const x0 = PLAN_A; // 20
  const x1 = PLAN_B; // 140
  const z0 = PLAN_C; // 20
  const z1 = PLAN_D; // 124

  // Thick Gothic Perimeter Walls (y = 21..118, obsidian dado y = 21..34, heat-resistant crimson brick y = 35..118)
  for (let y = 21; y <= PLATE; y++) {
    const isDado = y <= 34;
    const isIronBand = y === 34 || y === 71 || y === 72 || y === 116;
    const wallFn = (x, yy, z) => {
      if (isIronBand) return PAL.ironDark;
      if (isDado) return blockTone(PAL.obsidianQuoin, x, yy, z, 0.05);
      return blockTone(yy < 71 ? PAL.wallCrimsonB : PAL.wallCrimsonA, x, yy, z, 0.05, 6, 4, 6);
    };
    const mat = isIronBand ? MAT_METAL : null;
    fillBox(g, x0, y, z0, x1, y, z0 + 4, wallFn, mat);
    fillBox(g, x0, y, z1 - 4, x1, y, z1, wallFn, mat);
    fillBox(g, x0, y, z0, x0 + 4, y, z1, wallFn, mat);
    fillBox(g, x1 - 4, y, z0, x1, y, z1, wallFn, mat);
  }

  // Projecting Gothic Molded Cornices & Black-Iron Filigree Belt Courses (y = 70..73, y = 115..118)
  for (const [ya, yb] of [[70, 72], [115, 118]]) {
    fillBox(g, x0 - 3, ya, z0 - 3, x1 + 3, yb, z0, PAL.ironDark, MAT_METAL);
    fillBox(g, x0 - 3, ya, z1, x1 + 3, yb, z1 + 3, PAL.ironDark, MAT_METAL);
    fillBox(g, x0 - 3, ya, z0 - 3, x0, yb, z1 + 3, PAL.ironDark, MAT_METAL);
    fillBox(g, x1, ya, z0 - 3, x1 + 3, yb, z1 + 3, PAL.ironDark, MAT_METAL);
  }

  // Stepped Gothic Corner Buttresses with Spiked Black-Iron Pinnacles (y = 16..132)
  const corners = [
    [x0, z0, -1, -1], [x1, z0, 1, -1], [x0, z1, -1, 1], [x1, z1, 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let y = 16; y <= PLATE; y++) {
      const reach = y < 44 ? 7 : y < 82 ? 5 : 4;
      const isTrim = y === 43 || y === 81 || y === PLATE;
      fillBox(g, sx < 0 ? cx - reach : cx - 1, y, sz < 0 ? cz - reach : cz - 1,
        sx < 0 ? cx + 1 : cx + reach, y, sz < 0 ? cz + 1 : cz + reach,
        isTrim ? PAL.ironDark : PAL.obsidianQuoin, isTrim ? MAT_METAL : null);
    }
    // Upturned horned black-iron corner eave spires (y = 119..136)
    for (let s = 0; s <= 14; s++) {
      const hx = cx + sx * (3 + Math.floor(s * 0.55));
      const hz = cz + sz * (3 + Math.floor(s * 0.55));
      const hy = 119 + s;
      fillBox(g, hx - 1, hy, hz - 1, hx + 1, hy, hz + 1, s >= 12 ? PAL.bronzeGold : PAL.ironDark, MAT_METAL);
    }
  }

  // ArchitecturalRelief stepped piers & arched Gothic portal framing (1-voxel paint() sampling)
  const pObsidianQuoin = paint('ashlar', PAL.obsidianQuoin);
  const pObsidianLight = paint('ashlar', PAL.obsidianLight);
  const pIronDark = paint('metal', PAL.ironDark);
  const frontStamp = wallFrame(g, 'front', z1);
  const rearStamp = wallFrame(g, 'rear', z0);
  const rightStamp = wallFrame(g, 'right', x1);
  steppedPier(rearStamp, { center: CX, base: 20, spring: 60, half: 2, stone: pObsidianQuoin, trim: pIronDark });
  steppedPier(rightStamp, { center: CZ, base: 20, spring: 60, half: 2, stone: pObsidianQuoin, trim: pIronDark });
  archRing(frontStamp, {
    center: CX,
    spring: 46,
    radius: 14,
    thickness: 3,
    depth: 2,
    stone: pObsidianLight,
    joint: pObsidianQuoin,
    key: PAL.bronzeGold,
  });

  // Vertical Gothic Stone Ribs & Forged-Iron Tie-Rod Filigree on all 4 facades
  for (const px of [44, 64, 96, 116]) {
    fillBox(g, px - 2, 21, z0 - 3, px + 2, PLATE, z0, PAL.obsidianQuoin);
    fillBox(g, px - 2, 21, z1, px + 2, PLATE, z1 + 3, PAL.obsidianQuoin);
    fillBox(g, px, 21, z0 - 4, px, PLATE, z0 - 3, PAL.ironDark, MAT_METAL);
    fillBox(g, px, 21, z1 + 3, px, PLATE, z1 + 4, PAL.ironDark, MAT_METAL);
  }
  for (const pz of [46, 72, 98]) {
    fillBox(g, x0 - 3, 21, pz - 2, x0, PLATE, pz + 2, PAL.obsidianQuoin);
    fillBox(g, x1, 21, pz - 2, x1 + 3, PLATE, pz + 2, PAL.obsidianQuoin);
    fillBox(g, x1 + 3, 21, pz, x1 + 4, PLATE, pz, PAL.ironDark, MAT_METAL);
  }

  // West-Wall Gothic Cinder Hearth & Real Continuous Hollow Through-Flue Chimney (y = 16..196)
  for (let y = 16; y <= 192; y++) {
    const reach = y < 72 ? 8 : y < 120 ? 6 : 5;
    const zHalf = y < 72 ? 10 : 7;
    const isRing = y === 34 || y === 72 || y === 118 || y === 156 || y === 178 || y === 190;
    fillBox(g, x0 - reach, y, CZ - zHalf, x0 + 5, y, CZ + zHalf, (x, yy, z) =>
      isRing ? PAL.ironDark : blockTone(PAL.obsidianQuoin, x, yy, z, 0.05),
      isRing ? MAT_METAL : null);
  }
  // Gothic iron chimney crown & 4 spiked vent piers (y = 193..197)
  for (const [ox, oz] of [[x0 - 5, CZ - 6], [x0 + 2, CZ - 6], [x0 - 5, CZ + 5], [x0 + 2, CZ + 5]]) {
    fillBox(g, ox, 193, oz, ox + 1, 196, oz + 1, PAL.ironDark, MAT_METAL);
  }
  fillBox(g, x0 - 6, 196, CZ - 7, x0 + 4, 197, CZ + 7, PAL.ironDark, MAT_METAL);
  // Open Ground-Floor Pointed-Arch Cinder Hearth facing East into Ground Parlor (x = 19..27, z = 66..78, y = 21..41)
  clearBox(g, 19, 21, 66, 27, 41, 78);
  fillBox(g, 20, 21, 68, 24, 25, 76, PAL.emberDeep, MAT_LAMP);
  fillBox(g, 21, 25, 69, 23, 27, 75, PAL.emberMid, MAT_LAMP);
  fillBox(g, 24, 41, 64, 27, 44, 80, PAL.obsidianLight);
  // TRUE CONTINUOUS VERTICAL HOLLOW THROUGH-FLUE from firebox throat (y = 40) straight out chimney top (y = 196)!
  clearBox(g, 16, 40, 69, 21, 196, 75);

  // South Pointed Gothic Entrance Portal (x = 66..94, y = 21..58, 1.75m x 2.375m)
  for (const px of [63, 97]) {
    fillBox(g, px - 2, 20, z1, px + 2, 62, z1 + 5, PAL.obsidianQuoin);
  }
  clearBox(g, 66, 21, z1 - 5, 94, 46, z1 + 5);
  // Pointed gothic lancet arch crown (y = 47..59)
  for (let dy = 0; dy <= 12; dy++) {
    const hw = Math.max(0, 14 - Math.round(dy * 1.15));
    clearBox(g, CX - hw, 46 + dy, z1 - 5, CX + hw, 46 + dy, z1 + 5);
    fillBox(g, CX - hw - 3, 46 + dy, z1 + 1, CX - hw - 1, 46 + dy, z1 + 5, dy % 2 === 0 ? PAL.ironDark : PAL.obsidianLight, dy % 2 === 0 ? MAT_METAL : null);
    fillBox(g, CX + hw + 1, 46 + dy, z1 + 1, CX + hw + 3, 46 + dy, z1 + 5, dy % 2 === 0 ? PAL.ironDark : PAL.obsidianLight, dy % 2 === 0 ? MAT_METAL : null);
  }
  // Gilded-bronze horn keystone crest above portal (y = 58..63)
  fillBox(g, CX - 4, 59, z1 + 3, CX + 4, 63, z1 + 6, PAL.bronzeGold, MAT_METAL);

  // South Cantilevered Cast-Iron Stargazing Balcony (x = 52..108, z = 124..136, y = 71..88)
  for (const bx of [56, 72, 88, 104]) {
    for (let s = 0; s < 9; s++) {
      fillBox(g, bx - 1, 63 + s, 125, bx + 1, 64 + s, 125 + s + 2, PAL.ironDark, MAT_METAL);
    }
  }
  fillBox(g, 52, 71, 125, 108, 73, 136, PAL.obsidianQuoin);
  fillBox(g, 52, 72, 135, 108, 73, 137, PAL.ironDark, MAT_METAL);
  // Ornate pointed-spear black-iron stargazing railing & bronze corner finials (y = 74..88)
  fillBox(g, 52, 85, 135, 108, 86, 136, PAL.ironDark, MAT_METAL);
  fillBox(g, 52, 85, 125, 53, 86, 136, PAL.ironDark, MAT_METAL);
  fillBox(g, 107, 85, 125, 108, 86, 136, PAL.ironDark, MAT_METAL);
  for (let rx = 52; rx <= 108; rx += 4) {
    fillBox(g, rx, 74, 135, rx, 87, 136, PAL.ironDark, MAT_METAL);
    if (rx === 52 || rx === 108) setVox(g, rx, 88, 135, PAL.bronzeGold, MAT_METAL);
  }
  for (let rz = 126; rz <= 134; rz += 4) {
    fillBox(g, 52, 74, rz, 53, 87, rz, PAL.ironDark, MAT_METAL);
    fillBox(g, 107, 74, rz, 108, 87, rz, PAL.ironDark, MAT_METAL);
  }
  // Upper pointed-arch stargazing balcony doorway (x = 70..90, y = 74..106)
  clearBox(g, 70, 74, z1 - 5, 90, 98, z1 + 5);
  for (let dy = 0; dy <= 8; dy++) {
    const hw = Math.max(0, 10 - Math.round(dy * 1.2));
    clearBox(g, CX - hw, 98 + dy, z1 - 5, CX + hw, 98 + dy, z1 + 5);
  }
  fillBox(g, 68, 74, z1 + 1, 69, 107, z1 + 4, PAL.ironDark, MAT_METAL);
  fillBox(g, 91, 74, z1 + 1, 92, 107, z1 + 4, PAL.ironDark, MAT_METAL);

  // Pointed Gothic Lancet Stained-Glass Windows (alternating Crimson & Amber) on ALL 4 Facades (18 glassPanes)
  const lancetWindows = [
    // South Ground & Upper
    { side: 'front', x: 32, z: z1, y0: 38, y1: 58, hw: 5, tint: 0xe84a4a },
    { side: 'front', x: 54, z: z1, y0: 38, y1: 58, hw: 5, tint: 0xffb347 },
    { side: 'front', x: 106, z: z1, y0: 38, y1: 58, hw: 5, tint: 0xffb347 },
    { side: 'front', x: 128, z: z1, y0: 38, y1: 58, hw: 5, tint: 0xe84a4a },
    { side: 'front', x: 32, z: z1, y0: 84, y1: 106, hw: 5, tint: 0xffb347 },
    { side: 'front', x: 128, z: z1, y0: 84, y1: 106, hw: 5, tint: 0xffb347 },
    // North Ground & Upper
    { side: 'rear', x: 32, z: z0, y0: 38, y1: 58, hw: 5, tint: 0xe84a4a },
    { side: 'rear', x: 80, z: z0, y0: 38, y1: 60, hw: 7, tint: 0xffb347 },
    { side: 'rear', x: 128, z: z0, y0: 38, y1: 58, hw: 5, tint: 0xe84a4a },
    { side: 'rear', x: 32, z: z0, y0: 84, y1: 106, hw: 5, tint: 0xffb347 },
    { side: 'rear', x: 80, z: z0, y0: 84, y1: 108, hw: 7, tint: 0xe84a4a },
    { side: 'rear', x: 128, z: z0, y0: 84, y1: 106, hw: 5, tint: 0xffb347 },
    // East Ground & Upper
    { side: 'right', x: x1, z: 33, y0: 38, y1: 58, hw: 5, tint: 0xe84a4a },
    { side: 'right', x: x1, z: 59, y0: 38, y1: 58, hw: 5, tint: 0xffb347 },
    { side: 'right', x: x1, z: 85, y0: 38, y1: 58, hw: 5, tint: 0xffb347 },
    { side: 'right', x: x1, z: 111, y0: 38, y1: 58, hw: 5, tint: 0xe84a4a },
    { side: 'right', x: x1, z: 59, y0: 84, y1: 106, hw: 5, tint: 0xe84a4a },
    { side: 'right', x: x1, z: 85, y0: 84, y1: 106, hw: 5, tint: 0xffb347 },
    // West Ground & Upper flanking Obsidian Chimney
    { side: 'left', x: x0, z: 33, y0: 38, y1: 58, hw: 5, tint: 0xffb347 },
    { side: 'left', x: x0, z: 111, y0: 38, y1: 58, hw: 5, tint: 0xe84a4a },
    { side: 'left', x: x0, z: 33, y0: 84, y1: 106, hw: 5, tint: 0xe84a4a },
    { side: 'left', x: x0, z: 111, y0: 84, y1: 106, hw: 5, tint: 0xffb347 },
  ];

  for (const w of lancetWindows) {
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      clearBox(g, w.x - w.hw, w.y0, w.z - 5, w.x + w.hw, w.y1 - 4, w.z + 5);
      for (let dy = 0; dy <= 5; dy++) {
        const pw = Math.max(0, w.hw - dy);
        clearBox(g, w.x - pw, w.y1 - 4 + dy, w.z - 5, w.x + pw, w.y1 - 4 + dy, w.z + 5);
      }
      fillBox(g, w.x - w.hw - 2, w.y0 - 2, w.z - 1, w.x + w.hw + 2, w.y0 - 1, w.z + dir * 4, PAL.ironDark, MAT_METAL);
      fillBox(g, w.x - w.hw - 2, w.y1 + 1, w.z - 1, w.x + w.hw + 2, w.y1 + 3, w.z + dir * 4, PAL.ironDark, MAT_METAL);
      fillBox(g, w.x, w.y0, w.z, w.x, w.y1, w.z, PAL.ironDark, MAT_METAL);
      fillBox(g, w.x - w.hw, Math.round((w.y0 + w.y1) * 0.5), w.z, w.x + w.hw, Math.round((w.y0 + w.y1) * 0.5), w.z, PAL.ironDark, MAT_METAL);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x), toY((w.y0 + w.y1) * 0.5), toZ(w.z - dir * 2.5)]),
        rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)]),
        tint: w.tint,
      }));
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      clearBox(g, w.x - 5, w.y0, w.z - w.hw, w.x + 5, w.y1 - 4, w.z + w.hw);
      for (let dy = 0; dy <= 5; dy++) {
        const pw = Math.max(0, w.hw - dy);
        clearBox(g, w.x - 5, w.y1 - 4 + dy, w.z - pw, w.x + 5, w.y1 - 4 + dy, w.z + pw);
      }
      fillBox(g, w.x - 1, w.y0 - 2, w.z - w.hw - 2, w.x + dir * 4, w.y0 - 1, w.z + w.hw + 2, PAL.ironDark, MAT_METAL);
      fillBox(g, w.x - 1, w.y1 + 1, w.z - w.hw - 2, w.x + dir * 4, w.y1 + 3, w.z + w.hw + 2, PAL.ironDark, MAT_METAL);
      fillBox(g, w.x, w.y0, w.z, w.x, w.y1, w.z, PAL.ironDark, MAT_METAL);
      fillBox(g, w.x, Math.round((w.y0 + w.y1) * 0.5), w.z - w.hw, w.x, Math.round((w.y0 + w.y1) * 0.5), w.z + w.hw, PAL.ironDark, MAT_METAL);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x - dir * 2.5), toY((w.y0 + w.y1) * 0.5), toZ(w.z)]),
        rotation: Object.freeze([0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)]),
        tint: w.tint,
      }));
    }
  }

  // Deep Crimson Velvet Gothic Wall Banners & Balcony Drapes (`clothParts`)
  fillBox(g, 39, 106, z1 + 1, 49, 108, z1 + 5, PAL.ironDark, MAT_METAL);
  fillBox(g, 111, 106, z1 + 1, 121, 108, z1 + 5, PAL.ironDark, MAT_METAL);
  fillBox(g, 59, 105, z0 - 4, 69, 107, z0, PAL.ironDark, MAT_METAL);
  fillBox(g, 91, 105, z0 - 4, 101, 107, z0, PAL.ironDark, MAT_METAL);
  clothParts.push(
    Object.freeze({
      position: Object.freeze([toX(44), toY(94), toZ(z1 + 4.8)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
      tint: PAL.drapeCrimson,
      pin: 'top',
      amplitude: 0.06,
      phase: 0,
    }),
    Object.freeze({
      position: Object.freeze([toX(116), toY(94), toZ(z1 + 4.8)]),
      rotation: Object.freeze([0, 0, 0]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
      tint: PAL.drapeCrimson,
      pin: 'top',
      amplitude: 0.06,
      phase: 0.75,
    }),
    Object.freeze({
      position: Object.freeze([toX(64), toY(94), toZ(z0 - 3.5)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(24 * VS).toFixed(4)]),
      tint: PAL.drapeCrimson,
      pin: 'top',
      amplitude: 0.06,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toX(96), toY(94), toZ(z0 - 3.5)]),
      rotation: Object.freeze([0, Math.PI, 0]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(24 * VS).toFixed(4)]),
      tint: PAL.drapeCream,
      pin: 'top',
      amplitude: 0.06,
      phase: 2.25,
    })
  );
}

/**
 * 3. Walkable Two-Story Interior: Cinder Parlor, Solid Obsidian Stair & Upper Stargazing Study
 */
function buildSpireHouseInterior(g) {
  // Floor 1 Stargazing Study Deck (y = 71..72)
  fillBox(g, 25, 71, 25, 135, FLOOR2_Y, 119, (x, y, z) =>
    y === 71 ? PAL.ironDark : ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? PAL.floorA : PAL.floorB));

  // Solid Obsidian & Iron Staircase climbing from Floor 0 (y = 20) to Floor 1 (y = 72) along East wall
  clearBox(g, 113, 71, 46, 129, 73, 76);
  for (let step = 0; step < 26; step++) {
    const sy = 21 + step * 2;
    const sz = 104 - Math.floor(step * 2.1);
    fillBox(g, 114, sy - 1, sz - 2, 126, sy, sz, PAL.obsidianQuoin);
    fillBox(g, 112, sy, sz - 1, 113, sy + 11, sz, PAL.ironDark, MAT_METAL);
  }
  // Iron stairwell guardrail on Floor 1
  fillBox(g, 111, 84, 46, 112, 86, 76, PAL.ironDark, MAT_METAL);
  for (let bz = 48; bz <= 74; bz += 6) {
    fillBox(g, 111, 73, bz, 112, 83, bz + 1, PAL.ironDark, MAT_METAL);
  }

  // Floor 0 Central Obsidian Parlor Table with Brass Candelabrum & North Curio Cabinet
  fillBox(g, 66, 33, 68, 94, 34, 84, PAL.obsidianQuoin);
  for (const [lx, lz] of [[68, 70], [92, 70], [68, 82], [92, 82]]) {
    fillBox(g, lx, 21, lz, lx + 2, 32, lz + 2, PAL.ironDark, MAT_METAL);
  }
  fillBox(g, 78, 35, 75, 82, 37, 77, PAL.bronzeGold, MAT_METAL);
  setVox(g, 80, 38, 76, PAL.emberCore, MAT_LAMP);

  // Floor 1 Brass Stargazing Telescope on South Balcony & Study Bookshelf Cabinet on North Wall
  fillBox(g, CX - 2, 73, 129, CX + 2, 83, 132, PAL.ironDark, MAT_METAL);
  fillBox(g, CX - 1, 84, 128, CX + 1, 88, 134, PAL.bronzeGold, MAT_METAL);
  fillBox(g, 62, 73, 25, 98, 102, 31, PAL.obsidianQuoin);
}

/**
 * 4. Steep Gothic Obsidian-Slate Spire Roof, Iron-Thorn Ridge Cresting & Crowning Octagonal Spirelet
 */
function buildGothicSpireRoofAndThornCrest(g) {
  const ridgeX = CX; // 80 -> North-South steep gothic gable ridge

  // Steep Gothic Pitched Obsidian-Slate Roof sloping East & West (x = 12..148, z = 14..130, y = 114..184)
  for (let dx = -68; dx <= 68; dx++) {
    const gx = ridgeX + dx;
    const adx = Math.abs(dx);
    const ry = 182 - Math.floor(adx * 0.96);
    for (let gz = 14; gz <= 130; gz++) {
      // Leave clean clearance for the West obsidian chimney stack (x = 14..25, z = 64..80)
      if (gx >= 14 && gx <= 25 && gz >= 64 && gz <= 80) continue;
      setVox(g, gx, ry - 1, gz, PAL.ironDark, MAT_METAL);
      const isBarge = gz <= 16 || gz >= 128;
      const isRib = (gz - 14) % 8 === 0;
      const col = isBarge ? PAL.ironDark : (isRib ? PAL.roofAlt : PAL.roofObsidian);
      setVox(g, gx, ry, gz, col, isBarge ? MAT_METAL : null);
      if (isRib) {
        setVox(g, gx, ry + 1, gz, PAL.roofAlt);
      }
    }
  }

  // Sculpted Gothic Crimson-and-Obsidian Gable Pediments (North z = 20..24, South z = 120..124)
  for (const gz of [20, 120]) {
    for (let dx = -58; dx <= 58; dx++) {
      const gx = ridgeX + dx;
      const topY = 180 - Math.floor(Math.abs(dx) * 0.96);
      for (let y = PLATE + 1; y <= topY; y++) {
        const isRib = Math.abs(dx) <= 2 || Math.abs(dx) % 18 <= 1 || y === 142;
        fillBox(g, gx, y, gz, gx, y, gz + 4, isRib ? PAL.ironDark : PAL.wallCrimsonB, isRib ? MAT_METAL : null);
      }
    }
  }
  // Ornate Circular Bronze Rose-Window Medallion on South Gable Wall (y = 138..154, z = 125..126)
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 7.4) continue;
      const isSpoke = d >= 5.5 || Math.abs(dx) <= 1 || Math.abs(dy) <= 1;
      setVox(g, CX + dx, 146 + dy, 125, isSpoke ? PAL.bronzeGold : PAL.emberMid, isSpoke ? MAT_METAL : MAT_LAMP);
    }
  }

  // Hanging Wrought-Iron Stargazing Lantern under South Gable Peak (kineticParts)
  fillBox(g, CX, 174, 128, CX, 180, 128, PAL.ironDark, MAT_METAL);
  fillBox(g, CX - 2, 168, 126, CX + 2, 173, 130, PAL.ironDark, MAT_METAL);
  fillBox(g, CX - 1, 169, 127, CX + 1, 172, 129, PAL.emberCore, MAT_LAMP);

  // Crimson Ridge Beam & Forged-Iron Thorn Ridge Cresting Spikes (y = 182..192)
  fillBox(g, ridgeX - 2, 182, 14, ridgeX + 2, 185, 130, PAL.ridgeCrimson);
  for (let tz = 18; tz <= 126; tz += 6) {
    fillBox(g, ridgeX, 186, tz, ridgeX, 191, tz + 1, PAL.ironDark, MAT_METAL);
    if (tz % 12 === 0) setVox(g, ridgeX, 192, tz, PAL.bronzeGold, MAT_METAL);
  }

  // Crowning Central Octagonal Gothic Spirelet & Iron Lightning Finial (y = 178..216)
  for (let y = 178; y <= 212; y++) {
    const t = (y - 178) / 34;
    const r = Math.max(1, Math.round(9 * (1 - t)));
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dz) > Math.floor(r * 1.42)) continue;
        const isRing = y === 188 || y === 198 || y >= 210;
        setVox(g, CX + dx, y, CZ + dz, isRing ? PAL.bronzeGold : PAL.ironDark, MAT_METAL);
      }
    }
  }
  fillBox(g, CX, 213, CZ, CX, 218, CZ, PAL.bronzeGold, MAT_METAL);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys[0] = 'ashlar';
  g._matIndexByKey.clear();
  g._matIndexByKey.set('ashlar', 1);
  const glassPanes = [];
  const clothParts = [];

  buildObsidianFoundation(g);
  buildGothicShellBalconyAndChimney(g, glassPanes, clothParts);
  buildSpireHouseInterior(g);
  buildGothicSpireRoofAndThornCrest(g);

  ctx.inspectGrid?.(g, 'root');

  const kineticParts = Object.freeze([
    Object.freeze({
      id: 'south_gable_gothic_lantern',
      kind: 'pendulum_sway',
      pivot: Object.freeze([toX(CX), toY(180), toZ(128)]),
      axis: Object.freeze([1, 0, 0]),
      amplitudeRad: 0.065,
      frequencyHz: 0.42,
    }),
  ]);

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts,
  });

  // Shift vertex buffers directly by ORIGIN_Y so bufMinY aligns with bounds.min.y (< 0.01m)
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.25,"z":4.7813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.25,"z":3.8813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.25,"z":4.7813},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.9384,"y":0.25,"z":0.1453},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9384,"y":0.25,"z":-0.6047},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9384,"y":0.25,"z":0.1453},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.9384,"y":0.25,"z":1.1128},"yaw":3.1416},"contactLocal":{"position":{"x":0.9384,"y":0.25,"z":0.3628},"yaw":3.1416},"exitLocal":{"position":{"x":0.9384,"y":0.25,"z":1.1128},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9384,"y":0.25,"z":-0.0256},"yaw":3.1416},"contactLocal":{"position":{"x":0.9384,"y":0.25,"z":-0.7256},"yaw":3.1416},"exitLocal":{"position":{"x":0.9384,"y":0.25,"z":-0.0256},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.65,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.65,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.25,3.8813]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.9384,0.25,-0.6047],"domain":"alchemy"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.9384,0.25,0.3628]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9384,0.25,-0.7256],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.65,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.7376,14.4875,8.8626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.9019,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.6302,0.25,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.9019,0.25,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-1.6302,"z":0,"hx":1.7661,"hz":3.0638,"floorY":0.25,"ceiling":3.1},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":1.8061,"z":0,"hx":1.5902,"hz":3.0638,"floorY":0.25,"ceiling":3.1},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-1.6302,"z":0,"hx":1.7661,"hz":3.0638,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":1.8061,"z":0,"hx":1.5902,"hz":3.0638,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-0.7472,0.25,0],[1.011,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-0.7472,3.5,0],[1.011,3.5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-1.6302,0.25,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[1.8061,0.25,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-1.6302,3.5,0]},{"id":"target_f1_study_chamber","kind":"room","at":[1.8061,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_lab_hall","floorId":0,"kind":"hall","x":-1.9019,"z":0,"hx":1.4944,"hz":3.0638,"floorY":0.25,"ceiling":3.1},{"roomId":"f0_reagent_vault","floorId":0,"kind":"storage","x":1.5344,"z":0,"hx":1.862,"hz":3.0638,"floorY":0.25,"ceiling":3.1},{"roomId":"f1_observatory_loft","floorId":1,"kind":"storage","x":-1.9019,"z":0,"hx":1.4944,"hz":3.0638,"floorY":3.5,"ceiling":3.25},{"roomId":"f1_study_chamber","floorId":1,"kind":"bedroom","x":1.5344,"z":0,"hx":1.862,"hz":3.0638,"floorY":3.5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_lab_hall","to":"f0_reagent_vault","points":[[-1.1547,0.25,0],[0.6034,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_observatory_loft","to":"f1_study_chamber","points":[[-1.1547,3.5,0],[0.6034,3.5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_lab_hall","to":"f1_observatory_loft"}],"targets":[{"id":"target_f0_lab_hall","kind":"room","at":[-1.9019,0.25,0]},{"id":"target_f0_reagent_vault","kind":"room","at":[1.5344,0.25,0]},{"id":"target_f1_observatory_loft","kind":"room","at":[-1.9019,3.5,0]},{"id":"target_f1_study_chamber","kind":"room","at":[1.5344,3.5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_lab_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
