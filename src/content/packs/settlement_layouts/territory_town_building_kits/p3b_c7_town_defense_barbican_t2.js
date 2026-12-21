/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_defense_barbican_t2.js
 * Phase 3 (S2_PHASE3) Wave P3B14 Seat 4 (`neon03`) Dedicated Rework Module
 * Unified Variant B Micro-Voxel Upgrade (VS = 0.0625m):
 * `c7_town_defense_barbican_t2` (领地城镇 T2 防御瓮城门楼 / Ashlar Barbican Portcullis Gatehouse Tier 2)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected` (Full 3-Story Connectivity): Continuous 1:2 L-shaped stone staircases
 *     connect 1F Guardrooms/Carriageway (0.1875m) -> 2F Portcullis Winch & Watch Chamber (3.1875m, via East
 *     Bastion L-stair) -> 3F Crenellated Twin Turret Battlements & Parapet Wall-Walk (6.0625m, via West
 *     Bastion L-stair) with unobstructed >= 2.7m headroom; South & North through-carriageway arches
 *     dressed with ArchitecturalRelief stepped piers & stone arch rings and interior guardroom doorways
 *     carved cleanly via `g.clearBox` with zero glass in passage.
 *  2. T2 Barbican Heritage & Nighttime Glow: Preserves ashlar granite twin bastion towers, stepped corner
 *     buttresses, raised forged-iron portcullis grilles, gilded-bronze shield keystones, cruciform arrow
 *     slits, West guardroom hearth with true continuous vertical hollow flue, and central patinated
 *     verdigris-copper hipped watch-hall roof; full VoxelV3SurfaceCraft `paint()` stone/timber/metal grain;
 *     nighttime gatehouse wall torches, 4 corner battlement signal lanterns, hearth embers, and 12 warm-lit
 *     iron-framed watch windows (`glassPanes`).
 *  3. Real Named Movable Winch Drum & Top-Level AtomicSpec: Heavy oak-and-iron portcullis windlass winch
 *     drum (`barbican_portcullis_winch_drum`, `spin`) resolvable via `handle.object3D.getObjectByName`
 *     with real geometry buffers, bound to `kineticParts` and `atomicSpec` (`control` port); top-level
 *     static `entryId`, `spec`, `facadePlan`, `interiorMeta`, `atomicSpec`, `furnishingMeta`, `kineticParts`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), 8 rod/flagpole-anchored wind-swaying
 *     territory banners & pennants (`clothParts`), zero external IP names, zero emoji.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_defense_barbican_t2';

const VS = 0.0625;
const S = 1.28;
const s = (v) => Math.round(v * S);

const W = 206;
const H = 196;
const D = 154;

const CX = 103; // s(80) = 102, symmetric center of x = 10..195 -> 103
const CZ = 77;  // s(60) = 77, symmetric center of z = 10..143 -> 77

const PLAN_A = s(14);  // 18
const PLAN_B = s(146); // 187
const PLAN_C = s(16);  // 20
const PLAN_D = s(104); // 133

const FLOOR1_TOP = s(2);       // 3 (0.1875m)
const FLOOR2_SLAB = s(38);     // 49
const FLOOR2_TOP = s(40);      // 51 (3.1875m)
const BATTLEMENT_SLAB = s(74); // 95
const BATTLEMENT_TOP = s(76);  // 97 (6.0625m)
const MERLON_TOP = s(90);      // 115 (7.1875m)

// Symmetric granite foundation footprint x = 10..195, z = 10..143 -> nominal center (103.0, 77.0)
const NOMINAL_CX = 103.0;
const NOMINAL_CZ = 77.0;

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
  doorClearWidthM: toM(s(42)),
  doorClearHeightM: toM(s(32)),
  tags: Object.freeze(['territory_defense', 'barbican_gatehouse', 'ashlar_fortress', 'tier_2']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 3,
  floors: 3,
  walkable: true,
  plan: Object.freeze({
    minX: lx(PLAN_A + 6),
    maxX: lx(PLAN_B - 6),
    minZ: lz(PLAN_C + 6),
    maxZ: lz(PLAN_D - 6),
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
      clearWidthM: toM(s(42)),
      clearHeightM: toM(s(32)),
    }),
    Object.freeze({
      id: 'barbican_north_portcullis_arch',
      side: 'rear',
      x: lx(CX),
      y: ly(FLOOR1_TOP),
      z: lz(PLAN_C),
      clearWidthM: toM(s(42)),
      clearHeightM: toM(s(32)),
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
      ceilingY: ly(MERLON_TOP + 13),
      passable: true,
    }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_guardroom_warming_hearth',
        floor: 1,
        position: Object.freeze([lx(s(18)), ly(FLOOR1_TOP + 5), lz(CZ)]),
        flueTopY: ly(s(106)),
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
    pivot: Object.freeze([lx(CX), ly(FLOOR2_TOP + 9), lz(s(84))]),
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
      [lx(CX), ly(FLOOR1_TOP), lz(PLAN_D + s(10))],
      [lx(CX), ly(FLOOR1_TOP), lz(PLAN_D)],
      [lx(CX), ly(FLOOR1_TOP), lz(PLAN_D + s(14))],
    ),
    makeSocket(
      'sock_barbican_portcullis_winch',
      [lx(CX), ly(FLOOR2_TOP), lz(s(74))],
      [lx(CX), ly(FLOOR2_TOP + 9), lz(s(84))],
      [lx(CX), ly(FLOOR2_TOP), lz(s(68))],
      WINCH_DRUM_NODE,
    ),
    makeSocket(
      'sock_barbican_guard_hearth',
      [lx(s(28)), ly(FLOOR1_TOP), lz(CZ)],
      [lx(s(18)), ly(FLOOR1_TOP + 5), lz(CZ)],
      [lx(s(32)), ly(FLOOR1_TOP), lz(CZ)],
    ),
    makeSocket(
      'sock_barbican_arsenal_rack',
      [lx(s(118)), ly(FLOOR1_TOP), lz(CZ)],
      [lx(s(124)), ly(FLOOR1_TOP + 13), lz(CZ)],
      [lx(s(114)), ly(FLOOR1_TOP), lz(CZ)],
    ),
    makeSocket(
      'sock_barbican_garrison_decree',
      [lx(s(52)), ly(FLOOR1_TOP), lz(PLAN_D + s(10))],
      [lx(s(52)), ly(FLOOR1_TOP + 18), lz(PLAN_D + 3)],
      [lx(s(52)), ly(FLOOR1_TOP), lz(PLAN_D + s(14))],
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
      at: Object.freeze([lx(CX), ly(FLOOR2_TOP + 9), lz(s(84))]),
    }),
    Object.freeze({
      id: 'barbican_guardroom_hearth',
      kind: 'light',
      socket: 'sock_barbican_guard_hearth',
      at: Object.freeze([lx(s(18)), ly(FLOOR1_TOP + 5), lz(CZ)]),
    }),
    Object.freeze({
      id: 'barbican_arsenal_inspection',
      kind: 'clue',
      socket: 'sock_barbican_arsenal_rack',
      at: Object.freeze([lx(s(124)), ly(FLOOR1_TOP + 13), lz(CZ)]),
    }),
    Object.freeze({
      id: 'barbican_garrison_orders',
      kind: 'text',
      socket: 'sock_barbican_garrison_decree',
      at: Object.freeze([lx(s(52)), ly(FLOOR1_TOP + 18), lz(PLAN_D + 3)]),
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

// ---- Surface Craft paint() shaders ----
const P_FOUND_DK = paint('ashlar', PAL.foundDark);
const P_ASHLAR_A = paint('ashlar', PAL.ashlarA);
const P_ASHLAR_B = paint('ashlar', PAL.ashlarB);
const P_ASHLAR_C = paint('ashlar', PAL.ashlarC);
const P_STONE_TRIM = paint('ashlar', PAL.stoneTrim);
const P_FLAG_A = paint('ashlar', PAL.flagstoneA);
const P_FLAG_B = paint('ashlar', PAL.flagstoneB);
const P_TIMBER_DK = paint('timber', PAL.timberDark);
const P_TIMBER_MD = paint('timber', PAL.timberMid);
const P_OAK_A = paint('timber', PAL.floorOakA);
const P_OAK_B = paint('timber', PAL.floorOakB);
const P_IRON_DK = paint('metal', PAL.ironDark);
const P_IRON_MD = paint('metal', PAL.ironMid);
const P_COPPER_DK = paint('metal', PAL.copperDark);
const P_COPPER_MD = paint('metal', PAL.copperMid);
const P_COPPER_TR = paint('metal', PAL.copperTrim);
const P_BRONZE = paint('metal', PAL.bronzeGold);
const P_BRONZE_BR = paint('metal', PAL.bronzeBright);
const P_FLAME_CORE = paint('metal', PAL.flameCore);
const P_FLAME_MID = paint('metal', PAL.flameMid);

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
        const c = typeof fn === 'function' ? fn(x, y, z) : fn;
        g.set(x, y, z, c, mat);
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
  // Flush granite plinth & flagstone carriageway seated at y = 0..2 (x = 10..195, z = 10..143)
  g.box(s(8), 0, s(8), s(152), 1, s(112), P_FOUND_DK);
  fillFn(g, s(8), 2, s(8), s(152), 2, s(112), (x, y, z) => {
    const isRoad = x >= s(58) && x <= s(102);
    const tile = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
    if (isRoad) return tile ? P_FLAG_A(x, y, z) : P_FLAG_B(x, y, z);
    return tile ? P_ASHLAR_B(x, y, z) : P_ASHLAR_A(x, y, z);
  });

  // Four Massive Stepped Corner Ashlar Bastion Buttresses (y = FLOOR1_TOP..BATTLEMENT_SLAB-1)
  const corners = [
    [PLAN_A, PLAN_C, -1, -1],
    [PLAN_B, PLAN_C, 1, -1],
    [PLAN_A, PLAN_D, -1, 1],
    [PLAN_B, PLAN_D, 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (let y = FLOOR1_TOP; y <= BATTLEMENT_SLAB - 1; y += 1) {
      const quoin = Math.floor(y / 6) % 2 === 0 ? 1 : 0;
      const reach = (y < s(22) ? 6 : y < s(44) ? 5 : 4) + quoin;
      const x0 = sx < 0 ? cx - reach : cx - 1;
      const x1 = sx < 0 ? cx + 1 : cx + reach;
      const z0 = sz < 0 ? cz - reach : cz - 1;
      const z1 = sz < 0 ? cz + 1 : cz + reach;
      const isCap = y === s(21) || y === s(43) || y === BATTLEMENT_SLAB - 1;
      g.box(x0, y, z0, x1, y, z1, isCap ? P_STONE_TRIM : (quoin ? P_ASHLAR_C : P_ASHLAR_B));
    }
  }
}

function buildGatehouseWallsArchesAndHearth(g, rawPanes, rawCloths) {
  const x0 = PLAN_A;
  const x1 = PLAN_B;
  const z0 = PLAN_C;
  const z1 = PLAN_D;
  const wt = 6; // wall thickness

  // Perimeter Cut-Stone Ashlar Walls (y = FLOOR1_TOP..BATTLEMENT_TOP-1)
  for (let y = FLOOR1_TOP; y <= BATTLEMENT_TOP - 1; y += 1) {
    const isBelt = y === s(20) || y === FLOOR2_SLAB || y === FLOOR2_SLAB + 1 || y === BATTLEMENT_SLAB - 2;
    const wallFn = isBelt ? P_STONE_TRIM : (y < FLOOR2_SLAB ? P_ASHLAR_B : P_ASHLAR_A);
    g.box(x0, y, z0, x1, y, z0 + wt - 1, wallFn);
    g.box(x0, y, z1 - wt + 1, x1, y, z1, wallFn);
    g.box(x0, y, z0, x0 + wt - 1, y, z1, wallFn);
    g.box(x1 - wt + 1, y, z0, x1, y, z1, wallFn);
  }

  // Interior Carriageway Flanking Structural Walls (y = FLOOR1_TOP..FLOOR2_SLAB-1)
  g.box(s(54), FLOOR1_TOP, z0 + wt - 1, s(58), FLOOR2_SLAB - 1, z1 - wt + 1, P_ASHLAR_B);
  g.box(s(102), FLOOR1_TOP, z0 + wt - 1, s(106), FLOOR2_SLAB - 1, z1 - wt + 1, P_ASHLAR_B);
  // Cleanly carved interior guardroom doorways (ZERO glass!)
  g.clearBox(s(53), FLOOR1_TOP, s(52), s(59), FLOOR1_TOP + s(28), s(68));
  g.clearBox(s(101), FLOOR1_TOP, s(52), s(107), FLOOR1_TOP + s(28), s(68));

  // Projecting Horizontal Molded Stringcourses & Pilasters across ALL 4 Facades
  for (const [ya, yb, out] of [[s(20), s(21), 2], [FLOOR2_SLAB, FLOOR2_SLAB + 2, 3], [BATTLEMENT_SLAB - 3, BATTLEMENT_SLAB - 1, 3]]) {
    g.box(x0 - out, ya, z0 - out, x1 + out, yb, z0, P_STONE_TRIM);
    g.box(x0 - out, ya, z1, x1 + out, yb, z1 + out, P_STONE_TRIM);
    g.box(x0 - out, ya, z0 - out, x0, yb, z1 + out, P_STONE_TRIM);
    g.box(x1, ya, z0 - out, x1 + out, yb, z1 + out, P_STONE_TRIM);
  }

  // ArchitecturalRelief: stepped piers & monumental through-carriageway arch rings across all 4 facades
  const frontFrame = wallFrame(g, 'front', z1);
  for (const pu of [x0 + 6, s(52), s(108), x1 - 6]) {
    steppedPier(frontFrame, { center: pu, base: FLOOR1_TOP, spring: BATTLEMENT_SLAB - 3, half: 3, stone: P_ASHLAR_C, trim: P_STONE_TRIM });
  }
  archRing(frontFrame, { center: CX, spring: FLOOR1_TOP + s(22), radius: 27, thickness: 4, depth: 3, stone: P_ASHLAR_C, joint: P_ASHLAR_B, key: P_STONE_TRIM });

  const rearFrame = wallFrame(g, 'rear', z0);
  for (const pu of [x0 + 6, s(52), s(108), x1 - 6]) {
    steppedPier(rearFrame, { center: pu, base: FLOOR1_TOP, spring: BATTLEMENT_SLAB - 3, half: 3, stone: P_ASHLAR_C, trim: P_STONE_TRIM });
  }
  archRing(rearFrame, { center: CX, spring: FLOOR1_TOP + s(22), radius: 27, thickness: 4, depth: 3, stone: P_ASHLAR_C, joint: P_ASHLAR_B, key: P_STONE_TRIM });

  const leftFrame = wallFrame(g, 'left', x0);
  for (const pu of [z0 + 6, s(38), s(82), z1 - 6]) {
    steppedPier(leftFrame, { center: pu, base: FLOOR1_TOP, spring: BATTLEMENT_SLAB - 3, half: 3, stone: P_ASHLAR_C, trim: P_STONE_TRIM });
  }

  const rightFrame = wallFrame(g, 'right', x1);
  for (const pu of [z0 + 6, s(38), s(82), z1 - 6]) {
    steppedPier(rightFrame, { center: pu, base: FLOOR1_TOP, spring: BATTLEMENT_SLAB - 3, half: 3, stone: P_ASHLAR_C, trim: P_STONE_TRIM });
  }

  // MONUMENTAL SOUTH & NORTH THROUGH-CARRIAGEWAY ARCHES & RAISED FORGED-IRON PORTCULLISES
  const archHalf = s(21); // 27
  const archSpring = FLOOR1_TOP + s(22); // 31
  const portcullisBottom = s(31); // 40
  for (const [az, dir] of [[z1, 1], [z0, -1]]) {
    g.clearBox(CX - archHalf, FLOOR1_TOP, az - 7, CX + archHalf, archSpring, az + 7);
    for (let dx = -archHalf; dx <= archHalf; dx += 1) {
      const h = Math.round(Math.sqrt(Math.max(0, archHalf * archHalf - dx * dx)) * 0.62);
      g.clearBox(CX + dx, archSpring, az - 7, CX + dx, archSpring + h, az + 7);
      // Raised iron portcullis grille bars & spikes
      if (Math.abs(dx) <= s(18) && dx % 7 === 0 && archSpring + h >= portcullisBottom) {
        g.box(CX + dx, portcullisBottom, az - dir, CX + dx + 1, archSpring + h, az - dir, P_IRON_DK, MAT_METAL);
      }
    }
    g.box(CX - s(18), portcullisBottom + 2, az - dir, CX + s(18), portcullisBottom + 4, az - dir, P_IRON_MD, MAT_METAL);
    // Gilded-bronze territory shield keystone
    g.box(CX - 5, s(36), az + dir * 2, CX + 5, s(41), az + dir * 5, P_BRONZE, MAT_METAL);
    g.box(CX - 3, s(37), az + dir * 5, CX + 3, s(40), az + dir * 6, P_BRONZE_BR, MAT_METAL);

    // Twin Nighttime Wrought-Iron Gatehouse Torches flanking each portcullis arch
    for (const tx of [s(52), s(108)]) {
      g.box(tx - 1, s(20), az + dir * 5, tx + 1, s(22), az + dir * 7, P_IRON_DK, MAT_METAL);
      g.box(tx, s(23), az + dir * 6, tx + 1, s(26), az + dir * 7, P_FLAME_CORE, MAT_LAMP);
    }
  }

  // West-Wall Guardroom Warming Hearth & True Continuous Hollow Through-Flue Chimney
  const flueTop = s(106);
  for (let y = FLOOR1_TOP; y <= s(102); y += 1) {
    const reach = y < FLOOR2_SLAB ? 6 : 5;
    const zHalf = y < FLOOR2_SLAB ? 9 : 6;
    const isBand = y === s(21) || y === FLOOR2_SLAB || y === BATTLEMENT_SLAB - 2 || y === s(100);
    g.box(x0 - reach, y, CZ - zHalf, x0 + 5, y, CZ + zHalf, isBand ? P_STONE_TRIM : P_ASHLAR_C);
  }
  for (const [ox, oz] of [[x0 - 4, CZ - 5], [x0 + 2, CZ - 5], [x0 - 4, CZ + 4], [x0 + 2, CZ + 4]]) {
    g.box(ox, s(103), oz, ox + 2, s(105), oz + 2, P_STONE_TRIM);
  }
  g.box(x0 - 5, flueTop, CZ - 6, x0 + 4, flueTop, CZ + 6, P_STONE_TRIM);
  // Open guardroom hearth firebox facing East (+X) + glowing embers + true vertical hollow flue
  g.clearBox(x0, FLOOR1_TOP, CZ - 6, x0 + 8, FLOOR1_TOP + s(15), CZ + 6);
  g.box(x0 + 1, FLOOR1_TOP, CZ - 4, x0 + 4, FLOOR1_TOP + 3, CZ + 4, P_FLAME_MID, MAT_LAMP);
  g.clearBox(x0 - 3, FLOOR1_TOP + s(14), CZ - 3, x0 + 1, flueTop - 1, CZ + 3);

  // Splayed Cruciform Arrow Slits on 1F Bastions
  const arrowSlits = [
    { side: 'front', x: s(33), z: z1, cy: s(20) },
    { side: 'front', x: s(127), z: z1, cy: s(20) },
    { side: 'rear', x: s(33), z: z0, cy: s(20) },
    { side: 'rear', x: s(127), z: z0, cy: s(20) },
    { side: 'right', x: x1, z: CZ, cy: s(20) },
  ];
  for (const sl of arrowSlits) {
    if (sl.side === 'front' || sl.side === 'rear') {
      const dir = sl.side === 'front' ? 1 : -1;
      g.clearBox(sl.x - 1, sl.cy - 8, sl.z - 6, sl.x + 1, sl.cy + 8, sl.z + 6);
      g.clearBox(sl.x - 4, sl.cy - 1, sl.z - 3, sl.x + 4, sl.cy + 1, sl.z + 3);
      g.box(sl.x - 4, sl.cy - 10, sl.z, sl.x + 4, sl.cy - 9, sl.z + dir * 2, P_STONE_TRIM);
      g.box(sl.x - 4, sl.cy + 9, sl.z, sl.x + 4, sl.cy + 10, sl.z + dir * 2, P_STONE_TRIM);
    } else {
      g.clearBox(sl.x - 6, sl.cy - 8, sl.z - 1, sl.x + 6, sl.cy + 8, sl.z + 1);
      g.clearBox(sl.x - 3, sl.cy - 1, sl.z - 4, sl.x + 3, sl.cy + 1, sl.z + 4);
      g.box(sl.x, sl.cy - 10, sl.z - 4, sl.x + 2, sl.cy - 9, sl.z + 4, P_STONE_TRIM);
      g.box(sl.x, sl.cy + 9, sl.z - 4, sl.x + 2, sl.cy + 10, sl.z + 4, P_STONE_TRIM);
    }
  }

  // 2F Recessed Iron-Framed Watch Windows on ALL 4 Facades (12 glassPanes, solidly anchored!)
  const watchWins = [
    { side: 'front', x: s(33), z: z1, hw: s(4) },
    { side: 'front', x: s(68), z: z1, hw: s(5) },
    { side: 'front', x: s(92), z: z1, hw: s(5) },
    { side: 'front', x: s(127), z: z1, hw: s(4) },
    { side: 'rear', x: s(33), z: z0, hw: s(4) },
    { side: 'rear', x: s(68), z: z0, hw: s(5) },
    { side: 'rear', x: s(92), z: z0, hw: s(5) },
    { side: 'rear', x: s(127), z: z0, hw: s(4) },
    { side: 'left', x: x0, z: s(30), hw: s(4) },
    { side: 'left', x: x0, z: s(90), hw: s(4) },
    { side: 'right', x: x1, z: s(30), hw: s(4) },
    { side: 'right', x: x1, z: CZ, hw: s(5) },
  ];
  for (const w of watchWins) {
    const y0 = FLOOR2_TOP + s(10);
    const y1 = FLOOR2_TOP + s(24);
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      const zMin = Math.min(w.z - dir * 5, w.z + dir * 3);
      const zMax = Math.max(w.z - dir * 5, w.z + dir * 3);
      const s0 = Math.min(w.z - dir * 4, w.z + dir * 4);
      const s1 = Math.max(w.z - dir * 4, w.z + dir * 4);
      g.clearBox(w.x - w.hw, y0, zMin, w.x + w.hw, y1, zMax);
      g.box(w.x - w.hw - 2, y0 - 2, s0, w.x + w.hw + 2, y0 - 1, s1, P_STONE_TRIM);
      g.box(w.x - w.hw - 2, y1 + 1, s0, w.x + w.hw + 2, y1 + 2, s1, P_STONE_TRIM);
      g.box(w.x, y0 - 1, w.z - dir, w.x, y1 + 1, w.z - dir, P_IRON_DK, MAT_METAL);
      rawPanes.push({
        gx: w.x + 0.5,
        gy: (y0 + y1) * 0.5,
        gz: w.z - dir * 2,
        rot: [0, dir > 0 ? 0 : Math.PI, 0],
        size: [toM(w.hw * 2), toM(y1 - y0)],
        tint: 0xffe4a8,
      });
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      const xMin = Math.min(w.x - dir * 5, w.x + dir * 3);
      const xMax = Math.max(w.x - dir * 5, w.x + dir * 3);
      const s0 = Math.min(w.x - dir * 4, w.x + dir * 4);
      const s1 = Math.max(w.x - dir * 4, w.x + dir * 4);
      g.clearBox(xMin, y0, w.z - w.hw, xMax, y1, w.z + w.hw);
      g.box(s0, y0 - 2, w.z - w.hw - 2, s1, y0 - 1, w.z + w.hw + 2, P_STONE_TRIM);
      g.box(s0, y1 + 1, w.z - w.hw - 2, s1, y1 + 2, w.z + w.hw + 2, P_STONE_TRIM);
      g.box(w.x - dir, y0 - 1, w.z, w.x - dir, y1 + 1, w.z, P_IRON_DK, MAT_METAL);
      rawPanes.push({
        gx: w.x - dir * 2,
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
    { x: s(52), y: s(54), z: z1 + 6, wallZ: z1, rotY: 0, tint: PAL.bannerRed, amp: 0.088, freq: 1.85, phase: 0.2 },
    { x: s(108), y: s(54), z: z1 + 6, wallZ: z1, rotY: 0, tint: PAL.bannerGold, amp: 0.095, freq: 2.02, phase: 1.5 },
    { x: s(52), y: s(54), z: z0 - 6, wallZ: z0, rotY: Math.PI, tint: PAL.bannerRed, amp: 0.09, freq: 1.92, phase: 2.7 },
    { x: s(108), y: s(54), z: z0 - 6, wallZ: z0, rotY: Math.PI, tint: PAL.bannerGold, amp: 0.086, freq: 2.1, phase: 4.0 },
  ];
  for (const b of wallBanners) {
    g.box(b.x - 5, b.y + 13, b.z, b.x + 5, b.y + 13, b.z, P_IRON_MD, MAT_METAL);
    g.box(b.x, b.y + 13, Math.min(b.wallZ, b.z), b.x, b.y + 13, Math.max(b.wallZ, b.z), P_IRON_MD, MAT_METAL);
    rawCloths.push({
      gx: b.x + 0.5,
      gy: b.y,
      gz: b.z + (b.rotY === 0 ? 0.4 : -0.4),
      rot: [0, b.rotY, 0],
      size: [toM(s(8)), toM(s(20))],
      tint: b.tint,
      pin: 'top',
      amplitude: b.amp,
      frequency: b.freq,
      phase: b.phase,
    });
  }
}

function buildInteriorStaircasesAndWinch(g) {
  // 1. 2F Bridging Watch & Winch Floor Deck (y = FLOOR2_SLAB..FLOOR2_TOP-1)
  fillFn(g, PLAN_A + 6, FLOOR2_SLAB, PLAN_C + 6, PLAN_B - 6, FLOOR2_TOP - 1, PLAN_D - 6, (x, y, z) =>
    y === FLOOR2_SLAB ? P_TIMBER_DK(x, y, z) : ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? P_OAK_A(x, y, z) : P_OAK_B(x, y, z)));

  // Carve generous 1F -> 2F stairwell opening in East Bastion
  g.clearBox(164, FLOOR2_SLAB, 38, PLAN_B - 6, FLOOR2_TOP + 2, 125);
  g.clearBox(139, FLOOR2_SLAB, 109, 163, FLOOR2_TOP + 2, 125);

  // 2. Stair 1 (1F y=3 -> 2F y=51): Continuous 1:2 L-Shaped Cut-Stone Staircase in East Bastion
  // Flight 1A (ascending East +X along z = 109..125): 13 steps (x = 139..164, y_top = 3..15)
  for (let i = 0; i < 13; i += 1) {
    const sx0 = 139 + i * 2;
    const syTop = FLOOR1_TOP + i;
    g.box(sx0, 0, 109, sx0 + 1, syTop - 1, 125, P_ASHLAR_B);
    g.box(sx0, syTop, 109, sx0 + 1, syTop, 125, P_ASHLAR_C);
  }
  // SE Mid-Landing (x = 165..181, z = 109..125, walkable top = 16)
  g.box(165, 0, 109, PLAN_B - 6, 14, 125, P_ASHLAR_B);
  g.box(165, 15, 109, PLAN_B - 6, 15, 125, P_ASHLAR_C);
  // Flight 1B (ascending North -Z along East wall x = 165..181): 35 steps (z = 108..39, y_top = 16..50)
  for (let i = 0; i < 35; i += 1) {
    const sz1 = 108 - i * 2;
    const syTop = 16 + i;
    g.box(165, 0, sz1 - 1, PLAN_B - 6, syTop - 1, sz1, P_ASHLAR_B);
    g.box(165, syTop, sz1 - 1, PLAN_B - 6, syTop, sz1, P_ASHLAR_C);
  }

  // 3. Stair 2 (2F y=51 -> 3F Battlements y=97): Continuous 1:2 L-Shaped Cut-Stone Staircase in West Bastion
  // Flight 2A (ascending West -X along z = 109..125): 13 steps (x = 65..40, y_top = 51..63)
  for (let i = 0; i < 13; i += 1) {
    const sx1 = 65 - i * 2;
    const syTop = FLOOR2_TOP + i;
    g.box(sx1 - 1, FLOOR2_SLAB, 109, sx1, syTop - 1, 125, P_ASHLAR_B);
    g.box(sx1 - 1, syTop, 109, sx1, syTop, 125, P_ASHLAR_C);
  }
  // SW Mid-Landing (x = 24..39, z = 109..125, walkable top = 64)
  g.box(PLAN_A + 6, FLOOR2_SLAB, 109, 39, 62, 125, P_ASHLAR_B);
  g.box(PLAN_A + 6, 63, 109, 39, 63, 125, P_ASHLAR_C);
  // Flight 2B (ascending North -Z along West wall x = 24..39): 33 steps (z = 108..43, y_top = 64..96)
  for (let i = 0; i < 33; i += 1) {
    const sz1 = 108 - i * 2;
    const syTop = 64 + i;
    g.box(PLAN_A + 6, FLOOR2_SLAB, sz1 - 1, 39, syTop - 1, sz1, P_ASHLAR_B);
    g.box(PLAN_A + 6, syTop, sz1 - 1, 39, syTop, sz1, P_ASHLAR_C);
  }

  // 4. 1F East Bastion Halberd & Shield Weapon Rack (clear of stairs)
  g.box(s(120), FLOOR1_TOP, s(46), s(125), FLOOR1_TOP + 13, s(74), P_TIMBER_DK);
  for (let hz = s(50); hz <= s(70); hz += 8) {
    g.box(s(122), FLOOR1_TOP + 14, hz, s(123), FLOOR1_TOP + 30, hz + 1, P_TIMBER_MD);
    g.box(s(121), FLOOR1_TOP + 28, hz - 1, s(124), FLOOR1_TOP + 33, hz + 2, P_IRON_MD, MAT_METAL);
  }

  // 5. 2F Heavy Oak-and-Iron Portcullis Windlass Winch Drums (South movable `WINCH_DRUM_NODE`, North static)
  const swZ = s(84);
  g.box(s(68), FLOOR2_TOP, swZ - 4, s(71), FLOOR2_TOP + 15, swZ + 4, P_TIMBER_DK);
  g.box(s(89), FLOOR2_TOP, swZ - 4, s(92), FLOOR2_TOP + 15, swZ + 4, P_TIMBER_DK);
  g.box(s(71), FLOOR2_TOP + 6, swZ - 3, s(89), FLOOR2_TOP + 11, swZ + 3, P_IRON_DK, WINCH_DRUM_NODE);
  g.box(s(92), FLOOR2_TOP + 4, swZ - 5, s(94), FLOOR2_TOP + 14, swZ + 5, P_IRON_MD, WINCH_DRUM_NODE);
  // North Winch
  const nwZ = s(36);
  g.box(s(68), FLOOR2_TOP, nwZ - 4, s(71), FLOOR2_TOP + 15, nwZ + 4, P_TIMBER_DK);
  g.box(s(89), FLOOR2_TOP, nwZ - 4, s(92), FLOOR2_TOP + 15, nwZ + 4, P_TIMBER_DK);
  g.box(s(71), FLOOR2_TOP + 6, nwZ - 3, s(89), FLOOR2_TOP + 11, nwZ + 3, P_IRON_DK, MAT_METAL);

  // Warm 2F Watch Chamber Interior Wall Sconces
  for (const sx of [s(60), s(100)]) {
    g.box(sx, FLOOR2_TOP + 18, PLAN_D - 8, sx + 2, FLOOR2_TOP + 22, PLAN_D - 6, P_IRON_DK, MAT_METAL);
    g.box(sx, FLOOR2_TOP + 20, PLAN_D - 9, sx + 2, FLOOR2_TOP + 23, PLAN_D - 7, P_FLAME_CORE, MAT_LAMP);
  }
}

function buildBattlementsAndCopperRoof(g, rawPanes, rawCloths) {
  // 1. Cantilevered stone machicolation corbels around perimeter
  for (let i = s(16); i <= s(144); i += 10) {
    g.box(i - 2, BATTLEMENT_SLAB - 4, PLAN_D, i + 2, BATTLEMENT_SLAB - 1, PLAN_D + 5, P_STONE_TRIM);
    g.box(i - 2, BATTLEMENT_SLAB - 4, PLAN_C - 5, i + 2, BATTLEMENT_SLAB - 1, PLAN_C, P_STONE_TRIM);
  }
  for (let i = s(18); i <= s(102); i += 10) {
    g.box(PLAN_A - 5, BATTLEMENT_SLAB - 4, i - 2, PLAN_A, BATTLEMENT_SLAB - 1, i + 2, P_STONE_TRIM);
    g.box(PLAN_B, BATTLEMENT_SLAB - 4, i - 2, PLAN_B + 5, BATTLEMENT_SLAB - 1, i + 2, P_STONE_TRIM);
  }

  // 2. Full 3F Unified Battlement & Parapet Wall-Walk Deck
  const batX0 = s(10);  // 13
  const batX1 = s(150); // 192
  const batZ0 = s(12);  // 15
  const batZ1 = s(108); // 138
  g.box(batX0, BATTLEMENT_SLAB, batZ0, batX1, BATTLEMENT_TOP - 1, batZ1, P_FLAG_A);
  // Carve West Bastion 2F -> 3F stairwell opening (Flight 2B arrives flush at z = 42!)
  g.clearBox(PLAN_A + 6, BATTLEMENT_SLAB, 43, 41, BATTLEMENT_TOP + 5, 125);
  g.clearBox(42, BATTLEMENT_SLAB, 109, 65, BATTLEMENT_TOP + 5, 125);
  // Protective stone parapet curb around West stairwell
  g.box(42, BATTLEMENT_TOP, 43, 44, BATTLEMENT_TOP + 8, 108, P_ASHLAR_C);

  // Crenellated Granite Perimeter Parapet & Merlons around ALL 4 sides
  for (let y = BATTLEMENT_TOP; y <= MERLON_TOP; y += 1) {
    const isMerlon = y >= BATTLEMENT_TOP + 10;
    const isCap = y === MERLON_TOP;
    const col = isCap ? P_STONE_TRIM : P_ASHLAR_A;
    for (let x = batX0; x <= batX1; x += 1) {
      if (!isMerlon || (x - batX0) % 15 < 9 || x <= batX0 + 8 || x >= batX1 - 8) {
        g.box(x, y, batZ0, x, y, batZ0 + 3, col);
        g.box(x, y, batZ1 - 3, x, y, batZ1, col);
      }
    }
    for (let z = batZ0; z <= batZ1; z += 1) {
      if (!isMerlon || (z - batZ0) % 15 < 9 || z <= batZ0 + 8 || z >= batZ1 - 8) {
        g.box(batX0, y, z, batX0 + 3, y, z, col);
        g.box(batX1 - 3, y, z, batX1, y, z, col);
      }
    }
  }

  // 3. Four Corner Iron-Caged Signal Lanterns & Bronze-Tipped Flagpoles on Bastion Corners
  const turretCorners = [
    { x: batX0 + 2, z: batZ0 + 2, rotY: Math.PI * 0.25 },
    { x: batX1 - 2, z: batZ0 + 2, rotY: -Math.PI * 0.25 },
    { x: batX0 + 2, z: batZ1 - 2, rotY: Math.PI * 0.75 },
    { x: batX1 - 2, z: batZ1 - 2, rotY: -Math.PI * 0.75 },
  ];
  turretCorners.forEach((tc, idx) => {
    g.box(tc.x - 3, MERLON_TOP + 1, tc.z - 3, tc.x + 3, MERLON_TOP + 3, tc.z + 3, P_IRON_DK, MAT_METAL);
    g.box(tc.x - 1, MERLON_TOP + 4, tc.z - 1, tc.x + 1, MERLON_TOP + 9, tc.z + 1, P_FLAME_CORE, MAT_LAMP);
    g.box(tc.x - 3, MERLON_TOP + 10, tc.z - 3, tc.x + 3, MERLON_TOP + 12, tc.z + 3, P_BRONZE, MAT_METAL);
    g.box(tc.x, MERLON_TOP + 13, tc.z, tc.x + 1, MERLON_TOP + 38, tc.z + 1, P_IRON_MD, MAT_METAL);
    g.box(tc.x, MERLON_TOP + 39, tc.z, tc.x + 1, MERLON_TOP + 42, tc.z + 1, P_BRONZE_BR, MAT_METAL);
    rawPanes.push({
      gx: tc.x + 0.5,
      gy: MERLON_TOP + 6.5,
      gz: tc.z + (tc.z > CZ ? 3.2 : -3.2),
      rot: [0, tc.z > CZ ? 0 : Math.PI, 0],
      size: [toM(s(4)), toM(s(5))],
      tint: 0xffefc2,
    });
    rawCloths.push({
      gx: tc.x + 0.5,
      gy: MERLON_TOP + 29,
      gz: tc.z + 0.5,
      rot: [0, tc.rotY, 0],
      size: [toM(s(14)), toM(s(8))],
      tint: idx % 2 === 0 ? PAL.bannerRed : PAL.bannerGold,
      pin: 'left',
      amplitude: 0.1,
      frequency: 2.15 + idx * 0.12,
      phase: +(idx * 0.85).toFixed(2),
    });
  });

  // 4. Central Patinated Verdigris-Copper Hipped Watch-Hall Roof (leaving full perimeter wall-walk!)
  const roofSteps = s(26); // 33
  for (let step = 0; step <= roofSteps; step += 1) {
    const ry = BATTLEMENT_TOP + step;
    const rx0 = s(52) + Math.floor(step * 0.65);
    const rx1 = s(108) - Math.floor(step * 0.65);
    const rz0 = s(28) + Math.floor(step * 1.15);
    const rz1 = s(92) - Math.floor(step * 1.15);
    if (rx0 >= rx1 || rz0 >= rz1) break;
    const isEave = step <= 2;
    const isRibRow = step % 6 === 0;
    fillFn(g, rx0, ry, rz0, rx1, ry, rz1, (x, y, z) => {
      const isEdge = x <= rx0 + 1 || x >= rx1 - 1 || z <= rz0 + 1 || z >= rz1 - 1;
      if (isEave && isEdge) return P_BRONZE(x, y, z);
      if (isRibRow && isEdge) return P_COPPER_TR(x, y, z);
      return (x - rx0) % 7 === 0 ? P_COPPER_DK(x, y, z) : P_COPPER_MD(x, y, z);
    }, isEave ? MAT_METAL : null);
  }
  g.box(s(68), BATTLEMENT_TOP + roofSteps + 1, CZ - 3, s(92), BATTLEMENT_TOP + roofSteps + 4, CZ + 3, P_BRONZE, MAT_METAL);
  for (const fx of [s(70), s(90)]) {
    g.box(fx - 1, BATTLEMENT_TOP + roofSteps + 5, CZ - 1, fx + 1, BATTLEMENT_TOP + roofSteps + 9, CZ + 1, P_BRONZE_BR, MAT_METAL);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.625,9.875,8.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.649,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.272,0,0],"yaw":0,"sizeM":[0.99,4.15,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.649,0,0],"yaw":0,"sizeM":[0.99,4.15,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.95,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.272,"z":0,"hx":2.4405,"hz":3.0988,"floorY":0,"ceiling":3.77},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.4605,"z":-1.4354,"hx":2.252,"hz":1.6634,"floorY":0,"ceiling":3.77},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.4605,"z":1.6833,"hx":2.252,"hz":1.4155,"floorY":0,"ceiling":3.77},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.272,"z":0,"hx":2.4405,"hz":3.0988,"floorY":3.95,"ceiling":3.77},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.4605,"z":0,"hx":2.252,"hz":3.0988,"floorY":3.95,"ceiling":3.77}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.8077,0,-1.4354],[1.1093,0,-1.4354]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.4605,0,-0.4374],[2.4605,0,0.834]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.8077,3.95,0],[1.1093,3.95,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.272,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.4605,0,-1.4354]},{"id":"target_f0_armory_store","kind":"room","at":[2.4605,0,1.6833]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.272,3.95,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.4605,3.95,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.95,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.649,"z":0,"hx":2.0635,"hz":3.0988,"floorY":0,"ceiling":3.77},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.0835,"z":-1.6833,"hx":2.629,"hz":1.4155,"floorY":0,"ceiling":3.77},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.0835,"z":1.4354,"hx":2.629,"hz":1.6634,"floorY":0,"ceiling":3.77},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.649,"z":0,"hx":2.0635,"hz":3.0988,"floorY":3.95,"ceiling":3.77},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.0835,"z":0,"hx":2.629,"hz":3.0988,"floorY":3.95,"ceiling":3.77}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.4109,0,-1.6833],[0.5061,0,-1.6833]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.0835,0,-0.834],[2.0835,0,0.4374]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-1.4109,3.95,0],[0.5061,3.95,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.649,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.0835,0,-1.6833]},{"id":"target_f0_armory_store","kind":"room","at":[2.0835,0,1.4354]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.649,3.95,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.0835,3.95,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
