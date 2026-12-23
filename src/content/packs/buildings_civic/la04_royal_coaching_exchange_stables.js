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

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_royal_coaching_exchange_stables';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m
const W = 240;
const H = 180;
const D = 200;

const A = 24;
const B = 216;
const C = 32;
const D_WALL = 164;
const MID = 120;
const MID_Z = 98;
const PLATE = 112;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 64;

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
  shortName: 'royal_coaching_exchange_stables',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4),
    +((PLATE - FLOOR2_Y) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: +((-38) * VS).toFixed(4),
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(36 * VS).toFixed(4),
    heightMeters: +(36 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'carriage_bay_and_dispatch_hall',
      name: '一层驿马车库与调度候车厅',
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
      id: 'courier_quarters_and_hayloft',
      name: '二层驿卒宿休与干草料库',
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

function stampStringcourse(stamp, u0, u1, y, stone, trim, wood) {
  stamp(u0, y, 0, u1, y + 1, 2, stone);
  stamp(u0, y + 2, 0, u1, y + 3, 4, trim);
  stamp(u0, y + 4, 0, u1, y + 4, 3, wood);
  for (let u = u0 + 4; u <= u1 - 4; u += 8) {
    stamp(u, y - 3, 1, u + 2, y, 3, wood);
  }
}

function stampRecessedWindow(g, face, plane, uCenter, ySill, halfW, straightH, colors, paneRecords, isSide, arched = true) {
  const stamp = _clearableWallFrame(g, face, plane);
  const { stoneFlat, trim, darkStone, wood } = colors;
  const springY = ySill + straightH;
  const totalH = arched ? straightH + halfW : straightH;

  // Full through-wall recess opening
  stamp(uCenter - halfW, ySill, -6, uCenter + halfW, springY, 2, 0);
  if (arched) {
    for (let dx = -halfW; dx <= halfW; dx++) {
      const arcY = Math.round(Math.sqrt(Math.max(0, halfW * halfW - dx * dx)));
      if (arcY > 0) {
        stamp(uCenter + dx, springY, -6, uCenter + dx, springY + arcY, 2, 0);
      }
    }
  }

  // Projecting sill, corbels & jamb frames
  stamp(uCenter - halfW - 3, ySill - 2, -2, uCenter + halfW + 3, ySill - 1, 4, trim);
  stamp(uCenter - halfW - 2, ySill - 4, 1, uCenter - halfW, ySill - 3, 3, wood);
  stamp(uCenter + halfW, ySill - 4, 1, uCenter + halfW + 2, ySill - 3, 3, wood);
  stamp(uCenter - halfW - 2, ySill, -1, uCenter - halfW - 1, springY, 3, wood);
  stamp(uCenter + halfW + 1, ySill, -1, uCenter + halfW + 2, springY, 3, wood);

  if (arched) {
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
  } else {
    stamp(uCenter - halfW - 3, springY + 1, -1, uCenter + halfW + 3, springY + 3, 4, wood);
    stamp(uCenter - halfW - 4, springY + 4, 0, uCenter + halfW + 4, springY + 5, 5, trim);
  }

  // Recessed warm emissive glazing behind mullions (d=-3)
  stamp(uCenter - halfW + 1, ySill + 1, -3, uCenter + halfW - 1, springY, -3, 0xffd57e, 'emissive_lamp');
  if (arched) {
    for (let dx = -halfW + 1; dx <= halfW - 1; dx += 1) {
      const arcY = Math.round(Math.sqrt(Math.max(0, (halfW - 1) * (halfW - 1) - dx * dx)));
      if (arcY > 0) stamp(uCenter + dx, springY, -3, uCenter + dx, springY + arcY, -3, 0xffd57e, 'emissive_lamp');
    }
  }
  // Timber mullions & transoms
  for (const dx of [-Math.floor(halfW * 0.5), 0, Math.floor(halfW * 0.5)]) {
    const topY = arched ? springY + Math.round(Math.sqrt(Math.max(0, halfW * halfW - dx * dx))) - 1 : springY;
    stamp(uCenter + dx, ySill, -2, uCenter + dx, topY, -2, wood);
  }
  const midY = ySill + Math.floor(straightH * 0.52);
  stamp(uCenter - halfW + 1, midY, -2, uCenter + halfW - 1, midY, -2, wood);

  // Record true glass pane inside recess
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const recessPlane = plane + sign * (-3);
  paneRecords.push({
    x: isSide ? recessPlane : uCenter,
    y: ySill + totalH * 0.48,
    z: isSide ? uCenter : recessPlane,
    w: (halfW * 2) * VS,
    h: (totalH * 0.9) * VS,
    isSide,
    tint: 0x9bc0cc,
  });
}

function buildRoofAndCupola(g, colors, paneRecords) {
  const { stoneFlat, trim, wood, tileMain, tileBand, copper, gold, iron, lamp } = colors;
  const x0 = A - 6;
  const x1 = B + 6;
  const z0 = C - 6;
  const z1 = D_WALL + 6;
  const halfSpan = (z1 - z0) * 0.5;
  const ridgeH = 44;

  // Steep pitched royal clay-tile roof running east-west (front-back gable slope)
  for (let z = z0; z <= z1; z++) {
    const dist = Math.abs(z - MID_Z);
    const t = Math.min(1, dist / halfSpan);
    const yTop = PLATE + 2 + Math.round(ridgeH * (1 - t));
    const isBand = Math.floor(dist / 6) % 2 === 0;
    const col = dist <= 2 ? copper : (isBand ? tileMain : tileBand);
    g.box(x0, yTop - 2, z, x1, yTop, z, col);

    // East & West gable end walls with timber bargeboards
    if (z >= C && z <= D_WALL) {
      g.box(A, PLATE, z, A + 3, yTop - 2, z, stoneFlat);
      g.box(B - 3, PLATE, z, B, yTop - 2, z, stoneFlat);
      g.box(x0, yTop - 3, z, x0 + 2, yTop + 1, z, wood);
      g.box(x1 - 2, yTop - 3, z, x1, yTop + 1, z, wood);
    }
  }
  // Copper ridge cap beam along spine
  g.box(x0 - 2, PLATE + ridgeH + 2, MID_Z - 2, x1 + 2, PLATE + ridgeH + 4, MID_Z + 2, copper);

  // Sculpted dormer windows (老虎窗) on Front & Rear slopes (2 front, 2 rear)
  for (const sz of [-1, 1]) {
    const dz = MID_Z + sz * 46;
    const face = sz > 0 ? 'front' : 'rear';
    for (const dx of [MID - 54, MID + 54]) {
      const yBase = PLATE + 14;
      g.box(dx - 9, yBase, dz - 8, dx + 9, yBase + 16, dz + 8, stoneFlat);
      g.clearBox(dx - 6, yBase + 2, dz - 6, dx + 6, yBase + 13, dz + 10 * sz);
      g.box(dx - 8, yBase + 1, dz + sz * 7, dx + 8, yBase + 2, dz + sz * 10, trim);
      g.box(dx, yBase + 2, dz + sz * 6, dx, yBase + 13, dz + sz * 6, wood);
      g.box(dx - 6, yBase + 7, dz + sz * 6, dx + 6, yBase + 7, dz + sz * 6, wood);
      for (let r = 0; r <= 8; r++) {
        const hw = Math.max(1, 10 - r);
        g.box(dx - hw, yBase + 15 + r, dz - 10, dx + hw, yBase + 15 + r, dz + 10, r === 8 ? copper : tileMain);
      }
      paneRecords.push({
        x: dx,
        y: yBase + 7.5,
        z: dz + sz * 5,
        w: 12 * VS,
        h: 11 * VS,
        isSide: false,
        tint: 0xa2c6d4,
      });
    }
    void face;
  }

  // Central Royal Coaching Exchange Ventilation & Bell Cupola (gy = PLATE+42 .. 176)
  const cupY0 = PLATE + ridgeH + 1;
  g.box(MID - 12, cupY0 - 4, MID_Z - 12, MID + 12, cupY0 + 2, MID_Z + 12, stoneFlat);
  g.box(MID - 13, cupY0 + 3, MID_Z - 13, MID + 13, cupY0 + 4, MID_Z + 13, trim);
  // 4 corner cupola timber posts + glowing dispatch lantern inside
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(MID + sx * 9 - 1, cupY0 + 5, MID_Z + sz * 9 - 1, MID + sx * 9 + 1, cupY0 + 14, MID_Z + sz * 9 + 1, wood);
    }
  }
  g.box(MID - 3, cupY0 + 7, MID_Z - 3, MID + 3, cupY0 + 12, MID_Z + 3, lamp, 'emissive_lamp');
  // Stepped copper cupola roof + gilded royal weathervane finial
  for (let i = 0; i <= 8; i++) {
    const r = Math.max(1, 13 - Math.round(i * 1.4));
    g.box(MID - r, cupY0 + 15 + i, MID_Z - r, MID + r, cupY0 + 15 + i, MID_Z + r, i % 3 === 0 ? trim : copper);
  }
  g.box(MID, cupY0 + 24, MID_Z, MID, cupY0 + 31, MID_Z, gold, 'forged_metal');
  g.box(MID - 4, cupY0 + 28, MID_Z, MID + 4, cupY0 + 29, MID_Z, iron, 'forged_metal');
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const colors = {
    foundation: paint('ashlar', 0x69635d), // granite_plinth
    ashlar: paint('ashlar', 0xd5c8b2), // dressed_limestone_ashlar
    stoneFlat: paint('ashlar', 0xd1c4ad), // smooth_limestone
    stucco: paint('plaster', 0xe6decb), // warm_lime_stucco
    trim: paint('ashlar', 0xede4d0), // carved_stone_trim
    darkStone: paint('ashlar', 0x877d70), // weathered_basalt_trim
    wood: paint('timber', 0x5c3b26), // dark_oak_beam
    woodLight: paint('timber', 0x7b5235), // seasoned_oak_timber
    tileMain: paint('tile', 0x8c3c2e), // terracotta_roof_tile
    tileBand: paint('tile', 0x763226), // dark_terracotta_tile
    copper: paint('metal', 0x4b7b72), // verdigris_copper_trim
    gold: paint('metal', 0xd9a83e), // gilded_brass_crest
    iron: paint('metal', 0x2c2f34), // forged_iron
    lamp: paint('glaze', 0xffd782), // warm_lantern_glow
    cobble: paint('ashlar', 0x9b9286), // carriage_cobblestone
    timberFloor: paint('timber', 0x7d583a), // hayloft_plank_floor
  };

  const paneRecords = [];
  const bannerRecords = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED FOUNDATION, PLINTH & CARRIAGE RAMP (gy = 0 .. 14)
  // =========================================================================
  g.box(A - 6, 0, C - 6, B + 6, 5, D_WALL + 6, colors.foundation);
  g.box(A - 4, 6, C - 4, B + 4, 10, D_WALL + 4, colors.foundation);
  g.box(A - 2, 11, C - 2, B + 2, GRADE, D_WALL + 2, colors.darkStone);
  g.box(A - 3, GRADE + 1, C - 3, B + 3, GRADE + 2, D_WALL + 3, colors.trim);

  // Front Carriage Ramp Apron (斜坡马道) 100% solid to gy = 0 with stone wheel tracks
  g.box(A + 6, 0, D_WALL + 1, B - 6, GRADE, D_WALL + 14, colors.foundation);
  g.box(A + 8, GRADE, D_WALL + 1, B - 8, GRADE, D_WALL + 14, colors.cobble);
  for (let s = 0; s < 5; s++) {
    const rY = GRADE - s;
    const z0 = D_WALL + 15 + s * 3;
    g.box(A + 8, 0, z0, B - 8, rY, z0 + 2, colors.cobble);
    // Stone wheel-track runners aligned with both carriage arch bays
    for (const laneCenter of [MID - 38, MID + 38]) {
      g.box(laneCenter - 10, rY, z0, laneCenter - 7, rY, z0 + 2, colors.darkStone);
      g.box(laneCenter + 7, rY, z0, laneCenter + 10, rY, z0 + 2, colors.darkStone);
    }
  }
  // 4 Solid Grounded Stone Hitching Posts (拴马石桩) with forged-iron tether rings (gy = 0 .. GRADE+10)
  for (const hx of [A + 12, MID - 8, MID + 8, B - 12]) {
    g.box(hx - 2, 0, D_WALL + 22, hx + 2, GRADE + 8, D_WALL + 26, colors.darkStone);
    g.box(hx - 3, GRADE + 9, D_WALL + 21, hx + 3, GRADE + 10, D_WALL + 27, colors.trim);
    g.box(hx - 1, GRADE + 6, D_WALL + 27, hx + 1, GRADE + 7, D_WALL + 28, colors.iron, 'forged_metal');
  }

  // =========================================================================
  // 2. MAIN 2-STORY STRUCTURAL SHELL & REAL WALKABLE INTERIOR
  // =========================================================================
  // Story 1 solid stone wall + Story 2 warm stucco wall
  g.box(A, GRADE + 3, C, B, FLOOR2_Y, D_WALL, colors.ashlar);
  g.box(A, FLOOR2_Y + 1, C, B, PLATE, D_WALL, colors.stucco);
  // Smooth interior lining & clear walkable 2-story interior
  g.box(A + 4, FLOOR1_Y + 1, C + 4, B - 4, PLATE - 2, D_WALL - 4, colors.stucco);
  g.clearBox(A + 6, FLOOR1_Y + 1, C + 6, B - 6, PLATE - 2, D_WALL - 6);

  // Story 1 floor (cobble carriage lanes + flagstone dispatch center)
  g.box(A + 5, FLOOR1_Y, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, colors.cobble);
  g.box(MID - 16, FLOOR1_Y, C + 12, MID + 16, FLOOR1_Y, D_WALL - 12, colors.darkStone);

  // Story 2 full timber floor slab (courier quarters & hayloft)
  g.box(A + 5, FLOOR2_Y - 1, C + 5, B - 5, FLOOR2_Y, D_WALL - 5, colors.timberFloor);

  // Structural heavy oak columns inside hall (framing carriage bays without blocking drive lanes)
  for (const cx of [MID - 16, MID + 16]) {
    for (const cz of [C + 26, MID_Z, D_WALL - 26]) {
      g.box(cx - 2, FLOOR1_Y + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, colors.wood);
      g.box(cx - 3, FLOOR1_Y + 1, cz - 3, cx + 3, FLOOR1_Y + 3, cz + 3, colors.darkStone);
    }
  }
  // Exposed ceiling beams on both stories
  for (const bz of [C + 26, MID_Z, D_WALL - 26]) {
    g.box(A + 5, FLOOR2_Y - 3, bz - 1, B - 5, FLOOR2_Y - 2, bz + 1, colors.wood);
    g.box(A + 5, PLATE - 3, bz - 1, B - 5, PLATE - 2, bz + 1, colors.wood);
  }

  // Dual interior wooden staircases (Floor 1 -> Floor 2) along left & right rear-side walls
  for (const sx of [-1, 1]) {
    const stX0 = sx < 0 ? A + 8 : B - 20;
    const stX1 = sx < 0 ? A + 20 : B - 8;
    for (let step = 0; step < 25; step++) {
      const y = FLOOR1_Y + 1 + step * 2;
      const z = C + 12 + step * 2;
      g.box(stX0, y - 1, z, stX1, y, z + 1, colors.woodLight);
    }
    g.clearBox(stX0, FLOOR2_Y - 1, C + 12, stX1, FLOOR2_Y, C + 64);
  }

  // =========================================================================
  // 3. FRONT FACADE (z = D_WALL = 164): Twin Carriage Arches, Overhanging Timber Gallery, Crest, Banners
  // =========================================================================
  const frontWall = _clearableWallFrame(g, 'front', D_WALL);

  // 5 heavy stepped piers framing the Twin Carriage Arches & side bays (grounded solid to gy = 0)
  for (const px of [A + 8, MID - 62, MID - 14, MID + 14, MID + 62, B - 8]) {
    g.box(px - 4, 0, D_WALL - 2, px + 4, GRADE + 2, D_WALL + 6, colors.foundation);
    steppedPier(frontWall, { center: px, base: GRADE + 2, spring: FLOOR2_Y - 16, half: 3, stone: colors.stoneFlat, trim: colors.trim });
  }

  // Twin Wide Carriage Passage Arches (双拱马车通道门廊) centered at MID - 38 and MID + 38
  for (const archX of [MID - 38, MID + 38]) {
    frontWall(archX - 18, FLOOR1_Y + 1, -7, archX + 18, FLOOR1_Y + 26, 4, 0);
    for (let dx = -18; dx <= 18; dx++) {
      const arcY = Math.round(Math.sqrt(Math.max(0, 18 * 18 - dx * dx)) * 0.72);
      frontWall(archX + dx, FLOOR1_Y + 26, -7, archX + dx, FLOOR1_Y + 26 + arcY, 4, 0);
    }
    archRing(frontWall, {
      center: archX,
      spring: FLOOR1_Y + 26,
      radius: 18,
      thickness: 4,
      depth: 6,
      stone: colors.stoneFlat,
      joint: colors.darkStone,
      key: colors.trim,
    });
  }
  // Central dispatcher ticket window between the two carriage arches
  stampRecessedWindow(g, 'front', D_WALL, MID, FLOOR1_Y + 14, 7, 14, colors, paneRecords, false, true);

  // Story 2 Overhanging Timber-Framed Waiting Gallery (二层外挑候车木廊, projecting 10 cells forward)
  const galZ = D_WALL + 10;
  // Heavy timber corbel brackets supporting the cantilevered gallery floor
  for (let gx = A + 14; gx <= B - 14; gx += 16) {
    frontWall(gx - 2, FLOOR2_Y - 7, 1, gx + 2, FLOOR2_Y - 5, 4, colors.wood);
    frontWall(gx - 2, FLOOR2_Y - 4, 1, gx + 2, FLOOR2_Y - 2, 8, colors.wood);
    frontWall(gx - 2, FLOOR2_Y - 1, 1, gx + 2, FLOOR2_Y + 1, 11, colors.wood);
  }
  // Gallery deck & carved wooden balustrade
  g.box(A + 10, FLOOR2_Y, D_WALL + 1, B - 10, FLOOR2_Y + 2, galZ + 2, colors.wood);
  g.box(A + 10, FLOOR2_Y + 3, galZ, B - 10, FLOOR2_Y + 10, galZ + 1, colors.woodLight);
  for (let u = A + 14; u <= B - 14; u += 4) {
    g.clearBox(u, FLOOR2_Y + 4, galZ, u + 1, FLOOR2_Y + 8, galZ + 1);
  }
  g.box(A + 10, FLOOR2_Y + 11, galZ - 1, B - 10, FLOOR2_Y + 12, galZ + 2, colors.wood);

  // Gallery timber arcade posts, knee braces & overhanging eave beam
  for (const gx of [A + 12, MID - 62, MID - 38, MID - 14, MID + 14, MID + 38, MID + 62, B - 12]) {
    g.box(gx - 2, FLOOR2_Y + 3, galZ - 1, gx + 2, PLATE - 2, galZ + 2, colors.wood);
    // Diagonal timber knee braces under gallery eave
    g.box(gx - 5, PLATE - 8, galZ, gx - 3, PLATE - 4, galZ + 1, colors.woodLight);
    g.box(gx + 3, PLATE - 8, galZ, gx + 5, PLATE - 4, galZ + 1, colors.woodLight);
  }
  g.box(A + 8, PLATE - 3, D_WALL, B - 8, PLATE + 1, galZ + 4, colors.wood);
  // Sloped gallery canopy roof
  for (let i = 0; i < 6; i++) {
    g.box(A + 8, PLATE + 2 + i, galZ + 5 - i * 2, B - 8, PLATE + 2 + i, galZ + 6 - i * 2, i % 2 === 0 ? colors.tileMain : colors.tileBand);
  }

  // Front Story 2 half-timber framing + 5 arched windows behind the waiting gallery
  stampStringcourse(frontWall, A + 2, B - 2, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.wood);
  stampStringcourse(frontWall, A + 2, B - 2, PLATE - 4, colors.stoneFlat, colors.trim, colors.wood);
  for (const wx of [MID - 74, MID - 38, MID, MID + 38, MID + 74]) {
    stampRecessedWindow(g, 'front', D_WALL, wx, FLOOR2_Y + 8, 6, 15, colors, paneRecords, false, true);
  }

  // Royal Coaching Exchange Heraldic Pediment Gable (王都驿站纹章山花) at center front
  for (let row = 0; row <= 22; row++) {
    const hw = Math.max(2, 34 - Math.round(row * 1.45));
    g.box(MID - hw, PLATE + 2 + row, galZ - 2, MID + hw, PLATE + 2 + row, galZ + 2, row < 2 ? colors.wood : colors.stucco);
    g.box(MID - hw - 2, PLATE + 2 + row, galZ - 1, MID - hw, PLATE + 2 + row, galZ + 4, colors.wood);
    g.box(MID + hw, PLATE + 2 + row, galZ - 1, MID + hw + 2, PLATE + 2 + row, galZ + 4, colors.wood);
  }
  // Gilded wheel-and-wing courier crest on pediment
  g.box(MID - 5, PLATE + 8, galZ + 3, MID + 5, PLATE + 16, galZ + 4, colors.gold, 'forged_metal');
  g.clearBox(MID - 2, PLATE + 10, galZ + 3, MID + 2, PLATE + 14, galZ + 4);
  g.box(MID - 11, PLATE + 11, galZ + 3, MID + 11, PLATE + 13, galZ + 4, colors.gold, 'forged_metal');

  // Post-station warm glowing lanterns (emissive_lamp) + 4 Royal Messenger Banners (clothParts)
  for (const lx of [MID - 62, MID - 14, MID + 14, MID + 62]) {
    frontWall(lx - 1, FLOOR2_Y - 12, 2, lx + 1, FLOOR2_Y - 11, 7, colors.iron, 'forged_metal');
    frontWall(lx - 1, FLOOR2_Y - 16, 4, lx + 1, FLOOR2_Y - 13, 6, colors.lamp, 'emissive_lamp');
    // Banner crossbar mounted on gallery railing posts
    g.box(lx - 5, FLOOR2_Y + 34, galZ + 2, lx + 5, FLOOR2_Y + 35, galZ + 6, colors.iron, 'forged_metal');
    bannerRecords.push({
      x: lx,
      y: FLOOR2_Y + 21,
      z: galZ + 6,
      w: 0.68,
      h: 1.75,
      tint: Math.abs(lx - MID) < 30 ? 0xa82a2a : 0x2a4b7c,
    });
  }

  // =========================================================================
  // 4. REAR FACADE (z = C = 32): Hay-Hoist Boom, Double Barn Doors, Stable Vents, Buttresses, Drains
  // =========================================================================
  const rearWall = _clearableWallFrame(g, 'rear', C);

  // Stepped stone buttresses across rear facade
  for (const px of [A + 8, A + 38, A + 68, MID - 16, MID + 16, B - 68, B - 38, B - 8]) {
    steppedPier(rearWall, { center: px, base: GRADE + 2, spring: FLOOR2_Y - 4, half: 3, stone: colors.stoneFlat, trim: colors.trim });
    steppedPier(rearWall, { center: px, base: FLOOR2_Y + 2, spring: PLATE - 4, half: 3, stone: colors.stoneFlat, trim: colors.trim });
  }
  stampStringcourse(rearWall, A + 2, B - 2, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.wood);
  stampStringcourse(rearWall, A + 2, B - 2, PLATE - 4, colors.stoneFlat, colors.trim, colors.wood);

  // Ground-floor wide rear service archway (mid +- 12, clear walkthrough)
  rearWall(MID - 12, FLOOR1_Y + 1, -7, MID + 12, FLOOR1_Y + 24, 2, 0);
  for (let dx = -12; dx <= 12; dx++) {
    const arcY = Math.round(Math.sqrt(Math.max(0, 12 * 12 - dx * dx)) * 0.7);
    rearWall(MID + dx, FLOOR1_Y + 24, -7, MID + dx, FLOOR1_Y + 24 + arcY, 2, 0);
  }
  archRing(rearWall, { center: MID, spring: FLOOR1_Y + 24, radius: 12, thickness: 4, depth: 5, stone: colors.stoneFlat, joint: colors.darkStone, key: colors.trim });

  // Story 2 Recessed Double-Leaf Hayloft Barn Doors (双扇木仓门) + Projecting Hay-Hoist Boom (草料吊运挑梁)
  rearWall(MID - 11, FLOOR2_Y + 2, -4, MID + 11, FLOOR2_Y + 32, 2, colors.woodLight);
  // Recessed center seam & timber Z-bracing on double barn doors
  rearWall(MID, FLOOR2_Y + 2, 2, MID, FLOOR2_Y + 32, 2, colors.iron, 'forged_metal');
  rearWall(MID - 12, FLOOR2_Y + 2, 1, MID - 11, FLOOR2_Y + 33, 3, colors.wood);
  rearWall(MID + 11, FLOOR2_Y + 2, 1, MID + 12, FLOOR2_Y + 33, 3, colors.wood);
  rearWall(MID - 13, FLOOR2_Y + 33, 0, MID + 13, FLOOR2_Y + 35, 4, colors.wood);
  rearWall(MID - 13, FLOOR2_Y, 0, MID + 13, FLOOR2_Y + 1, 5, colors.trim);
  // Iron strap hinges on barn doors
  for (const hy of [FLOOR2_Y + 8, FLOOR2_Y + 24]) {
    rearWall(MID - 11, hy, 2, MID - 5, hy + 1, 3, colors.iron, 'forged_metal');
    rearWall(MID + 5, hy, 2, MID + 11, hy + 1, 3, colors.iron, 'forged_metal');
  }
  // Projecting Hay-Hoist Timber Boom + Diagonal Knee Brace + Iron Pulley & Rope
  rearWall(MID - 2, PLATE - 5, -4, MID + 2, PLATE - 2, 18, colors.wood);
  rearWall(MID - 1, PLATE - 12, 1, MID + 1, PLATE - 6, 9, colors.woodLight);
  rearWall(MID - 1, PLATE - 9, 14, MID + 1, PLATE - 6, 17, colors.iron, 'forged_metal');
  rearWall(MID, FLOOR2_Y + 16, 15, MID, PLATE - 9, 15, colors.woodLight);

  // Rear Arched Stable Ventilation Windows (Stories 1 & 2) with true glass panes
  for (const wx of [A + 23, A + 53, B - 53, B - 23]) {
    stampRecessedWindow(g, 'rear', C, wx, FLOOR1_Y + 15, 6, 14, colors, paneRecords, false, true);
    stampRecessedWindow(g, 'rear', C, wx, FLOOR2_Y + 9, 6, 14, colors, paneRecords, false, false);
  }

  // Rear stone rainwater drainage troughs & downspouts (排水槽) + rear eave brackets
  for (const dx of [A + 14, B - 14]) {
    rearWall(dx - 1, GRADE + 2, 1, dx + 1, PLATE, 3, colors.darkStone);
    rearWall(dx - 4, GRADE, 1, dx + 4, GRADE + 2, 8, colors.foundation);
    for (let y = GRADE + 12; y <= PLATE - 6; y += 14) {
      rearWall(dx - 2, y, 1, dx + 2, y + 1, 4, colors.iron, 'forged_metal');
    }
  }
  rearWall(A - 2, PLATE - 2, 1, B + 2, PLATE, 6, colors.trim);
  for (let u = A + 6; u <= B - 6; u += 8) {
    rearWall(u, PLATE - 6, 1, u + 2, PLATE - 3, 5, colors.wood);
  }

  // =========================================================================
  // 5. LEFT & RIGHT FACADES (x = A = 24, x = B = 216): Stone-Timber Stable Arcade, Corbelled Eaves
  // =========================================================================
  const sideBayZ = [52, 82, 114, 144];
  const sidePierZ = [37, 67, 98, 129, 159];

  for (const face of ['left', 'right']) {
    const plane = face === 'left' ? A : B;
    const sWall = _clearableWallFrame(g, face, plane);

    stampStringcourse(sWall, C + 2, D_WALL - 2, FLOOR2_Y - 2, colors.stoneFlat, colors.trim, colors.wood);
    stampStringcourse(sWall, C + 2, D_WALL - 2, PLATE - 4, colors.stoneFlat, colors.trim, colors.wood);

    // Stepped stone piers on Story 1 + exposed heavy timber frame pilasters on Story 2
    for (const pz of sidePierZ) {
      steppedPier(sWall, { center: pz, base: GRADE + 2, spring: FLOOR2_Y - 12, half: 3, stone: colors.stoneFlat, trim: colors.trim });
      sWall(pz - 2, FLOOR2_Y + 3, 0, pz + 2, PLATE - 4, 3, colors.wood);
      // Corbelled timber eave brackets (牛腿挑檐)
      sWall(pz - 2, PLATE - 9, 2, pz + 2, PLATE - 5, 5, colors.woodLight);
      sWall(pz - 2, PLATE - 4, 2, pz + 2, PLATE - 1, 7, colors.wood);
    }

    // Continuous 4-bay Stone-and-Timber Stable Arcade (Story 1) & Hayloft/Quarters Windows (Story 2)
    for (const bz of sideBayZ) {
      // Story 1 deeply recessed arched stable bay
      sWall(bz - 9, FLOOR1_Y + 3, -3, bz + 9, FLOOR2_Y - 14, 1, colors.darkStone);
      archRing(sWall, {
        center: bz,
        spring: FLOOR2_Y - 14,
        radius: 9,
        thickness: 3,
        depth: 5,
        stone: colors.stoneFlat,
        joint: colors.darkStone,
        key: colors.trim,
      });
      stampRecessedWindow(g, face, plane, bz, FLOOR1_Y + 14, 6, 13, colors, paneRecords, true, true);

      // Story 2 timber-framed window with projecting sill & timber lintel
      stampRecessedWindow(g, face, plane, bz, FLOOR2_Y + 9, 6, 15, colors, paneRecords, true, false);
      // Horizontal mid-rail timber beam on Story 2
      sWall(bz - 11, FLOOR2_Y + 18, 1, bz - 8, FLOOR2_Y + 20, 2, colors.wood);
      sWall(bz + 8, FLOOR2_Y + 18, 1, bz + 11, FLOOR2_Y + 20, 2, colors.wood);
    }

    // Side forged-iron eave lanterns
    for (const lz of [67, 98, 129]) {
      sWall(lz - 1, FLOOR2_Y - 9, 2, lz + 1, FLOOR2_Y - 8, 7, colors.iron, 'forged_metal');
      sWall(lz - 1, FLOOR2_Y - 13, 4, lz + 1, FLOOR2_Y - 10, 6, colors.lamp, 'emissive_lamp');
      sWall(lz - 2, FLOOR2_Y - 14, 3, lz + 2, FLOOR2_Y - 14, 7, colors.iron, 'forged_metal');
    }
  }

  // =========================================================================
  // 6. PITCHED COLORED TILE ROOF, DORMERS & CENTRAL EXCHANGE CUPOLA
  // =========================================================================
  buildRoofAndCupola(g, colors, paneRecords);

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
        phase: idx * 0.75,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'stepped_stone_plinth_with_carriage_ramp',
    hitchingPostsGrounded: true,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.475},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.375},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.3716,"y":0,"z":-0.0937},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3716,"y":0,"z":-0.8437},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3716,"y":0,"z":-0.0937},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.3716,"y":0,"z":1.2563},"yaw":3.1416},"contactLocal":{"position":{"x":1.3716,"y":0,"z":0.5063},"yaw":3.1416},"exitLocal":{"position":{"x":1.3716,"y":0,"z":1.2563},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.9797,"y":0.85,"z":-0.1438},"yaw":3.1416},"contactLocal":{"position":{"x":0.9797,"y":0.85,"z":-0.8437},"yaw":3.1416},"exitLocal":{"position":{"x":0.9797,"y":0.85,"z":-0.1438},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.475]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.3716,0,-0.8437],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.3716,0,0.5063]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.9797,0.85,-0.8437]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.8626,12.05,12.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.7797,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.3826,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.7797,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.3826,"z":0,"hx":2.5812,"hz":4.275,"floorY":0,"ceiling":3.1},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.6212,"z":0,"hx":2.3426,"hz":4.275,"floorY":0,"ceiling":3.1},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-2.3826,"z":0,"hx":2.5812,"hz":4.275,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":2.6212,"z":0,"hx":2.3426,"hz":4.275,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.092,0,0],[1.4499,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.092,3.25,0],[1.4499,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.3826,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.6212,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-2.3826,3.25,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[2.6212,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.7797,"z":0,"hx":2.1841,"hz":4.275,"floorY":0,"ceiling":3.1},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.2241,"z":0,"hx":2.7398,"hz":4.275,"floorY":0,"ceiling":3.1},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-2.7797,"z":0,"hx":2.1841,"hz":4.275,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":2.2241,"z":0,"hx":2.7398,"hz":4.275,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.6876,0,0],[0.8542,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.6876,3.25,0],[0.8542,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.7797,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.2241,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-2.7797,3.25,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[2.2241,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
