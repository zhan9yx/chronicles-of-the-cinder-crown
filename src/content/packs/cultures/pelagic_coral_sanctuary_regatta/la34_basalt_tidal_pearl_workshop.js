import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_pi_bld_basalt_tidal_pearl_workshop';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const PLATE = 80; // +4.125m coastal workshop eaves

const PLAN_A = 38;
const PLAN_B = 186;
const PLAN_C = 42;
const PLAN_D = 130;
const PLAN_MID = 112;
const PARTITION_Z = 78; // Separates rear shell-carving workshop from front tidal arcade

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
    heightMeters: 38 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'tidal_pearl_front_arcade',
      name: '正面玄武岩潮汐养珠槽与贝雕展廊',
      story: 1,
      floorY: 0,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PARTITION_Z + 2, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'shell_carving_master_workshop',
      name: '后侧贝雕打磨与珍珠工坊间',
      story: 1,
      floorY: 0,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PARTITION_Z - 2 }),
    }),
  ]),
});

const waterBasinMeta = Object.freeze({
  id: 'tidal_pearl_cultivation_basins',
  dryMasonryCavity: true,
  floorY: -2 * VS,
  rimY: 8 * VS,
  basins: Object.freeze([
    Object.freeze({
      id: 'west_tidal_pearl_tank',
      boundsVoxels: Object.freeze({ x0: PLAN_A + 8, x1: PLAN_MID - 26, z0: PLAN_D + 2, z1: PLAN_D + 14 }),
      inlet: Object.freeze({ gx: PLAN_A + 8, gy: FLOOR_1 + 5, gz: PLAN_D + 8 }),
      outlet: Object.freeze({ gx: PLAN_MID - 26, gy: FLOOR_1 + 2, gz: PLAN_D + 14 }),
    }),
    Object.freeze({
      id: 'east_tidal_pearl_tank',
      boundsVoxels: Object.freeze({ x0: PLAN_MID + 26, x1: PLAN_B - 8, z0: PLAN_D + 2, z1: PLAN_D + 14 }),
      inlet: Object.freeze({ gx: PLAN_B - 8, gy: FLOOR_1 + 5, gz: PLAN_D + 8 }),
      outlet: Object.freeze({ gx: PLAN_MID + 26, gy: FLOOR_1 + 2, gz: PLAN_D + 14 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'basalt_tidal_pearl_workshop',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  minY: -(GRADE * VS),
  waterBasin: waterBasinMeta,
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

function addPearlLantern(g, x, y, z, mat) {
  g.box(x, y + 3, z, x, y + 6, z, mat.driftwoodDark);
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.shellTrim);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.pearlGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.motherOfPearl);
}

function addShellCarvingDisplay(g, cx, y0, cz, mat) {
  g.box(cx - 4, y0, cz - 3, cx + 4, y0 + 2, cz + 3, mat.driftwoodDark);
  g.box(cx - 3, y0 + 2, cz - 2, cx + 3, y0 + 6, cz + 2, mat.motherOfPearl);
  g.box(cx - 1, y0 + 6, cz - 1, cx + 1, y0 + 8, cz + 1, mat.pearlWhite);
  g.box(cx + 3, y0 + 2, cz - 1, cx + 4, y0 + 5, cz + 1, mat.coralPink);
}

function carveShellLatticeWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    g.box(centerAlong - halfW - 2, y0 - 1, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 2, mat.basaltCap);
    g.box(centerAlong - halfW - 1, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.driftwoodDark);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 1, y1 + 1, wallCoord + out * 2, mat.driftwoodDark);
    g.box(centerAlong - halfW - 2, y1, wallCoord - out, centerAlong + halfW + 2, y1 + 2, wallCoord + out * 2, mat.motherOfPearl);

    const barZ = wallCoord + out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.motherOfPearl);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.motherOfPearl);
    g.box(centerAlong - 2, y0 + Math.floor(height * 0.5) - 2, barZ, centerAlong + 2, y0 + Math.floor(height * 0.5) + 2, barZ, mat.tealAccent);

    const gz = wallCoord - out;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotation: [0, face === 'front' ? 0 : Math.PI, 0],
      tint: 0xc8ebe6,
      opacity: 0.42,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 4, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 4, wallCoord + out * 1);

    g.clear(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 1, centerAlong - halfW - 2, wallCoord + out * 2, y0, centerAlong + halfW + 2, mat.basaltCap);
    g.box(wallCoord, y0, centerAlong - halfW - 1, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.driftwoodDark);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 1, mat.driftwoodDark);
    g.box(wallCoord - out, y1, centerAlong - halfW - 2, wallCoord + out * 2, y1 + 2, centerAlong + halfW + 2, mat.motherOfPearl);

    const barX = wallCoord + out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.motherOfPearl);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.motherOfPearl);
    g.box(barX, y0 + Math.floor(height * 0.5) - 2, centerAlong - 2, barX, y0 + Math.floor(height * 0.5) + 2, centerAlong + 2, mat.tealAccent);

    const gx = wallCoord - out;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotation: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      tint: 0xc8ebe6,
      opacity: 0.42,
    });
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(232, 176, 184, VS);

  const mat = {
    basaltBase: paint('ashlar', 0x2e3136),
    basaltDark: paint('ashlar', 0x353940),
    basaltWall: paint('ashlar', 0x42474f),
    basaltCap: paint('ashlar', 0x616873),
    motherOfPearl: paint('plaster', 0xe8e4dc),
    pearlWhite: 0xf5f2eb,
    driftwood: paint('timber', 0x8f8272),
    driftwoodDark: paint('timber', 0x5c5246),
    shellTile: paint('tile', 0x4b7a78),
    shellTrim: paint('tile', 0x345c5a),
    tealAccent: 0x5fa69e,
    coralPink: 0xd9756c,
    coralOchre: 0xd99e5b,
    pearlGlow: shadeColorHex(0xffe9b3, 1.0),
  };

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. VOLCANIC BASALT REEF PLINTH, STEPS & DRY-MASONRY TIDAL PEARL TANKS (TO gy=0)
  // =========================================================================
  g.box(PLAN_A - 7, 0, PLAN_C - 7, PLAN_B + 7, 6, PLAN_D + 7, mat.basaltBase);
  g.box(PLAN_A - 5, 6, PLAN_C - 5, PLAN_B + 5, GRADE - 1, PLAN_D + 5, mat.basaltDark);
  g.box(PLAN_A - 5, GRADE - 1, PLAN_C - 5, PLAN_B + 5, GRADE, PLAN_D + 5, mat.basaltCap);
  g.box(PLAN_A + 2, FLOOR_1, PLAN_C + 2, PLAN_B - 2, FLOOR_1, PLAN_D - 2, mat.basaltWall);

  // Central basalt reef entry steps grounded solidly to gy=0.
  for (let step = 0; step < 5; step += 1) {
    const sy = Math.max(2, GRADE - step * 2 - 2);
    g.box(PLAN_MID - 20, 0, PLAN_D + 5 + step * 2, PLAN_MID + 20, sy, PLAN_D + 6 + step * 2, mat.basaltBase);
    g.box(PLAN_MID - 20, sy, PLAN_D + 5 + step * 2, PLAN_MID + 20, sy, PLAN_D + 6 + step * 2, mat.basaltCap);
  }

  // Twin Front Dry-Masonry Tidal Pearl-Cultivation Stone Tanks (`正面干砌潮汐养珠空石槽`, 100% solid to gy=0, ZERO water voxels!).
  for (const [tx0, tx1, inletX, outletX] of [
    [PLAN_A + 6, PLAN_MID - 24, PLAN_A + 8, PLAN_MID - 26],
    [PLAN_MID + 24, PLAN_B - 6, PLAN_B - 8, PLAN_MID + 26],
  ]) {
    // Solid basalt foundation & raised dry-masonry stone tank walls (`rimY = +8 * VS`).
    g.box(tx0, 0, PLAN_D, tx1, GRADE + 8, PLAN_D + 16, mat.basaltBase);
    g.box(tx0 - 1, GRADE + 7, PLAN_D, tx1 + 1, GRADE + 8, PLAN_D + 17, mat.basaltCap);
    // Carve dry stone basin cavity down to `FLOOR_1 - 2` (`floorY = -2 * VS`), completely empty of water!
    g.clear(tx0 + 2, FLOOR_1 - 2, PLAN_D + 2, tx1 - 2, GRADE + 10, PLAN_D + 14);
    // Tidal stone inlet & outlet sluice notches.
    g.clear(inletX - 1, FLOOR_1 + 4, PLAN_D + 7, inletX + 1, FLOOR_1 + 7, PLAN_D + 9);
    g.clear(outletX - 1, FLOOR_1 + 1, PLAN_D + 14, outletX + 1, FLOOR_1 + 4, PLAN_D + 17);
    // Coral accents perched on outer stone tank rim corners.
    g.box(tx0, GRADE + 9, PLAN_D + 14, tx0 + 2, GRADE + 12, PLAN_D + 16, mat.coralPink);
    g.box(tx1 - 2, GRADE + 9, PLAN_D + 14, tx1, GRADE + 12, PLAN_D + 16, mat.coralOchre);
  }

  // =========================================================================
  // 2. REAR ENCLOSED SHELL-CARVING MASTER WORKSHOP (z = PLAN_C .. PARTITION_Z)
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, PLATE, PARTITION_Z, mat.basaltWall);
  g.clear(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 3, PARTITION_Z - 4);
  // Wide interior doorway connecting rear carving workshop to front tidal arcade.
  g.clear(PLAN_MID - 10, FLOOR_1 + 1, PARTITION_Z - 5, PLAN_MID + 10, FLOOR_1 + 32, PARTITION_Z + 2);
  g.box(PLAN_MID - 12, FLOOR_1 + 1, PARTITION_Z - 2, PLAN_MID - 10, FLOOR_1 + 33, PARTITION_Z + 1, mat.driftwoodDark);
  g.box(PLAN_MID + 10, FLOOR_1 + 1, PARTITION_Z - 2, PLAN_MID + 12, FLOOR_1 + 33, PARTITION_Z + 1, mat.driftwoodDark);
  g.box(PLAN_MID - 13, FLOOR_1 + 32, PARTITION_Z - 2, PLAN_MID + 13, FLOOR_1 + 35, PARTITION_Z + 1, mat.driftwood);

  // Basalt stringcourses, coral frieze & rear stepped piers grounded to gy=0.
  g.box(PLAN_A - 2, 46, PLAN_C - 2, PLAN_B + 2, 48, PARTITION_Z + 1, mat.basaltCap);
  g.clear(PLAN_A + 4, 46, PLAN_C + 4, PLAN_B - 4, 48, PARTITION_Z - 4);
  g.box(PLAN_A - 2, 62, PLAN_C - 2, PLAN_B + 2, 64, PARTITION_Z + 1, mat.driftwoodDark);
  g.clear(PLAN_A + 4, 62, PLAN_C + 4, PLAN_B - 4, 64, PARTITION_Z - 4);
  for (const bx of [PLAN_A + 14, PLAN_A + 46, PLAN_MID - 16, PLAN_MID + 16, PLAN_B - 46, PLAN_B - 14]) {
    steppedPier(stampRear, { center: bx, base: 0, spring: 46, half: 3, stone: mat.basaltDark, trim: mat.basaltCap });
    g.box(bx - 2, 47, PLAN_C - 3, bx + 2, PLATE, PLAN_C, mat.driftwoodDark);
  }

  // =========================================================================
  // 3. BASALT ARCH COLUMNS, DRIFTWOOD BEAMS & SHELL-CARVING DISPLAY COUNTERS
  // =========================================================================
  const frontPostsX = [PLAN_A + 2, PLAN_A + 26, PLAN_A + 50, PLAN_MID - 20, PLAN_MID + 20, PLAN_B - 50, PLAN_B - 26, PLAN_B - 2];
  for (const px of frontPostsX) {
    g.box(px - 4, 0, PLAN_D - 4, px + 4, GRADE + 12, PLAN_D + 4, mat.basaltBase);
    g.box(px - 5, GRADE + 12, PLAN_D - 5, px + 5, GRADE + 14, PLAN_D + 5, mat.basaltCap);
    g.box(px - 2, GRADE + 14, PLAN_D - 2, px + 2, PLATE, PLAN_D + 2, mat.basaltDark);
    g.box(px - 3, GRADE + 28, PLAN_D - 3, px + 3, GRADE + 30, PLAN_D + 3, mat.driftwood);
    g.box(px - 3, PLATE - 18, PLAN_D - 3, px + 3, PLATE - 15, PLAN_D + 4, mat.driftwood);
    g.box(px - 3, PLATE - 8, PLAN_D - 3, px + 3, PLATE, PLAN_D + 3, mat.driftwoodDark);
  }

  // Side basalt arcade columns & rear stepped piers (100% solid to gy=0).
  for (const sx of [PLAN_A + 2, PLAN_B - 2]) {
    for (const sz of [PARTITION_Z, 104]) {
      g.box(sx - 4, 0, sz - 4, sx + 4, GRADE + 12, sz + 4, mat.basaltBase);
      g.box(sx - 5, GRADE + 12, sz - 5, sx + 5, GRADE + 14, sz + 5, mat.basaltCap);
      g.box(sx - 2, GRADE + 14, sz - 2, sx + 2, PLATE, sz + 2, mat.basaltDark);
      g.box(sx - 3, GRADE + 28, sz - 3, sx + 3, GRADE + 30, sz + 3, mat.driftwood);
      g.box(sx - 3, PLATE - 8, sz - 3, sx + 3, PLATE, sz + 3, mat.driftwoodDark);
    }
  }
  for (const bz of [PLAN_C + 12, PLAN_C + 26]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: 46, half: 3, stone: mat.basaltDark, trim: mat.basaltCap });
    steppedPier(stampRight, { center: bz, base: 0, spring: 46, half: 3, stone: mat.basaltDark, trim: mat.basaltCap });
  }

  // Heavy driftwood ring-beam & projecting coastal rafter-tail brackets around all 4 eaves.
  g.box(PLAN_A - 3, PLATE - 6, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, mat.driftwoodDark);
  g.clear(PLAN_A + 3, PLATE - 6, PLAN_C + 3, PLAN_B - 3, PLATE, PLAN_D - 3);
  for (let cx = PLAN_A + 6; cx <= PLAN_B - 6; cx += 10) {
    g.box(cx - 1, PLATE - 9, PLAN_D + 1, cx + 1, PLATE - 6, PLAN_D + 5, mat.driftwood);
    g.box(cx - 1, PLATE - 9, PLAN_C - 5, cx + 1, PLATE - 6, PLAN_C - 1, mat.driftwood);
  }
  for (let cz = PLAN_C + 6; cz <= PLAN_D - 6; cz += 10) {
    g.box(PLAN_A - 5, PLATE - 9, cz - 1, PLAN_A - 1, PLATE - 6, cz + 1, mat.driftwood);
    g.box(PLAN_B + 1, PLATE - 9, cz - 1, PLAN_B + 5, PLATE - 6, cz + 1, mat.driftwood);
  }

  // Volcanic basalt & coral-keyed arcade arches across Front, Left & Right open bays.
  for (const [cx, rad] of [[PLAN_A + 14, 10], [PLAN_A + 38, 10], [PLAN_MID, 16], [PLAN_B - 38, 10], [PLAN_B - 14, 10]]) {
    archRing(stampFront, {
      center: cx,
      spring: PLATE - 18,
      radius: rad,
      thickness: 3,
      depth: 4,
      stone: mat.basaltCap,
      joint: mat.basaltDark,
      key: mat.coralPink,
    });
  }
  // Overhead driftwood transom rail & hanging mother-of-pearl wind-chime shells.
  for (const [x0, x1] of [[PLAN_A + 4, PLAN_MID - 22], [PLAN_MID + 22, PLAN_B - 4]]) {
    g.box(x0, PLATE - 21, PLAN_D - 1, x1, PLATE - 18, PLAN_D + 3, mat.driftwoodDark);
    for (let sx = x0 + 6; sx <= x1 - 6; sx += 8) {
      g.box(sx - 1, PLATE - 27, PLAN_D + 1, sx + 1, PLATE - 21, PLAN_D + 2, mat.motherOfPearl);
    }
  }
  for (const cz of [91, 117]) {
    archRing(stampLeft, {
      center: cz,
      spring: PLATE - 16,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: mat.basaltCap,
      joint: mat.basaltDark,
      key: mat.coralOchre,
    });
    archRing(stampRight, {
      center: cz,
      spring: PLATE - 16,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: mat.basaltCap,
      joint: mat.basaltDark,
      key: mat.coralPink,
    });
  }

  // Dual-side & front shell-carving display counters (`贝雕展台`, 100% solid stone bases down to gy=0).
  for (const [x0, x1] of [[PLAN_A + 8, PLAN_MID - 24], [PLAN_MID + 24, PLAN_B - 8]]) {
    g.box(x0, 0, PLAN_D - 8, x1, GRADE + 12, PLAN_D - 1, mat.basaltDark);
    g.box(x0 - 1, GRADE + 12, PLAN_D - 9, x1 + 1, GRADE + 14, PLAN_D, mat.driftwood);
    addShellCarvingDisplay(g, x0 + 10, GRADE + 15, PLAN_D - 4, mat);
    addShellCarvingDisplay(g, x1 - 10, GRADE + 15, PLAN_D - 4, mat);
  }
  for (const [sideX, outSign] of [[PLAN_A, -1], [PLAN_B, 1]]) {
    const x0 = Math.min(sideX - outSign * 6, sideX + outSign * 4);
    const x1 = Math.max(sideX - outSign * 6, sideX + outSign * 4);
    g.box(x0, 0, PARTITION_Z + 6, x1, GRADE + 12, PLAN_D - 8, mat.basaltDark);
    g.box(x0 - 1, GRADE + 12, PARTITION_Z + 5, x1 + 1, GRADE + 14, PLAN_D - 7, mat.driftwood);
    addShellCarvingDisplay(g, sideX, GRADE + 15, PARTITION_Z + 16, mat);
    addShellCarvingDisplay(g, sideX, GRADE + 15, PLAN_D - 18, mat);
    g.box(Math.min(sideX - outSign, sideX + outSign * 3), PLATE - 21, PARTITION_Z + 4, Math.max(sideX - outSign, sideX + outSign * 3), PLATE - 18, PLAN_D - 4, mat.driftwoodDark);
  }

  // =========================================================================
  // 4. WALKABLE INTERIOR: SHELL-CARVING BENCH, PEARL SORTING RACKS & PEARL LANTERNS
  // =========================================================================
  g.box(PLAN_A + 10, FLOOR_1 + 1, PLAN_C + 8, PLAN_A + 38, FLOOR_1 + 12, PLAN_C + 18, mat.driftwoodDark);
  g.box(PLAN_A + 9, FLOOR_1 + 12, PLAN_C + 7, PLAN_A + 39, FLOOR_1 + 13, PLAN_C + 19, mat.driftwood);
  addShellCarvingDisplay(g, PLAN_A + 22, FLOOR_1 + 14, PLAN_C + 13, mat);
  g.box(PLAN_B - 38, FLOOR_1 + 1, PLAN_C + 8, PLAN_B - 10, FLOOR_1 + 24, PLAN_C + 16, mat.driftwoodDark);
  g.box(PLAN_B - 36, FLOOR_1 + 8, PLAN_C + 9, PLAN_B - 12, FLOOR_1 + 12, PLAN_C + 16, mat.motherOfPearl);
  g.box(PLAN_B - 36, FLOOR_1 + 16, PLAN_C + 9, PLAN_B - 12, FLOOR_1 + 20, PLAN_C + 16, mat.coralPink);
  for (const bx of [PLAN_A + 26, PLAN_MID - 20, PLAN_MID + 20, PLAN_B - 26]) {
    g.box(bx - 2, PLATE - 5, PLAN_C + 4, bx + 2, PLATE - 2, PLAN_D - 2, mat.driftwood);
  }

  // Mother-of-Pearl Hanging Lanterns (`珍珠母贝提灯`, `emissive_lamp`).
  addPearlLantern(g, PLAN_MID - 20, PLATE - 15, PLAN_D + 5, mat);
  addPearlLantern(g, PLAN_MID + 20, PLATE - 15, PLAN_D + 5, mat);
  addPearlLantern(g, PLAN_A + 14, PLATE - 15, PLAN_D + 5, mat);
  addPearlLantern(g, PLAN_B - 14, PLATE - 15, PLAN_D + 5, mat);
  addPearlLantern(g, PLAN_A - 4, PLATE - 15, 104, mat);
  addPearlLantern(g, PLAN_B + 4, PLATE - 15, 104, mat);
  addPearlLantern(g, PLAN_A + 30, PLATE - 15, PLAN_C - 4, mat);
  addPearlLantern(g, PLAN_B - 30, PLATE - 15, PLAN_C - 4, mat);

  // =========================================================================
  // 5. SHELL-SCALE UPSWEPT ROOF, CORAL-REEF RIDGE CREST & SKYLIGHT CUPOLA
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
    cover: mat.shellTile,
    wall: mat.basaltWall,
    over: 7,
  });
  // Pearl-trimmed eaves border & branching coral-reef stone ridge crest (`珊瑚礁石饰脊`).
  g.box(PLAN_A - 7, PLATE + 1, PLAN_D + 4, PLAN_B + 7, PLATE + 3, PLAN_D + 7, mat.motherOfPearl);
  g.box(PLAN_A - 7, PLATE + 1, PLAN_C - 7, PLAN_B + 7, PLATE + 3, PLAN_C - 4, mat.motherOfPearl);
  g.box(PLAN_A - 7, PLATE + 31, 85, PLAN_B + 7, PLATE + 35, 87, mat.coralPink);
  for (let rx = PLAN_A; rx <= PLAN_B; rx += 12) {
    g.box(rx - 1, PLATE + 35, 85, rx + 1, PLATE + 40, 87, (rx % 24 === 0) ? mat.coralPink : mat.coralOchre);
  }

  // Coastal gable trusses & pearl finial spires on Left & Right gables.
  for (const gx of [PLAN_A - 1, PLAN_B + 1]) {
    g.box(gx, PLATE, 85, gx, PLATE + 31, 87, mat.driftwoodDark);
    g.box(gx, PLATE + 11, 66, gx, PLATE + 13, 106, mat.driftwood);
    g.box(gx, PLATE + 21, 75, gx, PLATE + 23, 97, mat.driftwood);
    g.box(gx - 1, PLATE + 35, 85, gx + 1, PLATE + 42, 87, mat.pearlWhite);
  }

  // Central Driftwood Coastal Skylight Cupola straddling the ridge (adds 6 clerestory glassPanes).
  const cupX0 = PLAN_MID - 28;
  const cupX1 = PLAN_MID + 28;
  const cupZ0 = 76;
  const cupZ1 = 96;
  const cupBase = PLATE + 22;
  const cupPlate = PLATE + 44;
  g.box(cupX0, cupBase, cupZ0, cupX1, cupPlate, cupZ1, mat.driftwood);
  g.clear(cupX0 + 3, cupBase + 2, cupZ0 + 3, cupX1 - 3, cupPlate - 2, cupZ1 - 3);
  for (const cx of [cupX0, PLAN_MID - 10, PLAN_MID + 10, cupX1]) {
    g.box(cx - 1, cupBase, cupZ0 - 1, cx + 1, cupPlate, cupZ0 + 1, mat.driftwoodDark);
    g.box(cx - 1, cupBase, cupZ1 - 1, cx + 1, cupPlate, cupZ1 + 1, mat.driftwoodDark);
  }
  lockRoof(g, {
    x0: cupX0,
    x1: cupX1,
    z0: cupZ0,
    z1: cupZ1,
    plate: cupPlate,
    rise: 12,
    hip: false,
    kick: 2,
    sag: 0,
    cover: mat.shellTrim,
    wall: mat.driftwood,
    over: 4,
  });
  // Carved pearl-orb finial crowning the cupola peak.
  g.box(PLAN_MID - 1, cupPlate + 12, 85, PLAN_MID + 1, cupPlate + 18, 87, mat.coralOchre);
  g.box(PLAN_MID - 2, cupPlate + 18, 84, PLAN_MID + 2, cupPlate + 22, 88, mat.pearlWhite);

  // =========================================================================
  // 6. COMPUTE OCCUPIED CENTER & CARVE 18 SHELL-LATTICE WINDOWS + 14 CLOTH AWNINGS/FLAGS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Rear shell-carving workshop windows (6 panes).
  for (const wx of [PLAN_A + 30, PLAN_A + 62, PLAN_B - 62, PLAN_B - 30]) {
    carveShellLatticeWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 19, 6, 17, mat, glassPanes, local);
  }
  carveShellLatticeWindow(g, 'rear', PLAN_C, PLAN_MID, FLOOR_1 + 19, 6, 17, mat, glassPanes, local);
  carveShellLatticeWindow(g, 'rear', PLAN_C, PLAN_MID, FLOOR_1 + 41, 6, 12, mat, glassPanes, local);

  // Left & Right flank rear-workshop windows (4 panes).
  carveShellLatticeWindow(g, 'left', PLAN_A, PLAN_C + 18, FLOOR_1 + 19, 5, 17, mat, glassPanes, local);
  carveShellLatticeWindow(g, 'left', PLAN_A, PLAN_C + 18, FLOOR_1 + 42, 5, 12, mat, glassPanes, local);
  carveShellLatticeWindow(g, 'right', PLAN_B, PLAN_C + 18, FLOOR_1 + 19, 5, 17, mat, glassPanes, local);
  carveShellLatticeWindow(g, 'right', PLAN_B, PLAN_C + 18, FLOOR_1 + 42, 5, 12, mat, glassPanes, local);

  // Interior partition windows looking into the front tidal arcade (2 panes).
  carveShellLatticeWindow(g, 'front', PARTITION_Z, PLAN_A + 34, FLOOR_1 + 19, 7, 16, mat, glassPanes, local);
  carveShellLatticeWindow(g, 'front', PARTITION_Z, PLAN_B - 34, FLOOR_1 + 19, 7, 16, mat, glassPanes, local);

  // Coastal skylight cupola clerestory windows (6 panes -> total 18 glassPanes >= 16).
  for (const wx of [PLAN_MID - 18, PLAN_MID, PLAN_MID + 18]) {
    carveShellLatticeWindow(g, 'front', cupZ1, wx, cupBase + 6, 5, 10, mat, glassPanes, local);
    carveShellLatticeWindow(g, 'rear', cupZ0, wx, cupBase + 6, 5, 10, mat, glassPanes, local);
  }

  // 14 Cloth Parts (`clothParts >= 12`, all `pin: 'top'`): Sea-Breeze Canvas Awnings & Pearl-Workshop Pennants.
  // 6 Front alternating sea-foam teal & pearl-ivory canvas shade awnings.
  const frontAwningSpecs = [
    [PLAN_A + 14, 0x4b8f8c],
    [PLAN_A + 30, 0xede9e1],
    [PLAN_A + 48, 0x4b8f8c],
    [PLAN_B - 48, 0xede9e1],
    [PLAN_B - 30, 0x4b8f8c],
    [PLAN_B - 14, 0xede9e1],
  ];
  for (const [ax, tint] of frontAwningSpecs) {
    clothParts.push({
      position: local(ax, PLATE - 9, PLAN_D + 7),
      size: [0.85, 1.05],
      tint,
      pin: 'top',
      amplitude: 0.08,
    });
  }
  // 4 Side canvas shade awnings (2 left + 2 right).
  for (const [az, tint] of [[91, 0x4b8f8c], [117, 0xede9e1]]) {
    clothParts.push({
      position: local(PLAN_A - 7, PLATE - 9, az),
      size: [1.1, 1.0],
      tint,
      rotation: [0, -Math.PI * 0.5, 0],
      pin: 'top',
      amplitude: 0.08,
    });
    clothParts.push({
      position: local(PLAN_B + 7, PLATE - 9, az),
      size: [1.1, 1.0],
      tint,
      rotation: [0, Math.PI * 0.5, 0],
      pin: 'top',
      amplitude: 0.08,
    });
  }
  // 4 Coral-pink & sea-teal pearl-workshop festive pennants (2 front + 2 rear).
  for (const [bx, tint] of [[PLAN_MID - 20, 0xd96b62], [PLAN_MID + 20, 0xd96b62]]) {
    clothParts.push({
      position: local(bx, PLATE - 17, PLAN_D + 5),
      size: [0.58, 1.85],
      tint,
      pin: 'top',
      amplitude: 0.1,
    });
  }
  for (const [bx, tint] of [[PLAN_A + 46, 0x4b8f8c], [PLAN_B - 46, 0xd96b62]]) {
    clothParts.push({
      position: local(bx, PLATE - 16, PLAN_C - 5),
      size: [0.62, 1.9],
      tint,
      rotation: [0, Math.PI, 0],
      pin: 'top',
      amplitude: 0.1,
    });
  }

  // =========================================================================
  // 7. FINALIZE V3 MASTERCRAFT HANDLE WITH EXACT BUFFER-LEVEL GRADE SHIFT
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    tidalBasinFootings: true,
  });

  const shellSpec = Object.freeze({
    id,
    category: 'building',
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plan: facadePlan,
    rooms: interiorMeta.rooms,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    waterBasin: waterBasinMeta,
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

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = [];

  shiftHandleByGrade(handle, GRADE * VS);
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,8.375,7.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.1,"hz":2.85,"floorY":0,"ceiling":7.1187}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":-1.8665,"z":0,"hx":2.2335,"hz":2.85,"floorY":0,"ceiling":7.1187},{"roomId":"main_zone_alcove","floorId":0,"floorY":0,"ceiling":7.1187,"kind":"alcove","x":2.3585,"z":0,"hx":1.7415,"hz":2.85}],"connectors":[{"id":"door_alt_main_zone_alcove","kind":"doorway","from":"main_zone","to":"main_zone_alcove","points":[[-0.5264,0,0],[1.3136,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8665,0,0]},{"id":"main_zone_alcove_target","kind":"room","at":[2.3585,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.atomicSpec = atomicSpec;
    handle.kineticParts = kineticParts;
    handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_pearl_workshop_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_pearl_workshop_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.0 }) }),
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
      id: 'tidal_pearl_workshop_station',
      kind: 'station',
      domain: 'pearl_cultivation',
      socket: 'sock_pearl_workshop_station',
      at: Object.freeze([0, 0.9, 0.8]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_tidal_pearl_tank',
    closedShell: true,
    initialMass: 0,
    capacityL: 120,
    spillRimY: waterBasinMeta.rimY,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_tidal_pearl_tank_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: -2.2, y: waterBasinMeta.rimY, z: 1.8 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.35,
      }),
    ]),
  }),
  Object.freeze({
    id: 'east_tidal_pearl_tank',
    closedShell: true,
    initialMass: 0,
    capacityL: 120,
    spillRimY: waterBasinMeta.rimY,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_tidal_pearl_tank_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 2.2, y: waterBasinMeta.rimY, z: 1.8 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.35,
      }),
    ]),
  }),
]);
