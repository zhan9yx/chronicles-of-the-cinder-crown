// Abyssal Echo Pipe-Organ Chapel (c9_dws_enc_abyss_echo_organ_chapel)
// Phase 4 Part A rebuilt 2-story Gothic dark-ashlar chapel: grand pointed-arch rose-window
// portal flanked by twin bell-tower spires, dense stepped flying buttresses & tall lancet
// windows, towering 2-story bronze/gilded pipe-organ array at the rear apse, walkable 2F
// choir gallery mezzanine & bellows console connected via an even-aligned 29-tread stone
// staircase in both LOD0 and LOD1, 16 deep-purple gold-trimmed acoustic tapestries/banners,
// 29 real glass windows, timber-anchored bronze chandeliers & organ candelabra lamps.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_abyss_echo_organ_chapel';
export const id = entryId;

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 180;
const DIM_Y = 236;
const DIM_Z = 216;

const A = 28;
const B = 152;
const C = 24;
const D_WALL = 188;
const MID_X = Math.floor((A + B) * 0.5); // 90
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 106

const FLOOR1_Y = GRADE; // 14 (0.0m walkable top)
const TREADS = 29;
const STAIR_RISE = 2;
const STAIR_RUN = 3;
const STAIR_WIDTH = 16;
const FLOOR2_Y = FLOOR1_Y + TREADS * STAIR_RISE; // 72 (+3.625m walkable top)
const PLATE = 124; // +6.875m nave roof cornice plate
const RIDGE = 176; // +10.125m steep Gothic pitched roof ridge
const TOWER_TOP = 180; // +10.375m twin bell-tower belfry eaves
const SPIRE_TOP = 224; // +13.125m twin gothic spire tips

// Semantic material palette aligned with docs/architecture_research/semantic_material_table.json (1-voxel paint() sampling)
const PALETTE = Object.freeze({
  basaltDark: paint('ashlar', 0x2b2d34), // stone_basalt_abyssal
  basaltMid: paint('ashlar', 0x42454f), // stone_basalt_nave
  basaltLight: paint('ashlar', 0x626672), // stone_basalt_buttress
  stoneTrim: paint('ashlar', 0x8a8d96), // stone_gothic_trim
  stoneJoint: paint('ashlar', 0x23252b), // stone_mortar_joint
  slateDark: paint('tile', 0x2a313c), // roof_slate_dark
  slateMid: paint('tile', 0x3c4654), // roof_slate_mid
  oakDark: paint('timber', 0x3b291f), // wood_organ_oak_dark
  oakMid: paint('timber', 0x573d2d), // wood_pew_oak_mid
  oakWarm: paint('timber', 0x73523b), // wood_oak_warm
  purpleRoyal: paint('silk', 0x522857), // fabric_tapestry_purple
  crimsonAisle: paint('silk', 0x73272c), // fabric_carpet_crimson
  bronzeDark: paint('metal', 0x614b2b), // metal_bronze_dark
  bronzeMid: paint('metal', 0x94733d), // metal_bronze_organ
  goldPipe: paint('metal', 0xd1ab54), // metal_gold_pipe
  copperSpire: paint('metal', 0x456e65), // metal_copper_spire
  lanternGlow: 0xffd782, // emissive_lamp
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

export const spec = Object.freeze({
  id: entryId,
  shortName: 'abyss_echo_organ_chapel',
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
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
    +((PLATE - FLOOR2_Y) * VS).toFixed(3),
  ]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(3),
    widthMeters: +(26 * VS).toFixed(3),
    heightMeters: +(44 * VS).toFixed(3),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'abyss_organ_nave',
      name: 'Abyssal Echo Chapel Nave and Organ Sanctuary',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'choir_gallery_mezzanine',
      name: 'Choir Gallery Mezzanine and Organ Bellows Loft',
      story: 2,
      floorY: +((FLOOR2_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 24 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) {
    h.groundOffsetY = 0;
    return h;
  }
  const shiftedBounds = new Set();
  const shiftBox = (box) => {
    if (!box?.min || !box?.max || shiftedBounds.has(box)) return;
    shiftedBounds.add(box);
    box.min.y = +(box.min.y + dy).toFixed(5);
    box.max.y = +(box.max.y + dy).toFixed(5);
  };
  for (const buf of h.object3D?.buffers ?? []) {
    const pos = buf.positions;
    if (pos) {
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += dy;
      }
    }
    shiftBox(buf.bounds);
  }
  shiftBox(h.object3D?.bounds);
  shiftBox(h.bounds);
  h.groundOffsetY = 0;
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
  return { cx: (minX + maxX + 1) * 0.5, cz: (minZ + maxZ + 1) * 0.5 };
}

function buildBronzeChandelier(g, x, y, z, anchorY) {
  // Solid roof tie-beam spanning wall-to-wall at anchorY so chandelier is 100% structurally anchored
  g.box(A + 4, anchorY, z - 1, B - 4, anchorY + 2, z + 1, PALETTE.oakDark);
  // Central chain + cross-spokes connecting central shaft to outer ring
  g.box(x, y + 1, z, x, anchorY, z, PALETTE.bronzeDark, 'metal');
  g.box(x - 6, y + 1, z, x + 6, y + 1, z, PALETTE.bronzeDark, 'metal');
  g.box(x, y + 1, z - 6, x, y + 1, z + 6, PALETTE.bronzeDark, 'metal');
  // Outer bronze ring
  g.box(x - 6, y, z - 6, x + 6, y + 2, z - 5, PALETTE.bronzeMid, 'metal');
  g.box(x - 6, y, z + 5, x + 6, y + 2, z + 6, PALETTE.bronzeMid, 'metal');
  g.box(x - 6, y, z - 6, x - 5, y + 2, z + 6, PALETTE.bronzeMid, 'metal');
  g.box(x + 5, y, z - 6, x + 6, y + 2, z + 6, PALETTE.bronzeMid, 'metal');
  for (const [dx, dz] of [
    [-5, 0],
    [5, 0],
    [0, -5],
    [0, 5],
  ]) {
    g.box(x + dx - 1, y + 3, z + dz - 1, x + dx + 1, y + 5, z + dz + 1, PALETTE.lanternGlow, 'emissive_lamp');
  }
}

function buildCandelabraLamp(g, x, baseY, z, shaftH = 16) {
  g.box(x - 2, baseY, z - 2, x + 2, baseY + 2, z + 2, PALETTE.bronzeDark, 'metal');
  g.box(x, baseY + 3, z, x, baseY + shaftH, z, PALETTE.bronzeMid, 'metal');
  g.box(x - 2, baseY + shaftH + 1, z - 2, x + 2, baseY + shaftH + 2, z + 2, PALETTE.goldPipe, 'metal');
  g.box(x - 1, baseY + shaftH + 3, z - 1, x + 1, baseY + shaftH + 6, z + 1, PALETTE.lanternGlow, 'emissive_lamp');
}

function buildGothicLancetWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords, tint = 0xcfdce8 }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), PALETTE.stoneTrim);
    g.box(centerU - halfW - 2, y1 + 1, plane - 2, centerU + halfW + 2, y1 + 3, plane + outDir * (proj + 1), PALETTE.stoneTrim);
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, PALETTE.basaltLight);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, PALETTE.basaltLight);
    g.box(centerU, y0, plane, centerU, y1, plane + outDir * (proj - 1), PALETTE.bronzeDark, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir * (proj - 1), PALETTE.bronzeDark, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj - 1),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      yaw: 0,
      tint,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, PALETTE.stoneTrim);
    g.box(plane - 2, y1 + 1, centerU - halfW - 2, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 2, PALETTE.stoneTrim);
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, PALETTE.basaltLight);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, PALETTE.basaltLight);
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1, centerU, PALETTE.bronzeDark, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir * (proj - 1), midY, centerU + halfW, PALETTE.bronzeDark, 'metal');
    paneRecords.push({
      x: plane + outDir * (proj - 1),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      yaw: Math.PI * 0.5,
      tint,
    });
  }
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const resolvedId = isObj ? (idOrCtx.id || entryId) : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Abyssal Basalt Chapel Plinth & Ceremonial Front Approach Steps (100% grounded to gy = 0)
  g.box(A - 10, 0, C - 8, B + 10, 6, D_WALL + 8, PALETTE.basaltDark);
  g.box(A - 7, 7, C - 6, B + 7, GRADE - 2, D_WALL + 6, PALETTE.basaltMid);
  g.box(A - 5, GRADE - 1, C - 4, B + 5, GRADE, D_WALL + 4, PALETTE.stoneTrim);

  for (let s = 0; s < 4; s++) {
    const sy = GRADE - 1 - s * 2;
    const hw = 22 + s * 2;
    const z0 = D_WALL + 5 + s * 3;
    g.box(MID_X - hw, 0, z0, MID_X + hw, sy, z0 + 2, s % 2 === 0 ? PALETTE.stoneTrim : PALETTE.basaltLight);
  }

  // 2. Main 2-Story Dark Ashlar Gothic Chapel Walls (FLOOR1_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 5, PALETTE.basaltMid);
  g.box(A, FLOOR1_Y + 1, D_WALL - 5, B, PLATE, D_WALL, PALETTE.basaltMid);
  g.box(A, FLOOR1_Y + 1, C, A + 5, PLATE, D_WALL, PALETTE.basaltMid);
  g.box(B - 5, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.basaltMid);

  // Interior polished basalt nave floor with crimson sacred aisle carpet
  g.box(A + 5, FLOOR1_Y - 1, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, PALETTE.basaltDark);
  g.box(MID_X - 10, FLOOR1_Y, C + 20, MID_X + 10, FLOOR1_Y, D_WALL - 4, PALETTE.crimsonAisle);

  // Bold horizontal stone string-courses & cornice bands on all 4 facades
  for (const [by, col, proj] of [
    [FLOOR1_Y + 8, PALETTE.stoneTrim, 3],
    [FLOOR2_Y - 2, PALETTE.stoneTrim, 4],
    [PLATE - 4, PALETTE.stoneTrim, 5],
  ]) {
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, col);
    g.box(A - proj, by, D_WALL - 1, B + proj, by + 2, D_WALL + proj, col);
    g.box(A - proj, by, C - proj, A + 1, by + 2, D_WALL + proj, col);
    g.box(B - 1, by, C - proj, B + proj, by + 2, D_WALL + proj, col);
  }

  // 3. Dense Stepped Flying Buttresses Along Left, Right & Rear Apse (grounded to gy = 0)
  const sidePierZs = [C + 4, 58, 92, 126, 158, D_WALL - 4];
  const sideBayZs = [42, 75, 109, 142];

  for (const pz of sidePierZs) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 3, half: 3, stone: PALETTE.basaltDark, trim: PALETTE.stoneTrim });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 3, half: 3, stone: PALETTE.basaltDark, trim: PALETTE.stoneTrim });
    g.box(A - 14, 0, pz - 3, A - 8, FLOOR2_Y + 12, pz + 3, PALETTE.basaltDark);
    g.box(A - 13, FLOOR2_Y + 13, pz - 2, A - 9, PLATE - 6, pz + 2, PALETTE.basaltLight);
    g.box(A - 12, PLATE - 5, pz - 1, A - 10, PLATE + 4, pz + 1, PALETTE.stoneTrim);
    for (let dx = 0; dx <= 8; dx++) {
      const fy = FLOOR2_Y + 16 + Math.round(dx * 1.4);
      g.box(A - 9 + dx, fy, pz - 1, A - 8 + dx, fy + 3, pz + 1, PALETTE.stoneTrim);
    }

    g.box(B + 8, 0, pz - 3, B + 14, FLOOR2_Y + 12, pz + 3, PALETTE.basaltDark);
    g.box(B + 9, FLOOR2_Y + 13, pz - 2, B + 13, PLATE - 6, pz + 2, PALETTE.basaltLight);
    g.box(B + 10, PLATE - 5, pz - 1, B + 12, PLATE + 4, pz + 1, PALETTE.stoneTrim);
    for (let dx = 0; dx <= 8; dx++) {
      const fy = FLOOR2_Y + 16 + Math.round(dx * 1.4);
      g.box(B + 8 - dx, fy, pz - 1, B + 9 - dx, fy + 3, pz + 1, PALETTE.stoneTrim);
    }
  }

  for (const px of [A + 4, A + 34, MID_X - 18, MID_X + 18, B - 34, B - 4]) {
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 3, half: 3, stone: PALETTE.basaltDark, trim: PALETTE.stoneTrim });
    g.box(px - 2, 0, C - 8, px + 2, FLOOR2_Y + 10, C - 2, PALETTE.basaltDark);
    g.box(px - 1, FLOOR2_Y + 11, C - 6, px + 1, PLATE - 2, C - 1, PALETTE.stoneTrim);
  }

  // 4. Twin Front Gothic Bell Towers & Pointed Spires Flanking Rose-Window Portal
  const tw = 26;
  for (const [tx0, tx1] of [
    [A - 2, A + tw],
    [B - tw, B + 2],
  ]) {
    const tcx = Math.floor((tx0 + tx1) * 0.5);
    g.box(tx0, 0, D_WALL - 24, tx1, GRADE, D_WALL + 4, PALETTE.basaltDark);
    g.box(tx0, PLATE, D_WALL - 24, tx1, TOWER_TOP, D_WALL - 20, PALETTE.basaltMid);
    g.box(tx0, PLATE, D_WALL, tx1, TOWER_TOP, D_WALL + 4, PALETTE.basaltMid);
    g.box(tx0, PLATE, D_WALL - 24, tx0 + 4, TOWER_TOP, D_WALL + 4, PALETTE.basaltMid);
    g.box(tx1 - 4, PLATE, D_WALL - 24, tx1, TOWER_TOP, D_WALL + 4, PALETTE.basaltMid);
    g.box(tx0 - 2, TOWER_TOP - 3, D_WALL - 26, tx1 + 2, TOWER_TOP, D_WALL + 6, PALETTE.stoneTrim);
    for (const [px, pz] of [
      [tx0, D_WALL - 24],
      [tx1, D_WALL - 24],
      [tx0, D_WALL + 4],
      [tx1, D_WALL + 4],
    ]) {
      g.box(px - 2, TOWER_TOP + 1, pz - 2, px + 2, TOWER_TOP + 10, pz + 2, PALETTE.stoneTrim);
    }
    const spireSteps = SPIRE_TOP - TOWER_TOP;
    const tcz = D_WALL - 10;
    for (let dy = 0; dy <= spireSteps; dy++) {
      const y = TOWER_TOP + dy;
      const half = Math.max(1, Math.round(14 * (1 - dy / spireSteps)));
      const mat = dy % 3 === 0 ? PALETTE.copperSpire : PALETTE.slateDark;
      g.box(tcx - half, y, tcz - half, tcx + half, y, tcz + half, mat, dy % 3 === 0 ? 'metal' : undefined);
    }
    g.box(tcx, SPIRE_TOP + 1, tcz, tcx, SPIRE_TOP + 6, tcz, PALETTE.goldPipe, 'metal');

    buildGothicLancetWindow(g, { face: 'front', plane: D_WALL + 4, centerU: tcx, y0: PLATE + 14, halfW: 5, height: 26, paneRecords, tint: 0xd4c8e8 });
    buildGothicLancetWindow(g, {
      face: tx0 < MID_X ? 'left' : 'right',
      plane: tx0 < MID_X ? tx0 : tx1,
      centerU: D_WALL - 10,
      y0: PLATE + 14,
      halfW: 5,
      height: 26,
      paneRecords,
      tint: 0xd4c8e8,
    });
  }

  // Front monumental pointed-arch open walkable portal + flanking piers
  for (const px of [A + 4, MID_X - 20, MID_X + 20, B - 4]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 3, half: 3, stone: PALETTE.basaltDark, trim: PALETTE.stoneTrim });
  }
  for (let dx = -13; dx <= 13; dx++) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 169 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 7, MID_X + dx, FLOOR1_Y + archH, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 28,
    radius: 13,
    thickness: 4,
    depth: 4,
    stone: PALETTE.stoneTrim,
    joint: PALETTE.stoneJoint,
    key: PALETTE.goldPipe,
  });

  // Grand Front Gothic Rose Window above the portal
  const roseY = FLOOR2_Y + 24;
  const roseR = 12;
  for (let dx = -roseR; dx <= roseR; dx++) {
    for (let dy = -roseR; dy <= roseR; dy++) {
      if (dx * dx + dy * dy <= roseR * roseR) {
        g.clearBox(MID_X + dx, roseY + dy, D_WALL - 6, MID_X + dx, roseY + dy, D_WALL + 3);
      }
    }
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: roseY,
    radius: roseR,
    thickness: 3,
    depth: 3,
    stone: PALETTE.stoneTrim,
    joint: PALETTE.stoneJoint,
    key: PALETTE.goldPipe,
  });
  g.box(MID_X, roseY - roseR, D_WALL, MID_X, roseY + roseR, D_WALL + 2, PALETTE.bronzeMid, 'metal');
  g.box(MID_X - roseR, roseY, D_WALL, MID_X + roseR, roseY, D_WALL + 2, PALETTE.bronzeMid, 'metal');
  g.box(MID_X - 3, roseY - 3, D_WALL, MID_X + 3, roseY + 3, D_WALL + 2, PALETTE.goldPipe, 'metal');
  paneRecords.push({
    x: MID_X,
    y: roseY,
    z: D_WALL + 1.1,
    w: +((roseR * 2 - 2) * VS).toFixed(4),
    h: +((roseR * 2 - 2) * VS).toFixed(4),
    yaw: 0,
    tint: 0xc9b4e3,
  });

  // 5. Steep Gothic Pitched Slate-Tile Nave Roof (PLATE .. RIDGE)
  const halfSpan = Math.floor((B - A) * 0.5) + 4;
  const roofSteps = RIDGE - PLATE;
  for (let dy = 0; dy <= roofSteps; dy++) {
    const y = PLATE + dy;
    const inset = Math.round((dy / roofSteps) * halfSpan);
    const xL = A - 4 + inset;
    const xR = B + 4 - inset;
    if (xL > xR) break;

    const tileMat = dy % 2 === 0 ? PALETTE.slateDark : PALETTE.slateMid;
    g.box(xL, y, C - 4, Math.min(xL + 4, xR), y, D_WALL + 4, tileMat);
    g.box(Math.max(xR - 4, xL), y, C - 4, xR, y, D_WALL + 4, tileMat);

    if (xL + 4 <= xR - 4) {
      g.box(xL + 4, y, C, xR - 4, y, C + 4, PALETTE.basaltMid);
      g.box(xL + 4, y, D_WALL - 4, xR - 4, y, D_WALL, PALETTE.basaltMid);
      if (dy % 12 === 0) {
        g.box(xL + 3, y, C - 2, xR - 3, y + 1, C, PALETTE.stoneTrim);
        g.box(xL + 3, y, D_WALL, xR - 3, y + 1, D_WALL + 2, PALETTE.stoneTrim);
      }
    }
  }
  g.box(MID_X - 2, RIDGE, C - 4, MID_X + 2, RIDGE + 3, D_WALL + 4, PALETTE.bronzeDark, 'metal');
  for (const fz of [C + 6, 75, 109, 142, D_WALL - 6]) {
    g.box(MID_X, RIDGE + 4, fz, MID_X, RIDGE + 10, fz, PALETTE.goldPipe, 'metal');
  }

  // 6. Gothic Lancet Pass-Through Real Glass Windows Across All 4 Facades (29 total)
  for (const cz of sideBayZs) {
    buildGothicLancetWindow(g, { face: 'left', plane: A, centerU: cz, y0: FLOOR1_Y + 16, halfW: 5, height: 34, paneRecords, tint: 0xcfdce8 });
    buildGothicLancetWindow(g, { face: 'left', plane: A, centerU: cz, y0: FLOOR2_Y + 10, halfW: 5, height: 30, paneRecords, tint: 0xc9b4e3 });
    buildGothicLancetWindow(g, { face: 'right', plane: B, centerU: cz, y0: FLOOR1_Y + 16, halfW: 5, height: 34, paneRecords, tint: 0xcfdce8 });
    buildGothicLancetWindow(g, { face: 'right', plane: B, centerU: cz, y0: FLOOR2_Y + 10, halfW: 5, height: 30, paneRecords, tint: 0xc9b4e3 });
  }
  for (const rx of [A + 18, MID_X, B - 18]) {
    buildGothicLancetWindow(g, { face: 'rear', plane: C, centerU: rx, y0: FLOOR1_Y + 16, halfW: 5, height: 32, paneRecords, tint: 0xc9b4e3 });
    buildGothicLancetWindow(g, { face: 'rear', plane: C, centerU: rx, y0: FLOOR2_Y + 10, halfW: 5, height: 30, paneRecords, tint: 0xcfdce8 });
  }
  for (const fx of [A + 12, B - 12]) {
    buildGothicLancetWindow(g, { face: 'front', plane: D_WALL, centerU: fx, y0: FLOOR1_Y + 18, halfW: 5, height: 30, paneRecords, tint: 0xc9b4e3 });
  }

  // 7. Hanging Deep-Purple & Gold Acoustic Tapestries & Sacred Choir Banners (16 clothParts)
  for (const [cx, cy, cz, clothW, clothH, tint, yaw] of [
    [A + 12, PLATE - 18, D_WALL + 5, 10, 38, 0x522857, 0],
    [MID_X - 20, PLATE - 18, D_WALL + 5, 9, 36, 0xd1ab54, 0],
    [MID_X + 20, PLATE - 18, D_WALL + 5, 9, 36, 0xd1ab54, 0],
    [B - 12, PLATE - 18, D_WALL + 5, 10, 38, 0x522857, 0],
    [A - 6, PLATE - 16, 58, 9, 30, 0x522857, Math.PI * 0.5],
    [A - 6, PLATE - 16, 126, 9, 30, 0xd1ab54, Math.PI * 0.5],
    [B + 6, PLATE - 16, 58, 9, 30, 0x522857, Math.PI * 0.5],
    [B + 6, PLATE - 16, 126, 9, 30, 0xd1ab54, Math.PI * 0.5],
    [A + 34, PLATE - 16, C - 6, 9, 32, 0x522857, Math.PI],
    [B - 34, PLATE - 16, C - 6, 9, 32, 0x522857, Math.PI],
    [A + 10, PLATE - 18, 58, 11, 42, 0x522857, Math.PI * 0.5],
    [A + 10, PLATE - 18, 109, 11, 42, 0xd1ab54, Math.PI * 0.5],
    [A + 10, PLATE - 18, 150, 11, 42, 0x522857, Math.PI * 0.5],
    [B - 10, PLATE - 18, 58, 11, 42, 0x522857, Math.PI * 0.5],
    [B - 10, PLATE - 18, 109, 11, 42, 0xd1ab54, Math.PI * 0.5],
    [B - 10, PLATE - 18, 150, 11, 42, 0x522857, Math.PI * 0.5],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(clothW * VS).toFixed(4),
      h: +(clothH * VS).toFixed(4),
      yaw,
      tint,
    });
  }

  // 8. True 2-Story Walkable Interior: Giant Rear Pipe Organ, 1F Nave Pews, Staircase & 2F Choir Mezzanine
  g.box(MID_X - 38, FLOOR1_Y + 1, C + 6, MID_X + 38, FLOOR1_Y + 26, C + 18, PALETTE.oakDark);
  g.box(MID_X - 36, FLOOR1_Y + 27, C + 7, MID_X + 36, FLOOR1_Y + 30, C + 19, PALETTE.bronzeMid, 'metal');
  for (let i = -7; i <= 7; i++) {
    const px = MID_X + i * 5;
    const pipeH = 88 - Math.abs(i) * 6;
    const pipeMat = i % 2 === 0 ? PALETTE.goldPipe : PALETTE.bronzeMid;
    g.box(px - 1, FLOOR1_Y + 31, C + 9, px + 1, FLOOR1_Y + 31 + pipeH, C + 13, pipeMat, 'metal');
  }
  g.box(MID_X - 14, FLOOR1_Y + 1, C + 20, MID_X + 14, FLOOR1_Y + 12, C + 28, PALETTE.oakDark);
  g.box(MID_X - 12, FLOOR1_Y + 13, C + 21, MID_X + 12, FLOOR1_Y + 15, C + 27, PALETTE.stoneTrim);
  g.box(MID_X - 10, FLOOR1_Y + 1, C + 32, MID_X + 10, FLOOR1_Y + 7, C + 36, PALETTE.oakMid);
  buildCandelabraLamp(g, MID_X - 18, FLOOR1_Y + 1, C + 24, 16);
  buildCandelabraLamp(g, MID_X + 18, FLOOR1_Y + 1, C + 24, 16);

  // Story 1: Dark-oak chapel pews lining both sides of the crimson central aisle (clear of West stairwell x=34..51)
  if (!isLod1) {
    for (const pz of [74, 96, 118, 140]) {
      g.box(54, FLOOR1_Y + 1, pz, MID_X - 14, FLOOR1_Y + 8, pz + 6, PALETTE.oakDark);
      g.box(54, FLOOR1_Y + 9, pz, MID_X - 14, FLOOR1_Y + 13, pz + 2, PALETTE.oakMid);
      g.box(MID_X + 14, FLOOR1_Y + 1, pz, B - 14, FLOOR1_Y + 8, pz + 6, PALETTE.oakDark);
      g.box(MID_X + 14, FLOOR1_Y + 9, pz, B - 14, FLOOR1_Y + 13, pz + 2, PALETTE.oakMid);
    }
  }

  // Story 2: U-Shaped Walkable Choir Gallery Mezzanine & Organ Bellows Consoles (y = FLOOR2_Y = 72)
  const stairX = A + 6; // 34
  const stairX1 = stairX + STAIR_WIDTH - 1; // 49
  const stairStartZ = 72;
  const stairEndZ = stairStartZ + TREADS * STAIR_RUN - 1; // 158

  // Front rose-window loft bridge (z = 159..183) + East gallery + West gallery (east of stairwell x = 50..68)
  g.box(A + 5, FLOOR2_Y - 2, stairEndZ + 1, B - 5, FLOOR2_Y, D_WALL - 5, PALETTE.oakDark);
  g.box(B - 28, FLOOR2_Y - 2, C + 32, B - 5, FLOOR2_Y, D_WALL - 5, PALETTE.oakDark);
  g.box(stairX1 + 1, FLOOR2_Y - 2, C + 32, stairX1 + 19, FLOOR2_Y, stairEndZ + 1, PALETTE.oakDark);

  // Carved stone choir gallery railings overlooking the central nave & stairwell
  g.box(stairX1 + 18, FLOOR2_Y + 1, C + 32, stairX1 + 19, FLOOR2_Y + 11, stairEndZ + 1, PALETTE.stoneTrim);
  g.box(stairX1 + 1, FLOOR2_Y + 1, stairStartZ, stairX1 + 2, FLOOR2_Y + 11, stairEndZ, PALETTE.stoneTrim);
  g.box(B - 28, FLOOR2_Y + 1, C + 32, B - 27, FLOOR2_Y + 11, stairEndZ + 1, PALETTE.stoneTrim);
  g.box(stairX1 + 18, FLOOR2_Y + 1, stairEndZ + 1, B - 28, FLOOR2_Y + 11, stairEndZ + 2, PALETTE.stoneTrim);

  // Twin wooden organ bellows & wind-chest control consoles on the 2F side choir galleries
  g.box(stairX1 + 4, FLOOR2_Y + 1, C + 36, stairX1 + 15, FLOOR2_Y + 14, C + 54, PALETTE.oakMid);
  g.box(stairX1 + 5, FLOOR2_Y + 15, C + 39, stairX1 + 14, FLOOR2_Y + 18, C + 51, PALETTE.bronzeMid, 'metal');
  g.box(B - 22, FLOOR2_Y + 1, C + 36, B - 8, FLOOR2_Y + 14, C + 54, PALETTE.oakMid);
  g.box(B - 20, FLOOR2_Y + 15, C + 39, B - 10, FLOOR2_Y + 18, C + 51, PALETTE.bronzeMid, 'metal');

  // Even-aligned 29-tread solid basalt staircase ascending South along West wall (z = 72..158, y = 16..72)
  // Connects 1F nave (y = 14) directly to 2F Front Choir Bridge (z = 159..183, y = 72) in both LOD0 and LOD1
  for (let step = 0; step < TREADS; step++) {
    const ty = FLOOR1_Y + (step + 1) * STAIR_RISE;
    const tz0 = stairStartZ + step * STAIR_RUN;
    const tz1 = tz0 + STAIR_RUN - 1;
    g.box(stairX, FLOOR1_Y + 1, tz0, stairX1, ty, tz1, PALETTE.basaltLight);
    if (!isLod1) {
      g.box(stairX, ty, tz0, stairX1, ty, tz0, PALETTE.stoneTrim);
    }
    // Clear full vertical headroom (>= 48 voxels at top tread) above every tread in BOTH LOD0 and LOD1
    g.clearBox(stairX, ty + 1, tz0, stairX1, PLATE - 4, tz1);
  }
  // Clear 1F north approach (z = 56..71) and 2F south exit landing (z = 159..178) in BOTH LOD0 and LOD1
  g.clearBox(stairX, FLOOR1_Y + 1, C + 32, stairX1, FLOOR2_Y - 3, stairStartZ - 1);
  g.clearBox(stairX, FLOOR2_Y + 1, stairEndZ + 1, stairX1, PLATE - 4, D_WALL - 8);

  // 9. Timber-Anchored Bronze Chandeliers & Exterior Portal Candelabra Lamps
  buildBronzeChandelier(g, MID_X, PLATE - 18, 66, PLATE - 2);
  buildBronzeChandelier(g, MID_X, PLATE - 18, 108, PLATE - 2);
  buildBronzeChandelier(g, MID_X, PLATE - 18, 148, PLATE - 2);
  buildCandelabraLamp(g, MID_X - 18, FLOOR1_Y + 1, D_WALL + 4, 20);
  buildCandelabraLamp(g, MID_X + 18, FLOOR1_Y + 1, D_WALL + 4, 20);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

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
        rotation: [0, p.yaw || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        rotation: [0, b.yaw || 0, 0],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.048,
        phase: +(idx * 0.47).toFixed(2),
      }));

  const shellSpec = Object.freeze({
    id: resolvedId,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'abyssal_basalt_gothic_chapel_plinth_and_flying_buttress_footings',
  });

  const handle = finish(resolvedId, g, { ...ctx, lodLevel, lodStep: isLod1 ? 2 : 1 }, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = [];

  return shiftHandleY(handle, MIN_Y);
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.625,13.5,11.875],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.85,"hz":4.75,"floorY":0,"ceiling":11.475}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.6563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.7563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.6563},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0041,"y":0,"z":-0.1359},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0041,"y":0,"z":-0.8859},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0041,"y":0,"z":-0.1359},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0041,"y":0,"z":1.2816},"yaw":3.1416},"contactLocal":{"position":{"x":1.0041,"y":0,"z":0.5316},"yaw":3.1416},"exitLocal":{"position":{"x":1.0041,"y":0,"z":1.2816},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.7172,"y":0.85,"z":-0.1859},"yaw":3.1416},"contactLocal":{"position":{"x":0.7172,"y":0.85,"z":-0.8859},"yaw":3.1416},"exitLocal":{"position":{"x":0.7172,"y":0.85,"z":-0.1859},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":5.5563},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":4.7063},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":5.5563},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.7563]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0041,0,-0.8859],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0041,0,0.5316]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.7172,0.85,-0.8859]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,4.7063]}]});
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
