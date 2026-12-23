/**
 * @file src/content/packs/premises/la15_golden_crust_brick_oven_bakery.js
 * Session 4 LA15 Batch A - c5_prem_golden_crust_brick_oven_bakery (麦穗条纹棚柴火麦香烘焙坊, 真实 2 层).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * warm cut-stone and red-brick foundation, front steps, projecting West domed red-brick
 * wood-fired bread oven with continuous hollow chimney flue (zero static voxel flames or fake
 * smoke), firewood lean-to shelters, front display shopfront glass windows with wheat-sheaf
 * carved wood hanging signboard, 10 red-white and golden-brown striped awning drapes, 2F
 * shuttered flower-box windows and roof skylight dormers (24 real glass panes), warm bakery
 * sconces, and 2 walkable interior stories.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_prem_golden_crust_brick_oven_bakery';

const VS = 1 / 16;
const W = 196;
const H = 192;
const D = 152;

const A = 28;
const B = 176;
const C = 22;
const D_WALL = 128;
const MID = 102;
const ZMID = 75;
const GRADE = 14;
const FLOOR2 = 64;
const PLATE = 114;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'golden_crust_brick_oven_bakery',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    (FLOOR2 - 2 - GRADE) * VS,
    (PLATE - FLOOR2) * VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0,
    z: (D_WALL - ZMID) * VS,
    widthMeters: 28 * VS,
    heightMeters: 40 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_bakery_counter_brick_oven_kitchen',
      name: '一层新鲜面包售卖长柜、揉面木案与中空砖烤炉操作间',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR2 - 2 - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - ZMID) * VS,
        maxZ: (D_WALL - 5 - ZMID) * VS,
      }),
    }),
    Object.freeze({
      id: 'second_flour_storage_baker_quarters',
      name: '二层面粉袋仓储与烘焙师居室',
      story: 2,
      floorY: (FLOOR2 - GRADE) * VS,
      ceilingY: (PLATE - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - ZMID) * VS,
        maxZ: (D_WALL - 5 - ZMID) * VS,
      }),
    }),
  ]),
});

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let maxX = -1;
  let minY = Y;
  let maxY = -1;
  let minZ = Z;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y++) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z++) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x++) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function carveBakeryWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, addFlowerBox = false, addShutters = false) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);

  if (isSide) {
    const xA = Math.min(plane - sign * 5, plane + sign * 2);
    const xB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 5, plane + sign * 2);
    const zB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // Carved stone sill, timber lintel & cozy bakery window mullions.
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim);
  wf(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 4, pal.timber);
  wf(u0 - 2, v0, -1, u0 - 1, v1, 3, pal.timber);
  wf(u1 + 1, v0, -1, u1 + 2, v1, 3, pal.timber);
  const vMid = Math.round((v0 + v1) / 2);
  wf(uMid, v0, -2, uMid, v1, -1, pal.timberLight);
  wf(u0, vMid, -2, u1, vMid, -1, pal.timberLight);

  if (addShutters) {
    wf(u0 - 6, v0, 1, u0 - 3, v1, 3, pal.shutter);
    wf(u1 + 3, v0, 1, u1 + 6, v1, 3, pal.shutter);
  }
  if (addFlowerBox) {
    wf(u0 - 1, v0 - 6, 2, u1 + 1, v0 - 3, 6, pal.terracotta);
    for (let u = u0; u <= u1; u += 3) {
      wf(u, v0 - 2, 3, u + 1, v0, 6, pal.leaf);
      wf(u, v0, 4, u, v0 + 1, 6, u % 6 === 0 ? pal.wheatGold : pal.flowerRed);
    }
  }

  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (v1 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, (v0 + v1) / 2, uMid, spanW, spanH, Math.PI / 2, 0xc8dde4);
  } else {
    pushPane(panes, uMid, (v0 + v1) / 2, depthPlane, spanW, spanH, 0, 0xc8dde4);
  }
}

function buildBakeryLantern(wf, u, v, dOut, pal) {
  wf(u, v + 3, 1, u, v + 4, dOut, pal.iron, 'forged_metal');
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.copper, 'forged_metal');
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.iron, 'forged_metal');
}

function buildBakeryDormer(g, face, plane, uCenter, yBase, pal, panes, pushPane) {
  const sign = face === 'rear' ? -1 : 1;
  const halfW = 8;
  const hDormer = 16;
  for (let du = -halfW; du <= halfW; du++) {
    const u = uCenter + du;
    const roofH = Math.max(0, halfW - Math.abs(du));
    const topY = yBase + hDormer + roofH;
    const z0 = Math.min(plane, plane + sign * 8);
    const z1 = Math.max(plane, plane + sign * 8);
    g.box(u, yBase, z0, u, topY, z1, pal.plaster);
    g.box(u, topY, z0 - sign, u, topY + 2, z1 + sign, pal.tile);
    if (Math.abs(du) <= halfW - 3) {
      g.clearBox(u, yBase + 2, z0, u, yBase + hDormer - 3, z1);
    }
  }
  pushPane(panes, uCenter, yBase + hDormer / 2, plane + sign * 2, (halfW * 2 - 5) * VS, (hDormer - 4) * VS, 0, 0xc8dde4);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x7a7066,
    stone: paint('ashlar', 0xdfd3be),
    stoneDark: paint('ashlar', 0xb5a68f),
    trim: 0xf2eadc,
    plaster: paint('plaster', 0xf0e5d1),
    brick: paint('ashlar', 0xb0533c),
    brickDark: paint('ashlar', 0x853b29),
    soot: 0x262323,
    floorLight: 0xd6c8b2,
    floorTile: 0xb87654,
    timber: 0x5c3c24,
    timberLight: 0x8f623c,
    plank: 0x8c633e,
    shutter: 0x8f3a2e,
    tile: 0xa64d36,
    tileAlt: 0x873c29,
    terracotta: 0xb86548,
    leaf: 0x457d46,
    flowerRed: 0xd44c54,
    wheatGold: 0xe6b84c,
    breadCrust: 0xc9883e,
    flourSack: 0xe8dfd0,
    copper: 0x4b7d70,
    iron: 0x2c3036,
    lamp: 0xffd97d,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, tint, amp = 0.06) => {
    arr.push({ gx, gy, gz, size: [wM, hM], tint, pin: 'top', amplitude: amp });
  };

  // 1. CUT-STONE & RED-BRICK BAKERY FOUNDATION PLINTH GROUNDED 100% TO gy = 0.
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, pal.plinth);
  g.box(A - 3, GRADE - 2, C - 3, B + 3, GRADE, D_WALL + 3, pal.brickDark);

  // 2. MAIN 2-STORY WARM CREAM STONE & HALF-TIMBERED RED-BRICK BAKERY SHELL.
  g.box(A, GRADE + 1, C, B, FLOOR2, D_WALL, pal.stone);
  g.box(A, FLOOR2 + 1, C, B, PLATE, D_WALL, pal.plaster);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Molded timber & red-brick belt course at Story 2 & corbelled timber eaves at PLATE.
  g.box(A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2, D_WALL + 3, pal.timber);
  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 1, D_WALL + 4, pal.timber);
  for (let x = A - 2; x <= B + 2; x += 8) {
    g.box(x, PLATE - 6, C - 4, x + 2, PLATE - 3, C - 1, pal.timber);
    g.box(x, PLATE - 6, D_WALL + 1, x + 2, PLATE - 3, D_WALL + 4, pal.timber);
  }

  // 3. WEST FLANK PROJECTING DOMED RED-BRICK WOOD-FIRED BREAD OVEN & HOLLOW CHIMNEY (gy = 0..184).
  // Solid red-brick oven base grounded 100% to gy = 0 (x = 12..34, z = 58..92).
  g.box(12, 0, 58, 34, 26, 92, pal.brickDark);
  g.box(11, 25, 57, 35, 27, 93, pal.trim);
  // Vaulted domed red-brick bread oven shell (y = 28..49).
  for (let y = 28; y <= 49; y++) {
    const t = (y - 28) / 21;
    const rx = Math.max(5, Math.round(12 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.82))));
    const rz = Math.max(7, Math.round(17 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.82))));
    g.box(22 - rx, y, ZMID - rz, 22 + rx, y, ZMID + rz, y % 4 === 0 ? pal.brickDark : pal.brick);
  }
  // Clean hollow arched baking firebox opening into the 1F kitchen (ZERO static voxel flames!).
  for (let dz = -8; dz <= 8; dz++) {
    const rise = Math.round(Math.sqrt(Math.max(0, 64 - dz * dz)) * 0.75);
    g.clearBox(18, 28, ZMID + dz, 36, 36 + rise, ZMID + dz);
  }
  g.box(18, 27, ZMID - 8, 33, 27, ZMID + 8, pal.soot);

  // Soaring Stepped Red-Brick Chimney Stack (x = 16..28, z = 69..81, y = 46..184) with TRUE HOLLOW FLUE!
  for (let y = 46; y <= 184; y++) {
    const t = Math.min(1, (y - 46) / 60);
    const rx = Math.max(5, Math.round(7 - t * 2));
    const rz = Math.max(5, Math.round(7 - t * 2));
    g.box(22 - rx, y, ZMID - rz, 22 + rx, y, ZMID + rz, y % 6 === 0 ? pal.brickDark : pal.brick);
    if (y === 116 || y === 152 || y === 180 || y === 183) {
      g.box(22 - rx - 1, y, ZMID - rz - 1, 22 + rx + 1, y + 1, ZMID + rz + 1, pal.trim);
    }
  }
  // CONTINUOUS HOLLOW FLUE SHAFT from oven chamber straight out the top of the chimney (ZERO fake smoke!).
  g.clearBox(19, 34, ZMID - 3, 25, 186, ZMID + 3);

  // West Flank Firewood Lean-To Storage Shelters (柴火木垛庇檐) flanking the brick oven, grounded to gy = 0.
  for (const [fz0, fz1] of [[32, 54], [96, 118]]) {
    g.box(15, 0, fz0, 27, GRADE, fz1, pal.plinth);
    g.box(16, GRADE + 1, fz0, 18, 38, fz0 + 2, pal.timber);
    g.box(16, GRADE + 1, fz1 - 2, 18, 38, fz1, pal.timber);
    // Sloped shingle lean-to roof over stacked firewood logs.
    for (let x = 14; x <= 28; x++) {
      const ry = 38 + Math.round(((x - 14) / 14) * 8);
      g.box(x, ry, fz0 - 1, x, ry + 1, fz1 + 1, pal.tileAlt);
    }
    for (let ly = GRADE + 2; ly <= 32; ly += 3) {
      g.box(18, ly, fz0 + 2, 26, ly + 1, fz1 - 2, ly % 2 === 0 ? pal.timber : pal.timberLight);
    }
  }

  // 4. WALKABLE INTERIOR STORY 1: Fresh Bread Counter, Kneading Table & Brick-Oven Baking Kitchen.
  for (let x = A + 5; x <= B - 5; x += 6) {
    for (let z = C + 5; z <= D_WALL - 5; z += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? pal.floorLight : pal.floorTile;
      g.box(x, GRADE, z, Math.min(B - 5, x + 5), GRADE, Math.min(D_WALL - 5, z + 5), col);
    }
  }
  // 4 interior heavy oak columns on grounded stone footings.
  for (const [cx, cz] of [[68, 52], [136, 52], [68, 98], [136, 98]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 3, cz + 3, pal.plinth);
    g.box(cx - 2, GRADE + 4, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.timber);
  }
  // Front-Left & Front-Right Fresh Bread Display & Sales Counters (新鲜面包售卖长柜) with golden loaves!
  for (const [cx0, cx1] of [[40, 62], [142, 166]]) {
    g.box(cx0, GRADE + 1, 108, cx1, GRADE + 12, 120, pal.timber);
    g.box(cx0 - 1, GRADE + 13, 107, cx1 + 1, GRADE + 14, 121, pal.trim);
    for (let lx = cx0 + 2; lx <= cx1 - 4; lx += 6) {
      g.box(lx, GRADE + 15, 111, lx + 4, GRADE + 17, 117, pal.breadCrust);
    }
  }
  // Central Flour-Dusted Oak Kneading Table (揉面木案, x = 80..118, z = 66..84).
  g.box(80, GRADE + 1, 66, 118, GRADE + 12, 84, pal.timber);
  g.box(81, GRADE + 13, 67, 117, GRADE + 14, 83, pal.flourSack);
  g.box(88, GRADE + 15, 72, 95, GRADE + 17, 78, pal.breadCrust);
  g.box(102, GRADE + 15, 72, 110, GRADE + 17, 78, pal.wheatGold);

  // 5. WALKABLE INTERIOR STORY 2: Flour-Sack Storage & Cozy Baker's Quarters + Oak Staircase.
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5, pal.plank);
  // Wide unobstructed oak staircase along North-East interior bay (x = 132..166, z = 29..41).
  g.clearBox(132, FLOOR2 - 2, 28, 168, FLOOR2, 42);
  for (let s = 0; s < 25; s++) {
    const sx = 134 + Math.floor(s * 1.25);
    const sy = GRADE + 1 + s * 2;
    g.box(sx, sy, 29, sx + 2, sy + 1, 41, pal.timber);
    if (s % 3 === 0) {
      g.box(sx, sy + 2, 41, sx, sy + 10, 41, pal.timberLight);
    }
  }
  // Story 2 West Wing: Stacked White Flour Sacks & Grain Bins (面粉袋仓储).
  for (const [sx, sz] of [[40, 56], [40, 74], [40, 92], [54, 64], [54, 84]]) {
    g.box(sx, FLOOR2 + 1, sz, sx + 10, FLOOR2 + 12, sz + 12, pal.flourSack);
    g.box(sx + 1, FLOOR2 + 13, sz + 1, sx + 9, FLOOR2 + 20, sz + 11, pal.flourSack);
  }
  // Story 2 East Wing: Cozy Baker's Living Quarters (bed, table, warm lantern).
  g.box(144, FLOOR2 + 1, 78, 166, FLOOR2 + 10, 96, pal.timber);
  g.box(146, FLOOR2 + 11, 80, 164, FLOOR2 + 13, 94, pal.shutter);
  g.box(144, FLOOR2 + 1, 58, 158, FLOOR2 + 11, 70, pal.timberLight);
  g.box(149, FLOOR2 + 12, 62, 153, FLOOR2 + 16, 66, pal.lamp, 'emissive_lamp');

  // 6. FRONT FACADE (D_WALL = 128): Bakery Display Shopfronts, Wheat-Sheaf Signboard & Striped Awnings.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const px of [32, 68, 136, 172]) {
    g.box(px - 3, 0, D_WALL + 1, px + 3, GRADE, D_WALL + 5, pal.plinth);
    steppedPier(frontW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.brick, trim: pal.trim });
    steppedPier(frontW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
    buildBakeryLantern(frontW, px, 56, 6, pal);
    buildBakeryLantern(frontW, px, 104, 6, pal);
  }
  // Front Welcoming Brick-Arched Bakery Entrance (x = 88..116, y = 15..54) + Grounded Stone Steps.
  g.clearBox(88, GRADE + 1, D_WALL - 6, 116, 54, D_WALL + 4);
  archRing(frontW, { center: MID, spring: 40, radius: 14, thickness: 4, depth: 5, stone: pal.brick, joint: pal.trim, key: pal.wheatGold });
  g.box(82, 0, D_WALL + 1, 122, GRADE, D_WALL + 10, pal.plinth);
  g.box(84, GRADE - 1, D_WALL + 1, 120, GRADE, D_WALL + 7, pal.trim);

  // Carved Wheat-Sheaf Hanging Wood Signboard (麦穗纹木牌悬招) mounted over the bakery entrance!
  frontW(MID - 12, 56, 2, MID + 12, 66, 5, pal.timber);
  frontW(MID - 10, 58, 5, MID + 10, 64, 6, pal.timberLight);
  // Sculpted Golden Wheat Sheaf Crest on the hanging wooden sign.
  frontW(MID - 7, 60, 6, MID + 7, 62, 7, pal.wheatGold);
  frontW(MID - 4, 59, 6, MID + 4, 63, 7, pal.wheatGold);
  frontW(MID - 1, 58, 6, MID + 1, 64, 7, pal.breadCrust);

  // Front 1F Wide Bakery Display Shopfront Glass Windows + 2F Shuttered Flower-Box Windows (5 glassPanes).
  carveBakeryWindow(g, 'front', D_WALL, 38, 62, 22, 52, pal, rawPanes, pushPane, false, false);
  carveBakeryWindow(g, 'front', D_WALL, 142, 166, 22, 52, pal, rawPanes, pushPane, false, false);
  carveBakeryWindow(g, 'front', D_WALL, 40, 60, 74, 102, pal, rawPanes, pushPane, true, true);
  carveBakeryWindow(g, 'front', D_WALL, 90, 114, 74, 102, pal, rawPanes, pushPane, true, true);
  carveBakeryWindow(g, 'front', D_WALL, 144, 164, 74, 102, pal, rawPanes, pushPane, true, true);

  // 6 Front Alternating Red-White & Golden-Brown Striped Bakery Awning Drapes (clothParts).
  const frontAwnings = [
    [44, 56, D_WALL + 9, 0.92, 1.25, 0xb53832],
    [56, 56, D_WALL + 9, 0.92, 1.25, 0xf2eadc],
    [82, 58, D_WALL + 9, 0.82, 1.35, 0xc9883e],
    [122, 58, D_WALL + 9, 0.82, 1.35, 0xc9883e],
    [148, 56, D_WALL + 9, 0.92, 1.25, 0xf2eadc],
    [160, 56, D_WALL + 9, 0.92, 1.25, 0xb53832],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of frontAwnings) {
    frontW(tx - 5, ty + 8, 2, tx + 5, ty + 9, 9, pal.iron, 'forged_metal');
    pushCloth(rawCloths, tx, ty, tz, tw, th, tcol, 0.055);
  }

  // 7. REAR FACADE (C = 22): Flour-Delivery Archway, Stepped Piers, Downspouts & 5 Shuttered Windows.
  for (const px of [32, 68, 136, 172]) {
    g.box(px - 3, 0, C - 5, px + 3, GRADE, C - 1, pal.plinth);
    steppedPier(rearW, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.brick, trim: pal.trim });
    steppedPier(rearW, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
    if (px === 32 || px === 172) {
      rearW(px + 3, GRADE + 1, 2, px + 4, PLATE, 4, pal.copper, 'forged_metal');
    }
    buildBakeryLantern(rearW, px, 104, 6, pal);
  }
  g.clearBox(90, GRADE + 1, C - 4, 114, 50, C + 6);
  archRing(rearW, { center: MID, spring: 38, radius: 12, thickness: 4, depth: 5, stone: pal.brick, joint: pal.trim, key: pal.trim });
  g.box(86, 0, C - 8, 118, GRADE, C - 1, pal.plinth);

  carveBakeryWindow(g, 'rear', C, 40, 60, 24, 52, pal, rawPanes, pushPane, false, true);
  carveBakeryWindow(g, 'rear', C, 144, 164, 24, 52, pal, rawPanes, pushPane, false, true);
  carveBakeryWindow(g, 'rear', C, 40, 60, 74, 102, pal, rawPanes, pushPane, true, true);
  carveBakeryWindow(g, 'rear', C, 90, 114, 74, 102, pal, rawPanes, pushPane, true, true);
  carveBakeryWindow(g, 'rear', C, 144, 164, 74, 102, pal, rawPanes, pushPane, true, true);
  // 2 Rear Bakery Awnings (+2 = 8 clothParts).
  for (const [tx, tcol] of [[50, 0xb53832], [154, 0xc9883e]]) {
    rearW(tx - 5, 64, 2, tx + 5, 65, 8, pal.iron, 'forged_metal');
    pushCloth(rawCloths, tx, 56, C - 8, 0.92, 1.25, tcol, 0.055);
  }

  // 8. RIGHT (EAST, B = 176) & LEFT (WEST, A = 28): Shuttered Flower-Box Windows & Oven Flank.
  for (const pz of [28, 59, 91, 122]) {
    g.box(B + 1, 0, pz - 3, B + 5, GRADE, pz + 3, pal.plinth);
    steppedPier(rightW, { center: pz, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.brick, trim: pal.trim });
    steppedPier(rightW, { center: pz, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
    buildBakeryLantern(rightW, pz, 56, 6, pal);
    buildBakeryLantern(rightW, pz, 104, 6, pal);
  }
  for (const [u0, u1] of [[34, 53], [65, 85], [97, 116]]) {
    carveBakeryWindow(g, 'right', B, u0, u1, 24, 52, pal, rawPanes, pushPane, false, true);
    carveBakeryWindow(g, 'right', B, u0, u1, 74, 102, pal, rawPanes, pushPane, true, true);
  }
  // 2 East Side Striped Awning Drapes (+2 = 10 clothParts >= 8).
  for (const [bz, col] of [[44, 0xb53832], [106, 0xf2eadc]]) {
    rightW(bz - 5, 64, 2, bz + 5, 65, 8, pal.iron, 'forged_metal');
    pushCloth(rawCloths, B + 8, 56, bz, 0.92, 1.25, col, 0.055);
  }

  // Left (West, A = 28) flanking the projecting red-brick oven & stepped chimney: piers + 4 glass windows.
  for (const pz of [28, 59, 91, 122]) {
    steppedPier(leftW, { center: pz, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.trim });
    buildBakeryLantern(leftW, pz, 104, 6, pal);
  }
  for (const [u0, u1] of [[36, 52], [98, 114]]) {
    carveBakeryWindow(g, 'left', A, u0, u1, 48, 60, pal, rawPanes, pushPane, false, false);
    carveBakeryWindow(g, 'left', A, u0, u1, 74, 102, pal, rawPanes, pushPane, true, true);
  }

  // 9. STEEP WARM TERRACOTTA-TILE PITCHED ROOF + 4 SKYLIGHT DORMERS (y = 115..168).
  const halfSpanZ = (D_WALL - C) / 2 + 6;
  for (let z = C - 6; z <= D_WALL + 6; z++) {
    const dz = Math.abs(z - ZMID);
    const roofY = PLATE + 2 + Math.round((1 - dz / halfSpanZ) * 48);
    const col = Math.floor(dz / 5) % 2 === 0 ? pal.tile : pal.tileAlt;
    g.box(A - 5, roofY - 2, z, B + 5, roofY, z, col);
    if (z >= C && z <= D_WALL && roofY > PLATE + 2) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 2, z, pal.plaster);
      g.box(B - 4, PLATE + 1, z, B, roofY - 2, z, pal.plaster);
    }
  }
  g.box(A - 5, 164, ZMID - 2, B + 5, 166, ZMID + 2, pal.copper, 'forged_metal');

  // 4 Front & Rear Roof Skylight Dormers (+4 = 24 glassPanes >= 18).
  for (const dx of [64, 140]) {
    buildBakeryDormer(g, 'front', D_WALL - 8, dx, PLATE + 8, pal, rawPanes, pushPane);
    buildBakeryDormer(g, 'rear', C + 8, dx, PLATE + 8, pal, rawPanes, pushPane);
  }

  // Re-clear West chimney hollow flue through roof eave so flue remains 100% unobstructed to sky!
  g.clearBox(19, 34, ZMID - 3, 25, 186, ZMID + 3);

  // Compute exact occupied center for glassPanes & clothParts alignment.
  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) / 2;
  const centerZ = (occ.minZ + occ.maxZ + 1) / 2;
  const toLocal = (gx, gy, gz) => [
    (gx - centerX) * VS,
    (gy - GRADE) * VS,
    (gz - centerZ) * VS,
  ];

  const glassPanes = rawPanes.map((p) => ({
    position: toLocal(p.gx, p.gy, p.gz),
    size: p.size,
    rotationY: p.rotY,
    tint: p.tint,
  }));

  const clothParts = rawCloths.map((c) => ({
    position: toLocal(c.gx, c.gy, c.gz),
    size: c.size,
    tint: c.tint,
    pin: c.pin,
    amplitude: c.amplitude,
  }));

  const yShift = -(GRADE * VS);
  const foundationMeta = {
    gradeCells: GRADE,
    minY: yShift,
    depthMeters: GRADE * VS,
    fullPerimeterGrounded: true,
  };
  const shellSpec = {
    stories: 2,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    hollowChimneyFlue: { id: 'west_brick_oven_flue', topY: (184 - GRADE) * VS, hollow: true },
  };

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: yShift,
  });

  // Shift generated vertex buffers and bounds by -GRADE/16 (-0.875m) so grade sits at y = 0.
  if (handle.buffers) {
    for (const buf of Object.values(handle.buffers)) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += yShift;
      }
    }
  }
  if (handle.bounds?.min && handle.bounds?.max) {
    handle.bounds.min.y = +(handle.bounds.min.y + yShift).toFixed(5);
    handle.bounds.max.y = +(handle.bounds.max.y + yShift).toFixed(5);
  }

    handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.roomKit = roomKit;
  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_brick_oven_bakery_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_brick_oven_bakery_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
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
      id: 'golden_crust_brick_oven_bakery_station',
      kind: 'station',
      domain: 'brick_oven_bakery',
      socket: 'sock_brick_oven_bakery_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,9,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_bakery_counter_brick_oven_kitchen","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":2.8,"floorY":0,"ceiling":6.25}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_bakery_counter_brick_oven_kitchen"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_bakery_counter_brick_oven_kitchen","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":2.8,"floorY":0,"ceiling":6.25},{"roomId":"ground_bakery_counter_brick_oven_kitchen_alcove","floorId":0,"floorY":0,"ceiling":6.25,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.8}],"connectors":[{"id":"door_alt_ground_bakery_counter_brick_oven_kitchen_alcove","kind":"doorway","from":"ground_bakery_counter_brick_oven_kitchen","to":"ground_bakery_counter_brick_oven_kitchen_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"ground_bakery_counter_brick_oven_kitchen_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_bakery_counter_brick_oven_kitchen"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
function __arch46OrigBuild(...args) {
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


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
