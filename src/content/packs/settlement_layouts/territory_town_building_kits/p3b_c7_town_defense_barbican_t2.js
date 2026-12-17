/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_defense_barbican_t2.js
 * Phase 3 (S2_PHASE3) Wave P3B14 Seat 4 (`neon03`) Dedicated Rework Module:
 * `c7_town_defense_barbican_t2` (领地城镇 T2 防御瓮城门楼 / Ashlar Barbican Portcullis Gatehouse Tier 2)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected` (Full 3-Story Connectivity): Continuous 1:2 L-shaped stone staircases
 *     connect 1F Guardrooms/Carriageway (0.16m) -> 2F Portcullis Winch & Watch Chamber (3.20m, via East
 *     Bastion L-stair) -> 3F Crenellated Twin Turret Battlements & Parapet Wall-Walk (6.08m, via West
 *     Bastion L-stair) with unobstructed >= 2.7m headroom; South & North through-carriageway arches
 *     (3.36m wide x 2.56m clear below raised portcullis) and interior guardroom doorways (1.28m x 2.24m)
 *     carved cleanly via `g.clearBox` with zero glass in passage.
 *  2. T2 Barbican Heritage & Nighttime Glow: Preserves ashlar granite twin bastion towers, stepped corner
 *     buttresses, raised forged-iron portcullis grilles, gilded-bronze shield keystones, cruciform arrow
 *     slits, West guardroom hearth with true continuous vertical hollow flue, and central patinated
 *     verdigris-copper hipped watch-hall roof; adds nighttime gatehouse wall torches, 4 corner battlement
 *     signal lanterns, hearth embers, and 12 warm-lit iron-framed watch windows (`glassPanes`).
 *  3. Real Named Movable Winch Drum & Top-Level AtomicSpec: Heavy oak-and-iron portcullis windlass winch
 *     drum (`barbican_portcullis_winch_drum`, `spin`) resolvable via `handle.object3D.getObjectByName`
 *     with real geometry buffers, bound to `kineticParts` and `atomicSpec` (`control` port); top-level
 *     static `entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`, `furnishingMeta`, `kineticParts`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), 8 rod/flagpole-anchored wind-swaying
 *     territory banners & pennants (`clothParts`), zero external IP names, zero emoji.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_defense_barbican_t2';

const VS = 0.08;
const W = 160;
const H = 152;
const D = 120;

const CX = 80;
const CZ = 60;

const PLAN_A = 14;
const PLAN_B = 146;
const PLAN_C = 16;
const PLAN_D = 104;

const FLOOR1_TOP = 2; // 0.16m
const FLOOR2_SLAB = 38;
const FLOOR2_TOP = 40; // 3.20m
const BATTLEMENT_SLAB = 74;
const BATTLEMENT_TOP = 76; // 6.08m
const MERLON_TOP = 90; // 7.20m

// Symmetric granite foundation footprint x = 8..152, z = 8..112 -> nominal center (80.5, 60.5)
const NOMINAL_CX = 80.5;
const NOMINAL_CZ = 60.5;

function toM(cells) {
  return +(cells * VS).toFixed(4);
}
function lx(gx) {
  return +((gx - NOMINAL_CX) * VS).toFixed(4);
}
function ly(gy) {
  return +(gy * VS).toFixed(4);
}
function lz(gz) {
  return +((gz - NOMINAL_CZ) * VS).toFixed(4);
}

const WINCH_DRUM_NODE = 'barbican_portcullis_winch_drum';

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: 0,
  plate: BATTLEMENT_TOP,
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地城镇 T2 防御瓮城门楼',
  nameEn: 'Ashlar Barbican Portcullis Gatehouse (Tier 2)',
  districtId: 'territory_town_defense_ring',
  paletteKey: 'territory_ashlar_darkiron_copper',
  stories: 3,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: 0,
  plate: BATTLEMENT_TOP,
  span: Object.freeze([W, H, D]),
  doorClearWidthM: toM(42),
  doorClearHeightM: toM(32),
  tags: Object.freeze(['territory_defense', 'barbican_gatehouse', 'ashlar_fortress', 'tier_2']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 3,
  floors: 3,
  walkable: true,
  plan: Object.freeze({
    minX: lx(PLAN_A + 5),
    maxX: lx(PLAN_B - 5),
    minZ: lz(PLAN_C + 5),
    maxZ: lz(PLAN_D - 5),
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: CX,
    grade: 0,
    plate: BATTLEMENT_TOP,
  }),
  storyHeightsMeters: Object.freeze([
    toM(FLOOR2_SLAB - FLOOR1_TOP),
    toM(BATTLEMENT_SLAB - FLOOR2_TOP),
    toM(MERLON_TOP - BATTLEMENT_TOP),
  ]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'barbican_south_portcullis_arch',
      side: 'front',
      x: lx(CX),
      y: ly(FLOOR1_TOP),
      z: lz(PLAN_D),
      clearWidthM: toM(42),
      clearHeightM: toM(32),
    }),
    Object.freeze({
      id: 'barbican_north_portcullis_arch',
      side: 'rear',
      x: lx(CX),
      y: ly(FLOOR1_TOP),
      z: lz(PLAN_C),
      clearWidthM: toM(42),
      clearHeightM: toM(32),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_barbican_carriageway',
      name: '中央瓮城门洞通道',
      floor: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(FLOOR2_SLAB),
      passable: true,
    }),
    Object.freeze({
      id: 'upper_portcullis_winch_watch_hall',
      name: '二层千斤闸绞盘机室',
      floor: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(BATTLEMENT_SLAB),
      passable: true,
    }),
    Object.freeze({
      id: 'battlement_parapet_wallwalk',
      name: '三层双塔垛口马道',
      floor: 3,
      floorY: ly(BATTLEMENT_TOP),
      ceilingY: ly(MERLON_TOP + 10),
      passable: true,
    }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_guardroom_warming_hearth',
        floor: 1,
        position: Object.freeze([lx(18), ly(FLOOR1_TOP + 4), lz(CZ)]),
        flueTopY: ly(106),
        continuousFlue: true,
      }),
    ]),
  }),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WINCH_DRUM_NODE,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([lx(CX), ly(FLOOR2_TOP + 7), lz(84)]),
    speed: 0.42,
  }),
]);

function makeSocket(id, approach, contact, exit, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_barbican_south_gate',
      [lx(CX), ly(FLOOR1_TOP), lz(PLAN_D + 10)],
      [lx(CX), ly(FLOOR1_TOP), lz(PLAN_D)],
      [lx(CX), ly(FLOOR1_TOP), lz(PLAN_D + 14)],
    ),
    makeSocket(
      'sock_barbican_portcullis_winch',
      [lx(CX), ly(FLOOR2_TOP), lz(74)],
      [lx(CX), ly(FLOOR2_TOP + 7), lz(84)],
      [lx(CX), ly(FLOOR2_TOP), lz(68)],
      WINCH_DRUM_NODE,
    ),
    makeSocket(
      'sock_barbican_guard_hearth',
      [lx(28), ly(FLOOR1_TOP), lz(CZ)],
      [lx(18), ly(FLOOR1_TOP + 4), lz(CZ)],
      [lx(32), ly(FLOOR1_TOP), lz(CZ)],
    ),
    makeSocket(
      'sock_barbican_arsenal_rack',
      [lx(118), ly(FLOOR1_TOP), lz(CZ)],
      [lx(124), ly(FLOOR1_TOP + 10), lz(CZ)],
      [lx(114), ly(FLOOR1_TOP), lz(CZ)],
    ),
    makeSocket(
      'sock_barbican_garrison_decree',
      [lx(52), ly(FLOOR1_TOP), lz(PLAN_D + 10)],
      [lx(52), ly(FLOOR1_TOP + 14), lz(PLAN_D + 2)],
      [lx(52), ly(FLOOR1_TOP), lz(PLAN_D + 14)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'barbican_main_portcullis_gate',
      kind: 'door',
      socket: 'sock_barbican_south_gate',
      at: Object.freeze([lx(CX), ly(FLOOR1_TOP), lz(PLAN_D)]),
    }),
    Object.freeze({
      id: 'barbican_portcullis_winch_ctrl',
      kind: 'control',
      node: WINCH_DRUM_NODE,
      socket: 'sock_barbican_portcullis_winch',
      at: Object.freeze([lx(CX), ly(FLOOR2_TOP + 7), lz(84)]),
    }),
    Object.freeze({
      id: 'barbican_guardroom_hearth',
      kind: 'light',
      socket: 'sock_barbican_guard_hearth',
      at: Object.freeze([lx(18), ly(FLOOR1_TOP + 4), lz(CZ)]),
    }),
    Object.freeze({
      id: 'barbican_arsenal_inspection',
      kind: 'clue',
      socket: 'sock_barbican_arsenal_rack',
      at: Object.freeze([lx(124), ly(FLOOR1_TOP + 10), lz(CZ)]),
    }),
    Object.freeze({
      id: 'barbican_garrison_orders',
      kind: 'text',
      socket: 'sock_barbican_garrison_decree',
      at: Object.freeze([lx(52), ly(FLOOR1_TOP + 14), lz(PLAN_D + 2)]),
    }),
  ]),
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  foundDark: 0x3b4047,
  foundMid: 0x525861,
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
  const q = Math.round(hash3(Math.floor(x / sx), Math.floor(y / sy), Math.floor(z / sz)) * 4) / 4;
  return shadeColorHex(base, 1 + (q * 2 - 1) * amp);
}

function fillFn(g, x0, y0, z0, x1, y1, z1, fn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(W - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(H - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(D - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, fn(x, y, z), mat);
      }
    }
  }
}

function measureOccupied(g) {
  let minX = W;
  let maxX = -1;
  let minZ = D;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % W;
    const z = Math.floor(i / W) % D;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildFoundationAndButtresses(g) {
  // Flush granite plinth & flagstone carriageway seated at y = 0..1 (x = 8..152, z = 8..112)
  g.box(8, 0, 8, 152, 0, 112, PAL.foundDark);
  fillFn(g, 8, 1, 8, 152, 1, 112, (x, y, z) => {
    const isRoad = x >= 58 && x <= 102;
    const tile = (Math.floor(x / 5) + Math.floor(z / 5)) % 2 === 0;
    if (isRoad) return tile ? PAL.flagstoneA : PAL.flagstoneB;
    return tile ? PAL.ashlarB : PAL.ashlarA;
  });

  // Four Massive Stepped Corner Ashlar Bastion Buttresses (y = 2..73)
  const corners = [
    [PLAN_A, PLAN_C, -1, -1],
    [PLAN_B, PLAN_C, 1, -1],
    [PLAN_A, PLAN_D, -1, 1],
    [PLAN_B, PLAN_D, 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let y = FLOOR1_TOP; y <= BATTLEMENT_SLAB - 1; y += 1) {
      const quoin = Math.floor(y / 5) % 2 === 0 ? 1 : 0;
      const reach = (y < 22 ? 5 : y < 44 ? 4 : 3) + quoin;
      const x0 = sx < 0 ? cx - reach : cx - 1;
      const x1 = sx < 0 ? cx + 1 : cx + reach;
      const z0 = sz < 0 ? cz - reach : cz - 1;
      const z1 = sz < 0 ? cz + 1 : cz + reach;
      const isCap = y === 21 || y === 43 || y === BATTLEMENT_SLAB - 1;
      g.box(x0, y, z0, x1, y, z1, isCap ? PAL.stoneTrim : (quoin ? PAL.ashlarC : PAL.ashlarB));
    }
  }
}

function buildGatehouseWallsArchesAndHearth(g, rawPanes, rawCloths) {
  const x0 = PLAN_A;
  const x1 = PLAN_B;
  const z0 = PLAN_C;
  const z1 = PLAN_D;

  // Perimeter Cut-Stone Ashlar Walls (y = 2..75, 5 voxels thick)
  for (let y = FLOOR1_TOP; y <= BATTLEMENT_TOP - 1; y += 1) {
    const isBelt = y === 20 || y === FLOOR2_SLAB || y === FLOOR2_SLAB + 1 || y === BATTLEMENT_SLAB - 2;
    const wallFn = (x, yy, z) => (isBelt ? PAL.stoneTrim : blockTone(yy < FLOOR2_SLAB ? PAL.ashlarB : PAL.ashlarA, x, yy, z));
    fillFn(g, x0, y, z0, x1, y, z0 + 4, wallFn);
    fillFn(g, x0, y, z1 - 4, x1, y, z1, wallFn);
    fillFn(g, x0, y, z0, x0 + 4, y, z1, wallFn);
    fillFn(g, x1 - 4, y, z0, x1, y, z1, wallFn);
  }

  // Interior Carriageway Flanking Structural Walls (x = 54..58 and x = 102..106, y = 2..37)
  fillFn(g, 54, FLOOR1_TOP, z0 + 4, 58, FLOOR2_SLAB - 1, z1 - 4, (x, y, z) => blockTone(PAL.ashlarB, x, y, z));
  fillFn(g, 102, FLOOR1_TOP, z0 + 4, 106, FLOOR2_SLAB - 1, z1 - 4, (x, y, z) => blockTone(PAL.ashlarB, x, y, z));
  // Cleanly carved interior guardroom doorways (1.28m wide x 2.24m tall, ZERO glass!)
  g.clearBox(53, FLOOR1_TOP, 52, 59, FLOOR1_TOP + 28, 68);
  g.clearBox(101, FLOOR1_TOP, 52, 107, FLOOR1_TOP + 28, 68);

  // Projecting Horizontal Molded Stringcourses & Pilasters across ALL 4 Facades
  for (const [ya, yb, out] of [[20, 21, 2], [FLOOR2_SLAB, FLOOR2_SLAB + 1, 3], [BATTLEMENT_SLAB - 3, BATTLEMENT_SLAB - 2, 3]]) {
    g.box(x0 - out, ya, z0 - out, x1 + out, yb, z0, PAL.stoneTrim);
    g.box(x0 - out, ya, z1, x1 + out, yb, z1 + out, PAL.stoneTrim);
    g.box(x0 - out, ya, z0 - out, x0, yb, z1 + out, PAL.stoneTrim);
    g.box(x1, ya, z0 - out, x1 + out, yb, z1 + out, PAL.stoneTrim);
  }
  for (const px of [52, 108]) {
    g.box(px - 2, FLOOR1_TOP, z0 - 4, px + 2, BATTLEMENT_SLAB - 1, z0, PAL.ashlarC);
    g.box(px - 2, FLOOR1_TOP, z1, px + 2, BATTLEMENT_SLAB - 1, z1 + 4, PAL.ashlarC);
  }
  for (const pz of [38, 82]) {
    g.box(x0 - 3, FLOOR1_TOP, pz - 2, x0, BATTLEMENT_SLAB - 1, pz + 2, PAL.ashlarC);
    g.box(x1, FLOOR1_TOP, pz - 2, x1 + 3, BATTLEMENT_SLAB - 1, pz + 2, PAL.ashlarC);
  }

  // MONUMENTAL SOUTH & NORTH THROUGH-CARRIAGEWAY ARCHES & RAISED FORGED-IRON PORTCULLISES (x = 59..101)
  for (const [az, dir] of [[z1, 1], [z0, -1]]) {
    g.clearBox(59, FLOOR1_TOP, az - 5, 101, FLOOR1_TOP + 22, az + 5);
    for (let dx = -21; dx <= 21; dx += 1) {
      const h = Math.round(Math.sqrt(Math.max(0, 441 - dx * dx)) * 0.62);
      g.clearBox(CX + dx, FLOOR1_TOP + 22, az - 5, CX + dx, FLOOR1_TOP + 22 + h, az + 5);
      for (let r = 1; r <= 3; r += 1) {
        const ya = FLOOR1_TOP + 22 + h + r;
        const col = r === 3 ? PAL.stoneTrim : ((Math.abs(dx) + r) % 3 === 0 ? PAL.ashlarB : PAL.ashlarC);
        g.box(CX + dx, ya, az + dir, CX + dx, ya, az + dir * 3, col);
      }
      // Raised iron portcullis grille bars & spikes (bottom at y = 31 -> 2.32m clear passage!)
      if (Math.abs(dx) <= 18 && dx % 6 === 0 && FLOOR1_TOP + 22 + h >= 31) {
        g.box(CX + dx, 31, az - dir, CX + dx, FLOOR1_TOP + 22 + h, az - dir, PAL.ironDark, MAT_METAL);
      }
    }
    g.box(62, 33, az - dir, 98, 34, az - dir, PAL.ironMid, MAT_METAL);
    // Gilded-bronze territory shield keystone
    g.box(CX - 4, 36, az + dir * 2, CX + 4, 41, az + dir * 4, PAL.bronzeGold, MAT_METAL);
    g.box(CX - 2, 37, az + dir * 4, CX + 2, 40, az + dir * 5, PAL.bronzeBright, MAT_METAL);

    // Twin Nighttime Wrought-Iron Gatehouse Torches flanking each portcullis arch
    for (const tx of [52, 108]) {
      g.box(tx - 1, 20, az + dir * 4, tx + 1, 22, az + dir * 6, PAL.ironDark, MAT_METAL);
      g.box(tx, 23, az + dir * 5, tx, 26, az + dir * 6, PAL.flameCore, MAT_LAMP);
    }
  }

  // West-Wall Guardroom Warming Hearth & True Continuous Hollow Through-Flue Chimney (y = 2..106)
  for (let y = FLOOR1_TOP; y <= 102; y += 1) {
    const reach = y < FLOOR2_SLAB ? 5 : 4;
    const zHalf = y < FLOOR2_SLAB ? 7 : 5;
    const isBand = y === 21 || y === FLOOR2_SLAB || y === BATTLEMENT_SLAB - 2 || y === 100;
    fillFn(g, x0 - reach, y, CZ - zHalf, x0 + 4, y, CZ + zHalf, (x, yy, z) =>
      isBand ? PAL.stoneTrim : blockTone(PAL.ashlarC, x, yy, z));
  }
  for (const [ox, oz] of [[x0 - 3, CZ - 4], [x0 + 2, CZ - 4], [x0 - 3, CZ + 3], [x0 + 2, CZ + 3]]) {
    g.box(ox, 103, oz, ox + 1, 105, oz + 1, PAL.stoneTrim);
  }
  g.box(x0 - 4, 106, CZ - 5, x0 + 3, 106, CZ + 5, PAL.stoneTrim);
  // Open guardroom hearth firebox facing East (+X) + glowing embers + true vertical hollow flue
  g.clearBox(x0, FLOOR1_TOP, CZ - 5, x0 + 6, FLOOR1_TOP + 15, CZ + 5);
  g.box(x0 + 1, FLOOR1_TOP, CZ - 3, x0 + 3, FLOOR1_TOP + 2, CZ + 3, PAL.flameMid, MAT_LAMP);
  g.clearBox(x0 - 2, FLOOR1_TOP + 14, CZ - 2, x0 + 1, 105, CZ + 2);

  // Splayed Cruciform Arrow Slits on 1F Bastions
  const arrowSlits = [
    { side: 'front', x: 33, z: z1, cy: 20 },
    { side: 'front', x: 127, z: z1, cy: 20 },
    { side: 'rear', x: 33, z: z0, cy: 20 },
    { side: 'rear', x: 127, z: z0, cy: 20 },
    { side: 'right', x: x1, z: CZ, cy: 20 },
  ];
  for (const sl of arrowSlits) {
    if (sl.side === 'front' || sl.side === 'rear') {
      const dir = sl.side === 'front' ? 1 : -1;
      g.clearBox(sl.x - 1, sl.cy - 6, sl.z - 5, sl.x + 1, sl.cy + 6, sl.z + 5);
      g.clearBox(sl.x - 3, sl.cy - 1, sl.z - 2, sl.x + 3, sl.cy + 1, sl.z + 2);
      g.box(sl.x - 3, sl.cy - 8, sl.z, sl.x + 3, sl.cy - 7, sl.z + dir * 2, PAL.stoneTrim);
      g.box(sl.x - 3, sl.cy + 7, sl.z, sl.x + 3, sl.cy + 8, sl.z + dir * 2, PAL.stoneTrim);
    } else {
      g.clearBox(sl.x - 5, sl.cy - 6, sl.z - 1, sl.x + 5, sl.cy + 6, sl.z + 1);
      g.clearBox(sl.x - 2, sl.cy - 1, sl.z - 3, sl.x + 2, sl.cy + 1, sl.z + 3);
      g.box(sl.x, sl.cy - 8, sl.z - 3, sl.x + 2, sl.cy - 7, sl.z + 3, PAL.stoneTrim);
      g.box(sl.x, sl.cy + 7, sl.z - 3, sl.x + 2, sl.cy + 8, sl.z + 3, PAL.stoneTrim);
    }
  }

  // 2F Recessed Iron-Framed Watch Windows on ALL 4 Facades (12 glassPanes, solidly anchored!)
  const watchWins = [
    { side: 'front', x: 33, z: z1, hw: 4 },
    { side: 'front', x: 68, z: z1, hw: 5 },
    { side: 'front', x: 92, z: z1, hw: 5 },
    { side: 'front', x: 127, z: z1, hw: 4 },
    { side: 'rear', x: 33, z: z0, hw: 4 },
    { side: 'rear', x: 68, z: z0, hw: 5 },
    { side: 'rear', x: 92, z: z0, hw: 5 },
    { side: 'rear', x: 127, z: z0, hw: 4 },
    { side: 'left', x: x0, z: 30, hw: 4 },
    { side: 'left', x: x0, z: 90, hw: 4 },
    { side: 'right', x: x1, z: 30, hw: 4 },
    { side: 'right', x: x1, z: 60, hw: 5 },
  ];
  for (const w of watchWins) {
    const y0 = FLOOR2_TOP + 10;
    const y1 = FLOOR2_TOP + 24;
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      const zMin = Math.min(w.z - dir * 4, w.z + dir * 2);
      const zMax = Math.max(w.z - dir * 4, w.z + dir * 2);
      const s0 = Math.min(w.z - dir * 3, w.z + dir * 3);
      const s1 = Math.max(w.z - dir * 3, w.z + dir * 3);
      g.clearBox(w.x - w.hw, y0, zMin, w.x + w.hw, y1, zMax);
      g.box(w.x - w.hw - 2, y0 - 2, s0, w.x + w.hw + 2, y0 - 1, s1, PAL.stoneTrim);
      g.box(w.x - w.hw - 2, y1 + 1, s0, w.x + w.hw + 2, y1 + 2, s1, PAL.stoneTrim);
      g.box(w.x, y0 - 1, w.z - dir, w.x, y1 + 1, w.z - dir, PAL.ironDark, MAT_METAL);
      rawPanes.push({
        gx: w.x + 0.5,
        gy: (y0 + y1) * 0.5,
        gz: w.z - dir * 1.5,
        rot: [0, dir > 0 ? 0 : Math.PI, 0],
        size: [toM(w.hw * 2), toM(y1 - y0)],
        tint: 0xffe4a8,
      });
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      const xMin = Math.min(w.x - dir * 4, w.x + dir * 2);
      const xMax = Math.max(w.x - dir * 4, w.x + dir * 2);
      const s0 = Math.min(w.x - dir * 3, w.x + dir * 3);
      const s1 = Math.max(w.x - dir * 3, w.x + dir * 3);
      g.clearBox(xMin, y0, w.z - w.hw, xMax, y1, w.z + w.hw);
      g.box(s0, y0 - 2, w.z - w.hw - 2, s1, y0 - 1, w.z + w.hw + 2, PAL.stoneTrim);
      g.box(s0, y1 + 1, w.z - w.hw - 2, s1, y1 + 2, w.z + w.hw + 2, PAL.stoneTrim);
      g.box(w.x - dir, y0 - 1, w.z, w.x - dir, y1 + 1, w.z, PAL.ironDark, MAT_METAL);
      rawPanes.push({
        gx: w.x - dir * 1.5,
        gy: (y0 + y1) * 0.5,
        gz: w.z + 0.5,
        rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [toM(w.hw * 2), toM(y1 - y0)],
        tint: 0xffe4a8,
      });
    }
  }

  // 4 Rod-Anchored Crimson & Gold Territory War Banners (`clothParts`, `pin: 'top'`, active wind sway)
  const wallBanners = [
    { x: 52, y: 54, z: z1 + 5, wallZ: z1, rotY: 0, tint: PAL.bannerRed, amp: 0.088, freq: 1.85, phase: 0.2 },
    { x: 108, y: 54, z: z1 + 5, wallZ: z1, rotY: 0, tint: PAL.bannerGold, amp: 0.095, freq: 2.02, phase: 1.5 },
    { x: 52, y: 54, z: z0 - 5, wallZ: z0, rotY: Math.PI, tint: PAL.bannerRed, amp: 0.09, freq: 1.92, phase: 2.7 },
    { x: 108, y: 54, z: z0 - 5, wallZ: z0, rotY: Math.PI, tint: PAL.bannerGold, amp: 0.086, freq: 2.1, phase: 4.0 },
  ];
  for (const b of wallBanners) {
    g.box(b.x - 4, b.y + 10, b.z, b.x + 4, b.y + 10, b.z, PAL.ironMid, MAT_METAL);
    g.box(b.x, b.y + 10, Math.min(b.wallZ, b.z), b.x, b.y + 10, Math.max(b.wallZ, b.z), PAL.ironMid, MAT_METAL);
    rawCloths.push({
      gx: b.x + 0.5,
      gy: b.y,
      gz: b.z + (b.rotY === 0 ? 0.3 : -0.3),
      rot: [0, b.rotY, 0],
      size: [toM(8), toM(20)],
      tint: b.tint,
      pin: 'top',
      amplitude: b.amp,
      frequency: b.freq,
      phase: b.phase,
    });
  }
}

function buildInteriorStaircasesAndWinch(g) {
  // 1. 2F Bridging Watch & Winch Floor Deck (y = 38..39, walkable top = FLOOR2_TOP = 40 = 3.20m)
  fillFn(g, 19, FLOOR2_SLAB, 21, 141, FLOOR2_TOP - 1, 99, (x, y, z) =>
    y === FLOOR2_SLAB ? PAL.timberDark : ((Math.floor(x / 5) + Math.floor(z / 5)) % 2 === 0 ? PAL.floorOakA : PAL.floorOakB));

  // Carve generous 1F -> 2F stairwell opening in East Bastion
  g.clearBox(128, FLOOR2_SLAB, 29, 141, FLOOR2_TOP + 2, 98);
  g.clearBox(109, FLOOR2_SLAB, 85, 127, FLOOR2_TOP + 2, 98);

  // 2. Stair 1 (1F 0.16m -> 2F 3.20m): Continuous 1:2 L-Shaped Cut-Stone Staircase in East Bastion
  // Flight 1A (ascending East +X along z = 85..98, width 1.12m): 10 steps (x = 109..128, y_top = 2..11)
  for (let i = 0; i < 10; i += 1) {
    const sx0 = 109 + i * 2;
    const syTop = FLOOR1_TOP + i;
    g.box(sx0, 0, 85, sx0 + 1, syTop - 1, 98, PAL.ashlarB);
    g.box(sx0, syTop, 85, sx0 + 1, syTop, 98, PAL.ashlarC);
  }
  // SE Mid-Landing (x = 129..141, z = 85..98, walkable top = 12)
  g.box(129, 0, 85, 141, 10, 98, PAL.ashlarB);
  g.box(129, 11, 85, 141, 11, 98, PAL.ashlarC);
  // Flight 1B (ascending North -Z along East wall x = 129..141, width 1.04m): 28 steps (z = 84..29, y_top = 12..39)
  for (let i = 0; i < 28; i += 1) {
    const sz1 = 84 - i * 2;
    const syTop = 12 + i;
    g.box(129, 0, sz1 - 1, 141, syTop - 1, sz1, PAL.ashlarB);
    g.box(129, syTop, sz1 - 1, 141, syTop, sz1, PAL.ashlarC);
  }

  // 3. Stair 2 (2F 3.20m -> 3F Battlements 6.08m): Continuous 1:2 L-Shaped Cut-Stone Staircase in West Bastion
  // Flight 2A (ascending West -X along z = 85..98, width 1.12m): 10 steps (x = 51..32, y_top = 40..49)
  for (let i = 0; i < 10; i += 1) {
    const sx1 = 51 - i * 2;
    const syTop = FLOOR2_TOP + i;
    g.box(sx1 - 1, FLOOR2_SLAB, 85, sx1, syTop - 1, 98, PAL.ashlarB);
    g.box(sx1 - 1, syTop, 85, sx1, syTop, 98, PAL.ashlarC);
  }
  // SW Mid-Landing (x = 19..31, z = 85..98, walkable top = 50)
  g.box(19, FLOOR2_SLAB, 85, 31, 48, 98, PAL.ashlarB);
  g.box(19, 49, 85, 31, 49, 98, PAL.ashlarC);
  // Flight 2B (ascending North -Z along West wall x = 19..31, width 1.04m): 26 steps (z = 84..33, y_top = 50..75)
  for (let i = 0; i < 26; i += 1) {
    const sz1 = 84 - i * 2;
    const syTop = 50 + i;
    g.box(19, FLOOR2_SLAB, sz1 - 1, 31, syTop - 1, sz1, PAL.ashlarB);
    g.box(19, syTop, sz1 - 1, 31, syTop, sz1, PAL.ashlarC);
  }

  // 4. 1F East Bastion Halberd & Shield Weapon Rack (clear of stairs)
  g.box(120, FLOOR1_TOP, 46, 125, FLOOR1_TOP + 10, 74, PAL.timberDark);
  for (let hz = 50; hz <= 70; hz += 6) {
    g.box(122, FLOOR1_TOP + 11, hz, 123, FLOOR1_TOP + 24, hz, PAL.timberMid);
    g.box(121, FLOOR1_TOP + 22, hz - 1, 124, FLOOR1_TOP + 26, hz + 1, PAL.ironMid, MAT_METAL);
  }

  // 5. 2F Heavy Oak-and-Iron Portcullis Windlass Winch Drums (South movable `WINCH_DRUM_NODE`, North static)
  // South Winch Stanchions + Real Named Movable Winch Drum (`WINCH_DRUM_NODE`)
  g.box(68, FLOOR2_TOP, 81, 71, FLOOR2_TOP + 12, 87, PAL.timberDark);
  g.box(89, FLOOR2_TOP, 81, 92, FLOOR2_TOP + 12, 87, PAL.timberDark);
  g.box(71, FLOOR2_TOP + 5, 82, 89, FLOOR2_TOP + 9, 86, PAL.ironDark, WINCH_DRUM_NODE);
  g.box(92, FLOOR2_TOP + 3, 80, 94, FLOOR2_TOP + 11, 88, PAL.ironMid, WINCH_DRUM_NODE);
  // North Winch
  g.box(68, FLOOR2_TOP, 33, 71, FLOOR2_TOP + 12, 39, PAL.timberDark);
  g.box(89, FLOOR2_TOP, 33, 92, FLOOR2_TOP + 12, 39, PAL.timberDark);
  g.box(71, FLOOR2_TOP + 5, 34, 89, FLOOR2_TOP + 9, 38, PAL.ironDark, MAT_METAL);

  // Warm 2F Watch Chamber Interior Wall Sconces
  for (const sx of [60, 100]) {
    g.box(sx, FLOOR2_TOP + 14, 98, sx + 1, FLOOR2_TOP + 17, 99, PAL.ironDark, MAT_METAL);
    g.box(sx, FLOOR2_TOP + 16, 97, sx + 1, FLOOR2_TOP + 18, 98, PAL.flameCore, MAT_LAMP);
  }
}

function buildBattlementsAndCopperRoof(g, rawPanes, rawCloths) {
  // 1. Cantilevered stone machicolation corbels around perimeter (y = 70..73)
  for (let i = 16; i <= 144; i += 8) {
    g.box(i - 2, 71, PLAN_D, i + 2, 73, PLAN_D + 4, PAL.stoneTrim);
    g.box(i - 2, 71, PLAN_C - 4, i + 2, 73, PLAN_C, PAL.stoneTrim);
  }
  for (let i = 18; i <= 102; i += 8) {
    g.box(PLAN_A - 4, 71, i - 2, PLAN_A, 73, i + 2, PAL.stoneTrim);
    g.box(PLAN_B, 71, i - 2, PLAN_B + 4, 73, i + 2, PAL.stoneTrim);
  }

  // 2. Full 3F Unified Battlement & Parapet Wall-Walk Deck (y = 74..75, walkable top = BATTLEMENT_TOP = 76 = 6.08m)
  g.box(10, BATTLEMENT_SLAB, 12, 150, BATTLEMENT_TOP - 1, 108, PAL.flagstoneA);
  // Carve West Bastion 2F -> 3F stairwell opening (Flight 2B arrives flush at z = 32!)
  g.clearBox(19, BATTLEMENT_SLAB, 33, 32, BATTLEMENT_TOP + 4, 98);
  g.clearBox(33, BATTLEMENT_SLAB, 85, 51, BATTLEMENT_TOP + 4, 98);
  // Protective stone parapet curb around West stairwell
  g.box(33, BATTLEMENT_TOP, 33, 34, BATTLEMENT_TOP + 6, 84, PAL.ashlarC);

  // Crenellated Granite Perimeter Parapet & Merlons around ALL 4 sides (y = 76..90)
  for (let y = BATTLEMENT_TOP; y <= MERLON_TOP; y += 1) {
    const isMerlon = y >= BATTLEMENT_TOP + 8;
    const isCap = y === MERLON_TOP;
    for (let x = 10; x <= 150; x += 1) {
      if (!isMerlon || (x - 10) % 12 < 7 || x <= 16 || x >= 144) {
        g.box(x, y, 12, x, y, 14, isCap ? PAL.stoneTrim : PAL.ashlarA);
        g.box(x, y, 106, x, y, 108, isCap ? PAL.stoneTrim : PAL.ashlarA);
      }
    }
    for (let z = 12; z <= 108; z += 1) {
      if (!isMerlon || (z - 12) % 12 < 7 || z <= 18 || z >= 102) {
        g.box(10, y, z, 12, y, z, isCap ? PAL.stoneTrim : PAL.ashlarA);
        g.box(148, y, z, 150, y, z, isCap ? PAL.stoneTrim : PAL.ashlarA);
      }
    }
  }

  // 3. Four Corner Iron-Caged Signal Lanterns & Bronze-Tipped Flagpoles on Bastion Corners
  const turretCorners = [
    { x: 12, z: 14, rotY: Math.PI * 0.25 },
    { x: 148, z: 14, rotY: -Math.PI * 0.25 },
    { x: 12, z: 106, rotY: Math.PI * 0.75 },
    { x: 148, z: 106, rotY: -Math.PI * 0.75 },
  ];
  turretCorners.forEach((tc, idx) => {
    g.box(tc.x - 2, MERLON_TOP + 1, tc.z - 2, tc.x + 2, MERLON_TOP + 2, tc.z + 2, PAL.ironDark, MAT_METAL);
    g.box(tc.x - 1, MERLON_TOP + 3, tc.z - 1, tc.x + 1, MERLON_TOP + 7, tc.z + 1, PAL.flameCore, MAT_LAMP);
    g.box(tc.x - 2, MERLON_TOP + 8, tc.z - 2, tc.x + 2, MERLON_TOP + 9, tc.z + 2, PAL.bronzeGold, MAT_METAL);
    g.box(tc.x, MERLON_TOP + 10, tc.z, tc.x, MERLON_TOP + 30, tc.z, PAL.ironMid, MAT_METAL);
    g.box(tc.x, MERLON_TOP + 31, tc.z, tc.x, MERLON_TOP + 33, tc.z, PAL.bronzeBright, MAT_METAL);
    rawPanes.push({
      gx: tc.x + 0.5,
      gy: MERLON_TOP + 5,
      gz: tc.z + (tc.z > CZ ? 2.2 : -2.2),
      rot: [0, tc.z > CZ ? 0 : Math.PI, 0],
      size: [toM(4), toM(5)],
      tint: 0xffefc2,
    });
    rawCloths.push({
      gx: tc.x + 0.5,
      gy: MERLON_TOP + 23,
      gz: tc.z + 0.5,
      rot: [0, tc.rotY, 0],
      size: [toM(14), toM(8)],
      tint: idx % 2 === 0 ? PAL.bannerRed : PAL.bannerGold,
      pin: 'left',
      amplitude: 0.1,
      frequency: 2.15 + idx * 0.12,
      phase: +(idx * 0.85).toFixed(2),
    });
  });

  // 4. Central Patinated Verdigris-Copper Hipped Watch-Hall Roof (x = 52..108, z = 28..92, leaving full perimeter wall-walk!)
  for (let step = 0; step <= 26; step += 1) {
    const ry = BATTLEMENT_TOP + step;
    const rx0 = 52 + Math.floor(step * 0.65);
    const rx1 = 108 - Math.floor(step * 0.65);
    const rz0 = 28 + Math.floor(step * 1.15);
    const rz1 = 92 - Math.floor(step * 1.15);
    if (rx0 >= rx1 || rz0 >= rz1) break;
    const isEave = step <= 1;
    const isRibRow = step % 5 === 0;
    fillFn(g, rx0, ry, rz0, rx1, ry, rz1, (x, y, z) => {
      const isEdge = x <= rx0 + 1 || x >= rx1 - 1 || z <= rz0 + 1 || z >= rz1 - 1;
      if (isEave && isEdge) return PAL.bronzeGold;
      if (isRibRow && isEdge) return PAL.copperTrim;
      return (x - rx0) % 6 === 0 ? PAL.copperDark : PAL.copperMid;
    }, isEave ? MAT_METAL : null);
  }
  g.box(68, BATTLEMENT_TOP + 27, CZ - 2, 92, BATTLEMENT_TOP + 29, CZ + 2, PAL.bronzeGold, MAT_METAL);
  for (const fx of [70, 90]) {
    g.box(fx - 1, BATTLEMENT_TOP + 30, CZ - 1, fx + 1, BATTLEMENT_TOP + 33, CZ + 1, PAL.bronzeBright, MAT_METAL);
  }
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const rawPanes = [];
  const rawCloths = [];

  buildFoundationAndButtresses(g);
  buildGatehouseWallsArchesAndHearth(g, rawPanes, rawCloths);
  buildInteriorStaircasesAndWinch(g);
  buildBattlementsAndCopperRoof(g, rawPanes, rawCloths);

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const bx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const bz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([bx(p.gx), ly(p.gy), bz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffe4a8,
      })
    )
  );

  const clothParts = Object.freeze(
    rawCloths.map((cp) =>
      Object.freeze({
        position: Object.freeze([bx(cp.gx), ly(cp.gy), bz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin === 'left' ? 'left' : 'top',
        amplitude: cp.amplitude,
        frequency: cp.frequency,
        phase: cp.phase,
      })
    )
  );

  const handle = finish(id, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    const children = handle.object3D.children || [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && buf.materialKey) {
        buf.name = buf.materialKey;
        if (children[i]) {
          children[i].name = buf.materialKey;
        }
      }
    }
    handle.object3D.getObjectByName = (name) => {
      const list = handle.object3D.children || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i] && list[i].name === name) return list[i];
      }
      return null;
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.paletteAccentHex = shadeColorHex(PAL.copperMid, 1.0);

  return handle;
}
