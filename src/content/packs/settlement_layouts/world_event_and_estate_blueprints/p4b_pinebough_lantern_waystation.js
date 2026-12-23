/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_pinebough_lantern_waystation.js
 * Phase 4 Wave P4A04 - c9_blp_pinebough_lantern_waystation (松枝灯笼冬节驿亭, 真实 2 层可通行精修重制).
 *
 * Independent V3 Mastercraft winter waystation architecture at 1/16m lattice (`groundOffsetY === 0`):
 * - Grounded anti-snow rough-stone foundation plinth (y = 0..12), corner stepped stone buttresses,
 *   and snow-cleared North & South stone staircases with bollards.
 * - Ground floor winter tea hall, colonnaded South wayfarer resting veranda with bench & copper
 *   soup cauldron, East sheltered firewood & hay portico, and massive West-wall stone hearth
 *   fireplace with glowing embers and a continuous hollow through-flue chimney rising to y = 162.
 * - Continuous, even-aligned 2-flight L-shaped solid oak staircase (`rise=2, run=4`, 14 voxels
 *   wide, 26.6 deg slope) ascending North along the East wall to a spacious NE mid-landing and
 *   turning West along the North bay to 2F (`FLOOR2_Y = 60`), with >= 44 voxels of clear headroom
 *   guaranteeing seamless connectivity at both LOD0 and LOD1.
 * - Jettied half-timbered upper courier & traveler loft with X-bracing, South lookout balcony,
 *   steep snow-capped heavy-timber hipped-gable roof, pine-bough & holly garlands, hanging
 *   red-copper storm lanterns (`emissive_lamp`), recessed windows (`glassPanes`), and winter
 *   solstice banners & windbreak curtains (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_pinebough_lantern_waystation';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const DIM_X = 188;
const DIM_Y = 172;
const DIM_Z = 140;

const CX = 94;
const CZ = 70;

const PLAN_A = 26;
const PLAN_B = 162;
const PLAN_C = 30;
const PLAN_D = 110;

const GRADE = 12; // 0.75m grounded stone foundation (minY === 0)
const FLOOR1_Y = 12; // 0.75m ground tea hall & veranda floor
const FLOOR2_Y = 60; // 3.75m upper loft floor (48 voxels = 24 even steps of rise=2)
const PLATE = 108; // 6.75m heavy-timber roof eave plate

const MAT_METAL = 'metallic_forged';
const MAT_LAMP = 'emissive_lamp';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VS),
    r3((PLATE - FLOOR2_Y) * VS),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_waystation_arch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VS),
      clearHeightMeters: r3(38 * VS),
      boundsVoxels: Object.freeze({ x0: 80, x1: 108, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 38, z0: 90, z1: 96 }),
    }),
    Object.freeze({
      id: 'north_courier_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(20 * VS),
      clearHeightMeters: r3(34 * VS),
      boundsVoxels: Object.freeze({ x0: 44, x1: 64, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 34, z0: 32, z1: 38 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_winter_tea_hall',
      name: '一层暖炉驿站茶亭',
      floor: 1,
      floorY: r3(FLOOR1_Y * VS),
      floorYMeters: r3(FLOOR1_Y * VS),
      ceilingY: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: 34, x1: 154, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: 38, z1: 90 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'south_wayfarer_veranda',
      name: '南向旅人歇脚长廊',
      floor: 1,
      floorY: r3(FLOOR1_Y * VS),
      floorYMeters: r3(FLOOR1_Y * VS),
      ceilingY: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: 28, x1: 160, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: 94, z1: 110 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_courier_traveler_loft',
      name: '二层值守与旅人阁楼',
      floor: 2,
      floorY: r3(FLOOR2_Y * VS),
      floorYMeters: r3(FLOOR2_Y * VS),
      ceilingY: r3(PLATE * VS),
      boundsVoxels: Object.freeze({ x0: 30, x1: 158, y0: FLOOR2_Y + 1, y1: PLATE - 2, z0: 34, z1: 94 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'tea_hall_to_loft_stair_l_turn',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 66, x1: 153, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 38, z1: 76 }),
      direction: 'north_then_west',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '松枝灯笼冬节驿亭',
  nameZh: '松枝灯笼冬节驿亭',
  nameEn: 'Pinebough Lantern Winter Waystation',
  districtId: 'marches_ironthorn_winter_pass',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  groundOffsetY: 0,
  facadePlan,
  interiorMeta,
});

function setVox(g, x, y, z, color, mat = 1) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const xa = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.max(z0, z1))));
  g.box(xa, ya, za, xb, yb, zb, color, mat);
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.min(x0, x1))));
  const xb = Math.max(0, Math.min(DIM_X - 1, Math.round(Math.max(x0, x1))));
  const ya = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.min(y0, y1))));
  const yb = Math.max(0, Math.min(DIM_Y - 1, Math.round(Math.max(y0, y1))));
  const za = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.min(z0, z1))));
  const zb = Math.max(0, Math.min(DIM_Z - 1, Math.round(Math.max(z0, z1))));
  g.clearBox(xa, ya, za, xb, yb, zb);
}

function paintPineGarland(g, cx, cy, cz, rx, ry, rz, PAL) {
  for (let dy = -ry; dy <= ry; dy += 1) {
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const d = (dx * dx) / (rx * rx + 0.1) + (dy * dy) / (ry * ry + 0.1) + (dz * dz) / (rz * rz + 0.1);
        if (d > 1.0) continue;
        const h = ((cx + dx) * 17 + (cy + dy) * 31 + (cz + dz) * 13) & 15;
        const col = dy >= ry - 1 && h >= 11
          ? PAL.snowBright
          : h === 0
            ? PAL.hollyRed
            : h > 7
              ? PAL.pineMid
              : PAL.pineDark;
        setVox(g, cx + dx, cy + dy, cz + dz, col);
      }
    }
  }
}

function computeOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let minY = Y;
  let minZ = Z;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (z < minZ) minZ = z;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // Per-voxel 1-cell (0.0625m) surface craft shaders aligned to docs/architecture_research/semantic_material_table.json
  const PAL = {
    foundDark: paint('ashlar', 0x484e57), // semantic: stone
    foundMid: paint('ashlar', 0x5f6772), // semantic: stone
    foundLight: paint('ashlar', 0x7b8490), // semantic: stone
    stoneTrim: paint('ashlar', 0x9aa3ad), // semantic: stone
    plasterWarm: paint('plaster', 0xe6dfd0), // semantic: plaster
    plasterMid: paint('plaster', 0xd1c8b6), // semantic: plaster
    timberDark: paint('timber', 0x4c3422), // semantic: timber
    timberMid: paint('timber', 0x6b4b32), // semantic: timber
    timberLight: paint('timber', 0x8c6747), // semantic: timber
    floorOakA: paint('timber', 0xa6835c), // semantic: timber
    floorOakB: paint('timber', 0x896a48), // semantic: timber
    roofSlateA: paint('tile', 0x3b4552), // semantic: tile
    roofSlateB: paint('tile', 0x4e5b6b), // semantic: tile
    snowBright: paint('plaster', 0xf2f6fa), // semantic: snow
    snowShade: paint('plaster', 0xd7e2ed), // semantic: snow
    pineDark: paint('fur', 0x264d2c), // semantic: foliage
    pineMid: paint('fur', 0x356e3c), // semantic: foliage
    hollyRed: paint('silk', 0xc93434), // semantic: foliage
    copperDark: paint('metal', 0x7d3d26), // semantic: brass
    copperMid: paint('metal', 0xb8623d), // semantic: brass
    copperBright: paint('metal', 0xd98456), // semantic: brass
    brassGold: paint('metal', 0xdba948), // semantic: brass
    ironDark: paint('metal', 0x2a2f36), // semantic: forged_metal
    lampAmber: 0xffe094, // semantic: emissive_rune
    emberGlow: 0xff7b2e, // semantic: emissive_rune
    bannerRed: 0x9c2828, // semantic: fabric
    bannerGold: 0xe0b553, // semantic: fabric
    hayGold: paint('thatch', 0xc9a857), // semantic: tile
  };

  const rawPanes = [];
  const rawCloths = [];

  // =========================================================================
  // 1. GROUNDED ANTI-SNOW STONE FOUNDATION, STEPS & CORNER BUTTRESSES (y = 0..12)
  // =========================================================================
  fillBox(g, 22, 0, 26, 166, GRADE - 2, 114, PAL.foundDark);
  fillBox(g, 24, GRADE - 1, 28, 164, GRADE - 1, 112, PAL.stoneTrim);
  fillBox(g, 26, FLOOR1_Y, 30, 162, FLOOR1_Y, 110, PAL.floorOakA);

  // South wide stone entry steps (z = 111..122) & North courier steps (z = 20..29) grounded to y = 0
  for (let s = 0; s < 4; s += 1) {
    const topY = FLOOR1_Y - 2 - s * 2;
    fillBox(g, 68, 0, 111 + s * 3, 120, topY, 113 + s * 3, PAL.foundMid);
    fillBox(g, 68, topY, 111 + s * 3, 120, topY, 113 + s * 3, PAL.stoneTrim);
    fillBox(g, 42, 0, 27 - s * 3, 66, topY, 29 - s * 3, PAL.foundMid);
    fillBox(g, 42, topY, 27 - s * 3, 66, topY, 29 - s * 3, PAL.stoneTrim);
  }
  // Flanking snow-dusted step bollards at South steps
  for (const bx of [65, 123]) {
    fillBox(g, bx - 2, 0, 111, bx + 2, 19, 117, PAL.foundLight);
    fillBox(g, bx - 2, 20, 111, bx + 2, 20, 117, PAL.snowBright);
    fillBox(g, bx - 1, 21, 113, bx + 1, 23, 115, PAL.copperMid, MAT_METAL);
  }

  // Four stepped stone corner buttresses rising y = 0..56
  const corners = [
    { x: 30, z: 34, sx: -1, sz: -1 },
    { x: 158, z: 34, sx: 1, sz: -1 },
    { x: 30, z: 94, sx: -1, sz: 1 },
    { x: 158, z: 94, sx: 1, sz: 1 },
  ];
  for (const c of corners) {
    for (let y = 0; y <= 56; y += 1) {
      const reach = y < 24 ? 5 : y < 42 ? 3 : 2;
      const x0 = c.sx < 0 ? c.x - reach : c.x - 1;
      const x1 = c.sx < 0 ? c.x + 1 : c.x + reach;
      const z0 = c.sz < 0 ? c.z - reach : c.z - 1;
      const z1 = c.sz < 0 ? c.z + 1 : c.z + reach;
      const isSnowCap = y === 23 || y === 41 || y === 56;
      fillBox(g, x0, y, z0, x1, y, z1, isSnowCap ? PAL.snowBright : PAL.foundLight);
    }
  }

  // =========================================================================
  // 2. FLOOR 1: WINTER TEA HALL, SOUTH WAYFARER VERANDA & EAST FIREWOOD PORTICO
  // =========================================================================
  const hx0 = 30;
  const hx1 = 158;
  const hz0 = 34;
  const hz1 = 94;

  // Main tea hall perimeter walls y = FLOOR1_Y + 1 .. FLOOR2_Y - 2 (4 voxels thick)
  fillBox(g, hx0, FLOOR1_Y + 1, hz0, hx1, FLOOR1_Y + 14, hz0 + 3, PAL.foundLight);
  fillBox(g, hx0, FLOOR1_Y + 1, hz1 - 3, hx1, FLOOR1_Y + 14, hz1, PAL.foundLight);
  fillBox(g, hx0, FLOOR1_Y + 1, hz0, hx0 + 3, FLOOR1_Y + 14, hz1, PAL.foundLight);
  fillBox(g, hx1 - 3, FLOOR1_Y + 1, hz0, hx1, FLOOR1_Y + 14, hz1, PAL.foundLight);

  fillBox(g, hx0, FLOOR1_Y + 15, hz0, hx1, FLOOR2_Y - 2, hz0 + 3, PAL.plasterWarm);
  fillBox(g, hx0, FLOOR1_Y + 15, hz1 - 3, hx1, FLOOR2_Y - 2, hz1, PAL.plasterWarm);
  fillBox(g, hx0, FLOOR1_Y + 15, hz0, hx0 + 3, FLOOR2_Y - 2, hz1, PAL.plasterWarm);
  fillBox(g, hx1 - 3, FLOOR1_Y + 15, hz0, hx1, FLOOR2_Y - 2, hz1, PAL.plasterWarm);

  // Horizontal timber belt rails
  for (const by of [FLOOR1_Y + 15, FLOOR2_Y - 3, FLOOR2_Y - 2]) {
    fillBox(g, hx0 - 1, by, hz0 - 1, hx1 + 1, by, hz0, PAL.timberDark);
    fillBox(g, hx0 - 1, by, hz1, hx1 + 1, by, hz1 + 1, PAL.timberDark);
    fillBox(g, hx0 - 1, by, hz0 - 1, hx0, by, hz1 + 1, PAL.timberDark);
    fillBox(g, hx1, by, hz0 - 1, hx1 + 1, by, hz1 + 1, PAL.timberDark);
  }
  // Proud external timber pilasters
  for (const px of [30, 52, 74, 114, 136, 158]) {
    fillBox(g, px - 1, FLOOR1_Y + 1, hz0 - 1, px + 1, FLOOR2_Y - 2, hz0 + 1, PAL.timberDark);
    fillBox(g, px - 1, FLOOR1_Y + 1, hz1 - 1, px + 1, FLOOR2_Y - 2, hz1 + 1, PAL.timberDark);
  }
  for (const pz of [34, 54, 74, 94]) {
    fillBox(g, hx1 - 1, FLOOR1_Y + 1, pz - 1, hx1 + 1, FLOOR2_Y - 2, pz + 1, PAL.timberDark);
  }

  // Four-face ArchitecturalRelief frames, stepped piers & arched South Tea Hall portal
  const frontFace = wallFrame(g, 'front', hz1);
  const rearFace = wallFrame(g, 'rear', hz0);
  const rightFace = wallFrame(g, 'right', hx1);

  for (const px of [76, 112]) {
    steppedPier(frontFace, { center: px, base: FLOOR1_Y + 1, spring: FLOOR2_Y - 4, half: 2, stone: PAL.foundLight, trim: PAL.stoneTrim });
  }
  for (const px of [40, 68, 114, 140]) {
    steppedPier(rearFace, { center: px, base: FLOOR1_Y + 1, spring: FLOOR2_Y - 4, half: 2, stone: PAL.foundLight, trim: PAL.stoneTrim });
  }
  for (const pz of [46, 82]) {
    steppedPier(rightFace, { center: pz, base: FLOOR1_Y + 1, spring: FLOOR2_Y - 4, half: 2, stone: PAL.foundLight, trim: PAL.stoneTrim });
  }

  // Wide arched South Tea Hall doorway (x = 80..108, y = FLOOR1_Y + 1 .. FLOOR1_Y + 38)
  archRing(frontFace, {
    center: CX,
    spring: FLOOR1_Y + 30,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: PAL.stoneTrim,
    joint: PAL.foundMid,
    key: PAL.timberDark,
  });
  clearBox(g, 80, FLOOR1_Y + 1, hz1 - 4, 108, FLOOR1_Y + 30, hz1 + 2);
  for (let dx = -14; dx <= 14; dx += 1) {
    const h = Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.6);
    clearBox(g, CX + dx, FLOOR1_Y + 30, hz1 - 4, CX + dx, FLOOR1_Y + 30 + h, hz1 + 2);
    fillBox(g, CX + dx, FLOOR1_Y + 31 + h, hz1, CX + dx, FLOOR1_Y + 33 + h, hz1 + 2, PAL.timberDark);
  }
  // North courier back door (x = 44..64, y = FLOOR1_Y + 1 .. FLOOR1_Y + 34, west of staircase!)
  clearBox(g, 44, FLOOR1_Y + 1, hz0 - 2, 64, FLOOR1_Y + 34, hz0 + 4);
  fillBox(g, 42, FLOOR1_Y + 1, hz0 - 1, 43, FLOOR1_Y + 36, hz0 + 1, PAL.timberDark);
  fillBox(g, 65, FLOOR1_Y + 1, hz0 - 1, 66, FLOOR1_Y + 36, hz0 + 1, PAL.timberDark);
  fillBox(g, 41, FLOOR1_Y + 35, hz0 - 2, 67, FLOOR1_Y + 38, hz0 + 1, PAL.timberDark);

  // Floor 1 recessed mullioned windows with snow-capped hoods
  const gWins = [
    { side: 'front', x: 62, z: hz1, hw: 6 },
    { side: 'front', x: 126, z: hz1, hw: 6 },
    { side: 'rear', x: 94, z: hz0, hw: 6 },
    { side: 'rear', x: 126, z: hz0, hw: 6 },
    { side: 'right', x: hx1, z: 64, hw: 7 },
  ];
  for (const w of gWins) {
    const y0 = FLOOR1_Y + 16;
    const y1 = FLOOR1_Y + 30;
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      clearBox(g, w.x - w.hw, y0, w.z - 4, w.x + w.hw, y1, w.z + 2);
      fillBox(g, w.x - w.hw - 2, y0 - 2, w.z - 1, w.x + w.hw + 2, y0 - 1, w.z + dir * 2, PAL.timberDark);
      fillBox(g, w.x - w.hw - 2, y1 + 1, w.z - 1, w.x + w.hw + 2, y1 + 3, w.z + dir * 3, PAL.timberDark);
      fillBox(g, w.x - w.hw - 2, y1 + 4, w.z + dir, w.x + w.hw + 2, y1 + 4, w.z + dir * 3, PAL.snowBright);
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, PAL.timberMid);
      fillBox(g, w.x - w.hw, Math.round((y0 + y1) * 0.5), w.z, w.x + w.hw, Math.round((y0 + y1) * 0.5), w.z, PAL.timberMid);
      rawPanes.push({
        gx: w.x,
        gy: (y0 + y1) * 0.5,
        gz: w.z - dir * 1.4,
        rot: [0, dir > 0 ? 0 : Math.PI, 0],
        size: [r4(w.hw * 2 * VS), r4((y1 - y0) * VS)],
        tint: 0xffe4a8,
      });
    } else {
      clearBox(g, w.x - 4, y0, w.z - w.hw, w.x + 2, y1, w.z + w.hw);
      fillBox(g, w.x - 1, y0 - 2, w.z - w.hw - 2, w.x + 2, y0 - 1, w.z + w.hw + 2, PAL.timberDark);
      fillBox(g, w.x - 1, y1 + 1, w.z - w.hw - 2, w.x + 3, y1 + 3, w.z + w.hw + 2, PAL.timberDark);
      fillBox(g, w.x + 1, y1 + 4, w.z - w.hw - 2, w.x + 3, y1 + 4, w.z + w.hw + 2, PAL.snowBright);
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, PAL.timberMid);
      rawPanes.push({
        gx: w.x - 1.4,
        gy: (y0 + y1) * 0.5,
        gz: w.z,
        rot: [0, r4(Math.PI * 0.5), 0],
        size: [r4(w.hw * 2 * VS), r4((y1 - y0) * VS)],
        tint: 0xffe4a8,
      });
    }
  }

  // South Colonnaded Wayfarer Veranda (z = 94..110, x = 28..160)
  for (const vx of [30, 54, 76, 112, 134, 158]) {
    fillBox(g, vx - 2, FLOOR1_Y + 1, 106, vx + 2, FLOOR1_Y + 6, 110, PAL.foundLight);
    fillBox(g, vx - 1, FLOOR1_Y + 7, 107, vx + 1, FLOOR2_Y - 1, 109, PAL.timberDark);
    for (let k = 0; k <= 5; k += 1) {
      fillBox(g, vx - k, FLOOR2_Y - 7 + k, 108, vx - k + 1, FLOOR2_Y - 6 + k, 108, PAL.timberMid);
      fillBox(g, vx + k - 1, FLOOR2_Y - 7 + k, 108, vx + k, FLOOR2_Y - 6 + k, 108, PAL.timberMid);
    }
  }
  fillBox(g, 26, FLOOR2_Y - 3, 106, 162, FLOOR2_Y, 110, PAL.timberDark);
  for (const [xa, xb] of [[32, 74], [114, 156]]) {
    fillBox(g, xa, FLOOR1_Y + 12, 107, xb, FLOOR1_Y + 13, 109, PAL.timberMid);
    for (let rx = xa + 2; rx <= xb - 2; rx += 6) {
      fillBox(g, rx, FLOOR1_Y + 1, 108, rx, FLOOR1_Y + 11, 108, PAL.timberDark);
    }
  }
  // Veranda resting bench & hot-soup copper cauldron stand
  fillBox(g, 38, FLOOR1_Y + 1, 97, 64, FLOOR1_Y + 7, 103, PAL.timberMid);
  clearBox(g, 41, FLOOR1_Y + 1, 97, 61, FLOOR1_Y + 5, 103);
  fillBox(g, 124, FLOOR1_Y + 1, 98, 132, FLOOR1_Y + 6, 104, PAL.ironDark, MAT_METAL);
  fillBox(g, 125, FLOOR1_Y + 7, 99, 131, FLOOR1_Y + 11, 103, PAL.copperMid, MAT_METAL);
  fillBox(g, 126, FLOOR1_Y + 2, 100, 130, FLOOR1_Y + 4, 102, PAL.emberGlow, MAT_LAMP);

  // East side sheltered firewood & hay bale portico
  fillBox(g, 160, FLOOR1_Y + 1, 46, 165, FLOOR1_Y + 11, 58, PAL.hayGold);
  fillBox(g, 160, FLOOR1_Y + 1, 74, 165, FLOOR1_Y + 12, 86, PAL.timberLight);
  for (let dx = 0; dx <= 8; dx += 1) {
    const ry = FLOOR2_Y - 6 - Math.floor(dx * 0.6);
    fillBox(g, 159 + dx, ry - 1, 42, 159 + dx, ry, 90, PAL.roofSlateA);
    fillBox(g, 159 + dx, ry + 1, 42, 159 + dx, ry + 1, 90, PAL.snowBright);
  }
  for (const pz of [44, 66, 88]) {
    fillBox(g, 165, FLOOR1_Y + 1, pz - 1, 166, FLOOR2_Y - 12, pz + 1, PAL.timberDark);
  }

  // Interior central long tea table (positioned clearly south-west of staircase!)
  fillBox(g, 70, FLOOR1_Y + 1, 64, 108, FLOOR1_Y + 9, 70, PAL.timberMid);
  clearBox(g, 74, FLOOR1_Y + 1, 64, 104, FLOOR1_Y + 7, 70);
  fillBox(g, 87, FLOOR1_Y + 10, 66, 91, FLOOR1_Y + 13, 68, PAL.lampAmber, MAT_LAMP);

  // South veranda windbreak curtains
  for (const [idx, cx] of [78, 110].entries()) {
    rawCloths.push({
      gx: cx,
      gy: FLOOR1_Y + 28,
      gz: 109.6,
      yaw: 0,
      size: [r4(7 * VS), r4(26 * VS)],
      tint: PAL.bannerRed,
      amp: 0.05,
      phase: r3(idx * 0.8),
    });
  }

  // =========================================================================
  // 3. WEST-WALL MASSIVE STONE HEARTH & REAL HOLLOW THROUGH-FLUE CHIMNEY
  // =========================================================================
  fillBox(g, 18, 0, 52, 34, FLOOR2_Y - 2, 78, PAL.foundMid);
  clearBox(g, 25, FLOOR1_Y + 1, 58, 35, FLOOR1_Y + 18, 72);
  fillBox(g, 26, FLOOR1_Y + 1, 61, 30, FLOOR1_Y + 4, 69, PAL.emberGlow, MAT_LAMP);
  fillBox(g, 26, FLOOR1_Y + 1, 60, 31, FLOOR1_Y + 2, 60, PAL.ironDark, MAT_METAL);
  fillBox(g, 26, FLOOR1_Y + 1, 70, 31, FLOOR1_Y + 2, 70, PAL.ironDark, MAT_METAL);
  fillBox(g, 33, FLOOR1_Y + 19, 56, 36, FLOOR1_Y + 21, 74, PAL.timberDark);

  for (let y = FLOOR2_Y - 1; y <= 158; y += 1) {
    const xOut = y < PLATE ? 19 : 21;
    const zHalf = y < PLATE ? 11 : 8;
    const isBand = y === FLOOR2_Y || y === PLATE || y === 150 || y === 156;
    fillBox(g, xOut, y, 65 - zHalf, 31, y, 65 + zHalf, isBand ? PAL.stoneTrim : PAL.foundLight);
    clearBox(g, xOut + 3, y, 62, 28, y, 68);
  }
  clearBox(g, 22, FLOOR1_Y + 19, 62, 28, FLOOR2_Y - 2, 68);
  for (const [ox, oz] of [[21, 58], [29, 58], [21, 70], [29, 70]]) {
    fillBox(g, ox, 159, oz, ox + 1, 161, oz + 1, PAL.stoneTrim);
  }
  fillBox(g, 20, 162, 57, 32, 162, 73, PAL.stoneTrim);
  fillBox(g, 20, 163, 57, 32, 163, 73, PAL.snowBright);

  // =========================================================================
  // 4. FLOOR 2: JETTIED LOFT + CONTINUOUS EVEN-ALIGNED L-SHAPED OAK STAIRCASE
  //    Flight 1: East wall ascending North (x=140..153, z=76..53, y=14..24, rise=2, run=4)
  //    Mid-landing: NE corner (x=138..153, z=38..52, y=24)
  //    Flight 2: North bay ascending West (x=137..66, z=38..51, y=26..60, rise=2, run=4)
  // =========================================================================
  const lx0 = 26;
  const lx1 = 162;
  const lz0 = 30;
  const lz1 = 108;

  // Heavy timber corbel brackets supporting Floor 2 overhang
  for (let i = 34; i <= 154; i += 14) {
    for (let s = 0; s < 5; s += 1) {
      fillBox(g, i - 1, FLOOR2_Y - 6 + s, 34 - s - 1, i + 1, FLOOR2_Y - 6 + s, 34, PAL.timberDark);
    }
  }
  for (let j = 38; j <= 86; j += 14) {
    for (let s = 0; s < 5; s += 1) {
      fillBox(g, 158, FLOOR2_Y - 6 + s, j - 1, 158 + s + 1, FLOOR2_Y - 6 + s, j + 1, PAL.timberDark);
    }
  }

  // Floor 2 oak deck (y = FLOOR2_Y - 2 .. FLOOR2_Y)
  fillBox(g, lx0, FLOOR2_Y - 2, lz0, lx1, FLOOR2_Y - 1, lz1, PAL.timberDark);
  fillBox(g, lx0, FLOOR2_Y, lz0, lx1, FLOOR2_Y, lz1, PAL.floorOakA);

  // Carve wide unobstructed stairwell opening through Floor 2 deck
  clearBox(g, 138, FLOOR2_Y - 2, 38, 153, PLATE - 2, 76);
  clearBox(g, 66, FLOOR2_Y - 2, 38, 137, PLATE - 2, 51);

  // Flight 1 (6 steps, y = 14..24)
  for (let s = 0; s < 6; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2; // 14..24
    const sz1 = 76 - s * 4;
    const sz0 = sz1 - 3;
    fillBox(g, 140, FLOOR1_Y + 1, sz0, 153, syTop - 1, sz1, PAL.timberDark);
    fillBox(g, 140, syTop, sz0, 153, syTop, sz1, PAL.floorOakA);
    clearBox(g, 140, syTop + 1, sz0, 153, Math.min(PLATE - 2, syTop + 44), sz1);
  }
  // Clear spacious bottom approach landing on 1F (x = 132..153, z = 77..90)
  clearBox(g, 132, FLOOR1_Y + 1, 77, 153, FLOOR2_Y - 3, 90);

  // Mid-landing at NE corner (y = 24, x = 138..153, z = 38..52)
  fillBox(g, 138, FLOOR1_Y + 1, 38, 153, 23, 52, PAL.timberDark);
  fillBox(g, 138, 24, 38, 153, 24, 52, PAL.floorOakA);
  clearBox(g, 138, 25, 38, 153, PLATE - 2, 52);

  // Flight 2 (18 steps, y = 26..60) — solid carriage grounded cleanly to 1F
  for (let s = 0; s < 18; s += 1) {
    const syTop = 24 + (s + 1) * 2; // 26..60
    const sx1 = 137 - s * 4;
    const sx0 = sx1 - 3;
    fillBox(g, sx0, FLOOR1_Y + 1, 38, sx1, syTop - 1, 51, PAL.timberDark);
    fillBox(g, sx0, syTop, 38, sx1, syTop, 51, PAL.floorOakA);
    clearBox(g, sx0, syTop + 1, 38, sx1, PLATE - 2, 51);
  }
  // Clear top exit landing on 2F (x = 40..65, z = 38..66)
  clearBox(g, 40, FLOOR2_Y + 1, 38, 65, PLATE - 2, 66);

  // 2F stairwell protective timber balustrades (strictly outside tread corridor)
  fillBox(g, 137, FLOOR2_Y + 1, 52, 137, FLOOR2_Y + 11, 76, PAL.timberDark);
  for (let z = 56; z <= 72; z += 6) {
    clearBox(g, 137, FLOOR2_Y + 3, z, 137, FLOOR2_Y + 9, z + 3);
  }
  fillBox(g, 66, FLOOR2_Y + 1, 52, 137, FLOOR2_Y + 11, 52, PAL.timberDark);
  for (let x = 70; x <= 132; x += 8) {
    clearBox(g, x, FLOOR2_Y + 3, 52, x + 4, FLOOR2_Y + 9, 52);
  }

  // Loft half-timbered walls y = FLOOR2_Y + 1 .. PLATE - 1 (z = 30..94 enclosed; z = 95..108 balcony)
  const wallZ1 = 94;
  fillBox(g, lx0 + 1, FLOOR2_Y + 1, lz0 + 1, lx1 - 1, PLATE - 1, lz0 + 3, PAL.plasterWarm);
  fillBox(g, lx0 + 1, FLOOR2_Y + 1, wallZ1 - 3, lx1 - 1, PLATE - 1, wallZ1 - 1, PAL.plasterWarm);
  fillBox(g, lx0 + 1, FLOOR2_Y + 1, lz0 + 1, lx0 + 3, PLATE - 1, wallZ1 - 1, PAL.plasterWarm);
  fillBox(g, lx1 - 3, FLOOR2_Y + 1, lz0 + 1, lx1 - 1, PLATE - 1, wallZ1 - 1, PAL.plasterWarm);

  // Proud external timber posts, horizontal rails & X-braces
  for (const px of [26, 48, 70, 94, 118, 140, 162]) {
    fillBox(g, px - 1, FLOOR2_Y, lz0 - 1, px + 1, PLATE, lz0 + 1, PAL.timberDark);
    fillBox(g, px - 1, FLOOR2_Y, wallZ1 - 1, px + 1, PLATE, wallZ1 + 1, PAL.timberDark);
  }
  for (const pz of [30, 48, 66, 84, 94]) {
    if (pz < 52 || pz > 78) {
      fillBox(g, lx0 - 1, FLOOR2_Y, pz - 1, lx0 + 1, PLATE, pz + 1, PAL.timberDark);
    }
    fillBox(g, lx1 - 1, FLOOR2_Y, pz - 1, lx1 + 1, PLATE, pz + 1, PAL.timberDark);
  }
  for (const [ya, yb] of [[FLOOR2_Y, FLOOR2_Y + 2], [FLOOR2_Y + 20, FLOOR2_Y + 21], [PLATE - 3, PLATE]]) {
    fillBox(g, lx0 - 1, ya, lz0 - 1, lx1 + 1, yb, lz0, PAL.timberDark);
    fillBox(g, lx0 - 1, ya, wallZ1, lx1 + 1, yb, wallZ1 + 1, PAL.timberDark);
    fillBox(g, lx0 - 1, ya, lz0 - 1, lx0, yb, wallZ1 + 1, PAL.timberDark);
    fillBox(g, lx1, ya, lz0 - 1, lx1 + 1, yb, wallZ1 + 1, PAL.timberDark);
  }
  // X-braces in lower loft bays (2-voxel thick for crisp connectivity)
  for (let k = 0; k < 16; k += 1) {
    const y = FLOOR2_Y + 3 + k;
    for (const bx of [28, 142]) {
      fillBox(g, bx + k, y, lz0 - 1, bx + k + 1, y, lz0, PAL.timberMid);
      fillBox(g, bx + 17 - k, y, lz0 - 1, bx + 18 - k, y, lz0, PAL.timberMid);
      fillBox(g, bx + k, y, wallZ1, bx + k + 1, y, wallZ1 + 1, PAL.timberMid);
      fillBox(g, bx + 17 - k, y, wallZ1, bx + 18 - k, y, wallZ1 + 1, PAL.timberMid);
    }
    for (const bz of [32, 78]) {
      fillBox(g, lx1, y, bz + k, lx1 + 1, y, bz + k + 1, PAL.timberMid);
      fillBox(g, lx1, y, bz + 13 - k, lx1 + 1, y, bz + 14 - k, PAL.timberMid);
    }
  }

  // South Loft Lookout Balcony railings & posts
  for (const bx of [28, 54, 76, 112, 134, 160]) {
    fillBox(g, bx - 1, FLOOR2_Y + 1, 106, bx + 1, PLATE, 108, PAL.timberDark);
  }
  fillBox(g, 28, FLOOR2_Y + 13, 106, 160, FLOOR2_Y + 15, 108, PAL.timberMid);
  for (let rx = 32; rx <= 156; rx += 6) {
    fillBox(g, rx, FLOOR2_Y + 1, 107, rx, FLOOR2_Y + 12, 107, PAL.timberDark);
  }
  clearBox(g, 84, FLOOR2_Y + 1, wallZ1 - 4, 104, FLOOR2_Y + 34, wallZ1 + 2);

  // Recessed Floor 2 mullioned windows with snow-capped hoods
  const loftWins = [
    { side: 'front', x: 59, z: wallZ1, hw: 6 },
    { side: 'front', x: 129, z: wallZ1, hw: 6 },
    { side: 'rear', x: 59, z: lz0, hw: 6 },
    { side: 'rear', x: 94, z: lz0, hw: 6 },
    { side: 'rear', x: 129, z: lz0, hw: 6 },
    { side: 'right', x: lx1, z: 57, hw: 6 },
    { side: 'right', x: lx1, z: 75, hw: 5 },
    { side: 'left', x: lx0, z: 39, hw: 5 },
    { side: 'left', x: lx0, z: 86, hw: 5 },
  ];
  for (const w of loftWins) {
    const y0 = FLOOR2_Y + 22;
    const y1 = FLOOR2_Y + 36;
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      clearBox(g, w.x - w.hw, y0, w.z - 4, w.x + w.hw, y1, w.z + 2);
      fillBox(g, w.x - w.hw - 2, y0 - 2, w.z - 1, w.x + w.hw + 2, y0 - 1, w.z + dir * 2, PAL.timberDark);
      fillBox(g, w.x - w.hw - 2, y1 + 1, w.z - 1, w.x + w.hw + 2, y1 + 3, w.z + dir * 3, PAL.timberDark);
      fillBox(g, w.x - w.hw - 2, y1 + 4, w.z + dir, w.x + w.hw + 2, y1 + 4, w.z + dir * 3, PAL.snowBright);
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, PAL.timberMid);
      rawPanes.push({
        gx: w.x,
        gy: (y0 + y1) * 0.5,
        gz: w.z - dir * 1.4,
        rot: [0, dir > 0 ? 0 : Math.PI, 0],
        size: [r4(w.hw * 2 * VS), r4((y1 - y0) * VS)],
        tint: 0xffe4a8,
      });
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      clearBox(g, w.x - 4, y0, w.z - w.hw, w.x + 4, y1, w.z + w.hw);
      fillBox(g, w.x - 1, y0 - 2, w.z - w.hw - 2, w.x + dir * 2, y0 - 1, w.z + w.hw + 2, PAL.timberDark);
      fillBox(g, w.x - 1, y1 + 1, w.z - w.hw - 2, w.x + dir * 3, y1 + 3, w.z + w.hw + 2, PAL.timberDark);
      fillBox(g, w.x + dir, y1 + 4, w.z - w.hw - 2, w.x + dir * 3, y1 + 4, w.z + w.hw + 2, PAL.snowBright);
      fillBox(g, w.x, y0, w.z, w.x, y1, w.z, PAL.timberMid);
      rawPanes.push({
        gx: w.x - dir * 1.4,
        gy: (y0 + y1) * 0.5,
        gz: w.z,
        rot: [0, dir > 0 ? r4(Math.PI * 0.5) : r4(-Math.PI * 0.5), 0],
        size: [r4(w.hw * 2 * VS), r4((y1 - y0) * VS)],
        tint: 0xffe4a8,
      });
    }
  }

  // Six festive winter solstice crimson-gold banners around Floor 2 eaves
  const bannerSpecs = [
    { x: 42, y: 92, z: 109.6, yaw: 0, w: 9, h: 18, tint: PAL.bannerRed },
    { x: 146, y: 92, z: 109.6, yaw: 0, w: 9, h: 18, tint: PAL.bannerRed },
    { x: 42, y: 92, z: 27.4, yaw: Math.PI, w: 9, h: 18, tint: PAL.bannerGold },
    { x: 146, y: 92, z: 27.4, yaw: Math.PI, w: 9, h: 18, tint: PAL.bannerRed },
    { x: 164.6, y: 92, z: 42, yaw: Math.PI * 0.5, w: 9, h: 18, tint: PAL.bannerRed },
    { x: 23.4, y: 92, z: 96, yaw: -Math.PI * 0.5, w: 9, h: 18, tint: PAL.bannerGold },
  ];
  bannerSpecs.forEach((b, idx) => {
    rawCloths.push({
      gx: b.x,
      gy: b.y,
      gz: b.z,
      yaw: b.yaw,
      size: [r4(b.w * VS), r4(b.h * VS)],
      tint: b.tint,
      amp: 0.06,
      phase: r3(idx * 0.61),
    });
  });

  // =========================================================================
  // 5. STEEP SNOW-CAPPED HEAVY-TIMBER ROOF, PINE GARLANDS & COPPER LANTERNS
  // =========================================================================
  for (let y = PLATE; y <= 154; y += 1) {
    const t = (y - PLATE) / 46;
    const zHalf = Math.max(2, Math.round(48 * (1 - t)));
    const xHalf = Math.max(40, Math.round(76 - t * 28));
    const zMin = CZ - zHalf;
    const zMax = CZ + zHalf;
    const xMin = CX - xHalf;
    const xMax = CX + xHalf;
    const isEave = y <= PLATE + 3;
    const isRidge = y >= 153;
    const isSnow = !isEave && !isRidge && y >= 134;
    const col = isRidge
      ? PAL.copperBright
      : isEave
        ? PAL.timberDark
        : isSnow
          ? (y % 4 === 0 ? PAL.snowShade : PAL.snowBright)
          : (Math.floor((y - PLATE) / 5) % 2 === 0 ? PAL.roofSlateA : PAL.roofSlateB);
    const mat = isRidge ? MAT_METAL : 1;

    fillBox(g, xMin, y, zMin, xMax, y, zMin + 2, col, mat);
    fillBox(g, xMin, y, zMax - 2, xMax, y, zMax, col, mat);
    fillBox(g, xMin, y, zMin, xMin + 2, y, zMax, col, mat);
    fillBox(g, xMax - 2, y, zMin, xMax, y, zMax, col, mat);
    if (isRidge) {
      fillBox(g, xMin, y, zMin, xMax, y, zMax, col, mat);
    }
  }
  // Re-clear chimney flue through roof
  clearBox(g, 24, PLATE, 62, 28, 160, 68);

  // Copper ridge finials
  for (const fx of [CX - 46, CX + 46]) {
    fillBox(g, fx - 1, 155, CZ - 1, fx + 1, 158, CZ + 1, PAL.copperBright, MAT_METAL);
    fillBox(g, fx, 159, CZ, fx, 160, CZ, PAL.brassGold, MAT_METAL);
  }

  // Evergreen Pine-Bough & Crimson Holly-Berry Garlands solidly touching eaves & veranda beam
  for (let gx = 32; gx <= 156; gx += 16) {
    paintPineGarland(g, gx, PLATE - 1, 112, 6, 3, 3, PAL);
    paintPineGarland(g, gx, PLATE - 1, 26, 6, 3, 3, PAL);
    paintPineGarland(g, gx, FLOOR2_Y - 2, 110, 5, 2, 2, PAL);
  }
  for (let gz = 36; gz <= 104; gz += 16) {
    paintPineGarland(g, 165, PLATE - 1, gz, 3, 3, 6, PAL);
    if (gz < 50 || gz > 80) {
      paintPineGarland(g, 23, PLATE - 1, gz, 3, 3, 6, PAL);
    }
  }

  // Red-Copper Warm-Glow Storm Lanterns anchored solidly to beams/eaves
  const lanternSpots = [
    { x: 42, y: FLOOR2_Y - 9, z: 108, topY: FLOOR2_Y - 2 },
    { x: 66, y: FLOOR2_Y - 9, z: 108, topY: FLOOR2_Y - 2 },
    { x: 94, y: FLOOR2_Y - 8, z: 108, topY: FLOOR2_Y - 2 },
    { x: 122, y: FLOOR2_Y - 9, z: 108, topY: FLOOR2_Y - 2 },
    { x: 146, y: FLOOR2_Y - 9, z: 108, topY: FLOOR2_Y - 2 },
    { x: 165, y: FLOOR2_Y - 17, z: 66, topY: FLOOR2_Y - 10 },
  ];
  for (const lp of lanternSpots) {
    fillBox(g, lp.x, lp.y + 4, lp.z, lp.x, lp.topY, lp.z, PAL.ironDark, MAT_METAL);
    fillBox(g, lp.x - 2, lp.y + 3, lp.z - 2, lp.x + 2, lp.y + 4, lp.z + 2, PAL.copperMid, MAT_METAL);
    fillBox(g, lp.x - 1, lp.y - 2, lp.z - 1, lp.x + 1, lp.y - 2, lp.z + 1, PAL.copperDark, MAT_METAL);
    fillBox(g, lp.x, lp.y - 1, lp.z, lp.x, lp.y + 2, lp.z, PAL.lampAmber, MAT_LAMP);
    rawPanes.push(
      { gx: lp.x, gy: lp.y + 0.5, gz: lp.z + 1.4, rot: [0, 0, 0], size: [r4(3 * VS), r4(5 * VS)], tint: 0xffe4a0 },
      { gx: lp.x, gy: lp.y + 0.5, gz: lp.z - 1.4, rot: [0, Math.PI, 0], size: [r4(3 * VS), r4(5 * VS)], tint: 0xffe4a0 },
    );
  }

  // Re-assert clear portals and prune any stray detached voxels
  clearBox(g, 80, FLOOR1_Y + 1, hz1 - 4, 108, FLOOR1_Y + 30, hz1 + 2);
  clearBox(g, 44, FLOOR1_Y + 1, hz0 - 2, 64, FLOOR1_Y + 34, hz0 + 4);
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = computeOccupiedBounds(g);
  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx - occ.cx) * VS),
      r4((gy - occ.minY) * VS),
      r4((gz - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    rawCloths.map((c) =>
      Object.freeze({
        position: toLocal(c.gx, c.gy, c.gz),
        rotation: Object.freeze([0, r4(c.yaw), 0]),
        size: Object.freeze([...c.size]),
        tint: c.tint,
        pin: 'top',
        amplitude: c.amp,
        phase: c.phase,
      }),
    ),
  );

  return finish(entryId, g, finishOpts, {
    interiorMeta,
    interiorMode: 'procedural',
    facadePlan,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });
}

export default Object.freeze({
  id,
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.625,10.25,6.625],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.089,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.792,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.089,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-1.792,"z":0,"hx":1.9205,"hz":2.4513,"floorY":0,"ceiling":3.92},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":1.9405,"z":-1.1375,"hx":1.772,"hz":1.3137,"floorY":0,"ceiling":3.92},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.9405,"z":1.3337,"hx":1.772,"hz":1.1176,"floorY":0,"ceiling":3.92},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-1.792,"z":0,"hx":1.9205,"hz":2.4513,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":1.9405,"z":0,"hx":1.772,"hz":2.4513,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.6397,0,-1.1375],[0.8773,0,-1.1375]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[1.9405,0,-0.3493],[1.9405,0,0.6631]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.6397,4.1,0],[0.8773,4.1,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-1.792,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[1.9405,0,-1.1375]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.9405,0,1.3337]},{"id":"target_f1_landing_hall","kind":"room","at":[-1.792,4.1,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[1.9405,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.089,"z":0,"hx":1.6235,"hz":2.4513,"floorY":0,"ceiling":3.92},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":1.6435,"z":-1.3336,"hx":2.069,"hz":1.1176,"floorY":0,"ceiling":3.92},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":1.6435,"z":1.1375,"hx":2.069,"hz":1.3137,"floorY":0,"ceiling":3.92},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.089,"z":0,"hx":1.6235,"hz":2.4513,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":1.6435,"z":0,"hx":2.069,"hz":2.4513,"floorY":4.1,"ceiling":3.92}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.1149,0,-1.3336],[0.4021,0,-1.3336]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[1.6435,0,-0.663],[1.6435,0,0.3493]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.1149,4.1,0],[0.4021,4.1,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.089,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[1.6435,0,-1.3336]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[1.6435,0,1.1375]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.089,4.1,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[1.6435,4.1,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.75,"z":4.0313},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.75,"z":3.1313},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.75,"z":4.0313},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.8606,"y":1.65,"z":0.3062},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8606,"y":1.65,"z":-0.3938},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8606,"y":1.65,"z":0.3062},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0041,"y":0.75,"z":0.1094},"yaw":3.1416},"contactLocal":{"position":{"x":1.0041,"y":0.75,"z":-0.5906},"yaw":3.1416},"exitLocal":{"position":{"x":1.0041,"y":0.75,"z":0.1094},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.15,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.15,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.75,3.1313]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.8606,1.65,-0.3938]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0041,0.75,-0.5906],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.15,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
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
