import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_dragon_magma_forge_shed';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 200;
const H = 172;
const D = 184;

const A = 32;
const B = 168;
const C = 30;
const D_WALL = 154;
const MID_X = 100;
const MID_Z = 92;

const FLOOR_Y = GRADE; // 14
const MID_Y = 54;
const PLATE = 94;

// Semantic materials: ashlar, stone, forged_metal, brass, timber, emissive_lamp
const PALETTE = Object.freeze({
  basaltDeep: paint('ashlar', 0x35373d),
  basaltMid: paint('ashlar', 0x4b4e57),
  basaltLight: paint('ashlar', 0x676b75),
  obsidian: paint('ashlar', 0x201d26),
  obsidianEdge: paint('ashlar', 0x3a3247),
  ironDark: 0x2b2e33,
  ironSteel: paint('metal', 0x5d646e),
  dragonGold: paint('metal', 0xc9963e),
  crimsonMetal: paint('metal', 0x8f2d24),
  crimsonDark: 0x631e18,
  oakCharred: paint('timber', 0x4a3425),
  leatherDark: paint('timber', 0x634029),
  emberLamp: 0xffb347,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_Y,
  grade: GRADE,
  plate: PLATE,
});

const WATER_BASIN = Object.freeze({
  kind: 'dragon_quenching_trough',
  shape: 'rect',
  minX: +((49 - MID_X) * VS).toFixed(4),
  maxX: +((65 - MID_X) * VS).toFixed(4),
  minY: +((FLOOR_Y + 3 - GRADE) * VS).toFixed(4),
  maxY: +((FLOOR_Y + 13 - GRADE) * VS).toFixed(4),
  waterLevelY: +((FLOOR_Y + 11 - GRADE) * VS).toFixed(4),
  minZ: +((117 - MID_Z) * VS).toFixed(4),
  maxZ: +((129 - MID_Z) * VS).toFixed(4),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'dragon_magma_forge_shed',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin: WATER_BASIN,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR_Y) * VS).toFixed(4)]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(28 * VS).toFixed(4),
    heightMeters: +(40 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'front_open_dragon_forging_bay',
      name: '前敞玄武岩锻造工区与淬火槽',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 16 - MID_X) * VS).toFixed(3),
        minZ: +((89 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'rear_ore_ingot_and_tool_store',
      name: '后侧矿锭与锻造工具储藏间',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 16 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((87 - MID_Z) * VS).toFixed(3),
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

function buildIronLatticeWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;

  if (isFrontRear) {
    const zMin = Math.min(plane - 4, plane + outDir * 2);
    const zMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 3, y0 - 3, plane - 1, centerU + halfW + 3, y0 - 1, plane + outDir * 3, PALETTE.basaltLight);
    g.box(centerU - halfW - 3, y1 + 1, plane - 1, centerU + halfW + 3, y1 + 4, plane + outDir * 3, PALETTE.ironDark, 'metal');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, PALETTE.obsidian);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * 2, PALETTE.obsidian);
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, PALETTE.dragonGold, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, PALETTE.dragonGold, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * 0.2,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xd0dce6,
    });
  } else {
    const xMin = Math.min(plane - 4, plane + outDir * 2);
    const xMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 3, centerU - halfW - 3, plane + outDir * 3, y0 - 1, centerU + halfW + 3, PALETTE.basaltLight);
    g.box(plane - 1, y1 + 1, centerU - halfW - 3, plane + outDir * 3, y1 + 4, centerU + halfW + 3, PALETTE.ironDark, 'metal');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * 2, y1, centerU - halfW, PALETTE.obsidian);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 2, PALETTE.obsidian);
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, PALETTE.dragonGold, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, PALETTE.dragonGold, 'metal');
    paneRecords.push({
      x: plane + outDir * 0.2,
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI / 2,
      tint: 0xd0dce6,
    });
  }
}

function buildEmberSconce(g, cx, cy, cz) {
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, PALETTE.ironDark, 'metal');
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, PALETTE.dragonGold, 'metal');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.emberLamp, 'emissive_lamp');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.ironDark, 'metal');
}

function _s2w6BaseBuild(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Grounded Dark-Basalt Heavy Plinth & Entry Steps (100% solid down to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR_Y + 6, D_WALL + 4, PALETTE.basaltDeep);
  for (let sy = 3; sy <= FLOOR_Y + 4; sy += 4) {
    g.box(A - 5, sy, C - 5, B + 5, sy + 1, D_WALL + 5, sy % 8 === 3 ? PALETTE.basaltMid : PALETTE.basaltLight);
  }
  // Wide front basalt entry steps grounded solidly to gy = 0
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR_Y - 4 + s;
    const sz = D_WALL + 5 + (4 - s) * 2;
    g.box(MID_X - 20, 0, sz, MID_X + 20, sy, sz + 1, s % 2 === 0 ? PALETTE.basaltLight : PALETTE.basaltMid);
  }

  // 2. Main 1-Story Basalt Forging Shed Shell (Rear enclosed storage room + Front semi-open iron colonnade)
  g.box(A, FLOOR_Y + 7, C, B, PLATE, C + 5, PALETTE.basaltMid);
  g.box(A, FLOOR_Y + 7, C, A + 5, PLATE, D_WALL, PALETTE.basaltMid);
  g.box(B - 5, FLOOR_Y + 7, C, B, PLATE, D_WALL, PALETTE.basaltMid);
  // Front facade: dwarf stone parapet below + forged-iron upper transom wall above MID_Y + 4
  g.box(A, FLOOR_Y + 7, D_WALL - 5, B, FLOOR_Y + 18, D_WALL, PALETTE.basaltMid);
  g.box(A, MID_Y + 4, D_WALL - 5, B, PLATE, D_WALL, PALETTE.basaltMid);

  // Carve walkable interiors & lay heavy basalt forge floor
  g.clearBox(A + 6, FLOOR_Y + 1, C + 6, B - 6, PLATE - 1, D_WALL - 6);
  g.box(A + 5, FLOOR_Y, C + 5, B - 5, FLOOR_Y, D_WALL - 5, PALETTE.basaltDeep);

  // Interior partition wall separating Front Forging Bay & Rear Ore-Tool Room with wide open archway
  g.box(A + 5, FLOOR_Y + 1, 86, B - 16, PLATE - 2, 89, PALETTE.basaltMid);
  for (let dx = -14; dx <= 14; dx++) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 196 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, 85, MID_X + dx, FLOOR_Y + archH, 90);
  }

  // Projecting obsidian-and-crimson-gold horizontal stringcourses & cornice bands on all 4 facades
  for (const [by, col, mat] of [
    [FLOOR_Y + 10, PALETTE.basaltLight, undefined],
    [MID_Y - 1, PALETTE.obsidian, undefined],
    [MID_Y + 2, PALETTE.dragonGold, 'metal'],
    [PLATE - 4, PALETTE.ironDark, 'metal'],
    [PLATE - 1, PALETTE.crimsonMetal, 'metal'],
  ]) {
    g.box(A - 2, by, C - 2, B + 2, by + 1, C + 1, col, mat);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 1, D_WALL + 2, col, mat);
    g.box(A - 2, by, C - 2, A + 1, by + 1, D_WALL + 2, col, mat);
    g.box(B - 1, by, C - 2, B + 2, by + 1, D_WALL + 2, col, mat);
  }

  // Heavy Dragonkin Stepped Basalt & Forged-Iron Colonnade Piers (100% grounded to gy = 0)
  for (const px of [A + 4, 62, MID_X - 16, MID_X + 16, 138, B - 4]) {
    g.box(px - 3, 0, D_WALL - 3, px + 3, FLOOR_Y + 8, D_WALL + 3, PALETTE.obsidian);
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.ironDark,
      trim: PALETTE.dragonGold,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.basaltDeep,
      trim: PALETTE.dragonGold,
    });
    // Forged-iron dragon-wing eave brackets
    g.box(px - 1, PLATE - 10, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, PALETTE.crimsonMetal, 'metal');
    g.box(px - 1, PLATE - 10, C - 4, px + 1, PLATE - 2, C - 1, PALETTE.crimsonMetal, 'metal');
  }
  for (const pz of [C + 4, 60, MID_Z, 124, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.basaltDeep,
      trim: PALETTE.dragonGold,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.basaltDeep,
      trim: PALETTE.dragonGold,
    });
    g.box(A - 4, PLATE - 10, pz - 1, A - 1, PLATE - 2, pz + 1, PALETTE.crimsonMetal, 'metal');
    g.box(B + 1, PLATE - 10, pz - 1, B + 4, PLATE - 2, pz + 1, PALETTE.crimsonMetal, 'metal');
  }

  // Vertical obsidian relief ribs on Rear, Left, and Right facades
  for (let rx = A + 14; rx <= B - 14; rx += 12) {
    g.box(rx, FLOOR_Y + 12, C - 2, rx + 1, MID_Y - 2, C, PALETTE.obsidianEdge);
  }
  for (let rz = C + 14; rz <= D_WALL - 14; rz += 12) {
    g.box(A - 2, FLOOR_Y + 12, rz, A, MID_Y - 2, rz + 1, PALETTE.obsidianEdge);
    g.box(B, FLOOR_Y + 12, rz, B + 2, MID_Y - 2, rz + 1, PALETTE.obsidianEdge);
  }

  // 3. Front Wide Forging Colonnade Arch Portal + Flanking Semi-Open Iron Bays
  for (let dx = -14; dx <= 14; dx++) {
    const archH = 30 + Math.floor(Math.sqrt(Math.max(0, 196 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, D_WALL - 6, MID_X + dx, FLOOR_Y + archH, D_WALL + 5);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR_Y + 30,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: PALETTE.obsidian,
    joint: PALETTE.basaltLight,
    key: PALETTE.dragonGold,
  });
  // Twin dragon-horn iron cresting above front central portal
  for (let i = 0; i < 8; i++) {
    g.box(MID_X - 5 - i, FLOOR_Y + 46 + Math.floor(i * 0.7), D_WALL + 2, MID_X - 4 - i, FLOOR_Y + 48 + Math.floor(i * 0.7), D_WALL + 4, PALETTE.dragonGold, 'metal');
    g.box(MID_X + 4 + i, FLOOR_Y + 46 + Math.floor(i * 0.7), D_WALL + 2, MID_X + 5 + i, FLOOR_Y + 48 + Math.floor(i * 0.7), D_WALL + 4, PALETTE.dragonGold, 'metal');
  }
  // Flanking semi-open colonnade iron railing bars between dwarf wall and upper transom
  for (const [x0, x1] of [[A + 8, 58], [142, B - 8]]) {
    g.box(x0, FLOOR_Y + 19, D_WALL - 2, x1, FLOOR_Y + 21, D_WALL + 1, PALETTE.ironDark, 'metal');
    for (let bx = x0 + 3; bx <= x1 - 3; bx += 5) {
      g.box(bx, FLOOR_Y + 21, D_WALL - 1, bx, FLOOR_Y + 32, D_WALL, PALETTE.ironSteel, 'metal');
    }
  }

  // Rear Service Door Arch into Ore-Ingot Storage Room
  for (let dx = -9; dx <= 9; dx++) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, C - 5, MID_X + dx, FLOOR_Y + archH, C + 6);
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR_Y + 24,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: PALETTE.obsidian,
    joint: PALETTE.basaltLight,
    key: PALETTE.dragonGold,
  });

  // 4. East-Wall Massive Basalt Smelting Furnace & Tall Hollow Chimney (gy = 0..164, NO flames, NO lava, NO smoke!)
  const chimZ0 = MID_Z - 14;
  const chimZ1 = MID_Z + 14;
  // Grounded basalt furnace body (100% solid to gy = 0)
  g.box(B - 16, 0, chimZ0, B + 9, FLOOR_Y + 34, chimZ1, PALETTE.basaltDeep);
  // Forged-iron & dragon-gold armored furnace hood
  g.box(B - 15, FLOOR_Y + 28, chimZ0 + 1, B + 8, FLOOR_Y + 46, chimZ1 - 1, PALETTE.ironDark, 'metal');
  g.box(B - 16, FLOOR_Y + 28, chimZ0, B + 9, FLOOR_Y + 30, chimZ1, PALETTE.dragonGold, 'metal');
  g.box(B - 12, FLOOR_Y + 47, chimZ0 + 3, B + 8, PLATE + 8, chimZ1 - 3, PALETTE.obsidian);
  // Tall stepped basalt-and-obsidian chimney shaft rising well above roof ridge (y = PLATE + 9..164)
  g.box(B - 7, PLATE + 9, MID_Z - 9, B + 7, 162, MID_Z + 9, PALETTE.basaltMid);
  for (const bandY of [PLATE + 18, PLATE + 34, PLATE + 50, 156, 162]) {
    g.box(B - 8, bandY, MID_Z - 10, B + 8, bandY + 2, MID_Z + 10, PALETTE.crimsonMetal, 'metal');
  }
  // Carve CLEAN EMPTY firebox opening westward + CONTINUOUS HOLLOW FLUE straight to open sky (y = 166)
  g.clearBox(B - 18, FLOOR_Y + 9, MID_Z - 8, B + 2, FLOOR_Y + 26, MID_Z + 8);
  g.clearBox(B - 3, FLOOR_Y + 26, MID_Z - 4, B + 3, 166, MID_Z + 4);
  // Basalt hearth apron shelf
  g.box(B - 20, FLOOR_Y + 1, MID_Z - 11, B - 16, FLOOR_Y + 8, MID_Z + 11, PALETTE.basaltLight);

  // 5. Pass-Through Forged-Iron Real Glass Windows (16 glassPanes >= 14)
  // Front Upper Clerestory Transoms: 4 glassPanes
  for (const wx of [48, 74, 126, 152]) {
    buildIronLatticeWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: MID_Y + 10,
      halfW: 5,
      height: 16,
      paneRecords,
    });
  }
  // Rear Tool-Storage Room: 2 lower + 2 upper (4 glassPanes)
  for (const wx of [54, 146]) {
    buildIronLatticeWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
    buildIronLatticeWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: MID_Y + 10,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }
  // Left Facade: 2 lower + 2 upper (4 glassPanes)
  for (const wz of [56, 128]) {
    buildIronLatticeWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
    buildIronLatticeWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: MID_Y + 10,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }
  // Right Facade (flanking basalt furnace & chimney): 2 lower + 2 upper (4 glassPanes)
  for (const wz of [52, 132]) {
    buildIronLatticeWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR_Y + 16,
      halfW: 6,
      height: 18,
      paneRecords,
    });
    buildIronLatticeWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: MID_Y + 10,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }

  // 6. Obsidian-Spined Forged-Iron Pitched Roof (East-West Ridge)
  const roofStartY = PLATE + 1;
  const roofPeakH = 44;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfD = Math.max(4, Math.floor((D_WALL - C) * 0.5) + 7 - Math.round(dy * 1.4));
    const gy = roofStartY + dy;
    const isIronRib = dy % 5 === 0 || dy >= roofPeakH - 2;
    const col = dy >= roofPeakH - 2 ? PALETTE.obsidian : (isIronRib ? PALETTE.ironDark : PALETTE.ironSteel);
    g.box(A - 6, gy, MID_Z - halfD, B + 6, gy, MID_Z + halfD, col, 'metal');
    if (halfD > 6 && dy < roofPeakH - 3) {
      g.clearBox(A + 4, gy, MID_Z - halfD + 4, B - 4, gy, MID_Z + halfD - 4);
    }
    const gableHalf = Math.max(0, halfD - 5);
    if (gableHalf > 0) {
      g.box(A, gy, MID_Z - gableHalf, A + 4, gy, MID_Z + gableHalf, PALETTE.basaltMid);
      g.box(B - 4, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, PALETTE.basaltMid);
      g.box(A - 2, gy, MID_Z - gableHalf - 2, A, gy, MID_Z - gableHalf, PALETTE.obsidian);
      g.box(A - 2, gy, MID_Z + gableHalf, A, gy, MID_Z + gableHalf + 2, PALETTE.obsidian);
      g.box(B, gy, MID_Z - gableHalf - 2, B + 2, gy, MID_Z - gableHalf, PALETTE.obsidian);
      g.box(B, gy, MID_Z + gableHalf, B + 2, gy, MID_Z + gableHalf + 2, PALETTE.obsidian);
    }
  }
  // Serrated obsidian dragon-spine ridge cresting along roof peak
  const ridgeY = roofStartY + roofPeakH + 1;
  g.box(A - 4, ridgeY, MID_Z - 3, B + 4, ridgeY + 3, MID_Z + 3, PALETTE.obsidian);
  for (let sx = A + 6; sx <= B - 18; sx += 14) {
    g.box(sx, ridgeY + 4, MID_Z - 1, sx + 5, ridgeY + 9, MID_Z + 1, PALETTE.obsidianEdge);
    g.box(sx + 1, ridgeY + 10, MID_Z - 1, sx + 4, ridgeY + 13, MID_Z + 1, PALETTE.dragonGold, 'metal');
  }
  // Re-clear chimney hollow flue cleanly through roof slope to open sky!
  g.clearBox(B - 3, FLOOR_Y + 26, MID_Z - 4, B + 3, 166, MID_Z + 4);

  // 7. Heat-Resistant Leather Forge Curtains & Crimson-Gold Dragonkin Clan Banners (12 clothParts >= 10)
  for (const [cx, cy, cz, cw, ch, tint] of [
    // 4 Front leather forge curtains & flanking crimson-gold dragon clan banners
    [48, MID_Y - 8, D_WALL + 3, 18, 18, 0x5c3c28],
    [152, MID_Y - 8, D_WALL + 3, 18, 18, 0x5c3c28],
    [MID_X - 18, PLATE - 18, D_WALL + 5, 10, 26, 0x9c2c22],
    [MID_X + 18, PLATE - 18, D_WALL + 5, 10, 26, 0x9c2c22],
    // 2 Front upper gold clan pennants
    [62, PLATE - 16, D_WALL + 5, 9, 20, 0xd4a042],
    [138, PLATE - 16, D_WALL + 5, 9, 20, 0xd4a042],
    // 2 Left forge-eave leather windbreaks
    [A - 4, PLATE - 12, 60, 16, 18, 0x5c3c28],
    [A - 4, PLATE - 12, 124, 16, 18, 0x9c2c22],
    // 2 Right eave crimson banners flanking basalt chimney
    [B + 4, PLATE - 14, 52, 12, 22, 0x9c2c22],
    [B + 4, PLATE - 14, 132, 12, 22, 0xd4a042],
    // 2 Rear storage-wing clan banners
    [54, PLATE - 12, C - 4, 14, 18, 0x9c2c22],
    [146, PLATE - 12, C - 4, 14, 18, 0xd4a042],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(cw * VS).toFixed(4),
      h: +(ch * VS).toFixed(4),
      tint,
    });
  }

  // 8. Walkable Interior: Dragon-Scale Anvil, Grounded Dry-Laid Stone Quenching Trough, Bellows, Weapon Rack & Rear Ingot Store
  // Large Dragon-Scale Forged-Iron Anvil on basalt-and-gold pedestal (center of Front Forging Bay)
  g.box(92, FLOOR_Y + 1, 114, 108, FLOOR_Y + 9, 126, PALETTE.basaltLight);
  g.box(94, FLOOR_Y + 10, 116, 106, FLOOR_Y + 13, 124, PALETTE.ironDark, 'metal');
  g.box(95, FLOOR_Y + 14, 117, 105, FLOOR_Y + 17, 123, PALETTE.ironDark, 'metal');
  g.box(90, FLOOR_Y + 18, 116, 110, FLOOR_Y + 21, 124, PALETTE.ironSteel, 'metal');
  g.box(111, FLOOR_Y + 19, 118, 116, FLOOR_Y + 21, 122, PALETTE.dragonGold, 'metal'); // Dragon-horn anvil beak

  // Grounded Dry-Laid Stone Quenching Trough Cavity (100% solid pedestal to gy = 0, ZERO static water voxels, matched to spec.waterBasin)
  g.box(46, 0, 114, 68, FLOOR_Y + 14, 132, PALETTE.basaltMid);
  g.box(46, FLOOR_Y + 13, 114, 68, FLOOR_Y + 14, 132, PALETTE.basaltLight);
  g.clearBox(49, FLOOR_Y + 3, 117, 65, FLOOR_Y + 15, 129);

  // Heavy Hinged Forge Bellows feeding the East-wall Basalt Smelting Furnace
  g.box(122, FLOOR_Y + 1, 106, 144, FLOOR_Y + 9, 124, PALETTE.oakCharred);
  g.box(124, FLOOR_Y + 10, 108, 142, FLOOR_Y + 16, 122, PALETTE.leatherDark);
  g.box(122, FLOOR_Y + 17, 106, 144, FLOOR_Y + 19, 124, PALETTE.ironDark, 'metal');
  g.box(144, FLOOR_Y + 11, 102, B - 15, FLOOR_Y + 13, 114, PALETTE.dragonGold, 'metal');

  // Forged Greatsword & Dragon-Axe Weapon Rack along West wall of Front Bay
  g.box(A + 7, FLOOR_Y + 1, 96, A + 14, FLOOR_Y + 22, 112, PALETTE.ironDark, 'metal');
  for (const wz of [100, 106, 110]) {
    g.box(A + 10, FLOOR_Y + 4, wz, A + 11, FLOOR_Y + 30, wz, PALETTE.ironSteel, 'metal');
    g.box(A + 9, FLOOR_Y + 10, wz - 1, A + 12, FLOOR_Y + 12, wz + 1, PALETTE.dragonGold, 'metal');
  }

  // Rear Ore-Ingot & Tool Storage Room: Stacked Iron/Gold Ingot Pallets & Tool Bench
  for (const ix of [50, 70, 126]) {
    g.box(ix - 6, FLOOR_Y + 1, C + 10, ix + 6, FLOOR_Y + 8, C + 24, PALETTE.oakCharred);
    g.box(ix - 5, FLOOR_Y + 9, C + 12, ix + 5, FLOOR_Y + 13, C + 22, ix === 126 ? PALETTE.dragonGold : PALETTE.ironSteel, 'metal');
  }
  g.box(A + 8, FLOOR_Y + 1, 56, A + 24, FLOOR_Y + 11, 78, PALETTE.oakCharred);
  g.box(A + 9, FLOOR_Y + 12, 58, A + 23, FLOOR_Y + 14, 76, PALETTE.ironSteel, 'metal');

  // Warm Ember Wall Sconces & Hanging Forge Lamps (emissive_lamp)
  for (const [lx, lz] of [
    [66, 62],
    [130, 62],
    [66, 118],
    [130, 118],
  ]) {
    buildEmberSconce(g, lx, PLATE - 15, lz);
  }
  buildEmberSconce(g, MID_X - 18, FLOOR_Y + 34, D_WALL + 4);
  buildEmberSconce(g, MID_X + 18, FLOOR_Y + 34, D_WALL + 4);

  // Align glass panes & cloth parts to exact occupied mesh center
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
    : clothRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.05,
        phase: idx * 0.6,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
    waterBasin: WATER_BASIN,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'dragonkin_basalt_plinth_and_magma_furnace_base',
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.3125},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.4125},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.3125},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.9975,"y":0,"z":0.0656},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9975,"y":0,"z":-0.6844},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9975,"y":0,"z":0.0656},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9975,"y":0,"z":-0.1212},"yaw":3.1416},"contactLocal":{"position":{"x":0.9975,"y":0,"z":-0.8212},"yaw":3.1416},"exitLocal":{"position":{"x":0.9975,"y":0,"z":-0.1212},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.2125},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.3625},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.2125},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.4125]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.9975,0,-0.6844],"domain":"smithing"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9975,0,-0.8212],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.3625]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.3,11.1125,9.925],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.0216,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-1.7328,"z":0,"hx":1.8772,"hz":3.4675,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":1.9172,"z":0,"hx":1.6928,"hz":3.4675,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-0.7942,0,0],[1.0708,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-1.7328,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[1.9172,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.0216,"z":0,"hx":1.5884,"hz":3.4675,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":1.6284,"z":0,"hx":1.9816,"hz":3.4675,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.2274,0,0],[0.6376,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.0216,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[1.6284,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c6_homeland_dragon_magma_forge_shed_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c6_homeland_dragon_magma_forge_shed_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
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
