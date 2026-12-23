import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_elf_vine_herb_stall';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const PLATE = 78; // +4.0m graceful elven pergola eaves

const PLAN_A = 38;
const PLAN_B = 186;
const PLAN_C = 40;
const PLAN_D = 128;
const PLAN_MID = 112;
const PARTITION_Z = 76; // Separates rear apothecary storage cottage from front open herb stall

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    (PLATE - FLOOR_1) * VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: PLAN_MID,
    y: GRADE,
    z: PLAN_D,
    widthMeters: 28 * VS,
    heightMeters: 36 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'elf_herb_stall_arcade',
      name: '花藤药摊敞开柜台通道',
      story: 1,
      floorY: 0,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PARTITION_Z + 2, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'elf_apothecary_storage_room',
      name: '后侧配药贮藏小屋',
      story: 1,
      floorY: 0,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PARTITION_Z - 2 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'elf_vine_herb_stall',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: -(GRADE * VS),
});

function measureOccupiedCenter(g) {
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (!cells[zOff + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function shiftHandleByGrade(handle, gradeMeters) {
  if (!handle) return;
  const dy = -gradeMeters;
  const buffers = handle.object3D?.buffers;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      const pos = buf?.positions;
      if (pos) {
        for (let k = 0; k < pos.length; k += 3) {
          pos[k + 1] += dy;
        }
      }
      if (buf?.bounds?.min) buf.bounds.min.y += dy;
      if (buf?.bounds?.max) buf.bounds.max.y += dy;
    }
  }
  if (handle.object3D?.bounds?.min) handle.object3D.bounds.min.y += dy;
  if (handle.object3D?.bounds?.max) handle.object3D.bounds.max.y += dy;
  if (handle.bounds && handle.bounds !== handle.object3D?.bounds) {
    if (handle.bounds.min) handle.bounds.min.y += dy;
    if (handle.bounds.max) handle.bounds.max.y += dy;
  }
  handle.groundOffsetY = 0;
}

function addFireflyLantern(g, x, y, z, mat) {
  g.box(x, y + 3, z, x, y + 7, z, mat.barkDark);
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.leafTrim);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.fireflyGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.heartWood);
}

function addVineCluster(g, x, y0, y1, z, blossomColor, mat) {
  for (let y = y0; y <= y1; y += 3) {
    const dx = ((y - y0) % 6 === 0) ? 1 : -1;
    g.box(x + dx - 1, y, z - 1, x + dx + 1, y + 2, z + 1, (y % 2 === 0) ? mat.vineLeaf : mat.vineDark);
    if ((y - y0) % 9 === 0) {
      g.box(x + dx, y + 1, z + 1, x + dx + 1, y + 2, z + 2, blossomColor);
    }
  }
}

function addPotionDisplay(g, x0, y0, z0, mat) {
  const vials = [mat.vialEmerald, mat.vialAmber, mat.vialAzure, mat.vialRose];
  for (let i = 0; i < 4; i += 1) {
    const vx = x0 + i * 4;
    g.box(vx, y0, z0, vx + 1, y0 + 3, z0 + 1, vials[i]);
    g.box(vx, y0 + 4, z0, vx + 1, y0 + 4, z0 + 1, mat.silverWood);
  }
}

function carveLatticeWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    g.box(centerAlong - halfW - 2, y0 - 1, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 2, mat.mossCap);
    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.heartWood);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.heartWood);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 2, mat.silverWood);

    // Floral elven diamond/cross lattice muntin bars.
    const barZ = wallCoord + out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.silverWood);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.silverWood);
    g.box(centerAlong - 2, y0 + Math.floor(height * 0.5) - 2, barZ, centerAlong + 2, y0 + Math.floor(height * 0.5) + 2, barZ, mat.leafGold);

    const gz = wallCoord - out;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0xd8f5e6,
      opacity: 0.42,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 1, centerAlong - halfW - 2, wallCoord + out * 2, y0, centerAlong + halfW + 2, mat.mossCap);
    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.heartWood);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.heartWood);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 2, y1 + 2, centerAlong + halfW + 2, mat.silverWood);

    const barX = wallCoord + out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.silverWood);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.silverWood);
    g.box(barX, y0 + Math.floor(height * 0.5) - 2, centerAlong - 2, barX, y0 + Math.floor(height * 0.5) + 2, centerAlong + 2, mat.leafGold);

    const gx = wallCoord - out;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0xd8f5e6,
      opacity: 0.42,
    });
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(228, 172, 176, VS);

  const mat = {
    mossStone: paint('ashlar', 0x67756a),
    mossCap: paint('ashlar', 0x89998a),
    flagstone: paint('ashlar', 0x7b877d),
    plaster: paint('plaster', 0xdfeadb),
    silverWood: paint('timber', 0xc9be9e),
    heartWood: paint('timber', 0x6e5138),
    barkDark: paint('timber', 0x473524),
    leafTile: paint('tile', 0x3b6e4a),
    leafTrim: paint('tile', 0x2a5237),
    leafGold: 0x7da852,
    vineDark: 0x2d5e35,
    vineLeaf: 0x4b8749,
    blossomPink: 0xe695b3,
    blossomLilac: 0xb78ce6,
    blossomGold: 0xebd167,
    driedHerb: 0x859150,
    vialEmerald: 0x49c28a,
    vialAmber: 0xde9c3a,
    vialAzure: 0x4fa3d9,
    vialRose: 0xd9668c,
    fireflyGlow: shadeColorHex(0xb8ff9e, 1.0),
  };

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. MOSSY STONE PLINTH, FLOWERBED PLANTER BASES & ENTRY STEPS (TO gy=0)
  // =========================================================================
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 6, PLAN_D + 6, mat.mossStone);
  g.box(PLAN_A - 4, 6, PLAN_C - 4, PLAN_B + 4, GRADE - 1, PLAN_D + 4, mat.mossStone);
  g.box(PLAN_A - 5, GRADE - 1, PLAN_C - 5, PLAN_B + 5, GRADE, PLAN_D + 5, mat.mossCap);
  g.box(PLAN_A + 2, FLOOR_1, PLAN_C + 2, PLAN_B - 2, FLOOR_1, PLAN_D - 2, mat.flagstone);

  // Front mossy stone steps grounded to gy=0.
  for (let step = 0; step < 5; step += 1) {
    const sy = Math.max(2, GRADE - step * 2 - 2);
    g.box(PLAN_MID - 22, 0, PLAN_D + 5 + step * 2, PLAN_MID + 22, sy, PLAN_D + 6 + step * 2, mat.mossStone);
    g.box(PLAN_MID - 22, sy, PLAN_D + 5 + step * 2, PLAN_MID + 22, sy, PLAN_D + 6 + step * 2, mat.mossCap);
  }

  // Flanking front & corner mossy stone flowerbed planter bases (`花池矮基`, 100% solid to gy=0).
  for (const [fx0, fx1] of [[PLAN_A - 6, PLAN_A + 14], [PLAN_B - 14, PLAN_B + 6]]) {
    g.box(fx0, 0, PLAN_D + 5, fx1, GRADE + 6, PLAN_D + 14, mat.mossStone);
    g.box(fx0 - 1, GRADE + 6, PLAN_D + 4, fx1 + 1, GRADE + 7, PLAN_D + 15, mat.mossCap);
    // Lush flowering herbs inside planter beds.
    g.box(fx0 + 2, GRADE + 7, PLAN_D + 6, fx1 - 2, GRADE + 11, PLAN_D + 13, mat.vineLeaf);
    g.box(fx0 + 4, GRADE + 11, PLAN_D + 7, fx0 + 9, GRADE + 13, PLAN_D + 11, mat.blossomPink);
    g.box(fx1 - 9, GRADE + 11, PLAN_D + 8, fx1 - 4, GRADE + 13, PLAN_D + 12, mat.blossomLilac);
  }

  // =========================================================================
  // 2. REAR APOTHECARY PREPARATION & STORAGE COTTAGE (z = PLAN_C .. PARTITION_Z)
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, PLATE, PARTITION_Z, mat.plaster);
  g.clear(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 3, PARTITION_Z - 4);
  // Arched doorway connecting rear apothecary room to front open herb stall arcade.
  g.clear(PLAN_MID - 10, FLOOR_1 + 1, PARTITION_Z - 5, PLAN_MID + 10, FLOOR_1 + 32, PARTITION_Z + 2);
  g.box(PLAN_MID - 12, FLOOR_1 + 1, PARTITION_Z - 2, PLAN_MID - 10, FLOOR_1 + 33, PARTITION_Z + 1, mat.heartWood);
  g.box(PLAN_MID + 10, FLOOR_1 + 1, PARTITION_Z - 2, PLAN_MID + 12, FLOOR_1 + 33, PARTITION_Z + 1, mat.heartWood);
  g.box(PLAN_MID - 13, FLOOR_1 + 32, PARTITION_Z - 2, PLAN_MID + 13, FLOOR_1 + 35, PARTITION_Z + 1, mat.silverWood);

  // Mossy stone dado wainscoting & silver-wood half-timber bands around rear cottage.
  g.box(PLAN_A - 2, FLOOR_1 + 1, PLAN_C - 2, PLAN_B + 2, FLOOR_1 + 13, PARTITION_Z + 1, mat.mossStone);
  g.clear(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_1 + 13, PARTITION_Z - 4);
  g.clear(PLAN_MID - 10, FLOOR_1 + 1, PARTITION_Z - 5, PLAN_MID + 10, FLOOR_1 + 14, PARTITION_Z + 3);
  g.box(PLAN_A - 2, FLOOR_1 + 13, PLAN_C - 2, PLAN_B + 2, FLOOR_1 + 15, PARTITION_Z + 1, mat.mossCap);
  g.clear(PLAN_A + 4, FLOOR_1 + 13, PLAN_C + 4, PLAN_B - 4, FLOOR_1 + 15, PARTITION_Z - 4);
  g.clear(PLAN_MID - 10, FLOOR_1 + 13, PARTITION_Z - 5, PLAN_MID + 10, FLOOR_1 + 16, PARTITION_Z + 3);

  // Mid-wall silver-wood belt & rear stepped mossy-stone piers + trailing vines.
  g.box(PLAN_A - 2, 46, PLAN_C - 2, PLAN_B + 2, 48, PARTITION_Z + 1, mat.heartWood);
  g.clear(PLAN_A + 4, 46, PLAN_C + 4, PLAN_B - 4, 48, PARTITION_Z - 4);
  for (const bx of [PLAN_A + 14, PLAN_A + 46, PLAN_MID - 16, PLAN_MID + 16, PLAN_B - 46, PLAN_B - 14]) {
    steppedPier(stampRear, { center: bx, base: 0, spring: 44, half: 3, stone: mat.mossStone, trim: mat.mossCap });
    g.box(bx - 2, 45, PLAN_C - 3, bx + 2, PLATE, PLAN_C, mat.heartWood);
    addVineCluster(g, bx, 26, 70, PLAN_C - 3, (bx % 4 === 0) ? mat.blossomPink : mat.blossomLilac, mat);
  }

  // =========================================================================
  // 3. CURVED-WOOD TRELLIS ARCADE, STEPPED HERB RACKS & POTION COUNTERS
  // =========================================================================
  const frontPostsX = [PLAN_A + 2, PLAN_A + 26, PLAN_A + 50, PLAN_MID - 20, PLAN_MID + 20, PLAN_B - 50, PLAN_B - 26, PLAN_B - 2];
  for (let i = 0; i < frontPostsX.length; i += 1) {
    const px = frontPostsX[i];
    // Curved-wood column mossy stone plinth (`曲木柱础`, 100% solid to gy=0).
    g.box(px - 4, 0, PLAN_D - 4, px + 4, GRADE + 10, PLAN_D + 4, mat.mossStone);
    g.box(px - 5, GRADE + 10, PLAN_D - 5, px + 5, GRADE + 12, PLAN_D + 5, mat.mossCap);
    // Graceful curved heartwood & silver-wood column up to PLATE.
    g.box(px - 2, GRADE + 12, PLAN_D - 2, px + 2, PLATE, PLAN_D + 2, mat.heartWood);
    g.box(px - 3, GRADE + 26, PLAN_D - 3, px + 3, GRADE + 28, PLAN_D + 3, mat.silverWood);
    g.box(px - 3, PLATE - 18, PLAN_D - 3, px + 3, PLATE - 15, PLAN_D + 4, mat.silverWood);
    g.box(px - 3, PLATE - 8, PLAN_D - 3, px + 3, PLATE, PLAN_D + 3, mat.barkDark);
    // Spiralling vines & blossoms climbing alternate columns.
    if (i % 2 === 0 || i === frontPostsX.length - 1) {
      addVineCluster(g, px, GRADE + 16, PLATE - 8, PLAN_D + 3, (i % 4 === 0) ? mat.blossomPink : mat.blossomGold, mat);
    }
  }

  // Side arcade columns at z = PARTITION_Z and z = 102 (grounded to gy=0) + rear stepped piers.
  for (const sx of [PLAN_A + 2, PLAN_B - 2]) {
    const outSign = sx < PLAN_MID ? -1 : 1;
    for (const sz of [PARTITION_Z, 102]) {
      g.box(sx - 4, 0, sz - 4, sx + 4, GRADE + 10, sz + 4, mat.mossStone);
      g.box(sx - 5, GRADE + 10, sz - 5, sx + 5, GRADE + 12, sz + 5, mat.mossCap);
      g.box(sx - 2, GRADE + 12, sz - 2, sx + 2, PLATE, sz + 2, mat.heartWood);
      g.box(sx - 3, GRADE + 26, sz - 3, sx + 3, GRADE + 28, sz + 3, mat.silverWood);
      g.box(sx - 3, PLATE - 8, sz - 3, sx + 3, PLATE, sz + 3, mat.barkDark);
      addVineCluster(g, sx + outSign * 3, GRADE + 18, PLATE - 10, sz, mat.blossomLilac, mat);
    }
  }
  for (const bz of [PLAN_C + 10, PLAN_C + 26]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: 44, half: 3, stone: mat.mossStone, trim: mat.mossCap });
    steppedPier(stampRight, { center: bz, base: 0, spring: 44, half: 3, stone: mat.mossStone, trim: mat.mossCap });
  }

  // Carved silver-wood & heartwood top ring-beam + organic eaves brackets on all 4 facades.
  g.box(PLAN_A - 3, PLATE - 6, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, mat.barkDark);
  g.clear(PLAN_A + 3, PLATE - 6, PLAN_C + 3, PLAN_B - 3, PLATE, PLAN_D - 3);
  for (let cx = PLAN_A + 6; cx <= PLAN_B - 6; cx += 10) {
    g.box(cx - 1, PLATE - 9, PLAN_D + 1, cx + 1, PLATE - 6, PLAN_D + 5, mat.silverWood);
    g.box(cx - 1, PLATE - 9, PLAN_C - 5, cx + 1, PLATE - 6, PLAN_C - 1, mat.silverWood);
  }
  for (let cz = PLAN_C + 6; cz <= PLAN_D - 6; cz += 10) {
    g.box(PLAN_A - 5, PLATE - 9, cz - 1, PLAN_A - 1, PLATE - 6, cz + 1, mat.silverWood);
    g.box(PLAN_B + 1, PLATE - 9, cz - 1, PLAN_B + 5, PLATE - 6, cz + 1, mat.silverWood);
  }

  // Graceful Curved-Wood Trellis Arches on Front, Left & Right open bays.
  for (const [cx, rad] of [[PLAN_A + 14, 10], [PLAN_A + 38, 10], [PLAN_MID, 16], [PLAN_B - 38, 10], [PLAN_B - 14, 10]]) {
    archRing(stampFront, {
      center: cx,
      spring: PLATE - 18,
      radius: rad,
      thickness: 3,
      depth: 4,
      stone: mat.silverWood,
      joint: mat.heartWood,
      key: mat.blossomGold,
    });
  }
  // Overhead hanging dried-herb drying racks (`悬吊干草束`) & trellis transom beam on front & sides.
  for (const [x0, x1] of [[PLAN_A + 4, PLAN_MID - 22], [PLAN_MID + 22, PLAN_B - 4]]) {
    g.box(x0, PLATE - 21, PLAN_D - 1, x1, PLATE - 18, PLAN_D + 3, mat.heartWood);
    g.box(x0, PLATE - 18, PLAN_D, x1, PLATE - 16, PLAN_D + 2, mat.vineLeaf);
    for (let hx = x0 + 6; hx <= x1 - 6; hx += 8) {
      g.box(hx - 1, PLATE - 28, PLAN_D + 1, hx + 1, PLATE - 21, PLAN_D + 3, (hx % 16 === 0) ? mat.driedHerb : mat.vineLeaf);
      g.box(hx, PLATE - 29, PLAN_D + 2, hx, PLATE - 27, PLAN_D + 3, (hx % 16 === 0) ? mat.blossomLilac : mat.blossomPink);
    }
  }
  for (const cz of [89, 115]) {
    archRing(stampLeft, {
      center: cz,
      spring: PLATE - 16,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: mat.silverWood,
      joint: mat.heartWood,
      key: mat.blossomPink,
    });
    archRing(stampRight, {
      center: cz,
      spring: PLATE - 16,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: mat.silverWood,
      joint: mat.heartWood,
      key: mat.blossomLilac,
    });
  }
  for (const [sideX, outSign] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    const x0 = Math.min(sideX - outSign, sideX + outSign * 3);
    const x1 = Math.max(sideX - outSign, sideX + outSign * 3);
    g.box(x0, PLATE - 21, PARTITION_Z + 4, x1, PLATE - 18, PLAN_D - 4, mat.heartWood);
    for (let sz = PARTITION_Z + 10; sz <= PLAN_D - 10; sz += 8) {
      g.box(sideX + outSign, PLATE - 27, sz - 1, sideX + outSign * 2, PLATE - 21, sz + 1, mat.driedHerb);
    }
  }

  // Front Stepped Herb Drying Racks & Potion Vial Display Counters (`草药展示台石墩` 100% solid to gy=0).
  for (const [x0, x1] of [[PLAN_A + 6, PLAN_MID - 24], [PLAN_MID + 24, PLAN_B - 6]]) {
    g.box(x0, 0, PLAN_D - 6, x1, GRADE + 11, PLAN_D + 4, mat.mossStone);
    g.box(x0 - 1, GRADE + 11, PLAN_D - 7, x1 + 1, GRADE + 13, PLAN_D + 5, mat.silverWood);
    for (let rx = x0 + 6; rx <= x1 - 6; rx += 12) {
      g.box(rx - 2, 0, PLAN_D + 4, rx + 2, GRADE + 11, PLAN_D + 6, mat.mossCap);
    }
    // Stepped 2-tier wooden herb drying rack & colorful potion vials.
    g.box(x0 + 2, GRADE + 13, PLAN_D - 5, x1 - 2, GRADE + 18, PLAN_D - 1, mat.heartWood);
    g.box(x0 + 4, GRADE + 18, PLAN_D - 5, x1 - 4, GRADE + 22, PLAN_D - 3, mat.silverWood);
    // Dried herb trays on upper tier.
    g.box(x0 + 6, GRADE + 22, PLAN_D - 5, x0 + 18, GRADE + 24, PLAN_D - 3, mat.driedHerb);
    g.box(x1 - 18, GRADE + 22, PLAN_D - 5, x1 - 6, GRADE + 24, PLAN_D - 3, mat.vineLeaf);
    g.box(x0 + 20, GRADE + 22, PLAN_D - 5, x0 + 28, GRADE + 24, PLAN_D - 3, mat.blossomPink);
    // Potion vial display on front counter ledge.
    addPotionDisplay(g, x0 + 6, GRADE + 14, PLAN_D + 1, mat);
    addPotionDisplay(g, x1 - 20, GRADE + 14, PLAN_D + 1, mat);
  }
  // Dual-side herb display counters grounded solidly to gy=0.
  for (const [sideX, outSign] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    const x0 = Math.min(sideX - outSign * 6, sideX + outSign * 4);
    const x1 = Math.max(sideX - outSign * 6, sideX + outSign * 4);
    g.box(x0, 0, PARTITION_Z + 6, x1, GRADE + 11, PLAN_D - 8, mat.mossStone);
    g.box(x0 - 1, GRADE + 11, PARTITION_Z + 5, x1 + 1, GRADE + 13, PLAN_D - 7, mat.silverWood);
    g.box(sideX - 2, GRADE + 14, PARTITION_Z + 10, sideX + 2, GRADE + 17, PARTITION_Z + 22, mat.driedHerb);
    g.box(sideX - 2, GRADE + 14, PLAN_D - 24, sideX + 2, GRADE + 17, PLAN_D - 12, mat.blossomLilac);
  }

  // =========================================================================
  // 4. WALKABLE INTERIOR: APOTHECARY WORKBENCH, HERB CABINETS & FIREFLY LANTERNS
  // =========================================================================
  // Rear apothecary room interior: herbal mixing bench, potion rack, mortar & pestle.
  g.box(PLAN_A + 10, FLOOR_1 + 1, PLAN_C + 8, PLAN_A + 38, FLOOR_1 + 12, PLAN_C + 18, mat.heartWood);
  g.box(PLAN_A + 9, FLOOR_1 + 12, PLAN_C + 7, PLAN_A + 39, FLOOR_1 + 13, PLAN_C + 19, mat.silverWood);
  addPotionDisplay(g, PLAN_A + 14, FLOOR_1 + 14, PLAN_C + 12, mat);
  g.box(PLAN_B - 38, FLOOR_1 + 1, PLAN_C + 8, PLAN_B - 10, FLOOR_1 + 26, PLAN_C + 16, mat.heartWood);
  g.box(PLAN_B - 36, FLOOR_1 + 8, PLAN_C + 9, PLAN_B - 12, FLOOR_1 + 12, PLAN_C + 16, mat.driedHerb);
  g.box(PLAN_B - 36, FLOOR_1 + 16, PLAN_C + 9, PLAN_B - 12, FLOOR_1 + 20, PLAN_C + 16, mat.blossomPink);
  // Overhead curved-wood pergola beams spanning the stall aisle.
  for (const bx of [PLAN_A + 26, PLAN_MID - 20, PLAN_MID + 20, PLAN_B - 26]) {
    g.box(bx - 2, PLATE - 5, PLAN_C + 4, bx + 2, PLATE - 2, PLAN_D - 2, mat.silverWood);
  }

  // Soft Firefly Lanterns (`柔和萤灯`, `emissive_lamp`).
  addFireflyLantern(g, PLAN_MID - 20, PLATE - 15, PLAN_D + 5, mat);
  addFireflyLantern(g, PLAN_MID + 20, PLATE - 15, PLAN_D + 5, mat);
  addFireflyLantern(g, PLAN_A + 14, PLATE - 15, PLAN_D + 5, mat);
  addFireflyLantern(g, PLAN_B - 14, PLATE - 15, PLAN_D + 5, mat);
  addFireflyLantern(g, PLAN_A - 4, PLATE - 15, 102, mat);
  addFireflyLantern(g, PLAN_B + 4, PLATE - 15, 102, mat);
  addFireflyLantern(g, PLAN_A + 30, PLATE - 15, PLAN_C - 4, mat);
  addFireflyLantern(g, PLAN_B - 30, PLATE - 15, PLAN_C - 4, mat);

  // =========================================================================
  // 5. LEAF-SHINGLE SLOPING ROOF WITH SWEPT EAVES & BOTANICAL SKYLIGHT LANTERN
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 32,
    hip: false,
    kick: 3,
    sag: 0,
    cover: mat.leafTile,
    wall: mat.plaster,
    over: 7,
  });
  // Leaf-gold eaves border trim & curved ridge crest.
  g.box(PLAN_A - 7, PLATE + 1, PLAN_D + 4, PLAN_B + 7, PLATE + 3, PLAN_D + 7, mat.leafGold);
  g.box(PLAN_A - 7, PLATE + 1, PLAN_C - 7, PLAN_B + 7, PLATE + 3, PLAN_C - 4, mat.leafGold);
  g.box(PLAN_A - 7, PLATE + 31, 83, PLAN_B + 7, PLATE + 35, 85, mat.silverWood);

  // Elven botanical gable filigree & flowering vine garlands on Left & Right gables.
  for (const gx of [PLAN_A - 1, PLAN_B + 1]) {
    g.box(gx, PLATE, 83, gx, PLATE + 31, 85, mat.silverWood);
    g.box(gx, PLATE + 11, 64, gx, PLATE + 13, 104, mat.heartWood);
    g.box(gx, PLATE + 21, 73, gx, PLATE + 23, 95, mat.heartWood);
    g.box(gx - 1, PLATE + 34, 83, gx + 1, PLATE + 42, 85, mat.leafGold);
  }

  // Botanical Clerestory Skylight Lantern straddling the ridge (adds 4 glassPanes + elegant elven silhouette).
  const lanX0 = PLAN_MID - 24;
  const lanX1 = PLAN_MID + 24;
  const lanZ0 = 75;
  const lanZ1 = 93;
  const lanBase = PLATE + 22;
  const lanPlate = PLATE + 42;
  g.box(lanX0, lanBase, lanZ0, lanX1, lanPlate, lanZ1, mat.silverWood);
  g.clear(lanX0 + 3, lanBase + 2, lanZ0 + 3, lanX1 - 3, lanPlate - 2, lanZ1 - 3);
  for (const cx of [lanX0, PLAN_MID, lanX1]) {
    g.box(cx - 1, lanBase, lanZ0 - 1, cx + 1, lanPlate, lanZ0 + 1, mat.heartWood);
    g.box(cx - 1, lanBase, lanZ1 - 1, cx + 1, lanPlate, lanZ1 + 1, mat.heartWood);
  }
  lockRoof(g, {
    x0: lanX0,
    x1: lanX1,
    z0: lanZ0,
    z1: lanZ1,
    plate: lanPlate,
    rise: 11,
    hip: false,
    kick: 2,
    sag: 0,
    cover: mat.leafTrim,
    wall: mat.silverWood,
    over: 4,
  });
  // Blooming leaf-crown ridge finial.
  g.box(PLAN_MID - 1, lanPlate + 11, 83, PLAN_MID + 1, lanPlate + 20, 85, mat.leafGold);
  g.box(PLAN_MID - 3, lanPlate + 16, 83, PLAN_MID + 3, lanPlate + 18, 85, mat.blossomPink);

  // =========================================================================
  // 6. COMPUTE OCCUPIED CENTER & CARVE 16 LATTICE GLASS PANES + 12 SILK DRAPES/PENNANTS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Rear apothecary cottage floral lattice windows (6 panes).
  for (const wx of [PLAN_A + 30, PLAN_A + 62, PLAN_B - 62, PLAN_B - 30]) {
    carveLatticeWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 19, 6, 17, mat, glassPanes, local);
  }
  carveLatticeWindow(g, 'rear', PLAN_C, PLAN_MID, FLOOR_1 + 19, 6, 17, mat, glassPanes, local);
  carveLatticeWindow(g, 'rear', PLAN_C, PLAN_MID, FLOOR_1 + 41, 6, 12, mat, glassPanes, local);

  // Left & Right flank rear-cottage lattice windows (4 panes).
  carveLatticeWindow(g, 'left', PLAN_A, PLAN_C + 18, FLOOR_1 + 19, 5, 17, mat, glassPanes, local);
  carveLatticeWindow(g, 'left', PLAN_A, PLAN_C + 18, FLOOR_1 + 42, 5, 12, mat, glassPanes, local);
  carveLatticeWindow(g, 'right', PLAN_B, PLAN_C + 18, FLOOR_1 + 19, 5, 17, mat, glassPanes, local);
  carveLatticeWindow(g, 'right', PLAN_B, PLAN_C + 18, FLOOR_1 + 42, 5, 12, mat, glassPanes, local);

  // Interior apothecary partition windows facing the herb stall arcade (2 panes).
  carveLatticeWindow(g, 'front', PARTITION_Z, PLAN_A + 34, FLOOR_1 + 19, 7, 16, mat, glassPanes, local);
  carveLatticeWindow(g, 'front', PARTITION_Z, PLAN_B - 34, FLOOR_1 + 19, 7, 16, mat, glassPanes, local);

  // Botanical skylight lantern clerestory windows (4 panes -> total 16 glassPanes >= 14).
  for (const wx of [PLAN_MID - 12, PLAN_MID + 12]) {
    carveLatticeWindow(g, 'front', lanZ1, wx, lanBase + 5, 5, 10, mat, glassPanes, local);
    carveLatticeWindow(g, 'rear', lanZ0, wx, lanBase + 5, 5, 10, mat, glassPanes, local);
  }

  // 12 Cloth Parts (`clothParts >= 10`): Silk Gauze Canopies (`丝纱篷幔`) & Herbalist Guild Pennants (`药会旗幡`).
  // 6 Front pastel sage-green & blossom-ivory silk gauze awning drapes.
  const frontSilkSpecs = [
    [PLAN_A + 14, 0xa8d4ad],
    [PLAN_A + 30, 0xf2e4eb],
    [PLAN_A + 48, 0xa8d4ad],
    [PLAN_B - 48, 0xf2e4eb],
    [PLAN_B - 30, 0xa8d4ad],
    [PLAN_B - 14, 0xf2e4eb],
  ];
  for (const [ax, tint] of frontSilkSpecs) {
    clothParts.push({
      position: local(ax, PLATE - 9, PLAN_D + 7),
      size: [0.70, 1.05],
      tint,
      pin: 'top',
      amplitude: 0.08,
    });
  }
  // 4 Side silk gauze drapes (2 left + 2 right).
  for (const [az, tint] of [[89, 0xa8d4ad], [115, 0xf2e4eb]]) {
    clothParts.push({
      position: local(PLAN_A - 7, PLATE - 9, az),
      size: [0.70, 1.00],
      tint,
      rotationY: -Math.PI * 0.5,
      pin: 'top',
      amplitude: 0.08,
    });
    clothParts.push({
      position: local(PLAN_B + 7, PLATE - 9, az),
      size: [0.70, 1.00],
      tint,
      rotationY: Math.PI * 0.5,
      pin: 'top',
      amplitude: 0.08,
    });
  }
  // 2 Herbalist Guild pennants flanking the central arched entrance.
  clothParts.push({
    position: local(PLAN_MID - 20, PLATE - 17, PLAN_D + 5),
    size: [0.56, 1.8],
    tint: 0x4c9e66,
    pin: 'top',
    amplitude: 0.1,
  });
  clothParts.push({
    position: local(PLAN_MID + 20, PLATE - 17, PLAN_D + 5),
    size: [0.56, 1.8],
    tint: 0x4c9e66,
    pin: 'top',
    amplitude: 0.1,
  });

  // =========================================================================
  // 7. FINALIZE V3 MASTERCRAFT HANDLE WITH EXACT BUFFER-LEVEL GRADE SHIFT
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    planterBedFootings: true,
  });

  const shellSpec = Object.freeze({
    id,
    category: 'building',
    stories: 1,
    voxelSizeMeters: VS,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
  });

  const handle = finish(id, g, ctx, {
    craftTier: MASTER,
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  shiftHandleByGrade(handle, GRADE * VS);
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.2188},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.3188},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.2188},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0697,"y":0,"z":0.2297},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0697,"y":0,"z":-0.5203},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0697,"y":0,"z":0.2297},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0697,"y":0,"z":0.0756},"yaw":3.1416},"contactLocal":{"position":{"x":1.0697,"y":0,"z":-0.6244},"yaw":3.1416},"exitLocal":{"position":{"x":1.0697,"y":0,"z":0.0756},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.3188]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0697,0,-0.5203],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0697,0,-0.6244],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.9876,9.6125,7.7376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.168,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.8582,"z":0,"hx":2.0131,"hz":2.6363,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.0531,"z":0,"hx":1.8182,"hz":2.6363,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8516,0,0],[1.144,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.8582,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.0531,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.168,"z":0,"hx":1.7034,"hz":2.6363,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.7434,"z":0,"hx":2.1279,"hz":2.6363,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3163,0,0],[0.6795,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.168,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.7434,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
