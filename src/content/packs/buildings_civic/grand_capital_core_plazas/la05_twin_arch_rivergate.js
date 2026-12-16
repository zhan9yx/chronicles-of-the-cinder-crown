import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_dc_twin_arch_rivergate';

const VS = 5 / 64; // 0.078125 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -1.09375 m

const W = 240;
const H = 220;
const D = 160;

const A = 20;
const B = 220;
const C = 28;
const D_WALL = 132;
const MID_X = 120;
const MID_Z = 80;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 74;
const PLATE = 128;

// Canal geometry (zero baked water voxels; clean recessed masonry waterway)
const CANAL_MIN_X = 64;
const CANAL_MAX_X = 176;
const PIER_HALF_W = 8; // Central cutwater pier: gx = 112..128
const WEST_ARCH_CX = 88;
const EAST_ARCH_CX = 152;
const ARCH_CLEAR_R = 23;
const CANAL_BED_Y = 3;
const QUAY_RIM_Y = 18;
const WATER_LEVEL_Y = 11;

const PALETTE = Object.freeze({
  foundation: 0x5c5b58,
  stone: 0xb9b09f,
  stoneAlt: 0xa79e8d,
  trim: 0xd6cdb9,
  darkStone: 0x726d65,
  mossStone: 0x626b5c,
  joint: 0x867f73,
  woodOak: 0x7c5432,
  woodDark: 0x4f3520,
  iron: 0x2e3136,
  copper: 0x4b8779,
  gold: 0xc99c3c,
  slate: 0x4b5563,
  lamp: 0xffd17a,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

const waterBasin = Object.freeze({
  bedY: +((CANAL_BED_Y - GRADE) * VS).toFixed(4),
  rimY: +((QUAY_RIM_Y - GRADE) * VS).toFixed(4),
  reservedWaterLevelY: +((WATER_LEVEL_Y - GRADE) * VS).toFixed(4),
  minZ: +((8 - MID_Z) * VS).toFixed(4),
  maxZ: +((152 - MID_Z) * VS).toFixed(4),
  westChannel: Object.freeze({
    centerX: +((WEST_ARCH_CX - MID_X) * VS).toFixed(4),
    minX: +((CANAL_MIN_X - MID_X) * VS).toFixed(4),
    maxX: +((MID_X - PIER_HALF_W - MID_X) * VS).toFixed(4),
    archSpringY: +((42 - GRADE) * VS).toFixed(4),
    archCrownY: +((65 - GRADE) * VS).toFixed(4),
  }),
  eastChannel: Object.freeze({
    centerX: +((EAST_ARCH_CX - MID_X) * VS).toFixed(4),
    minX: +((MID_X + PIER_HALF_W - MID_X) * VS).toFixed(4),
    maxX: +((CANAL_MAX_X - MID_X) * VS).toFixed(4),
    archSpringY: +((42 - GRADE) * VS).toFixed(4),
    archCrownY: +((65 - GRADE) * VS).toFixed(4),
  }),
  cutwaterPier: Object.freeze({
    centerX: 0,
    halfWidthMeters: +(PIER_HALF_W * VS).toFixed(4),
    upstreamTipZ: +((14 - MID_Z) * VS).toFixed(4),
    downstreamTipZ: +((146 - MID_Z) * VS).toFixed(4),
  }),
  hasBakedWaterVoxels: false,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'twin_arch_rivergate',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4),
    +((PLATE - FLOOR2_Y) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: +((38 - MID_X) * VS).toFixed(4),
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(16 * VS).toFixed(4),
    heightMeters: +(32 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_bank_inspection_quay',
      name: '西岸验货码头与值守室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((CANAL_MIN_X - 4 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'east_bank_sluice_guardroom',
      name: '东岸水门值守与计税室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((CANAL_MAX_X + 4 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'upper_winch_dispatch_hall',
      name: '二层跨河水闸绞盘与漕运调度大厅',
      story: 2,
      floorY: +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) return h;
  for (const buf of h.object3D.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) pos[i] += dy;
  }
  h.bounds.min.y = +(h.bounds.min.y + dy).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y + dy).toFixed(5);
  return h;
}

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildRecessedArchedWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, straightH, archR, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const totalH = straightH + archR;

  // Carve deep window reveal through wall
  for (let dy = 0; dy <= totalH; dy++) {
    const gy = y0 + dy;
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    if (isSide) {
      g.clearBox(plane - outDir * 5, gy, centerU - span, plane + outDir, gy, centerU + span);
    } else {
      g.clearBox(centerU - span, gy, plane - outDir * 5, centerU + span, gy, plane + outDir);
    }
  }

  // Projecting stone sill + corbels
  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, PALETTE.trim);
  stamp(centerU - halfW - 1, y0 - 2, 0, centerU - halfW + 1, y0 - 2, 2, PALETTE.darkStone);
  stamp(centerU + halfW - 1, y0 - 2, 0, centerU + halfW + 1, y0 - 2, 2, PALETTE.darkStone);

  // Side jamb moldings
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, PALETTE.trim);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, PALETTE.trim);

  // Projecting arch hood & gilded keystone
  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: Math.max(5, archR),
    thickness: 2,
    depth: 2,
    stone: PALETTE.trim,
    joint: PALETTE.joint,
    key: PALETTE.gold,
  });

  // Recessed dark timber mullion cross
  const midY = y0 + Math.floor(straightH * 0.55);
  stamp(centerU, y0, -1, centerU, y0 + straightH + archR - 2, -1, PALETTE.woodDark);
  stamp(centerU - halfW + 1, midY, -1, centerU + halfW - 1, midY, -1, PALETTE.woodDark);

  if (paneRecords) {
    const paneY = y0 + (straightH + archR * 0.5) * 0.5;
    const paneP = plane - outDir * 1.5;
    paneRecords.push({
      x: isSide ? paneP : centerU,
      y: paneY,
      z: isSide ? centerU : paneP,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((straightH + archR * 0.6) * VS).toFixed(4),
      rotY: isSide ? Math.PI / 2 : 0,
      tint: tint || 0xa9cfe0,
    });
  }
}

function buildSluicePortcullis(g, cx, zPlane) {
  const yBot = 40;
  const yTop = 64;
  for (const hy of [40, 48, 56, 62]) {
    g.box(cx - 21, hy, zPlane, cx + 21, hy, zPlane + 1, PALETTE.iron, 'metal');
  }
  for (let dx = -18; dx <= 18; dx += 6) {
    g.box(cx + dx, yBot - 3, zPlane, cx + dx, yTop, zPlane, PALETTE.iron, 'metal');
    g.box(cx + dx, yBot, zPlane + 1, cx + dx, yTop, zPlane + 1, PALETTE.iron, 'metal');
  }
  for (const sx of [-12, 12]) {
    g.box(cx + sx, yTop, zPlane, cx + sx, FLOOR2_Y + 2, zPlane, PALETTE.iron, 'metal');
  }
}

function buildCargoCrane(g, xWall, outDir, zCenter, yBase) {
  const reach = 12;
  for (let i = 0; i <= reach; i++) {
    const gx = xWall + outDir * i;
    g.box(gx, yBase, zCenter - 1, gx, yBase + 2, zCenter + 1, PALETTE.woodOak);
  }
  for (let i = 0; i <= 9; i++) {
    const gx = xWall + outDir * i;
    const gy = yBase - 10 + i;
    g.box(gx, gy, zCenter - 1, gx, gy + 1, zCenter + 1, PALETTE.woodDark);
  }
  g.box(
    Math.min(xWall, xWall + outDir * 2),
    yBase - 13,
    zCenter - 2,
    Math.max(xWall, xWall + outDir * 2),
    yBase - 9,
    zCenter + 2,
    PALETTE.trim
  );
  const tipX = xWall + outDir * (reach - 1);
  g.box(tipX - 1, yBase - 2, zCenter, tipX + 1, yBase, zCenter, PALETTE.iron, 'metal');
  g.box(tipX, yBase - 26, zCenter, tipX, yBase - 2, zCenter, PALETTE.iron, 'metal');
  g.box(tipX - 1, yBase - 28, zCenter - 1, tipX + 1, yBase - 26, zCenter + 1, PALETTE.gold, 'metal');
}

function buildCornerTower(g, x0, x1, z0, z1, paneRecords, bannerRecords, sideTag) {
  const cx = Math.floor((x0 + x1) * 0.5);
  const cz = Math.floor((z0 + z1) * 0.5);
  const towerTopY = 164;

  // Solid grounded tower plinth down to gy = 0
  g.box(x0 - 2, 0, z0 - 2, x1 + 2, GRADE + 4, z1 + 2, PALETTE.foundation);
  g.box(x0 - 1, GRADE + 4, z0 - 1, x1 + 1, GRADE + 10, z1 + 1, PALETTE.trim);

  // Tower shaft walls aligned flush with A / B on outer side
  for (let gy = GRADE + 10; gy <= towerTopY; gy++) {
    const isBand = gy === FLOOR2_Y - 1 || gy === FLOOR2_Y || gy === PLATE - 1 || gy === PLATE || gy === towerTopY - 2;
    const col = isBand ? PALETTE.trim : (gy % 10 === 0 ? PALETTE.stoneAlt : PALETTE.stone);
    g.box(x0, gy, z0, x1, gy, z0 + 3, col);
    g.box(x0, gy, z1 - 3, x1, gy, z1, col);
    g.box(x0, gy, z0, x0 + 3, gy, z1, col);
    g.box(x1 - 3, gy, z0, x1, gy, z1, col);
    if (isBand) {
      g.box(x0 - 1, gy, z0 - 1, x1 + 1, gy, z0, PALETTE.trim);
      g.box(x0 - 1, gy, z1, x1 + 1, gy, z1 + 1, PALETTE.trim);
      g.box(x0 - 1, gy, z0 - 1, x0, gy, z1 + 1, PALETTE.trim);
      g.box(x1, gy, z0 - 1, x1 + 1, gy, z1 + 1, PALETTE.trim);
    }
  }

  // Corner quoins
  for (let gy = GRADE + 10; gy <= towerTopY - 2; gy += 4) {
    const qCol = gy % 8 === 0 ? PALETTE.trim : PALETTE.darkStone;
    for (const qx of [x0 - 1, x1 + 1]) {
      for (const qz of [z0 - 1, z1 + 1]) {
        g.box(qx, gy, qz, qx, gy + 2, qz, qCol);
      }
    }
  }

  // Corbelled machicolation parapet at tower top
  for (let gx = x0 - 2; gx <= x1 + 2; gx += 4) {
    g.box(gx, towerTopY - 4, z0 - 2, gx + 1, towerTopY, z0 - 1, PALETTE.trim);
    g.box(gx, towerTopY - 4, z1 + 1, gx + 1, towerTopY, z1 + 2, PALETTE.trim);
  }
  for (let gz = z0 - 2; gz <= z1 + 2; gz += 4) {
    g.box(x0 - 2, towerTopY - 4, gz, x0 - 1, towerTopY, gz + 1, PALETTE.trim);
    g.box(x1 + 1, towerTopY - 4, gz, x1 + 2, towerTopY, gz + 1, PALETTE.trim);
  }
  g.box(x0 - 2, towerTopY + 1, z0 - 2, x1 + 2, towerTopY + 3, z1 + 2, PALETTE.trim);
  g.clearBox(x0 + 4, PLATE + 2, z0 + 4, x1 - 4, towerTopY - 1, z1 - 4);
  g.box(x0 + 3, PLATE, z0 + 3, x1 - 3, PLATE + 2, z1 - 3, PALETTE.woodOak);

  // Steep verdigris copper pyramidal spire roof
  const roofBaseY = towerTopY + 4;
  const roofH = 40;
  const halfSpanX = Math.floor((x1 - x0) * 0.5) + 2;
  const halfSpanZ = Math.floor((z1 - z0) * 0.5) + 2;
  for (let dy = 0; dy <= roofH; dy++) {
    const t = dy / roofH;
    const rx = Math.max(1, Math.round(halfSpanX * (1 - t * 0.92)));
    const rz = Math.max(1, Math.round(halfSpanZ * (1 - t * 0.92)));
    const gy = roofBaseY + dy;
    const col = dy % 8 === 0 ? PALETTE.gold : PALETTE.copper;
    g.box(cx - rx, gy, cz - rz, cx + rx, gy, cz + rz, col, 'metal');
    if (rx > 3 && rz > 3) {
      g.clearBox(cx - rx + 2, gy, cz - rz + 2, cx + rx - 2, gy, cz + rz - 2);
    }
  }
  // Gilded bronze finial & navigation vane
  g.box(cx - 1, roofBaseY + roofH, cz - 1, cx + 1, roofBaseY + roofH + 10, cz + 1, PALETTE.gold, 'metal');
  g.box(cx - 3, roofBaseY + roofH + 5, cz, cx + 3, roofBaseY + roofH + 6, cz, PALETTE.gold, 'metal');
  g.box(cx, roofBaseY + roofH + 5, cz - 3, cx, roofBaseY + roofH + 6, cz + 3, PALETTE.gold, 'metal');

  // Tower upper lookout windows on front, rear, and outer side
  buildRecessedArchedWindow(g, {
    face: 'front',
    plane: z1,
    centerU: cx,
    y0: 136,
    halfW: 5,
    straightH: 10,
    archR: 5,
    paneRecords,
    tint: 0xb6d8ea,
  });
  buildRecessedArchedWindow(g, {
    face: 'rear',
    plane: z0,
    centerU: cx,
    y0: 136,
    halfW: 5,
    straightH: 10,
    archR: 5,
    paneRecords,
    tint: 0xb6d8ea,
  });
  buildRecessedArchedWindow(g, {
    face: sideTag === 'west' ? 'left' : 'right',
    plane: sideTag === 'west' ? x0 : x1,
    centerU: cz,
    y0: 136,
    halfW: 5,
    straightH: 10,
    archR: 5,
    paneRecords,
    tint: 0xb6d8ea,
  });

  // 2nd-story tower windows on front & rear
  buildRecessedArchedWindow(g, {
    face: 'front',
    plane: z1,
    centerU: cx,
    y0: 84,
    halfW: 5,
    straightH: 16,
    archR: 5,
    paneRecords,
    tint: 0xa9cfe0,
  });
  buildRecessedArchedWindow(g, {
    face: 'rear',
    plane: z0,
    centerU: cx,
    y0: 84,
    halfW: 5,
    straightH: 16,
    archR: 5,
    paneRecords,
    tint: 0xa9cfe0,
  });

  // Warm navigation beacon lantern brackets & canal guild banners
  for (const [zFace, dir] of [[z1, 1], [z0, -1]]) {
    const lz = zFace + dir * 3;
    g.box(cx - 1, 70, zFace, cx + 1, 71, lz, PALETTE.iron, 'metal');
    g.box(cx - 1, 66, lz - 1, cx + 1, 69, lz + 1, PALETTE.lamp, 'emissive_lamp');
    g.box(cx - 2, 70, lz - 1, cx + 2, 71, lz + 1, PALETTE.gold, 'metal');
    g.box(cx - 1, 65, lz - 1, cx + 1, 65, lz + 1, PALETTE.iron, 'metal');

    const bz = zFace + dir * 5;
    g.box(cx, 124, zFace, cx, 125, bz, PALETTE.iron, 'metal');
    g.box(cx, 125, bz + dir, cx, 125, bz + dir, PALETTE.gold, 'metal');
    bannerRecords.push({
      x: cx,
      y: 112,
      z: bz,
      w: +(11 * VS).toFixed(4),
      h: +(26 * VS).toFixed(4),
      tint: sideTag === 'west' ? 0x1e4d7b : 0x8f2828,
    });
  }
}

export function build(id, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel >= 1) || false;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const bannerRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Solid Grounded Foundation & Recessed Canal Waterway Cavity (gy = 0..14)
  g.box(12, 0, 8, 228, CANAL_BED_Y, 152, PALETTE.foundation);

  // West & East Bank Solid Quay Foundations (grounded to gy = 0)
  g.box(12, 0, 14, CANAL_MIN_X, FLOOR1_Y, 146, PALETTE.foundation);
  g.box(CANAL_MAX_X, 0, 14, 228, FLOOR1_Y, 146, PALETTE.foundation);

  // Quay coping rim & mooring bollards along both canal banks
  g.box(CANAL_MIN_X - 3, FLOOR1_Y + 1, 14, CANAL_MIN_X, QUAY_RIM_Y, 146, PALETTE.trim);
  g.box(CANAL_MAX_X, FLOOR1_Y + 1, 14, CANAL_MAX_X + 3, QUAY_RIM_Y, 146, PALETTE.trim);
  for (const bz of [20, 44, 116, 140]) {
    g.box(CANAL_MIN_X - 2, QUAY_RIM_Y + 1, bz - 1, CANAL_MIN_X, QUAY_RIM_Y + 4, bz + 1, PALETTE.iron, 'metal');
    g.box(CANAL_MAX_X, QUAY_RIM_Y + 1, bz - 1, CANAL_MAX_X + 2, QUAY_RIM_Y + 4, bz + 1, PALETTE.iron, 'metal');
  }

  // Waterline moss band along recessed canal walls (zero baked water voxels)
  g.box(CANAL_MIN_X, CANAL_BED_Y + 1, 14, CANAL_MIN_X, WATER_LEVEL_Y, 146, PALETTE.mossStone);
  g.box(CANAL_MAX_X, CANAL_BED_Y + 1, 14, CANAL_MAX_X, WATER_LEVEL_Y, 146, PALETTE.mossStone);

  // Exterior bankside stone steps on front & rear quays (grounded to gy = 0)
  for (let s = 0; s < 4; s++) {
    const stepY = FLOOR1_Y - 3 + s;
    g.box(22, 0, 132 + (3 - s) * 3, 56, stepY, 134 + (3 - s) * 3, PALETTE.trim);
    g.box(184, 0, 132 + (3 - s) * 3, 218, stepY, 134 + (3 - s) * 3, PALETTE.trim);
    g.box(22, 0, 26 - (3 - s) * 3, 56, stepY, 28 - (3 - s) * 3, PALETTE.trim);
    g.box(184, 0, 26 - (3 - s) * 3, 218, stepY, 28 - (3 - s) * 3, PALETTE.trim);
  }

  // 2. Central Pointed Cutwater Pier (solid grounded to gy = 0)
  g.box(MID_X - PIER_HALF_W, 0, C, MID_X + PIER_HALF_W, FLOOR2_Y, D_WALL, PALETTE.stone);
  g.box(MID_X - PIER_HALF_W - 1, 0, C - 1, MID_X + PIER_HALF_W + 1, WATER_LEVEL_Y + 2, D_WALL + 1, PALETTE.mossStone);
  for (let dz = 1; dz <= 14; dz++) {
    const halfW = Math.max(0, Math.floor((1 - dz / 15) * (PIER_HALF_W + 1)));
    const capY = Math.max(QUAY_RIM_Y + 4, 46 - dz);
    const col = dz % 4 === 0 ? PALETTE.trim : PALETTE.darkStone;
    g.box(MID_X - halfW, 0, C - dz, MID_X + halfW, capY, C - dz, col);
    g.box(MID_X - halfW, 0, D_WALL + dz, MID_X + halfW, capY, D_WALL + dz, col);
    if (halfW > 0) {
      g.box(MID_X - halfW, capY + 1, C - dz, MID_X + halfW, capY + 2, C - dz, PALETTE.trim);
      g.box(MID_X - halfW, capY + 1, D_WALL + dz, MID_X + halfW, capY + 2, D_WALL + dz, PALETTE.trim);
    }
  }
  for (const [zTip, dir] of [[D_WALL + 8, 1], [C - 8, -1]]) {
    for (let gy = 8; gy <= 30; gy += 4) {
      g.box(MID_X, gy, zTip + dir * 2, MID_X, gy, zTip + dir * 2, PALETTE.gold, 'metal');
    }
    g.box(MID_X - 1, 42, zTip - 1, MID_X + 1, 47, zTip + 1, PALETTE.iron, 'metal');
    g.box(MID_X - 1, 48, zTip - 1, MID_X + 1, 51, zTip + 1, PALETTE.lamp, 'emissive_lamp');
    g.box(MID_X - 2, 52, zTip - 2, MID_X + 2, 53, zTip + 2, PALETTE.gold, 'metal');
  }

  // 3. Main Gatehouse Shell (Story 1 & Story 2)
  g.box(A, FLOOR1_Y, C, B, FLOOR2_Y, C + 5, PALETTE.stone);
  g.box(A, FLOOR1_Y, D_WALL - 5, B, FLOOR2_Y, D_WALL, PALETTE.stone);
  g.box(A, FLOOR1_Y, C, A + 5, FLOOR2_Y, D_WALL, PALETTE.stone);
  g.box(B - 5, FLOOR1_Y, C, B, FLOOR2_Y, D_WALL, PALETTE.stone);
  g.box(CANAL_MIN_X - 4, FLOOR1_Y, C, CANAL_MIN_X, FLOOR2_Y, D_WALL, PALETTE.stone);
  g.box(CANAL_MAX_X, FLOOR1_Y, C, CANAL_MAX_X + 4, FLOOR2_Y, D_WALL, PALETTE.stone);

  // Solid vault spandrel bridge slab across the canal, then carve twin barrel vaults
  g.box(CANAL_MIN_X, 42, C, CANAL_MAX_X, FLOOR2_Y, D_WALL, PALETTE.stone);

  for (const archCx of [WEST_ARCH_CX, EAST_ARCH_CX]) {
    for (let dx = -ARCH_CLEAR_R; dx <= ARCH_CLEAR_R; dx++) {
      const gx = archCx + dx;
      const archTopY = 42 + Math.floor(Math.sqrt(Math.max(0, ARCH_CLEAR_R * ARCH_CLEAR_R - dx * dx)));
      g.clearBox(gx, CANAL_BED_Y + 1, C - 2, gx, archTopY, D_WALL + 2);
    }
    archRing(frontStamp, {
      center: archCx,
      spring: 42,
      radius: ARCH_CLEAR_R,
      thickness: 4,
      depth: 3,
      stone: PALETTE.trim,
      joint: PALETTE.joint,
      key: PALETTE.gold,
    });
    archRing(rearStamp, {
      center: archCx,
      spring: 42,
      radius: ARCH_CLEAR_R,
      thickness: 4,
      depth: 3,
      stone: PALETTE.trim,
      joint: PALETTE.joint,
      key: PALETTE.gold,
    });
    buildSluicePortcullis(g, archCx, D_WALL - 3);
    buildSluicePortcullis(g, archCx, C + 2);
  }

  // Carve Story 1 West & East Bank Guardroom Interiors cleanly
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, CANAL_MIN_X - 5, FLOOR2_Y - 1, D_WALL - 5);
  g.clearBox(CANAL_MAX_X + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, CANAL_MIN_X - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim);
  g.box(CANAL_MAX_X + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim);

  // 4. Story 2 Full-Span Cross-River Gallery & Winch Hall (gy = 74..128)
  g.box(A + 2, FLOOR2_Y - 1, C + 2, B - 2, FLOOR2_Y, D_WALL - 2, PALETTE.woodOak);

  // Story 2 perimeter walls
  g.box(A, FLOOR2_Y + 1, C, B, PLATE, C + 4, PALETTE.stone);
  g.box(A, FLOOR2_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.stone);
  g.box(A, FLOOR2_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.stone);
  g.box(B - 4, FLOOR2_Y + 1, C, B, PLATE, D_WALL, PALETTE.stone);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);

  // 5. Twin Grounded Copper-Roofed Corner Watchtowers (aligned flush to A=20 and B=220)
  buildCornerTower(g, A, 56, 24, 136, paneRecords, bannerRecords, 'west');
  buildCornerTower(g, 184, B, 24, 136, paneRecords, bannerRecords, 'east');

  // Re-establish continuous projecting belt courses & dentil cornices on ALL 4 facades
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, C - 4, A + 1, FLOOR2_Y + 1, D_WALL + 4, PALETTE.trim);
  g.box(B - 1, FLOOR2_Y - 2, C - 4, B + 2, FLOOR2_Y + 1, D_WALL + 4, PALETTE.trim);

  g.box(A - 3, PLATE - 2, C - 3, B + 3, PLATE + 2, C + 2, PALETTE.trim);
  g.box(A - 3, PLATE - 2, D_WALL - 2, B + 3, PLATE + 2, D_WALL + 3, PALETTE.trim);
  g.box(A - 3, PLATE - 2, C - 4, A + 2, PLATE + 2, D_WALL + 4, PALETTE.trim);
  g.box(B - 2, PLATE - 2, C - 4, B + 3, PLATE + 2, D_WALL + 4, PALETTE.trim);

  for (let gx = A; gx <= B; gx += 6) {
    g.box(gx, PLATE - 5, D_WALL + 1, gx + 2, PLATE - 2, D_WALL + 2, PALETTE.darkStone);
    g.box(gx, PLATE - 5, C - 2, gx + 2, PLATE - 2, C - 1, PALETTE.darkStone);
  }
  for (let gz = C - 2; gz <= D_WALL + 2; gz += 5) {
    g.box(A - 3, PLATE - 5, gz, A - 1, PLATE - 2, gz + 2, PALETTE.darkStone);
    g.box(B + 1, PLATE - 5, gz, B + 3, PLATE - 2, gz + 2, PALETTE.darkStone);
    g.box(A - 2, FLOOR2_Y - 5, gz, A - 1, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone);
    g.box(B + 1, FLOOR2_Y - 5, gz, B + 2, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone);
  }

  // 6. Architectural Relief: Stepped Piers & Buttresses on All 4 Facades (applied AFTER towers!)
  for (const px of [58, 76, 102, 120, 138, 164, 182]) {
    const isFull = px === 58 || px === 120 || px === 182;
    steppedPier(frontStamp, {
      center: px,
      base: isFull ? FLOOR1_Y : FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: isFull ? FLOOR1_Y : FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
  }

  // Left & Right bold graduated stepped buttresses grounded down to gy = 0 (4 bays per side)
  for (const bz of [32, 64, 96, 128]) {
    steppedPier(leftStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(leftStamp, {
      center: bz,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
  }

  // Molded spandrel panels on 2nd-floor front, rear, left, and right aprons
  for (const rx of [67, 89, 111, 129, 151, 173]) {
    frontStamp(rx - 5, FLOOR2_Y + 3, 1, rx + 5, FLOOR2_Y + 8, 2, PALETTE.trim);
    frontStamp(rx - 3, FLOOR2_Y + 4, 2, rx + 3, FLOOR2_Y + 7, 2, PALETTE.darkStone);
    rearStamp(rx - 5, FLOOR2_Y + 3, 1, rx + 5, FLOOR2_Y + 8, 2, PALETTE.trim);
    rearStamp(rx - 3, FLOOR2_Y + 4, 2, rx + 3, FLOOR2_Y + 7, 2, PALETTE.darkStone);
  }
  for (const rz of [48, 80, 112]) {
    leftStamp(rz - 7, FLOOR2_Y + 3, 1, rz + 7, FLOOR2_Y + 8, 2, PALETTE.trim);
    leftStamp(rz - 5, FLOOR2_Y + 4, 2, rz + 5, FLOOR2_Y + 7, 2, PALETTE.darkStone);
    rightStamp(rz - 7, FLOOR2_Y + 3, 1, rz + 7, FLOOR2_Y + 8, 2, PALETTE.trim);
    rightStamp(rz - 5, FLOOR2_Y + 4, 2, rz + 5, FLOOR2_Y + 7, 2, PALETTE.darkStone);
  }

  // 7. Story 1 Left & Right Bankside Loading Arcades (3 arched bays per side) + Quay Doors
  for (const [xPlane, outDir, stamp] of [[A, -1, leftStamp], [B, 1, rightStamp]]) {
    for (const zCenter of [48, 80, 112]) {
      for (let dz = -9; dz <= 9; dz++) {
        const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 81 - dz * dz)));
        g.clearBox(xPlane - outDir * 6, FLOOR1_Y + 1, zCenter + dz, xPlane + outDir * 2, FLOOR1_Y + archH, zCenter + dz);
      }
      archRing(stamp, {
        center: zCenter,
        spring: FLOOR1_Y + 26,
        radius: 9,
        thickness: 3,
        depth: 2,
        stone: PALETTE.trim,
        joint: PALETTE.joint,
        key: PALETTE.gold,
      });
      g.box(xPlane - outDir * 2, FLOOR1_Y + 1, zCenter - 9, xPlane - outDir * 2, FLOOR1_Y + 25, zCenter - 8, PALETTE.woodDark);
      g.box(xPlane - outDir * 2, FLOOR1_Y + 1, zCenter + 8, xPlane - outDir * 2, FLOOR1_Y + 25, zCenter + 9, PALETTE.woodDark);
    }
    // Side navigation sconces on center buttresses
    for (const lz of [64, 96]) {
      const lx = xPlane + outDir * 4;
      g.box(Math.min(xPlane, lx), 62, lz, Math.max(xPlane, lx), 63, lz, PALETTE.iron, 'metal');
      g.box(lx - 1, 58, lz - 1, lx + 1, 61, lz + 1, PALETTE.lamp, 'emissive_lamp');
      g.box(lx - 1, 62, lz - 1, lx + 1, 63, lz + 1, PALETTE.gold, 'metal');
    }
    // Re-open Story 1 front & rear quay doors cleanly through tower walls
    const doorCx = xPlane < MID_X ? 38 : 202;
    for (const [zPlane, zDir, zFace] of [[136, 1, 'front'], [24, -1, 'rear']]) {
      const zStamp = wallFrame(g, zFace, zPlane);
      for (let dx = -7; dx <= 7; dx++) {
        const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 49 - dx * dx)));
        g.clearBox(doorCx + dx, FLOOR1_Y + 1, zPlane - zDir * 8, doorCx + dx, FLOOR1_Y + archH, zPlane + zDir * 2);
      }
      archRing(zStamp, {
        center: doorCx,
        spring: FLOOR1_Y + 24,
        radius: 7,
        thickness: 2,
        depth: 2,
        stone: PALETTE.trim,
        joint: PALETTE.joint,
        key: PALETTE.gold,
      });
    }
  }

  // 8. Story 2 Cross-River Gallery Arched Windows (Front & Rear: 12 panes; Left & Right: 6 panes)
  for (const wx of [67, 89, 111, 129, 151, 173]) {
    buildRecessedArchedWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 12,
      halfW: 5,
      straightH: 18,
      archR: 5,
      paneRecords,
      tint: 0xa7cde0,
    });
    buildRecessedArchedWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR2_Y + 12,
      halfW: 5,
      straightH: 18,
      archR: 5,
      paneRecords,
      tint: 0xa7cde0,
    });
  }

  for (const wz of [48, 80, 112]) {
    buildRecessedArchedWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
      tint: 0xa7cde0,
    });
    buildRecessedArchedWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
      tint: 0xa7cde0,
    });
  }

  // Cantilevered timber cargo hoist cranes on Left & Right facades
  buildCargoCrane(g, A, -1, 80, 120);
  buildCargoCrane(g, B, 1, 80, 120);

  // 9. Pitched Slate Main Roof, Central Customs Pediment & Dormers
  const roofStartY = PLATE + 2;
  const roofPeakH = 42;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfD = Math.max(2, Math.floor((D_WALL - C) * 0.5) + 4 - dy);
    const gy = roofStartY + dy;
    const col = dy === roofPeakH ? PALETTE.gold : (dy % 5 === 0 ? PALETTE.trim : PALETTE.slate);
    g.box(56, gy, MID_Z - halfD, 184, gy, MID_Z + halfD, col);
    if (halfD > 4 && dy < roofPeakH - 2) {
      g.clearBox(60, gy, MID_Z - halfD + 3, 180, gy, MID_Z + halfD - 3);
    }
  }
  for (let gx = 64; gx <= 176; gx += 16) {
    g.box(gx, roofStartY + roofPeakH + 1, MID_Z, gx, roofStartY + roofPeakH + 5, MID_Z, PALETTE.gold, 'metal');
  }

  // Central Front & Rear Rivergate Customs Pediments with Gilded Heraldic Crest
  for (const [zPlane, outDir] of [[D_WALL + 1, 1], [C - 1, -1]]) {
    const pedW = 28;
    const pedH = 26;
    for (let dy = 0; dy <= pedH; dy++) {
      const span = Math.max(0, Math.floor(pedW * (1 - dy / pedH)));
      const gy = roofStartY + dy;
      g.box(MID_X - span, gy, zPlane - outDir * 3, MID_X + span, gy, zPlane + outDir, PALETTE.stone);
      g.box(MID_X - span - 2, gy, zPlane, MID_X - span, gy, zPlane + outDir * 2, PALETTE.trim);
      g.box(MID_X + span, gy, zPlane, MID_X + span + 2, gy, zPlane + outDir * 2, PALETTE.trim);
    }
    g.box(MID_X - 6, roofStartY + 6, zPlane + outDir * 2, MID_X + 6, roofStartY + 14, zPlane + outDir * 2, PALETTE.gold, 'metal');
    g.box(MID_X - 3, roofStartY + 8, zPlane + outDir * 3, MID_X + 3, roofStartY + 12, zPlane + outDir * 3, PALETTE.copper, 'metal');
    g.box(MID_X - 1, roofStartY + pedH + 1, zPlane, MID_X + 1, roofStartY + pedH + 7, zPlane + outDir, PALETTE.gold, 'metal');
    for (const s of [-1, 1]) {
      const bx = MID_X + s * 22;
      const bz = zPlane + outDir * 5;
      g.box(bx, PLATE - 2, zPlane, bx, PLATE - 1, bz, PALETTE.iron, 'metal');
      g.box(bx, PLATE - 1, bz + outDir, bx, PLATE - 1, bz + outDir, PALETTE.gold, 'metal');
      bannerRecords.push({
        x: bx,
        y: PLATE - 14,
        z: bz,
        w: +(10 * VS).toFixed(4),
        h: +(24 * VS).toFixed(4),
        tint: 0xb88628,
      });
    }
  }

  // Front & Rear Pitched Roof Dormers (4 panes)
  for (const dx of [78, 162]) {
    for (const [zPlane, outDir] of [[D_WALL - 8, 1], [C + 8, -1]]) {
      g.box(dx - 6, roofStartY + 4, zPlane - outDir * 8, dx + 6, roofStartY + 20, zPlane + outDir * 2, PALETTE.trim);
      g.clearBox(dx - 4, roofStartY + 6, zPlane - outDir * 6, dx + 4, roofStartY + 16, zPlane + outDir * 3);
      for (let dy = 0; dy <= 7; dy++) {
        g.box(dx - 7 + dy, roofStartY + 21 + dy, zPlane - outDir * 9, dx + 7 - dy, roofStartY + 21 + dy, zPlane + outDir * 3, PALETTE.copper, 'metal');
      }
      paneRecords.push({
        x: dx,
        y: roofStartY + 11,
        z: zPlane + outDir * 1.5,
        w: +(7 * VS).toFixed(4),
        h: +(9 * VS).toFixed(4),
        rotY: 0,
        tint: 0xb6d8ea,
      });
    }
  }

  // 10. True 2-Story Walkable Interior Details (Stairs, Winch Drums, Furniture, Sconces)
  for (let step = 0; step < 30; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 36 + step * 2;
    if (sz <= 96 && sy <= FLOOR2_Y) {
      g.box(26, FLOOR1_Y + 1, sz, 34, sy, sz + 1, PALETTE.trim);
      g.box(206, FLOOR1_Y + 1, sz, 214, sy, sz + 1, PALETTE.trim);
    }
  }
  g.clearBox(26, FLOOR2_Y - 1, 74, 35, FLOOR2_Y + 1, 102);
  g.clearBox(205, FLOOR2_Y - 1, 74, 214, FLOOR2_Y + 1, 102);

  g.box(44, FLOOR1_Y + 1, 72, 52, FLOOR1_Y + 7, 88, PALETTE.woodOak);
  g.box(188, FLOOR1_Y + 1, 72, 196, FLOOR1_Y + 7, 88, PALETTE.woodOak);
  g.box(46, FLOOR1_Y + 1, 104, 54, FLOOR1_Y + 8, 112, PALETTE.woodDark);
  g.box(186, FLOOR1_Y + 1, 104, 194, FLOOR1_Y + 8, 112, PALETTE.woodDark);

  for (const wcx of [WEST_ARCH_CX, EAST_ARCH_CX]) {
    g.box(wcx - 10, FLOOR2_Y + 1, 66, wcx - 8, FLOOR2_Y + 18, 94, PALETTE.woodDark);
    g.box(wcx + 8, FLOOR2_Y + 1, 66, wcx + 10, FLOOR2_Y + 18, 94, PALETTE.woodDark);
    g.box(wcx - 9, FLOOR2_Y + 10, 74, wcx + 9, FLOOR2_Y + 16, 86, PALETTE.woodOak);
    g.box(wcx - 11, FLOOR2_Y + 8, 72, wcx - 10, FLOOR2_Y + 18, 88, PALETTE.iron, 'metal');
    g.box(wcx + 10, FLOOR2_Y + 8, 72, wcx + 11, FLOOR2_Y + 18, 88, PALETTE.iron, 'metal');
  }
  g.box(MID_X - 8, FLOOR2_Y + 1, 72, MID_X + 8, FLOOR2_Y + 8, 88, PALETTE.woodOak);
  g.box(MID_X - 6, FLOOR2_Y + 9, 74, MID_X + 6, FLOOR2_Y + 9, 86, PALETTE.gold, 'metal');
  for (const lx of [60, 120, 180]) {
    g.box(lx, PLATE - 14, MID_Z, lx, PLATE - 2, MID_Z, PALETTE.iron, 'metal');
    g.box(lx - 2, PLATE - 16, MID_Z - 2, lx + 2, PLATE - 14, MID_Z + 2, PALETTE.lamp, 'emissive_lamp');
  }

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [p.w, p.h],
        rotation: [0, p.rotY || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : bannerRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.06,
        phase: idx * 0.65,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    waterBasin,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'twin_arch_canal_piers_and_cutwater_beak',
    recessedCanalWaterway: true,
  });

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  return shiftHandleY(handle, MIN_Y);
}
