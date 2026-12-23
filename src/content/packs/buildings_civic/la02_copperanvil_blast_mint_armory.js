/**
 * @file src/content/packs/buildings_civic/la02_copperanvil_blast_mint_armory.js
 * Session 4 LA02 Batch B - Copperanvil Blast Mint Armory (`c1_civic_copperanvil_blast_mint_armory`).
 *
 * V3 Mastercraft 2-story Dwarven-industrial civic landmark (`VS = 1/16m`, `GRADE = 14`, `minY = -0.875m`):
 * - West Furnace Yard: twin stepped heavy-stone blast furnaces and smelting chimneys with riveted bronze hoops,
 *   blast-air pipes, iron inspection ladders, and true hollow flues carved continuously from hearth to chimney top
 *   (zero baked static flame or smoke voxels).
 * - Main 2-Story Mint & Armory Hall: walkable 2 stories (1F Blast Smelting & Coin-Stamping Hall,
 *   2F Armory Assay Vault & Minting Gallery) with internal staircase, heavy stone piers, through-wall `glassPanes >= 14`,
 *   mint heraldic `clothParts >= 2`, `emissive_lamp` lanterns, and high-relief facades on all 4 sides.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  strand,
  lockRoof,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_civic_copperanvil_blast_mint_armory';

const VS = 1 / 16; // 0.0625m (building civic lattice)
const GRADE = 14; // -0.875m slope-ready foundation depth
const FLOOR2 = 62; // Story 1 ceiling / Story 2 slab top (48 cells = 3.00m)
const PLATE = 108; // Eave wall plate (Story 2 height = 46 cells = 2.875m)

// Main 2-story mint & armory wall envelope
const A = 44;
const B = 186;
const C = 22;
const D = 154;
const MID = Math.floor((A + B) / 2); // 115

const GRID_W = 204;
const GRID_H = 192;
const GRID_D = 172;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

const STORY1_M = +((FLOOR2 - GRADE) * VS).toFixed(6); // 3.0m
const STORY2_M = +((PLATE - FLOOR2) * VS).toFixed(6); // 2.875m

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(30 * VS).toFixed(5),
    height: +(38 * VS).toFixed(5),
  }),
  doorBaseY: 0,
  door: Object.freeze({
    cellX: MID,
    cellY: GRADE,
    cellZ: D,
    widthCells: 30,
    heightCells: 38,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 9) * VS).toFixed(5),
    +((D - C - 9) * VS).toFixed(5),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'blast_minting_hall',
      name: '鼓风熔炼铸币压印大厅',
      floor: 0,
      floorY: 0,
      ceilingM: STORY1_M,
      kind: 'mint_foundry',
    }),
    Object.freeze({
      id: 'armory_assay_gallery',
      name: '军械检验库房与铸币监造回廊',
      floor: 1,
      floorY: STORY1_M,
      ceilingM: STORY2_M,
      kind: 'armory_gallery',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'copperanvil_blast_mint_armory',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: +(-(GRADE * VS)).toFixed(5),
});

function makeAshlar(loHex, hiHex) {
  const base = paint('ashlar', hiHex);
  const dark = shadeColorHex(loHex, 0.9);
  return (x, y, z) => {
    const course = Math.floor(y / 6);
    const seam = (((x + z + course * 5) % 14) + 14) % 14;
    if (y % 6 === 0 || seam === 0) return dark;
    return base(x, y, z);
  };
}

function makeTimber(hex) {
  const base = paint('timber', hex);
  return (x, y, z) => base(x, y, z);
}

function makeSlate(hex) {
  const base = paint('tile', hex);
  return (x, y, z) => base(x, y, z);
}

function makeMetal(hex) {
  const base = paint('metal', hex);
  return (x, y, z) => base(x, y, z);
}

function scanOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimX * dimZ;
    for (let z = 0; z < dimZ; z += 1) {
      const row = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[row + x] === 0) continue;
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

function makeGridMapper(g) {
  const occ = scanOccupiedBounds(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  return {
    occ,
    toX: (cellX) => +((cellX - cx) * VS).toFixed(5),
    toY: (cellY) => +((cellY - GRADE) * VS).toFixed(5),
    toZ: (cellZ) => +((cellZ - cz) * VS).toFixed(5),
    sizeW: +((occ.maxX - occ.minX + 1) * VS).toFixed(4),
    sizeD: +((occ.maxZ - occ.minZ + 1) * VS).toFixed(4),
    minYM: +(-(GRADE * VS)).toFixed(5),
  };
}

function cutWindow(g, glassSpecs, {
  axis,
  wallOuter,
  inwardSign,
  centerU,
  y0,
  halfU = 7,
  height = 18,
  frameFn,
  mullionFn,
  ironFn,
  barred = false,
  arched = false,
  tint = 0xa8c2cc,
}) {
  const d0 = Math.min(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const d1 = Math.max(wallOuter - inwardSign * 2, wallOuter + inwardSign * 6);
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const mullionPlane = wallOuter + inwardSign * 1;
  const outer1 = wallOuter - inwardSign * 1;
  const outer2 = wallOuter - inwardSign * 2;
  const oMin = Math.min(outer2, wallOuter);
  const oMax = Math.max(outer2, wallOuter);
  const jMin = Math.min(outer1, wallOuter);
  const jMax = Math.max(outer1, wallOuter);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0 - 2, y0 - 2, oMin, u1 + 2, y0 - 1, oMax, frameFn);
    g.box(u0 - 2, y0 - 4, jMin, u0, y0 - 3, jMax, frameFn);
    g.box(u1, y0 - 4, jMin, u1 + 2, y0 - 3, jMax, frameFn);
    g.box(u0 - 2, y1 + 1, oMin, u1 + 2, y1 + 3, oMax, frameFn);
    g.box(u0 - 2, y0, jMin, u0 - 1, y1, jMax, frameFn);
    g.box(u1 + 1, y0, jMin, u1 + 2, y1, jMax, frameFn);
    g.box(centerU, y0, mullionPlane, centerU, y1, mullionPlane, mullionFn);
    g.box(u0, y0 + Math.floor(height * 0.52), mullionPlane, u1, y0 + Math.floor(height * 0.52), mullionPlane, mullionFn);
    if (barred && ironFn) {
      for (let bx = u0 + 3; bx <= u1 - 3; bx += 4) {
        g.box(bx, y0, wallOuter, bx, y1, wallOuter, ironFn, 'forged_metal');
      }
    }
    if (arched) {
      g.box(u0 - 1, y1 + 3, oMin, u1 + 1, y1 + 4, oMax, frameFn);
      g.box(centerU - 1, y1 + 2, oMin, centerU + 1, y1 + 5, oMax, frameFn);
    }
    glassSpecs.push({
      axis: 'z',
      cellX: centerU + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: wallOuter + inwardSign * 2.4 + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(oMin, y0 - 2, u0 - 2, oMax, y0 - 1, u1 + 2, frameFn);
    g.box(jMin, y0 - 4, u0 - 2, jMax, y0 - 3, u0, frameFn);
    g.box(jMin, y0 - 4, u1, jMax, y0 - 3, u1 + 2, frameFn);
    g.box(oMin, y1 + 1, u0 - 2, oMax, y1 + 3, u1 + 2, frameFn);
    g.box(jMin, y0, u0 - 2, jMax, y1, u0 - 1, frameFn);
    g.box(jMin, y0, u1 + 1, jMax, y1, u1 + 2, frameFn);
    g.box(mullionPlane, y0, centerU, mullionPlane, y1, centerU, mullionFn);
    g.box(mullionPlane, y0 + Math.floor(height * 0.52), u0, mullionPlane, y0 + Math.floor(height * 0.52), u1, mullionFn);
    if (barred && ironFn) {
      for (let bz = u0 + 3; bz <= u1 - 3; bz += 4) {
        g.box(wallOuter, y0, bz, wallOuter, y1, bz, ironFn, 'forged_metal');
      }
    }
    if (arched) {
      g.box(oMin, y1 + 3, u0 - 1, oMax, y1 + 4, u1 + 1, frameFn);
      g.box(oMin, y1 + 2, centerU - 1, oMax, y1 + 5, centerU + 1, frameFn);
    }
    glassSpecs.push({
      axis: 'x',
      cellX: wallOuter + inwardSign * 2.4 + 0.5,
      cellY: y0 + height * 0.5,
      cellZ: centerU + 0.5,
      wCells: u1 - u0 + 1,
      hCells: height,
      tint,
    });
  }
}

function addLantern(g, x, y, z, iron, lamp) {
  g.box(x - 1, y + 3, z - 1, x + 1, y + 4, z + 1, iron, 'forged_metal');
  g.box(x - 1, y, z - 1, x + 1, y + 2, z + 1, lamp, 'emissive_lamp');
  g.box(x - 1, y - 1, z - 1, x + 1, y - 1, z + 1, iron, 'forged_metal');
}

function buildBlastFurnacesAndChimneys(g, pal) {
  const { plinth, quoin, brick, sootBrick, iron, copper } = pal;

  // Twin stepped heavy-stone blast furnaces & smelting chimneys along West wall (z = 56 & z = 118)
  const furnaceCenters = [56, 118];
  const fcx = 28; // Center X of furnace stack, bonded directly into West wall at x = A = 44

  // Shared solid furnace yard stone plinth grounded to gy = 0
  g.box(12, 0, 34, A, GRADE - 1, 140, plinth);
  g.box(12, GRADE - 1, 34, A, GRADE, 140, quoin);

  for (const fcz of furnaceCenters) {
    // 1. Massive stepped stone hearth & bosch base (gy = 0..64)
    g.box(fcx - 15, 0, fcz - 16, A, 36, fcz + 16, plinth);
    g.box(fcx - 13, 37, fcz - 14, A, 64, fcz + 14, brick);
    // Copper reinforcement banding rings around hearth & bosch
    for (const cy of [28, 46, 62]) {
      g.box(fcx - 16, cy, fcz - 17, A + 1, cy + 2, fcz + 17, copper, 'forged_metal');
    }

    // 2. Stepped mid-chimney shaft (gy = 65..124) & upper stack (gy = 125..178)
    g.box(fcx - 11, 65, fcz - 11, fcx + 11, 124, fcz + 11, brick);
    g.box(fcx - 9, 125, fcz - 9, fcx + 9, 174, fcz + 9, sootBrick);
    // Flared corbelled stone & copper chimney crown (gy = 175..182)
    g.box(fcx - 11, 175, fcz - 11, fcx + 11, 178, fcz + 11, quoin);
    g.box(fcx - 10, 179, fcz - 10, fcx + 10, 181, fcz + 10, copper, 'forged_metal');
    // Upper copper hoop bands
    for (const cy of [84, 108, 138, 162]) {
      const r = cy >= 125 ? 10 : 12;
      g.box(fcx - r, cy, fcz - r, fcx + r, cy + 2, fcz + r, copper, 'forged_metal');
    }

    // 3. CRITICAL: Carve TRUE continuous hollow flue from furnace hearth (gy = GRADE + 2) straight out the top (gy = 186)!
    // ZERO static fire or smoke voxels inside the flue or above the crown!
    g.clearBox(fcx - 4, GRADE + 2, fcz - 4, fcx + 4, 186, fcz + 4);
    // Carve arched West tuyere / stoking hearth opening connected into the hollow flue
    g.clearBox(fcx - 16, GRADE + 2, fcz - 5, fcx, GRADE + 20, fcz + 5);
    g.box(fcx - 16, GRADE + 21, fcz - 6, fcx - 13, GRADE + 23, fcz + 6, iron, 'forged_metal');
    // Interior hearth draw-arch connecting furnace to Story 1 foundry floor
    g.clearBox(fcx + 4, GRADE + 2, fcz - 4, A + 6, GRADE + 18, fcz + 4);

    // 4. Exterior forged-iron inspection ladder climbing the outer West flank of each chimney
    const lx = fcx - 12;
    g.box(lx, GRADE + 24, fcz - 8, lx, 174, fcz - 8, iron, 'forged_metal');
    g.box(lx, GRADE + 24, fcz - 11, lx, 174, fcz - 11, iron, 'forged_metal');
    for (let ry = GRADE + 26; ry <= 172; ry += 5) {
      g.box(lx, ry, fcz - 11, lx, ry, fcz - 8, iron, 'forged_metal');
    }
  }

  // Twin horizontal blast-air tuyere pipes & elevated steel inspection catwalk bridging both furnaces
  g.box(fcx - 3, 40, 72, fcx + 3, 46, 102, copper, 'forged_metal');
  g.box(fcx - 6, 108, 67, fcx + 6, 110, 107, iron, 'forged_metal');
  g.box(fcx - 6, 111, 67, fcx - 6, 120, 107, iron, 'forged_metal');
  g.box(fcx + 6, 111, 67, fcx + 6, 120, 107, iron, 'forged_metal');
  g.clearBox(fcx - 5, 112, 68, fcx + 5, 119, 106);
}

function buildBronzeGearAndAnvilEmblem(g, pal) {
  const { copper, iron } = pal;
  const cx = MID;
  const cy = PLATE + 13;
  const ez = D + 3;

  // Sculpted Bronze Cogwheel ring behind the Copper Anvil crest on the front gable
  for (let dx = -12; dx <= 12; dx += 1) {
    for (let dy = -12; dy <= 12; dy += 1) {
      const r = Math.hypot(dx, dy);
      if (r >= 8.2 && r <= 11.2) {
        g.set(cx + dx, cy + dy, ez - 1, copper(cx + dx, cy + dy, ez - 1), 'forged_metal');
        g.set(cx + dx, cy + dy, ez, copper(cx + dx, cy + dy, ez), 'forged_metal');
      } else if (r > 11.2 && r <= 13.0) {
        const ang = Math.atan2(dy, dx);
        if (Math.cos(ang * 8) > 0.35) {
          g.set(cx + dx, cy + dy, ez, copper(cx + dx, cy + dy, ez), 'forged_metal');
        }
      }
    }
  }
  // Relief Copper Anvil silhouette centered inside the bronze cogwheel
  g.box(cx - 5, cy - 6, ez, cx + 5, cy - 4, ez + 2, iron, 'forged_metal');
  g.box(cx - 3, cy - 3, ez, cx + 3, cy, ez + 2, iron, 'forged_metal');
  g.box(cx - 7, cy + 1, ez, cx + 6, cy + 4, ez + 2, copper, 'forged_metal');
  g.box(cx + 7, cy + 2, ez, cx + 9, cy + 4, ez + 2, copper, 'forged_metal');
}

function buildMainMintAndArmory(g, pal, glassSpecs) {
  const { wall, plinth, quoin, oak, darkOak, plank, roof, iron, copper, lamp } = pal;

  // 1. Deep slope-ready stone foundation (gy = 0..GRADE) & 2-story heavy masonry shell
  g.box(A - 2, 0, C - 2, B + 2, GRADE - 1, D + 2, plinth);
  g.box(A, GRADE, C, B, PLATE, D, wall);
  g.clearBox(A + 6, GRADE, C + 6, B - 6, PLATE, D - 6);

  // 2. Real 2-story walkable interior slabs, heavy stone piers & internal staircase
  g.box(A + 6, GRADE - 2, C + 6, B - 6, GRADE - 1, D - 6, plinth);
  g.box(A + 6, FLOOR2 - 2, C + 6, B - 6, FLOOR2, D - 6, plank);

  // Interior heavy ashlar & timber columns supporting Story 2 & roof trusses
  for (const cx of [78, 115, 152]) {
    for (const cz of [54, 88, 122]) {
      g.box(cx - 2, GRADE, cz - 2, cx + 2, PLATE, cz + 2, quoin);
    }
    g.box(cx - 2, FLOOR2 - 4, C + 6, cx + 2, FLOOR2 - 3, D - 6, darkOak);
  }

  // Interior staircase connecting Story 1 -> Story 2 (along East bay x = 166..178, z = 44..94)
  g.clearBox(165, FLOOR2 - 3, 42, 179, FLOOR2 + 2, 96);
  for (let i = 0; i < 24; i += 1) {
    const sy = GRADE + i * 2;
    const sz = 46 + i * 2;
    g.box(166, sy, sz, 178, sy + 1, sz + 2, oak);
  }

  // 3. Heavy projecting stone & copper-trimmed stringcourses around all 4 facades
  for (const by of [GRADE, FLOOR2 - 2, PLATE - 3]) {
    const proj = by === PLATE - 3 ? 3 : 2;
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, quoin);
    g.box(A - proj, by, D - 1, B + proj, by + 2, D + proj, quoin);
    g.box(A - proj, by, C - proj, A + 1, by + 2, D + proj, quoin);
    g.box(B - 1, by, C - proj, B + proj, by + 2, D + proj, quoin);
  }
  // Bronze rivet frieze strip right under the eave cornice
  g.box(A - 3, PLATE - 4, D + 2, B + 3, PLATE - 4, D + 3, copper, 'forged_metal');
  g.box(A - 3, PLATE - 4, C - 3, B + 3, PLATE - 4, C - 2, copper, 'forged_metal');
  g.box(B + 2, PLATE - 4, C - 3, B + 3, PLATE - 4, D + 3, copper, 'forged_metal');

  // 4. FRONT FACADE (+Z, z = D = 154): Dwarven-industrial bronze-trimmed stone arch gate, stepped piers & banners
  const frontWall = wallFrame(g, 'front', D);
  for (const px of [A + 4, MID - 26, MID + 26, B - 4]) {
    steppedPier(frontWall, { center: px, base: 0, spring: FLOOR2 - 2, half: 4, stone: quoin, trim: plinth });
    steppedPier(frontWall, { center: px, base: FLOOR2 + 2, spring: PLATE - 3, half: 3, stone: quoin, trim: plinth });
  }
  // Grand bronze-trimmed stone arch entrance (clear opening width = 30 cells, height = 38 cells)
  g.box(MID - 17, 0, D - 6, MID + 17, GRADE - 1, D + 6, quoin);
  g.clearBox(MID - 15, GRADE, D - 7, MID + 15, GRADE + 38, D + 7);
  archRing(frontWall, {
    center: MID,
    spring: GRADE + 23,
    radius: 15,
    thickness: 4,
    depth: 6,
    stone: quoin,
    joint: 0x4b4640,
    key: copper,
  });
  // Bronze portal arch crest trim & overhanging eaves lanterns
  g.box(MID - 18, GRADE + 41, D + 1, MID + 18, GRADE + 43, D + 4, copper, 'forged_metal');
  addLantern(g, MID - 21, GRADE + 30, D + 5, iron, lamp);
  addLantern(g, MID + 21, GRADE + 30, D + 5, iron, lamp);

  // Projecting bronze banner poles for 2 Mint Heraldic Flags (clothParts)
  for (const fx of [MID - 26, MID + 26]) {
    g.box(fx - 1, FLOOR2 + 30, D + 2, fx + 1, FLOOR2 + 31, D + 11, copper, 'forged_metal');
  }

  // Front facade through-wall windows (5 glassPanes)
  for (const wx of [68, 162]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: wx,
      y0: GRADE + 12,
      halfU: 7,
      height: 20,
      frameFn: quoin,
      mullionFn: iron,
      ironFn: iron,
      arched: true,
    });
  }
  for (const wx of [68, MID, 162]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: D,
      inwardSign: -1,
      centerU: wx,
      y0: FLOOR2 + 10,
      halfU: 8,
      height: 20,
      frameFn: quoin,
      mullionFn: iron,
      arched: wx === MID,
    });
  }

  // 5. REAR FACADE (-Z, z = C = 22): Ingot unloading arch, winch hoist beam, stepped coal bunker buttresses, barred windows & downspouts
  const rearWall = wallFrame(g, 'rear', C);
  for (const px of [A + 4, MID - 28, MID + 28, B - 4]) {
    steppedPier(rearWall, { center: px, base: 0, spring: FLOOR2 - 2, half: 4, stone: quoin, trim: plinth });
    steppedPier(rearWall, { center: px, base: FLOOR2 + 2, spring: PLATE - 3, half: 3, stone: quoin, trim: plinth });
  }
  // Heavy stepped stone coal bunker buttresses flanking the rear unloading dock (grounded to gy = 0)
  for (const bx of [68, 162]) {
    g.box(bx - 12, 0, C - 10, bx + 12, GRADE + 16, C - 1, plinth);
    g.box(bx - 11, GRADE + 17, C - 8, bx + 11, GRADE + 22, C - 1, quoin);
    g.box(bx - 10, GRADE + 23, C - 5, bx + 10, GRADE + 26, C - 1, iron, 'forged_metal');
  }
  // Rear ore & ingot unloading archway (clear opening x = 101..129, gy = GRADE..GRADE+34) + grounded dock platform
  g.box(MID - 16, 0, C - 10, MID + 16, GRADE - 1, C + 4, quoin);
  g.clearBox(MID - 14, GRADE, C - 5, MID + 14, GRADE + 34, C + 7);
  archRing(rearWall, {
    center: MID,
    spring: GRADE + 20,
    radius: 14,
    thickness: 4,
    depth: 6,
    stone: quoin,
    joint: 0x4b4640,
    key: copper,
  });

  // Projecting iron-chain hoist winch beam above rear unloading arch
  g.box(MID - 2, PLATE - 8, C - 14, MID + 2, PLATE - 4, C + 3, darkOak);
  strand(g, [[MID, PLATE - 18, C - 1], [MID, PLATE - 8, C - 11]], iron, 1.5, 'forged_metal');
  g.box(MID - 2, PLATE - 16, C - 13, MID + 2, PLATE - 9, C - 10, copper, 'forged_metal');
  g.box(MID, FLOOR2 + 12, C - 11, MID, PLATE - 16, C - 11, iron, 'forged_metal');

  // Twin cast-iron rain downspouts with hopper heads on rear facade
  for (const dx of [A + 11, B - 11]) {
    g.box(dx - 1, GRADE, C - 3, dx + 1, PLATE - 2, C - 1, iron, 'forged_metal');
    g.box(dx - 2, PLATE - 5, C - 4, dx + 2, PLATE - 1, C - 1, iron, 'forged_metal');
  }

  // Rear high iron-barred ventilation windows (5 glassPanes)
  for (const wx of [68, 162]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: GRADE + 28,
      halfU: 7,
      height: 14,
      frameFn: quoin,
      mullionFn: iron,
      ironFn: iron,
      barred: true,
    });
  }
  for (const wx of [68, MID, 162]) {
    cutWindow(g, glassSpecs, {
      axis: 'z',
      wallOuter: C,
      inwardSign: 1,
      centerU: wx,
      y0: FLOOR2 + 12,
      halfU: 7,
      height: 18,
      frameFn: quoin,
      mullionFn: iron,
      ironFn: iron,
      barred: true,
    });
  }

  // 6. LEFT FACADE (-X, x = A = 44): Stepped stone piers & furnace-watch windows between the twin blast furnaces
  const leftWall = wallFrame(g, 'left', A);
  for (const pz of [C + 4, 87, D - 4]) {
    steppedPier(leftWall, { center: pz, base: 0, spring: FLOOR2 - 2, half: 3, stone: quoin, trim: plinth });
    steppedPier(leftWall, { center: pz, base: FLOOR2 + 2, spring: PLATE - 3, half: 3, stone: quoin, trim: plinth });
  }
  // Furnace-watch windows between the twin blast furnaces (z = 87, 2 glassPanes)
  for (const wy of [GRADE + 14, FLOOR2 + 12]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: A,
      inwardSign: 1,
      centerU: 87,
      y0: wy,
      halfU: 8,
      height: 18,
      frameFn: quoin,
      mullionFn: iron,
      ironFn: iron,
      barred: true,
    });
  }

  // 7. RIGHT FACADE (+X, x = B = 186): Stepped piers, tall industrial arched windows & Armory Inspection Porch Canopy
  const rightWall = wallFrame(g, 'right', B);
  for (const pz of [C + 4, 56, 88, 120, D - 4]) {
    steppedPier(rightWall, { center: pz, base: 0, spring: FLOOR2 - 2, half: 3, stone: quoin, trim: plinth });
    steppedPier(rightWall, { center: pz, base: FLOOR2 + 2, spring: PLATE - 3, half: 3, stone: quoin, trim: plinth });
  }
  // Covered Armory Inspection Porch Canopy projecting along East street wall (z = 58..118, gy = FLOOR2-6..FLOOR2+2)
  g.box(B + 1, FLOOR2 - 2, 58, B + 11, FLOOR2, 118, darkOak);
  g.box(B + 1, FLOOR2 + 1, 58, B + 12, FLOOR2 + 2, 118, copper, 'forged_metal');
  for (const cz of [62, 88, 114]) {
    strand(g, [[B + 1, FLOOR2 - 12, cz], [B + 10, FLOOR2 - 2, cz]], iron, 1.5, 'forged_metal');
    addLantern(g, B + 9, FLOOR2 - 9, cz, iron, lamp);
  }
  // Tall rhythmic industrial arched windows across 1F & 2F (8 glassPanes)
  for (const wz of [40, 72, 104, 136]) {
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: wz,
      y0: GRADE + 12,
      halfU: 7,
      height: 20,
      frameFn: quoin,
      mullionFn: iron,
      arched: true,
    });
    cutWindow(g, glassSpecs, {
      axis: 'x',
      wallOuter: B,
      inwardSign: -1,
      centerU: wz,
      y0: FLOOR2 + 10,
      halfU: 7,
      height: 20,
      frameFn: quoin,
      mullionFn: iron,
      arched: true,
    });
  }

  // 8. Pitched Stone-Tile Roof with Front Bronze Gear/Anvil Gable Emblem & 3 East Skylight Dormers
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: 34,
    hip: false,
    kick: 2,
    sag: 0,
    cover: roof,
    wall,
    over: 6,
  });
  // Bronze ridge crest beam
  g.box(A - 4, PLATE + 35, Math.floor((C + D) / 2) - 1, B + 4, PLATE + 38, Math.floor((C + D) / 2) + 1, copper, 'forged_metal');

  // Front gable Bronze Gear & Copper Anvil emblem
  buildBronzeGearAndAnvilEmblem(g, pal);

  // 3 East Roof Skylight Dormers (3 glassPanes)
  for (const dz of [48, 88, 128]) {
    g.box(B - 14, PLATE + 5, dz - 8, B + 1, PLATE + 22, dz + 8, oak);
    g.clearBox(B - 10, PLATE + 8, dz - 5, B + 2, PLATE + 19, dz + 5);
    g.box(B, PLATE + 8, dz, B, PLATE + 19, dz, iron, 'forged_metal');
    g.box(B, PLATE + 13, dz - 5, B, PLATE + 13, dz + 5, iron, 'forged_metal');
    for (let dy = 0; dy <= 7; dy += 1) {
      g.box(B - 15, PLATE + 22 + dy, dz - 9 + dy, B + 3, PLATE + 23 + dy, dz + 9 - dy, roof);
    }
    glassSpecs.push({
      axis: 'x',
      cellX: B - 1.2,
      cellY: PLATE + 13.5,
      cellZ: dz + 0.5,
      wCells: 11,
      hCells: 12,
      tint: 0xa8c2cc,
    });
  }
}

function buildShellSpec(mapper, glassSpecs) {
  const roomCx = +((mapper.toX(A + 6) + mapper.toX(B - 6)) * 0.5).toFixed(4);
  const roomCz = +((mapper.toZ(C + 6) + mapper.toZ(D - 6)) * 0.5).toFixed(4);
  const roomHx = +((B - A - 12) * VS * 0.5).toFixed(4);
  const roomHz = +((D - C - 12) * VS * 0.5).toFixed(4);
  const doorCx = mapper.toX(MID + 0.5);

  const mkWindows = (yLo, yHi) =>
    Object.freeze(
      glassSpecs
        .filter((gs) => gs.cellY >= yLo && gs.cellY <= yHi)
        .slice(0, 8)
        .map((gs) => {
          const halfSpan = Math.max(0.35, +(gs.wCells * VS * 0.5).toFixed(4));
          if (gs.axis === 'x') {
            const sgn = gs.cellX < (A + B) * 0.5 ? -1 : 1;
            return Object.freeze({
              x: +(roomCx + sgn * Math.max(0.2, roomHx - 0.42)).toFixed(4),
              z: mapper.toZ(gs.cellZ),
              hx: 0.42,
              hz: Math.min(halfSpan, +(roomHz - 0.2).toFixed(4)),
            });
          }
          const sgn = gs.cellZ < (C + D) * 0.5 ? -1 : 1;
          return Object.freeze({
            x: mapper.toX(gs.cellX),
            z: +(roomCz + sgn * Math.max(0.2, roomHz - 0.42)).toFixed(4),
            hx: Math.min(halfSpan, +(roomHx - 0.2).toFixed(4)),
            hz: 0.42,
          });
        })
    );

  return Object.freeze({
    mode: 'procedural',
    culture: 'copperanvil',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        kind: 'mint_foundry',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: doorCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.8)).toFixed(4),
            hx: +(15 * VS).toFixed(4),
            hz: 0.8,
          }),
        ]),
        windows: mkWindows(GRADE, FLOOR2),
        stairs: Object.freeze([
          Object.freeze({
            x: mapper.toX(172),
            z: mapper.toZ(70),
            hx: +(6.5 * VS).toFixed(4),
            hz: +(24 * VS).toFixed(4),
            landing: 'south',
          }),
        ]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: STORY1_M,
        ceiling: STORY2_M,
        kind: 'armory_gallery',
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: mkWindows(FLOOR2, PLATE + 26),
        stairs: Object.freeze([
          Object.freeze({
            x: mapper.toX(172),
            z: mapper.toZ(70),
            hx: +(6.5 * VS).toFixed(4),
            hz: +(24 * VS).toFixed(4),
            landing: 'north',
          }),
        ]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    wall: makeAshlar(0x57524c, 0x736c64),
    plinth: makeAshlar(0x3a3734, 0x4e4a45),
    quoin: makeAshlar(0x7d756b, 0x999084),
    brick: makeAshlar(0x6e4334, 0x875442),
    sootBrick: makeAshlar(0x423834, 0x594b45),
    oak: makeTimber(0x63442e),
    darkOak: makeTimber(0x422d1e),
    plank: makeTimber(0x78563c),
    roof: makeSlate(0x343c44),
    iron: makeMetal(0x41474f),
    copper: makeMetal(0xb8743c),
    lamp: () => 0xffd27d,
  };

  const glassSpecs = [];
  buildBlastFurnacesAndChimneys(g, pal);
  buildMainMintAndArmory(g, pal, glassSpecs);

  const mapper = makeGridMapper(g);
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    plinthDepthM: +(-mapper.minYM).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: -hd }),
      Object.freeze({ x: -hw, y: mapper.minYM, z: hd }),
      Object.freeze({ x: hw, y: mapper.minYM, z: hd }),
    ]),
  });

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) =>
      Object.freeze({
        position: Object.freeze([
          mapper.toX(gs.cellX),
          mapper.toY(gs.cellY),
          mapper.toZ(gs.cellZ),
        ]),
        size: Object.freeze([
          +(gs.wCells * VS).toFixed(4),
          +(gs.hCells * VS).toFixed(4),
        ]),
        axis: gs.axis,
        tint: gs.tint,
        opacity: 0.36,
      })
    )
  );

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([
        mapper.toX(MID - 26),
        mapper.toY(FLOOR2 + 21),
        mapper.toZ(D + 9.5),
      ]),
      size: Object.freeze([0.95, 2.5]),
      tint: 0x8f3422,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([
        mapper.toX(MID + 26),
        mapper.toY(FLOOR2 + 21),
        mapper.toZ(D + 9.5),
      ]),
      size: Object.freeze([0.95, 2.5]),
      tint: 0x8f3422,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.9,
    }),
  ]);

  const shellSpec = buildShellSpec(mapper, glassSpecs);
  const extra = {
    facadePlan,
    interiorMeta: Object.freeze({ ...interiorMeta, shellSpec }),
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  };

  const handle = finish(id, g, ctx, extra);
  const yShift = -(GRADE * VS);
  for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
    const pos = handle.object3D.buffers[i].positions;
    for (let j = 1; j < pos.length; j += 3) {
      pos[j] += yShift;
    }
  }
  const shiftedBounds = {
    min: {
      x: handle.bounds.min.x,
      y: +(handle.bounds.min.y + yShift).toFixed(5),
      z: handle.bounds.min.z,
    },
    max: {
      x: handle.bounds.max.x,
      y: +(handle.bounds.max.y + yShift).toFixed(5),
      z: handle.bounds.max.z,
    },
  };
  handle.bounds = shiftedBounds;
  handle.object3D.bounds = shiftedBounds;
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.6875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.7875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.6875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2272,"y":0,"z":0.0094},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2272,"y":0,"z":-0.7406},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2272,"y":0,"z":0.0094},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2272,"y":0,"z":-0.1887},"yaw":3.1416},"contactLocal":{"position":{"x":1.2272,"y":0,"z":-0.8887},"yaw":3.1416},"exitLocal":{"position":{"x":1.2272,"y":0,"z":-0.1887},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.7875]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2272,0,-0.7406],"domain":"smithing"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2272,0,-0.8887],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.4876,12.175,10.675],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4871,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.1318,0,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.4871,0,0],"yaw":0,"sizeM":[0.93,3.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.1318,"z":0,"hx":2.3095,"hz":3.7525,"floorY":0,"ceiling":2.85},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.3495,"z":0,"hx":2.0918,"hz":3.7525,"floorY":0,"ceiling":2.85},{"roomId":"f1_pattern_loft","floorId":1,"kind":"storage","x":-2.1318,"z":0,"hx":2.3095,"hz":3.7525,"floorY":3,"ceiling":3.25},{"roomId":"f1_smith_quarters","floorId":1,"kind":"bedroom","x":2.3495,"z":0,"hx":2.0918,"hz":3.7525,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-0.9771,0,0],[1.3036,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_pattern_loft","to":"f1_smith_quarters","points":[[-0.9771,3,0],[1.3036,3,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_forge_hall","to":"f1_pattern_loft"}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.1318,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.3495,0,0]},{"id":"target_f1_pattern_loft","kind":"room","at":[-2.1318,3,0]},{"id":"target_f1_smith_quarters","kind":"room","at":[2.3495,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.4871,"z":0,"hx":1.9542,"hz":3.7525,"floorY":0,"ceiling":2.85},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":1.9942,"z":0,"hx":2.4472,"hz":3.7525,"floorY":0,"ceiling":2.85},{"roomId":"f1_pattern_loft","floorId":1,"kind":"storage","x":-2.4871,"z":0,"hx":1.9542,"hz":3.7525,"floorY":3,"ceiling":3.25},{"roomId":"f1_smith_quarters","floorId":1,"kind":"bedroom","x":1.9942,"z":0,"hx":2.4472,"hz":3.7525,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.51,0,0],[0.7706,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_pattern_loft","to":"f1_smith_quarters","points":[[-1.51,3,0],[0.7706,3,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_forge_hall","to":"f1_pattern_loft"}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.4871,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[1.9942,0,0]},{"id":"target_f1_pattern_loft","kind":"room","at":[-2.4871,3,0]},{"id":"target_f1_smith_quarters","kind":"room","at":[1.9942,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
