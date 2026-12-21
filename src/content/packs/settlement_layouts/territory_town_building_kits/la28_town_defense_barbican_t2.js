/**
 * LA28 Seat 1 - Territory Ashlar Barbican Portcullis Gatehouse (Tier 2)
 * (c7_town_defense_barbican_t2 / 领地城镇 T2 防御瓮城门楼 / 瓮城铁闸门)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Heavy Granite Subterranean Plinth & Wide Paved Through-Carriageway (minY = -1.0m):
 *     1.0m solid subterranean granite footing, battered anti-sapper plinth, stepped
 *     ashlar corner buttresses (> 65 m^2 footprint), and a 3.25m-wide flagstone-paved
 *     through-carriageway vault piercing South-to-North.
 *  2. Twin Flanking Ashlar Bastion Towers & Double-Arch Forged-Iron Portcullises:
 *     - Semicircular cut-stone voussoir gate arches on both South and North facades
 *       fitted with raised forged-iron spiked portcullis grilles and gilded-bronze
 *       territory shield keystones.
 *     - West Tower Guardroom with a warming hearth and real continuous hollow
 *       through-flue chimney rising cleanly through the battlement crown (`facilities.hearths`),
 *       East Tower Arsenal with halberd racks, and twin solid cut-stone staircases
 *       climbing to Floor 1.
 *  3. Upper Portcullis Winch Chamber & Patinated Copper-Eaved Watch Hall:
 *     - Full-width walkable Floor 1 watch chamber housing the heavy oak-and-iron
 *       portcullis windlass winch drum (`kineticMetadata`, `kineticParts: []`),
 *       recessed iron-framed watch windows (`glassPanes`), and crimson-gold territory
 *       banners (`clothParts`, `pin: 'top'` / `'left'`).
 *     - Twin crenellated granite corner turret battlements with four corner glass
 *       signal lanterns flanking a central patinated copper-eaved hipped watch roof.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_defense_barbican_t2';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean granite foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 180;
const DIM_Y = 200;
const DIM_Z = 128;

const CX = 90;
const CZ = 64;

const PLAN_A = 16;
const PLAN_B = 164;
const PLAN_C = 16;
const PLAN_D = 112;

const FLOOR1_Y = 20; // +0.250m carriageway & ground guardroom floor
const FLOOR2_Y = 82; // +4.125m upper portcullis winch & watch chamber floor
const PLATE = 132; // +7.250m main parapet eave plate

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
  id: entryId,
  name: '领地城镇 T2 防御瓮城门楼',
  nameEn: 'Ashlar Barbican Portcullis Gatehouse (Tier 2)',
  districtId: 'territory_town_defense_ring',
  paletteKey: 'territory_ashlar_darkiron_copper',
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 52 / 16,
  doorH: 54 / 16,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'barbican_south_portcullis_arch',
      side: 'front',
      x: toX(CX),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(52 * VS).toFixed(4),
      clearHeightM: +(54 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'barbican_north_portcullis_arch',
      side: 'rear',
      x: toX(CX),
      y: F1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(52 * VS).toFixed(4),
      clearHeightM: +(54 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_barbican_carriageway',
      name: '中央瓮城门洞通道',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(76),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(64), y: F1_M, z: toZ(16) }),
        max: Object.freeze({ x: toX(116), y: toY(76), z: toZ(112) }),
      }),
    }),
    Object.freeze({
      id: 'west_bastion_guardroom',
      name: '西角台卫兵值守室',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(80),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(22), y: F1_M, z: toZ(22) }),
        max: Object.freeze({ x: toX(58), y: toY(80), z: toZ(106) }),
      }),
    }),
    Object.freeze({
      id: 'east_bastion_arsenal',
      name: '东角台军械执勤室',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(80),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(122), y: F1_M, z: toZ(22) }),
        max: Object.freeze({ x: toX(158), y: toY(80), z: toZ(106) }),
      }),
    }),
    Object.freeze({
      id: 'upper_portcullis_winch_watch_hall',
      name: '二层千斤闸绞盘值守大厅',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(22), y: F2_M, z: toZ(22) }),
        max: Object.freeze({ x: toX(158), y: PLATE_M, z: toZ(106) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_bastion_stone_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(44), y: F1_M, z: toZ(98) }),
      end: Object.freeze({ x: toX(44), y: F2_M, z: toZ(38) }),
      widthM: +(12 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_bastion_stone_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(136), y: F1_M, z: toZ(98) }),
      end: Object.freeze({ x: toX(136), y: F2_M, z: toZ(38) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_guardroom_warming_hearth',
        floor: 0,
        position: Object.freeze([toX(20), F1_M, toZ(CZ)]),
        flueTopY: toY(182),
        continuousFlue: true,
      }),
    ]),
  }),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'west_guard_hearth', role: 'hearth', floor: 0, x: toX(26), y: F1_M, z: toZ(CZ) }),
    Object.freeze({ id: 'east_halberd_rack', role: 'weapon_rack', floor: 0, x: toX(150), y: F1_M, z: toZ(CZ) }),
    Object.freeze({ id: 'south_portcullis_winch', role: 'winch', floor: 1, x: toX(CX), y: F2_M, z: toZ(92) }),
    Object.freeze({ id: 'north_portcullis_winch', role: 'winch', floor: 1, x: toX(CX), y: F2_M, z: toZ(36) }),
  ]),
});

// Territory fortress ashlar granite, dark forged iron, patinated copper eaves, gilded bronze & crimson banners
const PAL = Object.freeze({
  foundDark: 0x3b4047,
  foundMid: 0x525861,
  foundLight: 0x6b727d,
  ashlarA: 0x8d939c,
  ashlarB: 0x79808a,
  ashlarC: 0xa5acb5,
  stoneTrim: 0xc9ced4,
  flagstoneA: 0x707780,
  flagstoneB: 0x5c626b,
  timberDark: 0x4a3524,
  timberMid: 0x6b4e35,
  floorOakA: 0x997b58,
  floorOakB: 0x7d6344,
  ironDark: 0x242830,
  ironMid: 0x424a54,
  copperDark: 0x3b5954,
  copperMid: 0x4c736c,
  copperTrim: 0x638f86,
  bronzeDark: 0x755726,
  bronzeGold: 0xd4a446,
  bronzeBright: 0xedd172,
  flameCore: 0xffe484,
  flameMid: 0xff8c2b,
  bannerRed: 0x9e2424,
  bannerGold: 0xe3b64b,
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

function setVox(g, x, y, z, color, mat = null) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, color, mat);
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
        g.set(x, y, z, c, mat);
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
 * 1. Solid Subterranean Granite Plinth (minY = -1.0m, > 65 m^2 footprint) & Paved Carriageway
 */
function buildFoundationAndPlinth(g) {
  // Solid subterranean granite foundation y = 0..15 (x = 10..170 -> 10.0m, z = 10..118 -> 6.75m => ~67.5+ m^2)
  fillBox(g, 10, 0, 10, 170, GRADE - 1, 118, (x, y, z) => {
    const outer = x <= 13 || x >= 167 || z <= 13 || z >= 115;
    return outer ? blockTone(y % 4 === 0 ? PAL.foundDark : PAL.foundMid, x, y, z, 0.05) : PAL.foundDark;
  });

  // Above-grade battered granite plinth & flagstone carriageway floor y = 16..20
  fillBox(g, 12, 16, 12, 168, FLOOR1_Y, 116, (x, y, z) => {
    if (y === FLOOR1_Y) {
      const isRoad = x >= 62 && x <= 118;
      const tile = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
      if (isRoad) return tile ? PAL.flagstoneA : PAL.flagstoneB;
      return tile ? PAL.ashlarB : PAL.ashlarA;
    }
    return y === 19 ? PAL.stoneTrim : blockTone(PAL.foundMid, x, y, z, 0.05);
  });

  // Four Massive Stepped Corner Ashlar Bastion Buttresses (y = 16..126, expanding footprint to ~73 m^2)
  const corners = [
    [PLAN_A, PLAN_C, -1, -1],
    [PLAN_B, PLAN_C, 1, -1],
    [PLAN_A, PLAN_D, -1, 1],
    [PLAN_B, PLAN_D, 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let y = 16; y <= 126; y++) {
      const quoin = Math.floor(y / 6) % 2 === 0 ? 1 : 0;
      const reach = (y < 42 ? 7 : y < 82 ? 5 : 4) + quoin;
      const x0 = sx < 0 ? cx - reach : cx - 1;
      const x1 = sx < 0 ? cx + 1 : cx + reach;
      const z0 = sz < 0 ? cz - reach : cz - 1;
      const z1 = sz < 0 ? cz + 1 : cz + reach;
      const isCap = y === 41 || y === 81 || y === 126;
      fillBox(g, x0, y, z0, x1, y, z1, isCap ? PAL.stoneTrim : (quoin ? PAL.ashlarC : PAL.ashlarB));
    }
  }
}

/**
 * 2. Twin Flanking Ashlar Bastions, Double-Arch Portcullis Carriageway, West Hearth Chimney & Windows
 */
function buildGatehouseWallsArchesAndHearth(g, glassPanes, clothParts) {
  const x0 = PLAN_A; // 16
  const x1 = PLAN_B; // 164
  const z0 = PLAN_C; // 16
  const z1 = PLAN_D; // 112

  // Perimeter Cut-Stone Ashlar Walls (y = 21..132, 5 voxels thick)
  for (let y = 21; y <= PLATE; y++) {
    const isBelt = y === 42 || y === 80 || y === 81 || y === 124;
    const wallFn = (x, yy, z) => {
      if (isBelt) return PAL.stoneTrim;
      return blockTone(yy < 80 ? PAL.ashlarB : PAL.ashlarA, x, yy, z, 0.05, 6, 4, 6);
    };
    fillBox(g, x0, y, z0, x1, y, z0 + 4, wallFn);
    fillBox(g, x0, y, z1 - 4, x1, y, z1, wallFn);
    fillBox(g, x0, y, z0, x0 + 4, y, z1, wallFn);
    fillBox(g, x1 - 4, y, z0, x1, y, z1, wallFn);
  }

  // Interior Carriageway Flanking Structural Stone Walls (x = 59..63 and x = 117..121, y = 21..81)
  fillBox(g, 59, 21, z0 + 4, 63, 81, z1 - 4, (x, y, z) => blockTone(PAL.ashlarB, x, y, z, 0.05));
  fillBox(g, 117, 21, z0 + 4, 121, 81, z1 - 4, (x, y, z) => blockTone(PAL.ashlarB, x, y, z, 0.05));
  // Interior guardroom doorways connecting carriageway to West Guardroom & East Arsenal (z = 54..74, y = 21..52)
  clearBox(g, 58, 21, 54, 64, 52, 74);
  clearBox(g, 116, 21, 54, 122, 52, 74);

  // Projecting Horizontal Molded Stringcourses & Dentil Corbel Friezes on ALL 4 Facades
  for (const [ya, yb, out] of [[41, 42, 3], [80, 82, 4], [122, 124, 4]]) {
    fillBox(g, x0 - out, ya, z0 - out, x1 + out, yb, z0, PAL.stoneTrim);
    fillBox(g, x0 - out, ya, z1, x1 + out, yb, z1 + out, PAL.stoneTrim);
    fillBox(g, x0 - out, ya, z0 - out, x0, yb, z1 + out, PAL.stoneTrim);
    fillBox(g, x1, ya, z0 - out, x1 + out, yb, z1 + out, PAL.stoneTrim);
  }
  for (let i = x0 + 6; i <= x1 - 6; i += 8) {
    fillBox(g, i - 1, 77, z0 - 3, i + 1, 79, z0, PAL.ashlarC);
    fillBox(g, i - 1, 77, z1, i + 1, 79, z1 + 3, PAL.ashlarC);
  }
  for (let i = z0 + 6; i <= z1 - 6; i += 8) {
    fillBox(g, x0 - 3, 77, i - 1, x0, 79, i + 1, PAL.ashlarC);
    fillBox(g, x1, 77, i - 1, x1 + 3, 79, i + 1, PAL.ashlarC);
  }

  // Vertical Ashlar Pilaster Ribs & ArchitecturalRelief Stepped Piers / Heraldic Arch Rings
  const pAshlarC = paint('ashlar', PAL.ashlarC);
  const pAshlarB = paint('ashlar', PAL.ashlarB);
  const pTrim = paint('ashlar', PAL.stoneTrim);
  const pBronze = paint('metal', PAL.bronzeGold);
  for (const px of [58, 122]) {
    fillBox(g, px - 3, 21, z0 - 5, px + 3, 126, z0, PAL.ashlarC);
    fillBox(g, px - 3, 21, z1, px + 3, 126, z1 + 5, PAL.ashlarC);
  }
  for (const [face, plane] of [['front', z1], ['rear', z0]]) {
    const wf = wallFrame(g, face, plane);
    steppedPier(wf, { center: 58, base: 21, spring: 80, half: 3, stone: pAshlarC, trim: pTrim });
    steppedPier(wf, { center: 122, base: 21, spring: 80, half: 3, stone: pAshlarC, trim: pTrim });
    archRing(wf, { center: CX, spring: 88, radius: 7, thickness: 2, depth: 2, stone: pTrim, joint: pAshlarB, key: pBronze });
  }
  for (const pz of [42, 86]) {
    fillBox(g, x0 - 4, 21, pz - 2, x0, 124, pz + 2, PAL.ashlarC);
    fillBox(g, x1, 21, pz - 2, x1 + 4, 124, pz + 2, PAL.ashlarC);
  }
  // Recessed blind panels on East & West flanks (2 voxels deep into 5-voxel wall)
  for (const [za, zb] of [[24, 38], [90, 104]]) {
    clearBox(g, x0, 46, za, x0 + 1, 74, zb);
    clearBox(g, x1 - 1, 46, za, x1, 74, zb);
    clearBox(g, x0, 88, za, x0 + 1, 114, zb);
    clearBox(g, x1 - 1, 88, za, x1, 114, zb);
  }

  // MONUMENTAL SOUTH & NORTH THROUGH-CARRIAGEWAY ARCHES & RAISED FORGED-IRON PORTCULLISES (x = 64..116, y = 21..75)
  for (const [az, dir] of [[z1, 1], [z0, -1]]) {
    clearBox(g, 64, 21, az - 5, 116, 54, az + 5);
    for (let dx = -26; dx <= 26; dx++) {
      const h = Math.round(Math.sqrt(Math.max(0, 676 - dx * dx)) * 0.8);
      clearBox(g, CX + dx, 54, az - 5, CX + dx, 54 + h, az + 5);
      for (let r = 1; r <= 4; r++) {
        const ya = 54 + h + r;
        const col = r === 4 ? PAL.stoneTrim : ((Math.abs(dx) + r) % 3 === 0 ? PAL.ashlarB : PAL.ashlarC);
        fillBox(g, CX + dx, ya, az + dir * 1, CX + dx, ya, az + dir * 4, col);
      }
      // Raised forged-iron portcullis grille bars & spikes hanging in arch throat (bottom at y = 57 -> 2.31m clear!)
      if (Math.abs(dx) <= 22 && dx % 6 === 0) {
        fillBox(g, CX + dx, 57, az - dir * 1, CX + dx, 54 + h, az - dir * 1, PAL.ironDark, MAT_METAL);
      }
    }
    // Horizontal portcullis cross-bars
    fillBox(g, 68, 60, az - dir * 1, 112, 61, az - dir * 1, PAL.ironMid, MAT_METAL);
    fillBox(g, 72, 68, az - dir * 1, 108, 69, az - dir * 1, PAL.ironMid, MAT_METAL);
    // Gilded-bronze territory heraldic shield keystone above gate arch
    fillBox(g, CX - 5, 74, az + dir * 3, CX + 5, 81, az + dir * 5, PAL.bronzeGold, MAT_METAL);
    fillBox(g, CX - 3, 75, az + dir * 5, CX + 3, 80, az + dir * 6, PAL.bronzeBright, MAT_METAL);
  }

  // West-Wall Guardroom Warming Hearth & Real Continuous Hollow Through-Flue Chimney (y = 16..184)
  for (let y = 16; y <= 180; y++) {
    const reach = y < 82 ? 7 : y < 132 ? 6 : 5;
    const zHalf = y < 82 ? 9 : 7;
    const isBand = y === 42 || y === 81 || y === 124 || y === 156 || y === 178;
    fillBox(g, x0 - reach, y, CZ - zHalf, x0 + 5, y, CZ + zHalf, (x, yy, z) =>
      isBand ? PAL.stoneTrim : blockTone(PAL.ashlarC, x, yy, z, 0.05));
  }
  // Chimney stone vent piers & rain cap (y = 181..184)
  for (const [ox, oz] of [[x0 - 4, CZ - 6], [x0 + 2, CZ - 6], [x0 - 4, CZ + 5], [x0 + 2, CZ + 5]]) {
    fillBox(g, ox, 181, oz, ox + 1, 183, oz + 1, PAL.stoneTrim);
  }
  fillBox(g, x0 - 5, 184, CZ - 7, x0 + 4, 184, CZ + 7, PAL.stoneTrim);
  // Open Guardroom Hearth Firebox facing East into West Guardroom (x = 16..24, z = 58..70, y = 21..40)
  clearBox(g, 16, 21, 58, 25, 40, 70);
  fillBox(g, 17, 21, 60, 21, 25, 68, PAL.flameMid, MAT_LAMP);
  // TRUE CONTINUOUS VERTICAL HOLLOW THROUGH-FLUE from firebox throat (y = 39) right through chimney top (y = 183)!
  clearBox(g, 13, 39, 61, 18, 183, 67);

  // Splayed Cruciform Arrow Slits on Floor 0 Bastion Towers (South, North, East, West)
  const arrowSlits = [
    { side: 'front', x: 37, z: z1, cy: 56 },
    { side: 'front', x: 143, z: z1, cy: 56 },
    { side: 'rear', x: 37, z: z0, cy: 56 },
    { side: 'rear', x: 143, z: z0, cy: 56 },
    { side: 'right', x: x1, z: 64, cy: 56 },
  ];
  for (const sl of arrowSlits) {
    if (sl.side === 'front' || sl.side === 'rear') {
      const dir = sl.side === 'front' ? 1 : -1;
      clearBox(g, sl.x - 1, sl.cy - 9, sl.z - 5, sl.x + 1, sl.cy + 9, sl.z + 5);
      clearBox(g, sl.x - 4, sl.cy - 1, sl.z - 2, sl.x + 4, sl.cy + 1, sl.z + 2);
      fillBox(g, sl.x - 4, sl.cy - 11, sl.z, sl.x + 4, sl.cy - 10, sl.z + dir * 3, PAL.stoneTrim);
      fillBox(g, sl.x - 4, sl.cy + 10, sl.z, sl.x + 4, sl.cy + 11, sl.z + dir * 3, PAL.stoneTrim);
    } else {
      clearBox(g, sl.x - 5, sl.cy - 9, sl.z - 1, sl.x + 5, sl.cy + 9, sl.z + 1);
      clearBox(g, sl.x - 2, sl.cy - 1, sl.z - 4, sl.x + 2, sl.cy + 1, sl.z + 4);
      fillBox(g, sl.x, sl.cy - 11, sl.z - 4, sl.x + 3, sl.cy - 10, sl.z + 4, PAL.stoneTrim);
      fillBox(g, sl.x, sl.cy + 10, sl.z - 4, sl.x + 3, sl.cy + 11, sl.z + 4, PAL.stoneTrim);
    }
  }

  // Floor 1 Recessed Iron-Framed Watch Windows on ALL 4 Facades (12 glassPanes)
  const watchWins = [
    { side: 'front', x: 37, z: z1, hw: 5 },
    { side: 'front', x: 76, z: z1, hw: 6 },
    { side: 'front', x: 104, z: z1, hw: 6 },
    { side: 'front', x: 143, z: z1, hw: 5 },
    { side: 'rear', x: 37, z: z0, hw: 5 },
    { side: 'rear', x: 76, z: z0, hw: 6 },
    { side: 'rear', x: 104, z: z0, hw: 6 },
    { side: 'rear', x: 143, z: z0, hw: 5 },
    { side: 'left', x: x0, z: 31, hw: 5 },
    { side: 'left', x: x0, z: 97, hw: 5 },
    { side: 'right', x: x1, z: 31, hw: 5 },
    { side: 'right', x: x1, z: 64, hw: 6 },
    { side: 'right', x: x1, z: 97, hw: 5 },
  ];
  for (const w of watchWins) {
    const y0 = 94;
    const y1 = 112;
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      clearBox(g, w.x - w.hw, y0, w.z - 5, w.x + w.hw, y1, w.z + 5);
      fillBox(g, w.x - w.hw - 2, y0 - 2, w.z - 1, w.x + w.hw + 2, y0 - 1, w.z + dir * 4, PAL.stoneTrim);
      fillBox(g, w.x - w.hw - 2, y1 + 1, w.z - 1, w.x + w.hw + 2, y1 + 3, w.z + dir * 4, PAL.stoneTrim);
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, PAL.ironDark, MAT_METAL);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x), toY((y0 + y1) * 0.5), toZ(w.z - dir * 1.6)]),
        rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)]),
        tint: 0xffe4a8,
      }));
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      clearBox(g, w.x - 5, y0, w.z - w.hw, w.x + 5, y1, w.z + w.hw);
      fillBox(g, w.x - 1, y0 - 2, w.z - w.hw - 2, w.x + dir * 4, y0 - 1, w.z + w.hw + 2, PAL.stoneTrim);
      fillBox(g, w.x - 1, y1 + 1, w.z - w.hw - 2, w.x + dir * 4, y1 + 3, w.z + w.hw + 2, PAL.stoneTrim);
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, PAL.ironDark, MAT_METAL);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x - dir * 1.6), toY((y0 + y1) * 0.5), toZ(w.z)]),
        rotation: Object.freeze([0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)]),
        tint: 0xffe4a8,
      }));
    }
  }

  // Crimson & Gold Territory Barbican War Banners suspended on South & North Bastion Piers (`clothParts`, pin='top')
  const wallBanners = [
    { x: 58, y: 98, z: z1 + 5.8, rotY: 0, tint: PAL.bannerRed },
    { x: 122, y: 98, z: z1 + 5.8, rotY: 0, tint: PAL.bannerGold },
    { x: 58, y: 98, z: z0 - 5.8, rotY: Math.PI, tint: PAL.bannerRed },
    { x: 122, y: 98, z: z0 - 5.8, rotY: Math.PI, tint: PAL.bannerGold },
  ];
  wallBanners.forEach((b, idx) => {
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(b.x), toY(b.y), toZ(b.z)]),
      rotation: Object.freeze([0, b.rotY, 0]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(28 * VS).toFixed(4)]),
      tint: b.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: +(idx * 0.7).toFixed(2),
    }));
  });
}

/**
 * 3. Walkable Floor 1 Winch Hall, Twin Solid Stone Stairs, Portcullis Windlass & Interior Furnishings
 */
function buildBarbicanInteriorAndWinch(g) {
  // Floor 1 Bridging Watch & Winch Deck (y = 81..82) spanning full width across carriageway
  fillBox(g, 21, 81, 21, 159, FLOOR2_Y, 107, (x, y, z) =>
    y === 81 ? PAL.timberDark : ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? PAL.floorOakA : PAL.floorOakB));

  // Twin Solid Cut-Stone Staircases climbing from Floor 0 Guardrooms (y = 20) to Floor 1 (y = 82)
  clearBox(g, 38, 81, 36, 52, 83, 66);
  clearBox(g, 128, 81, 36, 142, 83, 66);
  for (let step = 0; step < 31; step++) {
    const sy = 21 + step * 2;
    const sz = 98 - Math.floor(step * 1.9);
    fillBox(g, 39, sy - 1, sz - 2, 50, sy, sz, PAL.ashlarC);
    fillBox(g, 130, sy - 1, sz - 2, 141, sy, sz, PAL.ashlarC);
  }

  // Floor 0 East Bastion Halberd & Shield Weapon Rack
  fillBox(g, 148, 21, 46, 154, 34, 82, PAL.timberDark);
  for (let hz = 50; hz <= 78; hz += 7) {
    fillBox(g, 150, 35, hz, 151, 56, hz, PAL.timberMid);
    fillBox(g, 149, 53, hz - 1, 152, 58, hz + 1, PAL.ironMid, MAT_METAL);
  }

  // Floor 1 Heavy Oak-and-Iron Portcullis Windlass Winch Drums (South z = 92 & North z = 36)
  for (const wz of [36, 92]) {
    fillBox(g, 74, 83, wz - 4, 78, 98, wz + 4, PAL.timberDark);
    fillBox(g, 102, 83, wz - 4, 106, 98, wz + 4, PAL.timberDark);
    fillBox(g, 78, 90, wz - 3, 102, 96, wz + 3, PAL.ironDark, MAT_METAL);
    fillBox(g, 106, 88, wz - 5, 108, 98, wz + 5, PAL.ironMid, MAT_METAL);
  }
}

/**
 * 4. Twin Crenellated Corner Turrets, Patinated Copper-Eaved Watch Roof, Signal Lanterns & Flagpoles
 */
function buildBattlementsAndCopperRoof(g, glassPanes, clothParts) {
  // Triple-tier cantilevered stone machicolation corbels around full perimeter (y = 124..131)
  for (let tier = 0; tier < 3; tier++) {
    const ya = 124 + tier * 2;
    const yb = ya + 1;
    const out = 2 + tier * 2;
    for (let i = 18; i <= 162; i += 8) {
      fillBox(g, i - 2, ya, 112, i + 2, yb, 112 + out, PAL.stoneTrim);
      fillBox(g, i - 2, ya, 16 - out, i + 2, yb, 16, PAL.stoneTrim);
    }
    for (let i = 18; i <= 110; i += 8) {
      fillBox(g, 16 - out, ya, i - 2, 16, yb, i + 2, PAL.stoneTrim);
      fillBox(g, 164, ya, i - 2, 164 + out, yb, i + 2, PAL.stoneTrim);
    }
  }

  // Twin Flanking Crenellated Granite Bastion Turrets (West x = 10..56, East x = 124..170, z = 10..118, y = 130..150)
  for (const [tx0, tx1] of [[10, 56], [124, 170]]) {
    fillBox(g, tx0, 130, 10, tx1, 132, 118, PAL.flagstoneA);
    for (let y = 133; y <= 150; y++) {
      const isMerlon = y >= 143;
      const isCap = y === 150;
      for (let x = tx0; x <= tx1; x++) {
        if (!isMerlon || (x - tx0) % 14 < 8 || x <= tx0 + 6 || x >= tx1 - 6) {
          fillBox(g, x, y, 10, x, y, 13, isCap ? PAL.stoneTrim : PAL.ashlarA);
          fillBox(g, x, y, 115, x, y, 118, isCap ? PAL.stoneTrim : PAL.ashlarA);
        }
      }
      for (let z = 10; z <= 118; z++) {
        if (!isMerlon || (z - 10) % 14 < 8 || z <= 16 || z >= 112) {
          fillBox(g, tx0, y, z, tx0 + 3, y, z, isCap ? PAL.stoneTrim : PAL.ashlarA);
          fillBox(g, tx1 - 3, y, z, tx1, y, z, isCap ? PAL.stoneTrim : PAL.ashlarA);
        }
      }
    }
  }

  // Four Corner Iron-Caged Glass Signal Lanterns & Bronze-Tipped Flagpoles on Bastion Turrets
  const turretCorners = [
    { x: 13, z: 13, rotY: Math.PI * 0.25 },
    { x: 167, z: 13, rotY: -Math.PI * 0.25 },
    { x: 13, z: 115, rotY: Math.PI * 0.75 },
    { x: 167, z: 115, rotY: -Math.PI * 0.75 },
  ];
  turretCorners.forEach((tc, idx) => {
    fillBox(g, tc.x - 2, 151, tc.z - 2, tc.x + 2, 153, tc.z + 2, PAL.ironDark, MAT_METAL);
    fillBox(g, tc.x - 1, 154, tc.z - 1, tc.x + 1, 159, tc.z + 1, PAL.flameCore, MAT_LAMP);
    fillBox(g, tc.x - 2, 160, tc.z - 2, tc.x + 2, 161, tc.z + 2, PAL.bronzeGold, MAT_METAL);
    fillBox(g, tc.x, 162, tc.z, tc.x, 190, tc.z, PAL.ironMid, MAT_METAL);
    fillBox(g, tc.x, 191, tc.z, tc.x, 194, tc.z, PAL.bronzeBright, MAT_METAL);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toX(tc.x), toY(156.5), toZ(tc.z + (tc.z > CZ ? 2.2 : -2.2))]),
      rotation: Object.freeze([0, tc.z > CZ ? 0 : Math.PI, 0]),
      size: Object.freeze([+(4 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
      tint: 0xffefc2,
    }));
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(tc.x), toY(180), toZ(tc.z)]),
      rotation: Object.freeze([0, tc.rotY, 0]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(10 * VS).toFixed(4)]),
      tint: idx % 2 === 0 ? PAL.bannerRed : PAL.bannerGold,
      pin: 'left',
      amplitude: 0.08,
      phase: +(idx * 0.75).toFixed(2),
    }));
  });

  // Central Patinated Verdigris-Copper Hipped Watch-Hall Roof bridging between the Twin Bastions (x = 50..130, z = 10..118, y = 131..174)
  for (let step = 0; step <= 40; step++) {
    const ry = 131 + step;
    const x0 = 50 + Math.floor(step * 0.55);
    const x1 = 130 - Math.floor(step * 0.55);
    const z0 = 10 + Math.floor(step * 1.25);
    const z1 = 118 - Math.floor(step * 1.25);
    if (x0 >= x1 || z0 >= z1) break;
    const isEave = step <= 2;
    const isRibRow = step % 6 === 0;
    fillBox(g, x0, ry, z0, x1, ry, z1, (x, y, z) => {
      const isEdge = x <= x0 + 1 || x >= x1 - 1 || z <= z0 + 1 || z >= z1 - 1;
      if (isEave && isEdge) return PAL.bronzeGold;
      if (isRibRow && isEdge) return PAL.copperTrim;
      return (x - x0) % 8 === 0 ? PAL.copperDark : PAL.copperMid;
    }, isEave ? MAT_METAL : null);
  }
  // Gilded-bronze watch-hall roof ridge cresting & twin finials (y = 171..178)
  fillBox(g, 72, 171, CZ - 2, 108, 174, CZ + 2, PAL.bronzeGold, MAT_METAL);
  for (const fx of [74, 106]) {
    fillBox(g, fx - 1, 175, CZ - 1, fx + 1, 179, CZ + 1, PAL.bronzeBright, MAT_METAL);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndPlinth(g);
  buildGatehouseWallsArchesAndHearth(g, glassPanes, clothParts);
  buildBarbicanInteriorAndWinch(g);
  buildBattlementsAndCopperRoof(g, glassPanes, clothParts);

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'south_portcullis_windlass',
      kind: 'rotate',
      pivot: Object.freeze([toX(CX), toY(93), toZ(92)]),
      axis: Object.freeze([1, 0, 0]),
      speedRad: 0.35,
    }),
    Object.freeze({
      id: 'north_portcullis_windlass',
      kind: 'rotate',
      pivot: Object.freeze([toX(CX), toY(93), toZ(36)]),
      axis: Object.freeze([1, 0, 0]),
      speedRad: 0.35,
    }),
  ]);

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts: Object.freeze([]),
  });

  // Shift vertex buffers directly by ORIGIN_Y and sync buffer/object bounds for LOD0 & LOD1 zero-drift alignment
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  // Attach required metadata directly to handle
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = Object.freeze([]);
  h.kineticMetadata = kineticMetadata;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_barbican_t2_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
  Object.freeze({
    id: 'sock_barbican_t2_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'town_defense_barbican_t2_station',
      kind: 'station',
      domain: 'defense_barbican',
      socket: 'sock_barbican_t2_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,9.5,10],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"central_barbican_carriageway","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":2.8,"floorY":0,"ceiling":3.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"central_barbican_carriageway"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"central_barbican_carriageway","floorId":0,"kind":"hall","x":-1.8225,"z":0,"hx":2.1775,"hz":2.8,"floorY":0,"ceiling":3.6},{"roomId":"central_barbican_carriageway_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":2.8}],"connectors":[{"id":"door_alt_central_barbican_carriageway_alcove","kind":"doorway","from":"central_barbican_carriageway","to":"central_barbican_carriageway_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8225,0,0]},{"id":"central_barbican_carriageway_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"central_barbican_carriageway"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
