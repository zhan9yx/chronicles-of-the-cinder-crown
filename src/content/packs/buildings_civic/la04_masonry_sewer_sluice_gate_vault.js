import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

function _clearableWallFrame(g, face, plane) {
  const f = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  return (u0, v0, d0, u1, v1, d1, color, key) => {
    if (color === 0) {
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2])
      );
      return;
    }
    f(u0, v0, d0, u1, v1, d1, color, key);
  };
}

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_masonry_sewer_sluice_gate_vault';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m
const W = 192;
const H = 168;
const D = 176;

const A = 24;
const B = 168;
const C = 28;
const D_WALL = 148;
const MID = 96;
const MID_Z = 88;
const PLATE = 108;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 60;
const CHANNEL_HALF_W = 22;
const CHANNEL_BED_Y = 4;
const CHANNEL_RIM_Y = 18;
const WATER_LEVEL_Y = 10;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const waterBasin = Object.freeze({
  channelBedY: +((CHANNEL_BED_Y - GRADE) * VS).toFixed(4),
  channelRimY: +((CHANNEL_RIM_Y - GRADE) * VS).toFixed(4),
  reservedWaterLevelY: +((WATER_LEVEL_Y - GRADE) * VS).toFixed(4),
  minX: +((-CHANNEL_HALF_W) * VS).toFixed(4),
  maxX: +((CHANNEL_HALF_W) * VS).toFixed(4),
  minZ: +((16 - MID_Z) * VS).toFixed(4),
  maxZ: +((160 - MID_Z) * VS).toFixed(4),
  hasBakedWaterVoxels: false,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'masonry_sewer_sluice_gate_vault',
  category: 'building',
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
    x: +((46) * VS).toFixed(4),
    y: +((FLOOR2_Y - GRADE) * VS).toFixed(4),
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(18 * VS).toFixed(4),
    heightMeters: +(32 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sluice_vault_inspection_catwalks',
      name: '一层两侧检修石栈道与闸槽拱室',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 6 - MID) * VS).toFixed(3),
        maxX: +((B - 6 - MID) * VS).toFixed(3),
        minZ: +((C + 6 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 6 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'winch_mechanism_and_records_room',
      name: '二层水闸绞盘启闭机房与水务记录室',
      story: 2,
      floorY: +((FLOOR2_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 6 - MID) * VS).toFixed(3),
        maxX: +((B - 6 - MID) * VS).toFixed(3),
        minZ: +((C + 6 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 6 - MID_Z) * VS).toFixed(3),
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

function stampStringcourse(stamp, u0, u1, y, stone, trim, darkStone) {
  stamp(u0, y, 0, u1, y + 1, 2, stone);
  stamp(u0, y + 2, 0, u1, y + 3, 4, trim);
  stamp(u0, y + 4, 0, u1, y + 4, 2, darkStone);
  for (let u = u0 + 4; u <= u1 - 4; u += 7) {
    stamp(u, y - 2, 1, u + 2, y, 3, trim);
  }
}

function stampArchedWindow(g, face, plane, uCenter, ySill, halfW, straightH, colors, paneRecords, isSide, barred = true) {
  const stamp = _clearableWallFrame(g, face, plane);
  const { stoneFlat, trim, darkStone, iron, wood } = colors;
  const springY = ySill + straightH;
  const totalH = straightH + halfW;

  // Full through-wall recess opening
  stamp(uCenter - halfW, ySill, -6, uCenter + halfW, springY, 2, 0);
  for (let dx = -halfW; dx <= halfW; dx++) {
    const arcY = Math.round(Math.sqrt(Math.max(0, halfW * halfW - dx * dx)));
    if (arcY > 0) {
      stamp(uCenter + dx, springY, -6, uCenter + dx, springY + arcY, 2, 0);
    }
  }

  // Moulded sill, corbel blocks & jambs
  stamp(uCenter - halfW - 3, ySill - 2, -2, uCenter + halfW + 3, ySill - 1, 4, trim);
  stamp(uCenter - halfW - 2, ySill - 4, 1, uCenter - halfW, ySill - 3, 3, darkStone);
  stamp(uCenter + halfW, ySill - 4, 1, uCenter + halfW + 2, ySill - 3, 3, darkStone);
  stamp(uCenter - halfW - 2, ySill, -1, uCenter - halfW - 1, springY, 3, trim);
  stamp(uCenter + halfW + 1, ySill, -1, uCenter + halfW + 2, springY, 3, trim);

  archRing(stamp, {
    center: uCenter,
    spring: springY,
    radius: Math.max(5, halfW),
    thickness: 3,
    depth: 5,
    stone: stoneFlat,
    joint: darkStone,
    key: trim,
  });

  // Recessed warm emissive glazing behind bars/mullions (d=-3)
  stamp(uCenter - halfW + 1, ySill + 1, -3, uCenter + halfW - 1, springY, -3, 0xffd57e, 'emissive_lamp');
  for (let dx = -halfW + 1; dx <= halfW - 1; dx += 1) {
    const arcY = Math.round(Math.sqrt(Math.max(0, (halfW - 1) * (halfW - 1) - dx * dx)));
    if (arcY > 0) stamp(uCenter + dx, springY, -3, uCenter + dx, springY + arcY, -3, 0xffd57e, 'emissive_lamp');
  }
  // Iron security bars or timber mullions
  const barMat = barred ? 'forged_metal' : undefined;
  const barCol = barred ? iron : wood;
  for (const dx of [-Math.floor(halfW * 0.5), 0, Math.floor(halfW * 0.5)]) {
    const arcY = Math.round(Math.sqrt(Math.max(0, halfW * halfW - dx * dx)));
    stamp(uCenter + dx, ySill, -2, uCenter + dx, springY + arcY - 1, -2, barCol, barMat);
  }
  const midY = ySill + Math.floor(straightH * 0.5);
  stamp(uCenter - halfW + 1, midY, -2, uCenter + halfW - 1, midY, -2, barCol, barMat);

  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const recessPlane = plane + sign * (-3);
  paneRecords.push({
    x: isSide ? recessPlane : uCenter,
    y: ySill + totalH * 0.48,
    z: isSide ? uCenter : recessPlane,
    w: (halfW * 2) * VS,
    h: (totalH * 0.9) * VS,
    isSide,
    tint: barred ? 0x84a0ae : 0x9bc0cc,
  });
}

function stampSluicePortcullis(g, zPlane, springY, colors) {
  const { iron } = colors;
  // Forged-iron vertical sluice gate bars & horizontal crossbars spanning the recessed masonry vault
  for (let dx = -CHANNEL_HALF_W + 3; dx <= CHANNEL_HALF_W - 3; dx += 5) {
    const arcTop = springY + Math.round(Math.sqrt(Math.max(0, CHANNEL_HALF_W * CHANNEL_HALF_W - dx * dx))) - 1;
    g.box(MID + dx, CHANNEL_BED_Y + 3, zPlane, MID + dx, arcTop, zPlane, iron, 'forged_metal');
  }
  for (const hy of [14, 24, 34, 44]) {
    const hw = hy > springY
      ? Math.floor(Math.sqrt(Math.max(0, CHANNEL_HALF_W * CHANNEL_HALF_W - (hy - springY) ** 2))) - 1
      : CHANNEL_HALF_W - 1;
    if (hw > 2) {
      g.box(MID - hw, hy, zPlane, MID + hw, hy, zPlane, iron, 'forged_metal');
    }
  }
  // Dual iron lift-chains rising vertically into Story 2 winch slots
  for (const sx of [-1, 1]) {
    g.box(MID + sx * 12, 34, zPlane, MID + sx * 12, FLOOR2_Y + 12, zPlane, iron, 'forged_metal');
  }
}

function buildSlateRoofAndDormers(g, colors, paneRecords) {
  const { stoneFlat, trim, wood, slate, slateBand, copper, iron } = colors;
  const x0 = A - 6;
  const x1 = B + 6;
  const z0 = C - 6;
  const z1 = D_WALL + 6;
  const halfSpanX = (x1 - x0) * 0.5;
  const ridgeH = 40;

  // Steep pitched stone-slate gable roof running north-south (left & right slopes, front & rear gables)
  for (let x = x0; x <= x1; x++) {
    const dist = Math.abs(x - MID);
    const t = Math.min(1, dist / halfSpanX);
    const yTop = PLATE + 2 + Math.round(ridgeH * (1 - t));
    const isBand = Math.floor(dist / 6) % 2 === 0;
    const col = dist <= 2 ? copper : (isBand ? slate : slateBand);
    g.box(x, yTop - 2, z0, x, yTop, z1, col);

    // Front & rear stone gable walls
    if (x >= A && x <= B) {
      g.box(x, PLATE, C, x, yTop - 2, C + 3, stoneFlat);
      g.box(x, PLATE, D_WALL - 3, x, yTop - 2, D_WALL, stoneFlat);
      g.box(x, yTop - 3, z0, x, yTop + 1, z0 + 2, trim);
      g.box(x, yTop - 3, z1 - 2, x, yTop + 1, z1, trim);
    }
  }
  // Copper ridge cap + lightning rod finials
  g.box(MID - 2, PLATE + ridgeH + 2, z0 - 2, MID + 2, PLATE + ridgeH + 4, z1 + 2, copper);
  for (const fz of [C + 4, D_WALL - 4]) {
    g.box(MID, PLATE + ridgeH + 5, fz, MID, PLATE + ridgeH + 14, fz, copper, 'forged_metal');
    g.box(MID - 2, PLATE + ridgeH + 9, fz, MID + 2, PLATE + ridgeH + 10, fz, copper, 'forged_metal');
  }

  // 2 sculpted dormer windows (老虎窗) on Left & Right roof slopes (4 total)
  for (const sx of [-1, 1]) {
    const dx = MID + sx * 42;
    for (const dz of [MID_Z - 26, MID_Z + 26]) {
      const yBase = PLATE + 14;
      g.box(dx - 8, yBase, dz - 8, dx + 8, yBase + 15, dz + 8, stoneFlat);
      g.clearBox(dx - 6, yBase + 2, dz - 5, dx + 10 * sx, yBase + 12, dz + 5);
      g.box(dx + sx * 7, yBase + 1, dz - 7, dx + sx * 10, yBase + 2, dz + 7, trim);
      g.box(dx + sx * 6, yBase + 2, dz, dx + sx * 6, yBase + 12, dz, wood);
      g.box(dx + sx * 6, yBase + 7, dz - 5, dx + sx * 6, yBase + 7, dz + 5, wood);
      for (let r = 0; r <= 7; r++) {
        const hw = Math.max(1, 9 - r);
        g.box(dx - 10, yBase + 14 + r, dz - hw, dx + 10, yBase + 14 + r, dz + hw, r === 7 ? copper : slate);
      }
      paneRecords.push({
        x: dx + sx * 5,
        y: yBase + 7,
        z: dz,
        w: 10 * VS,
        h: 10 * VS,
        isSide: true,
        tint: 0x99bdcc,
      });
    }
  }

  // Small iron ventilation chimney on roof for winch house
  g.box(MID - 20, PLATE + 24, MID_Z - 6, MID - 12, PLATE + 44, MID_Z + 2, stoneFlat);
  g.box(MID - 21, PLATE + 44, MID_Z - 7, MID - 11, PLATE + 46, MID_Z + 3, trim);
  g.box(MID - 18, PLATE + 47, MID_Z - 4, MID - 14, PLATE + 50, MID_Z, iron, 'forged_metal');
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const coursedStone = (_x, y, _z) => (
    y % 8 === 0 ? 0x7c7b78 : (Math.floor(y / 8) % 2 === 0 ? 0x9e9c96 : 0x93918b)
  );
  // Semantic material surface craft (VoxelV3SurfaceCraft.paint, 1-voxel native sampling):
  // stone_masonry: foundation, dampStone, channelBed, ashlar, stoneFlat, upperStone, trim, darkStone, catwalkStone; roof_tile: slate, slateBand; forged_metal: copper, iron; timber_frame: wood
  const coursePaint = (kind, hex) => {
    const fn = paint(kind, hex);
    return (_x, y, _z) => fn(0, (y >> 4) << 4, 0);
  };
  const colors = {
    foundation: coursePaint('ashlar', 0x565552),
    dampStone: paint('ashlar', 0x454a44),
    channelBed: coursePaint('ashlar', 0x4b4c49),
    ashlar: paint('ashlar', 0x9b9993),
    stoneFlat: paint('ashlar', 0x9b9993),
    upperStone: paint('ashlar', 0xb7b2a6),
    trim: paint('ashlar', 0xd0cabd),
    darkStone: paint('ashlar', 0x6c6b67),
    slate: paint('tile', 0x3b4854),
    slateBand: paint('tile', 0x323d48),
    copper: paint('metal', 0x4a7f74),
    iron: paint('metal', 0x2a2d32),
    wood: paint('timber', 0x5c3e2a),
    lamp: 0xffd782,
    catwalkStone: paint('ashlar', 0x85827b),
  };

  const paneRecords = [];
  const bannerRecords = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED FOUNDATION & RECESSED MASONRY WATER CHANNEL (gy = 0 .. 14)
  // =========================================================================
  // Full solid foundation block from gy = 0 .. GRADE, then carve the clean recessed water channel
  g.box(A - 6, 0, C - 6, B + 6, 5, D_WALL + 6, colors.foundation);
  g.box(A - 4, 6, C - 4, B + 4, 10, D_WALL + 4, colors.foundation);
  g.box(A - 2, 11, C - 2, B + 2, GRADE, D_WALL + 2, colors.darkStone);
  g.box(A - 3, GRADE + 1, C - 3, B + 3, GRADE + 2, D_WALL + 3, colors.trim);

  // Extended masonry channel apron front & rear (z = 16 .. 160), 100% solid down to gy = 0
  g.box(MID - CHANNEL_HALF_W - 6, 0, 16, MID + CHANNEL_HALF_W + 6, CHANNEL_RIM_Y, 160, colors.foundation);
  // Damp waterline masonry band along channel flanks
  g.box(MID - CHANNEL_HALF_W - 4, 7, 16, MID + CHANNEL_HALF_W + 4, 12, 160, colors.dampStone);
  // Stone coping rim along both sides of the canal
  g.box(MID - CHANNEL_HALF_W - 6, CHANNEL_RIM_Y - 1, 16, MID - CHANNEL_HALF_W - 1, CHANNEL_RIM_Y, 160, colors.trim);
  g.box(MID + CHANNEL_HALF_W + 1, CHANNEL_RIM_Y - 1, 16, MID + CHANNEL_HALF_W + 6, CHANNEL_RIM_Y, 160, colors.trim);

  // =========================================================================
  // 2. MAIN 2-STORY STRUCTURAL SHELL & REAL WALKABLE INTERIOR
  // =========================================================================
  g.box(A, GRADE + 3, C, B, FLOOR2_Y, D_WALL, colors.ashlar);
  g.box(A, FLOOR2_Y + 1, C, B, PLATE, D_WALL, colors.upperStone);
  // Hollow out Story 1 vault + inspection walkways & Story 2 winch room
  g.clearBox(A + 6, FLOOR1_Y + 1, C + 6, B - 6, PLATE - 2, D_WALL - 6);

  // Carve the CLEAN RECESSED WATER CHANNEL CAVITY (z = 16 .. 160, x = MID +- 22, gy = 5 .. 34 + vault arch!)
  // ZERO baked water voxels; solid stone channel bed remains at gy = 0 .. 4!
  g.box(MID - CHANNEL_HALF_W, 0, 16, MID + CHANNEL_HALF_W, CHANNEL_BED_Y, 160, colors.channelBed);
  g.clearBox(MID - CHANNEL_HALF_W, CHANNEL_BED_Y + 1, 16, MID + CHANNEL_HALF_W, 30, 160);
  // Barrel-vaulted stone ceiling over the central sewer canal through Story 1 (springY = 30, radius = 22)
  const vaultSpringY = 30;
  for (let dx = -CHANNEL_HALF_W; dx <= CHANNEL_HALF_W; dx++) {
    const arcY = Math.round(Math.sqrt(Math.max(0, CHANNEL_HALF_W * CHANNEL_HALF_W - dx * dx)));
    g.clearBox(MID + dx, vaultSpringY, C - 4, MID + dx, vaultSpringY + arcY, D_WALL + 4);
    // Stone barrel vault arch ribs inside the tunnel
    g.box(MID + dx, vaultSpringY + arcY + 1, C, MID + dx, vaultSpringY + arcY + 3, D_WALL, colors.darkStone);
  }

  // Story 1 flanking dry stone inspection catwalks (left & right of the recessed canal)
  g.box(A + 5, FLOOR1_Y, C + 5, MID - CHANNEL_HALF_W - 2, CHANNEL_RIM_Y, D_WALL - 5, colors.catwalkStone);
  g.box(MID + CHANNEL_HALF_W + 2, FLOOR1_Y, C + 5, B - 5, CHANNEL_RIM_Y, D_WALL - 5, colors.catwalkStone);
  // Forged-iron safety railings along interior inspection catwalks
  for (const sx of [-1, 1]) {
    const rx = MID + sx * (CHANNEL_HALF_W + 2);
    g.box(rx, CHANNEL_RIM_Y + 8, C + 8, rx, CHANNEL_RIM_Y + 8, D_WALL - 8, colors.iron, 'forged_metal');
    for (let z = C + 10; z <= D_WALL - 10; z += 12) {
      g.box(rx, CHANNEL_RIM_Y + 1, z, rx, CHANNEL_RIM_Y + 8, z, colors.iron, 'forged_metal');
    }
  }

  // Story 2 full floor slab (Winch Mechanism Room & Waterworks Records Room)
  g.box(A + 5, FLOOR2_Y - 1, C + 5, B - 5, FLOOR2_Y, D_WALL - 5, colors.catwalkStone);
  // Structural heavy masonry piers & iron winch drum in Story 2 (leaves wide walkways around)
  for (const cx of [MID - 28, MID + 28]) {
    for (const cz of [MID_Z - 26, MID_Z + 26]) {
      g.box(cx - 2, FLOOR2_Y + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, colors.darkStone);
    }
  }
  // Central forged-iron sluice winch windlass over the gate chain slots (Story 2)
  g.box(MID - 14, FLOOR2_Y + 1, MID_Z - 4, MID - 11, FLOOR2_Y + 14, MID_Z + 4, colors.iron, 'forged_metal');
  g.box(MID + 11, FLOOR2_Y + 1, MID_Z - 4, MID + 14, FLOOR2_Y + 14, MID_Z + 4, colors.iron, 'forged_metal');
  g.box(MID - 14, FLOOR2_Y + 8, MID_Z - 2, MID + 14, FLOOR2_Y + 11, MID_Z + 2, colors.wood);
  // Dual iron chain slots through Story 2 floor
  g.clearBox(MID - 13, FLOOR2_Y - 1, D_WALL - 4, MID - 11, FLOOR2_Y, D_WALL - 2);
  g.clearBox(MID + 11, FLOOR2_Y - 1, D_WALL - 4, MID + 13, FLOOR2_Y, D_WALL - 2);

  // Interior stone staircase on left side connecting Story 1 catwalk (y=18) -> Story 2 (y=60)
  for (let step = 0; step < 21; step++) {
    const y = CHANNEL_RIM_Y + 1 + step * 2;
    const z = C + 14 + step * 2;
    g.box(A + 8, y - 1, z, A + 18, y, z + 1, colors.darkStone);
  }
  g.clearBox(A + 8, FLOOR2_Y - 1, C + 14, A + 18, FLOOR2_Y, C + 58);

  // =========================================================================
  // 3. FRONT FACADE (z = D_WALL = 148): Megalithic Vault Arch, Iron Grille, Story 2 Gatehouse Entry
  // =========================================================================
  const frontWall = _clearableWallFrame(g, 'front', D_WALL);

  // Massive stepped masonry buttress piers framing the sluice vault (grounded solid to gy = 0)
  for (const px of [A + 8, MID - 28, MID + 28, B - 8]) {
    g.box(px - 4, 0, D_WALL - 2, px + 4, GRADE + 2, D_WALL + 6, colors.foundation);
    steppedPier(frontWall, { center: px, base: GRADE + 2, spring: FLOOR2_Y - 4, half: 4, stone: colors.stoneFlat, trim: colors.trim });
    steppedPier(frontWall, { center: px, base: FLOOR2_Y + 2, spring: PLATE - 4, half: 3, stone: colors.upperStone, trim: colors.trim });
  }
  stampStringcourse(frontWall, A + 2, B - 2, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
  stampStringcourse(frontWall, A + 2, B - 2, PLATE - 4, colors.upperStone, colors.trim, colors.darkStone);

  // Grand megalithic vault arch ring + forged-iron sluice grille + dual vertical chain slots
  archRing(frontWall, {
    center: MID,
    spring: vaultSpringY,
    radius: CHANNEL_HALF_W,
    thickness: 5,
    depth: 7,
    stone: colors.stoneFlat,
    joint: colors.darkStone,
    key: colors.trim,
  });
  stampSluicePortcullis(g, D_WALL - 3, vaultSpringY, colors);
  // External recessed vertical chain chase grooves on front face above arch
  for (const sx of [-1, 1]) {
    frontWall(MID + sx * 12, FLOOR2_Y - 6, 0, MID + sx * 12, FLOOR2_Y + 2, 2, colors.iron, 'forged_metal');
  }

  // Front Story 1 flanking barred arched windows + warm sluice lanterns
  stampArchedWindow(g, 'front', D_WALL, A + 26, FLOOR1_Y + 14, 6, 13, colors, paneRecords, false, true);
  stampArchedWindow(g, 'front', D_WALL, B - 26, FLOOR1_Y + 14, 6, 13, colors, paneRecords, false, true);
  for (const lx of [MID - 28, MID + 28]) {
    frontWall(lx - 1, FLOOR2_Y - 12, 3, lx + 1, FLOOR2_Y - 11, 8, colors.iron, 'forged_metal');
    frontWall(lx - 1, FLOOR2_Y - 16, 5, lx + 1, FLOOR2_Y - 13, 7, colors.lamp, 'emissive_lamp');
  }

  // Story 2 Front Waterworks Gatehouse Entrance (right bay) + External Grounded Stone Access Steps
  const entryX = B - 26;
  frontWall(entryX - 9, FLOOR2_Y + 1, -7, entryX + 9, FLOOR2_Y + 26, 2, 0);
  for (let dx = -9; dx <= 9; dx++) {
    const arcY = Math.round(Math.sqrt(Math.max(0, 9 * 9 - dx * dx)) * 0.7);
    frontWall(entryX + dx, FLOOR2_Y + 26, -7, entryX + dx, FLOOR2_Y + 26 + arcY, 2, 0);
  }
  archRing(frontWall, { center: entryX, spring: FLOOR2_Y + 26, radius: 9, thickness: 3, depth: 5, stone: colors.upperStone, joint: colors.darkStone, key: colors.trim });
  // Grounded stone entrance landing & exterior steps along right front flank (solid down to gy = 0)
  g.box(entryX - 11, 0, D_WALL + 1, B + 2, FLOOR2_Y, D_WALL + 12, colors.foundation);
  g.box(entryX - 12, FLOOR2_Y, D_WALL + 1, B + 3, FLOOR2_Y + 1, D_WALL + 13, colors.trim);
  g.box(entryX - 11, FLOOR2_Y + 2, D_WALL + 12, B + 2, FLOOR2_Y + 9, D_WALL + 12, colors.iron, 'forged_metal');
  for (let s = 0; s < 12; s++) {
    const sy = GRADE + s * 4;
    const sx0 = B + 3;
    const sz0 = D_WALL + 12 - s * 2;
    g.box(sx0, 0, sz0, sx0 + 8, Math.min(FLOOR2_Y, sy + 3), sz0 + 2, colors.darkStone);
  }

  // Story 2 Front central & left arched observation windows + 2 Municipal Waterworks Banners (clothParts)
  stampArchedWindow(g, 'front', D_WALL, MID, FLOOR2_Y + 9, 8, 15, colors, paneRecords, false, false);
  stampArchedWindow(g, 'front', D_WALL, A + 26, FLOOR2_Y + 9, 6, 15, colors, paneRecords, false, false);

  for (const bx of [MID - 28, MID + 28]) {
    const bY = PLATE - 10;
    frontWall(bx - 5, bY, 2, bx + 5, bY + 1, 7, colors.iron, 'forged_metal');
    bannerRecords.push({
      x: bx,
      y: bY - 12,
      z: D_WALL + 7,
      w: 0.72,
      h: 1.85,
      tint: 0x255873,
    });
  }

  // Copper Municipal Waterworks Crest in Front Gable (铜徽山花)
  frontWall(MID - 6, PLATE + 10, 1, MID + 6, PLATE + 20, 3, colors.copper, 'forged_metal');
  frontWall(MID - 3, PLATE + 13, 2, MID + 3, PLATE + 17, 4, colors.trim);
  frontWall(MID - 10, PLATE + 14, 1, MID + 10, PLATE + 16, 3, colors.copper, 'forged_metal');

  // =========================================================================
  // 4. REAR FACADE (z = C = 28): Through-Vault Outflow Arch, Iron Grille, Cantilevered Iron Catwalk, Downspouts
  // =========================================================================
  const rearWall = _clearableWallFrame(g, 'rear', C);

  for (const px of [A + 8, MID - 28, MID + 28, B - 8]) {
    g.box(px - 4, 0, C - 6, px + 4, GRADE + 2, C + 2, colors.foundation);
    steppedPier(rearWall, { center: px, base: GRADE + 2, spring: FLOOR2_Y - 4, half: 4, stone: colors.stoneFlat, trim: colors.trim });
    steppedPier(rearWall, { center: px, base: FLOOR2_Y + 2, spring: PLATE - 4, half: 3, stone: colors.upperStone, trim: colors.trim });
  }
  stampStringcourse(rearWall, A + 2, B - 2, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
  stampStringcourse(rearWall, A + 2, B - 2, PLATE - 4, colors.upperStone, colors.trim, colors.darkStone);

  // Rear outflow vault arch + forged-iron sluice grille
  archRing(rearWall, {
    center: MID,
    spring: vaultSpringY,
    radius: CHANNEL_HALF_W,
    thickness: 5,
    depth: 7,
    stone: colors.stoneFlat,
    joint: colors.darkStone,
    key: colors.trim,
  });
  stampSluicePortcullis(g, C + 3, vaultSpringY, colors);

  // Rear cantilevered forged-iron inspection catwalk at Story 2 (外挑检修铁栈道)
  rearWall(A + 12, FLOOR2_Y, 1, B - 12, FLOOR2_Y + 1, 10, colors.iron, 'forged_metal');
  rearWall(A + 12, FLOOR2_Y + 9, 9, B - 12, FLOOR2_Y + 9, 10, colors.iron, 'forged_metal');
  for (let u = A + 14; u <= B - 14; u += 10) {
    rearWall(u, FLOOR2_Y + 2, 9, u, FLOOR2_Y + 9, 10, colors.iron, 'forged_metal');
    rearWall(u, FLOOR2_Y - 6, 1, u + 1, FLOOR2_Y - 1, 7, colors.iron, 'forged_metal');
  }

  // Rear Story 1 & Story 2 barred arched windows
  stampArchedWindow(g, 'rear', C, A + 26, FLOOR1_Y + 14, 6, 13, colors, paneRecords, false, true);
  stampArchedWindow(g, 'rear', C, B - 26, FLOOR1_Y + 14, 6, 13, colors, paneRecords, false, true);
  for (const wx of [A + 26, MID, B - 26]) {
    stampArchedWindow(g, 'rear', C, wx, FLOOR2_Y + 9, wx === MID ? 8 : 6, 15, colors, paneRecords, false, true);
  }

  // Rear stone rainwater downspouts (排水落水管) with iron collars & splash stones
  for (const dx of [A + 14, B - 14]) {
    rearWall(dx - 1, GRADE + 2, 1, dx + 1, PLATE, 3, colors.darkStone);
    rearWall(dx - 3, GRADE, 1, dx + 3, GRADE + 2, 6, colors.foundation);
    for (let y = GRADE + 10; y <= PLATE - 6; y += 14) {
      rearWall(dx - 2, y, 1, dx + 2, y + 1, 4, colors.iron, 'forged_metal');
    }
  }

  // =========================================================================
  // 5. LEFT & RIGHT FACADES (x = A = 24, x = B = 168): Barred Arched Windows, Winch Room Windows, Eaves
  // =========================================================================
  const sideBayZ = [48, 88, 128];
  const sidePierZ = [32, 68, 108, 144];

  for (const face of ['left', 'right']) {
    const plane = face === 'left' ? A : B;
    const sWall = _clearableWallFrame(g, face, plane);

    stampStringcourse(sWall, C + 2, D_WALL - 2, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.darkStone);
    stampStringcourse(sWall, C + 2, D_WALL - 2, PLATE - 4, colors.upperStone, colors.trim, colors.darkStone);

    for (const pz of sidePierZ) {
      steppedPier(sWall, { center: pz, base: GRADE + 2, spring: FLOOR2_Y - 4, half: 3, stone: colors.stoneFlat, trim: colors.trim });
      steppedPier(sWall, { center: pz, base: FLOOR2_Y + 2, spring: PLATE - 4, half: 3, stone: colors.upperStone, trim: colors.trim });
    }

    for (const bz of sideBayZ) {
      // Story 1 deeply recessed arched window with iron bars
      stampArchedWindow(g, face, plane, bz, FLOOR1_Y + 14, 6, 13, colors, paneRecords, true, true);
      // Story 2 winch-room arched observation window
      stampArchedWindow(g, face, plane, bz, FLOOR2_Y + 9, 7, 15, colors, paneRecords, true, false);
    }

    // Corbelled eave brackets & forged-iron wall lanterns
    for (let u = C + 6; u <= D_WALL - 6; u += 10) {
      sWall(u, PLATE - 7, 1, u + 2, PLATE - 3, 5, colors.trim);
    }
    for (const lz of [68, 108]) {
      sWall(lz - 1, FLOOR2_Y - 10, 2, lz + 1, FLOOR2_Y - 9, 7, colors.iron, 'forged_metal');
      sWall(lz - 1, FLOOR2_Y - 14, 4, lz + 1, FLOOR2_Y - 11, 6, colors.lamp, 'emissive_lamp');
    }
  }

  // =========================================================================
  // 6. PITCHED STONE-SLATE ROOF & 4 SCULPTED DORMER WINDOWS
  // =========================================================================
  buildSlateRoofAndDormers(g, colors, paneRecords);

  // =========================================================================
  // 7. LOCAL METER SPACE CONVERSION FOR TRUE GLASS PANES & BANNERS
  // =========================================================================
  const { cx, cz } = measureOccupiedCenter(g);
  const toLocal = (x, y, z) => [
    +((x - cx) * VS).toFixed(4),
    +((y - GRADE) * VS).toFixed(4),
    +((z - cz) * VS).toFixed(4),
  ];

  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [+p.w.toFixed(4), +p.h.toFixed(4)],
        ...(p.isSide ? { rotation: [0, Math.PI / 2, 0] } : {}),
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : bannerRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: idx * 0.8,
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
    skirtStyle: 'stepped_masonry_channel_vault_plinth',
    recessedWaterChannel: true,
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.4438},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9169,"y":0.9,"z":0.1487},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9169,"y":0.9,"z":-0.5513},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9169,"y":0.9,"z":0.1487},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0697,"y":0,"z":-0.1269},"yaw":3.1416},"contactLocal":{"position":{"x":1.0697,"y":0,"z":-0.8269},"yaw":3.1416},"exitLocal":{"position":{"x":1.0697,"y":0,"z":-0.1269},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.2438},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.3938},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.2438},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.4438]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9169,0.9,-0.5513]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0697,0,-0.8269],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.3938]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.9876,10.9875,9.9876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.168,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.8582,0,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.168,0,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.8582,"z":0,"hx":2.0131,"hz":3.4913,"floorY":0,"ceiling":2.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.0531,"z":0,"hx":1.8182,"hz":3.4913,"floorY":0,"ceiling":2.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.8582,"z":0,"hx":2.0131,"hz":3.4913,"floorY":3,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.0531,"z":0,"hx":1.8182,"hz":3.4913,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8516,0,0],[1.144,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.8516,3,0],[1.144,3,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.8582,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.0531,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.8582,3,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.0531,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.168,"z":0,"hx":1.7034,"hz":3.4913,"floorY":0,"ceiling":2.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.7434,"z":0,"hx":2.1279,"hz":3.4913,"floorY":0,"ceiling":2.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.168,"z":0,"hx":1.7034,"hz":3.4913,"floorY":3,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.7434,"z":0,"hx":2.1279,"hz":3.4913,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3163,0,0],[0.6795,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.3163,3,0],[0.6795,3,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.168,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.7434,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.168,3,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.7434,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c5_civ_masonry_sewer_sluice_gate_vault_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c5_civ_masonry_sewer_sluice_gate_vault_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
