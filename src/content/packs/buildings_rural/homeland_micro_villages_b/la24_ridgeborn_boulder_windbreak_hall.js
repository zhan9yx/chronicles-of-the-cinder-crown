import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_ridgeborn_boulder_windbreak_hall';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const PLATE = 76; // +3.875m low-slung wind-resistant eaves

const PLAN_A = 36;
const PLAN_B = 188;
const PLAN_C = 42;
const PLAN_D = 132;
const PLAN_MID = 112;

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
    widthMeters: 20 * VS,
    heightMeters: 30 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ridgeborn_warmstone_council_hall',
      name: '暖石地坪山岭议事避风厅',
      story: 1,
      floorY: 0,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 5, x1: PLAN_B - 5, z0: PLAN_C + 5, z1: PLAN_D - 5 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'ridgeborn_boulder_windbreak_hall',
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

function addIronCageLantern(g, x, y, z, mat) {
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, mat.iron);
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, mat.iron);
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, mat.lampGlow, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 2, z + 2, mat.iron);
}

function carveBoulderWindow(g, face, wallCoord, centerAlong, y0, halfW, height, mat, glassPanes, local) {
  const y1 = y0 + height;
  const openW = halfW * 2 - 1;
  const openH = height - 1;

  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const zMin = Math.min(wallCoord - out * 5, wallCoord + out * 1);
    const zMax = Math.max(wallCoord - out * 5, wallCoord + out * 1);

    g.clear(centerAlong - halfW + 1, y0 + 1, zMin, centerAlong + halfW - 1, y1 - 1, zMax);

    // Thick rough-hewn limestone sill, jambs & heavy monolith lintel.
    g.box(centerAlong - halfW - 2, y0 - 2, wallCoord - out, centerAlong + halfW + 2, y0, wallCoord + out * 3, mat.boulderCap);
    g.box(centerAlong - halfW - 2, y0, wallCoord, centerAlong - halfW, y1 + 1, wallCoord + out * 2, mat.trim);
    g.box(centerAlong + halfW, y0, wallCoord, centerAlong + halfW + 2, y1 + 1, wallCoord + out * 2, mat.trim);
    g.box(centerAlong - halfW - 3, y1, wallCoord - out, centerAlong + halfW + 3, y1 + 3, wallCoord + out * 3, mat.boulderCap);

    const barZ = wallCoord - out;
    g.box(centerAlong, y0 + 1, barZ, centerAlong, y1 - 1, barZ, mat.iron);
    g.box(centerAlong - halfW + 1, y0 + Math.floor(height * 0.5), barZ, centerAlong + halfW - 1, y0 + Math.floor(height * 0.5), barZ, mat.iron);

    const gz = wallCoord - out * 2;
    glassPanes.push({
      position: local(centerAlong + 0.5, y0 + height * 0.5, gz + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'front' ? 0 : Math.PI,
      tint: 0x9ab5c2,
      opacity: 0.44,
    });
  } else {
    const out = face === 'right' ? 1 : -1;
    const xMin = Math.min(wallCoord - out * 5, wallCoord + out * 1);
    const xMax = Math.max(wallCoord - out * 5, wallCoord + out * 1);

    g.clear(xMin, y0 + 1, centerAlong - halfW + 1, xMax, y1 - 1, centerAlong + halfW - 1);

    g.box(wallCoord - out, y0 - 2, centerAlong - halfW - 2, wallCoord + out * 3, y0, centerAlong + halfW + 2, mat.boulderCap);
    g.box(wallCoord, y0, centerAlong - halfW - 2, wallCoord + out * 2, y1 + 1, centerAlong - halfW, mat.trim);
    g.box(wallCoord, y0, centerAlong + halfW, wallCoord + out * 2, y1 + 1, centerAlong + halfW + 2, mat.trim);
    g.box(wallCoord - out, y1, centerAlong - halfW - 3, wallCoord + out * 3, y1 + 3, centerAlong + halfW + 3, mat.boulderCap);

    const barX = wallCoord - out;
    g.box(barX, y0 + 1, centerAlong, barX, y1 - 1, centerAlong, mat.iron);
    g.box(barX, y0 + Math.floor(height * 0.5), centerAlong - halfW + 1, barX, y0 + Math.floor(height * 0.5), centerAlong + halfW - 1, mat.iron);

    const gx = wallCoord - out * 2;
    glassPanes.push({
      position: local(gx + 0.5, y0 + height * 0.5, centerAlong + 0.5),
      size: [openW * VS, openH * VS],
      rotationY: face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5,
      tint: 0x9ab5c2,
      opacity: 0.44,
    });
  }
}

function addBoulderDormer(g, cx, zFace, baseY, outSign, mat, glassPanes, local) {
  const halfW = 6;
  const h = 12;
  const depth = 11;
  const zBack = zFace - outSign * depth;
  const z0 = Math.min(zFace, zBack);
  const z1 = Math.max(zFace, zBack);

  g.box(cx - halfW, baseY, z0, cx + halfW, baseY + h, z1, mat.boulderDark);
  g.clear(cx - halfW + 2, baseY + 2, z0 + 1, cx + halfW - 2, baseY + h - 2, z1 - 1);
  g.clear(cx - halfW + 2, baseY + 2, zFace - outSign * 2, cx + halfW - 2, baseY + h - 2, zFace + outSign);

  g.box(cx - halfW - 1, baseY, zFace, cx + halfW + 1, baseY + 1, zFace + outSign * 2, mat.trim);
  g.box(cx, baseY + 2, zFace, cx, baseY + h - 2, zFace, mat.iron);
  for (let step = 0; step <= halfW + 2; step += 1) {
    const ry = baseY + h + step;
    const span = halfW + 2 - step;
    g.box(cx - span, ry, z0 - 1, cx + span, ry, z1 + 1, mat.roofSlab);
    g.box(cx - span, ry, zFace + outSign, cx + span, ry, zFace + outSign * 2, mat.timberDark);
  }

  glassPanes.push({
    position: local(cx + 0.5, baseY + h * 0.5, zFace - outSign + 0.5),
    size: [(halfW * 2 - 4) * VS, (h - 4) * VS],
    rotationY: outSign > 0 ? 0 : Math.PI,
    tint: 0x9ab5c2,
    opacity: 0.44,
  });
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(228, 160, 180, VS);

  const mat = {
    boulderBase: paint('ashlar', 0x4b4f54),
    boulderCap: paint('ashlar', 0x6c7075),
    boulderWall: paint('ashlar', 0x7c7f82),
    boulderDark: paint('ashlar', 0x606366),
    trim: 0x999c9e,
    trimDark: 0x737678,
    timber: 0x573b24,
    timberDark: 0x3b2717,
    timberLight: 0x785436,
    firewood: 0x87623e,
    iron: 0x2b3036,
    roofSlab: 0x454b52,
    roofRidge: 0x2f343a,
    warmStone: 0x7d766b,
    lampGlow: shadeColorHex(0xffcf66, 1.0),
  };
  {
    const matByFn = new Map([
      [mat.boulderBase, 'stone'],
      [mat.boulderCap, 'stone'],
      [mat.boulderWall, 'stone'],
      [mat.boulderDark, 'stone'],
    ]);
    const matByHex = new Map([
      [mat.trim, 'ashlar'], [mat.trimDark, 'ashlar'], [mat.warmStone, 'stone'],
      [mat.timber, 'timber'], [mat.timberDark, 'timber'], [mat.timberLight, 'timber'], [mat.firewood, 'endgrain'],
      [mat.iron, 'iron'],
      [mat.roofSlab, 'tile'], [mat.roofRidge, 'tile'],
      [mat.lampGlow, 'emissive_rune'],
    ]);
    const paletteRgb = [...matByHex.entries()].map(([h, m]) => [(h >> 16) & 255, (h >> 8) & 255, h & 255, m]);
    const pickHex = (h) => {
      const k = h & 0xffffff;
      const exact = matByHex.get(k);
      if (exact) return exact;
      const r = (k >> 16) & 255, gr = (k >> 8) & 255, b = k & 255;
      let best = 'stone', bestD = Infinity;
      for (const [pr, pg, pb, m] of paletteRgb) {
        const d = (r - pr) ** 2 + (gr - pg) ** 2 + (b - pb) ** 2;
        if (d < bestD) { bestD = d; best = m; }
      }
      return best;
    };
    const origBox = g.box.bind(g);
    const origSet = g.set.bind(g);
    let activeMat = null;
    g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
      if (matKey == null || matKey === 1) {
        const resolved = typeof colorHex === 'function' ? (matByFn.get(colorHex) || 'stone') : pickHex(colorHex);
        const prev = activeMat;
        activeMat = resolved;
        try { return origBox(x0, y0, z0, x1, y1, z1, colorHex, resolved); } finally { activeMat = prev; }
      }
      return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
    };
    g.set = (x, y, z, colorHex, matKey = 1) => {
      if (matKey == null || matKey === 1) {
        return origSet(x, y, z, colorHex, activeMat || pickHex(colorHex));
      }
      return origSet(x, y, z, colorHex, matKey);
    };
  }

  const stampFront = wallFrame(g, 'front', PLAN_D);
  const stampRear = wallFrame(g, 'rear', PLAN_C);
  const stampLeft = wallFrame(g, 'left', PLAN_A);
  const stampRight = wallFrame(g, 'right', PLAN_B);

  // =========================================================================
  // 1. CYCLOPEAN BOULDER PLINTH, SLOPED WING-WALLS & WINDWARD CURVED BAFFLE (TO gy=0)
  // =========================================================================
  // Heavy battered boulder plinth grounded solidly to gy=0.
  for (let tier = 0; tier < 4; tier += 1) {
    const out = 8 - tier * 2;
    const y0 = tier * 4;
    g.box(PLAN_A - out, y0, PLAN_C - out, PLAN_B + out, y0 + 4, PLAN_D + out, mat.boulderBase);
  }
  g.box(PLAN_A - 3, GRADE - 1, PLAN_C - 3, PLAN_B + 3, GRADE + 1, PLAN_D + 3, mat.boulderCap);

  // Sloped boulder corner wing-walls anchoring all 4 corners down to gy=0.
  for (const cx of [PLAN_A - 2, PLAN_B + 2]) {
    for (const cz of [PLAN_C - 2, PLAN_D + 2]) {
      const sx = cx < PLAN_MID ? -1 : 1;
      const sz = cz < 87 ? -1 : 1;
      for (let step = 0; step < 5; step += 1) {
        const y0 = step * 10;
        const reach = 12 - step * 2;
        g.box(
          Math.min(cx, cx + sx * reach),
          y0,
          Math.min(cz, cz + sz * reach),
          Math.max(cx, cx + sx * reach),
          y0 + 10,
          Math.max(cz, cz + sz * reach),
          step < 2 ? mat.boulderBase : mat.boulderDark,
        );
      }
    }
  }

  // Windward Curved Boulder Windbreak Glacis integrated on Rear (solid to gy=0, terraced so upper facade relief stays bold).
  for (let x = PLAN_A + 12; x <= PLAN_B - 12; x += 1) {
    const u = (x - PLAN_MID) / 64;
    const archFactor = Math.max(0, 1 - u * u);
    const curveOut = 3 + Math.round(7 * archFactor);
    const bz = PLAN_C - curveOut;
    const wallH = 22 + Math.round(10 * archFactor);
    // Stepped wind-deflector glacis with alternating boulder ribs.
    const ribBoost = Math.abs((x - PLAN_MID) % 10) <= 1 ? 2 : 0;
    g.box(x, 0, bz - 2 - ribBoost, x, 14, PLAN_C - 1, mat.boulderBase);
    g.box(x, 14, bz - ribBoost, x, wallH, PLAN_C - 1, mat.boulderDark);
    g.box(x, wallH, bz - ribBoost, x, wallH + 2, PLAN_C - 1, mat.boulderCap);
  }

  // Front stone-arched entrance porch platform & approach steps grounded to gy=0.
  const porchZ1 = PLAN_D + 16;
  g.box(PLAN_MID - 18, 0, PLAN_D + 1, PLAN_MID + 18, GRADE, porchZ1, mat.boulderBase);
  g.box(PLAN_MID - 19, GRADE - 1, PLAN_D + 1, PLAN_MID + 19, GRADE, porchZ1, mat.boulderCap);
  for (let step = 0; step < 7; step += 1) {
    const sy = Math.max(2, GRADE - step * 2);
    g.box(PLAN_MID - 14, 0, porchZ1 + 1 + step * 2, PLAN_MID + 14, sy, porchZ1 + 2 + step * 2, mat.boulderBase);
    g.box(PLAN_MID - 14, sy, porchZ1 + 1 + step * 2, PLAN_MID + 14, sy, porchZ1 + 2 + step * 2, mat.boulderCap);
  }
  for (const sx of [PLAN_MID - 17, PLAN_MID + 15]) {
    g.box(sx, 0, porchZ1 + 1, sx + 2, GRADE + 6, porchZ1 + 14, mat.boulderCap);
  }

  // =========================================================================
  // 2. THICK LIMESTONE BOULDER HALL SHELL & WARMSTONE FLOOR
  // =========================================================================
  g.box(PLAN_A, GRADE + 1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.boulderWall);
  // Hollow spacious warmstone council hall (5-voxel thick windproof stone walls).
  g.clear(PLAN_A + 5, FLOOR_1 + 1, PLAN_C + 5, PLAN_B - 5, PLATE - 3, PLAN_D - 5);
  g.box(PLAN_A + 5, FLOOR_1, PLAN_C + 5, PLAN_B - 5, FLOOR_1, PLAN_D - 5, mat.warmStone);

  // Heavy boulder stringcourse at mid-wall (y=41..43) & upper stone frieze (y=60..62) & heavy timber eaves cornice at PLATE.
  g.box(PLAN_A - 2, 41, PLAN_C - 2, PLAN_B + 2, 43, PLAN_D + 2, mat.boulderCap);
  g.clear(PLAN_A + 5, 41, PLAN_C + 5, PLAN_B - 5, 43, PLAN_D - 5);
  g.box(PLAN_A - 2, 60, PLAN_C - 2, PLAN_B + 2, 62, PLAN_D + 2, mat.boulderDark);
  g.clear(PLAN_A + 5, 60, PLAN_C + 5, PLAN_B - 5, 62, PLAN_D - 5);
  g.box(PLAN_A - 3, PLATE - 3, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, mat.timberDark);
  g.clear(PLAN_A + 5, PLATE - 3, PLAN_C + 5, PLAN_B - 5, PLATE, PLAN_D - 5);

  // Projecting heavy timber roof-beam corbels under eaves on all 4 facades.
  for (let cx = PLAN_A + 8; cx <= PLAN_B - 8; cx += 10) {
    g.box(cx - 1, PLATE - 6, PLAN_D + 1, cx + 1, PLATE - 3, PLAN_D + 5, mat.timber);
    g.box(cx - 1, PLATE - 6, PLAN_C - 5, cx + 1, PLATE - 3, PLAN_C - 1, mat.timber);
  }
  for (let cz = PLAN_C + 8; cz <= PLAN_D - 8; cz += 10) {
    g.box(PLAN_A - 5, PLATE - 6, cz - 1, PLAN_A - 1, PLATE - 3, cz + 1, mat.timber);
    g.box(PLAN_B + 1, PLATE - 6, cz - 1, PLAN_B + 5, PLATE - 3, cz + 1, mat.timber);
  }

  // =========================================================================
  // 3. OUTWARD-SLOPED GRADUATED BOULDER STEPPED PIERS & REAR WINDBREAK ARCH (100% SOLID TO gy=0)
  // =========================================================================
  for (const bx of [PLAN_A + 14, PLAN_A + 48, PLAN_B - 48, PLAN_B - 14]) {
    steppedPier(stampFront, { center: bx, base: 0, spring: 44, half: 4, stone: mat.boulderDark, trim: mat.boulderCap });
    steppedPier(stampFront, { center: bx, base: 45, spring: PLATE - 4, half: 3, stone: mat.boulderDark, trim: mat.boulderCap });
    steppedPier(stampRear, { center: bx, base: 0, spring: 44, half: 4, stone: mat.boulderDark, trim: mat.boulderCap });
    steppedPier(stampRear, { center: bx, base: 45, spring: PLATE - 4, half: 3, stone: mat.boulderDark, trim: mat.boulderCap });
  }
  // Additional flanking rear windbreak buttress piers & central blind stone windbreak arch.
  for (const bx of [PLAN_MID - 18, PLAN_MID + 18]) {
    steppedPier(stampRear, { center: bx, base: 0, spring: 46, half: 4, stone: mat.boulderDark, trim: mat.boulderCap });
    steppedPier(stampRear, { center: bx, base: 47, spring: PLATE - 4, half: 3, stone: mat.boulderDark, trim: mat.boulderCap });
  }
  archRing(stampRear, {
    center: PLAN_MID,
    spring: 48,
    radius: 13,
    thickness: 4,
    depth: 4,
    stone: mat.boulderCap,
    joint: mat.boulderBase,
    key: mat.trim,
  });
  // Recessed stone relief panel & heavy iron wind-crest inside the rear blind arch.
  g.box(PLAN_MID - 10, 34, PLAN_C - 2, PLAN_MID + 10, 50, PLAN_C - 1, mat.boulderDark);
  g.box(PLAN_MID - 6, 40, PLAN_C - 4, PLAN_MID + 6, 48, PLAN_C - 2, mat.timberDark);
  g.box(PLAN_MID - 2, 42, PLAN_C - 5, PLAN_MID + 2, 46, PLAN_C - 4, mat.iron);

  for (const bz of [PLAN_C + 14, 87, PLAN_D - 14]) {
    steppedPier(stampLeft, { center: bz, base: 0, spring: 44, half: 4, stone: mat.boulderDark, trim: mat.boulderCap });
    steppedPier(stampLeft, { center: bz, base: 45, spring: PLATE - 4, half: 3, stone: mat.boulderDark, trim: mat.boulderCap });
  }
  for (const bz of [PLAN_C + 14, PLAN_D - 14]) {
    steppedPier(stampRight, { center: bz, base: 0, spring: 44, half: 4, stone: mat.boulderDark, trim: mat.boulderCap });
    steppedPier(stampRight, { center: bz, base: 45, spring: PLATE - 4, half: 3, stone: mat.boulderDark, trim: mat.boulderCap });
  }

  // =========================================================================
  // 4. FRONT STONE-ARCHED WINDBREAK PORCH & IRON-CAGE WALL LANTERNS
  // =========================================================================
  // Stone-arched porch shell projecting to porchZ1.
  g.box(PLAN_MID - 17, FLOOR_1 + 1, PLAN_D + 1, PLAN_MID + 17, 56, porchZ1, mat.boulderDark);
  g.clear(PLAN_MID - 11, FLOOR_1 + 1, PLAN_D - 6, PLAN_MID + 11, FLOOR_1 + 24, porchZ1 + 2);
  const stampPorch = wallFrame(g, 'front', porchZ1);
  archRing(stampPorch, {
    center: PLAN_MID,
    spring: FLOOR_1 + 22,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: mat.boulderCap,
    joint: mat.boulderBase,
    key: mat.trim,
  });
  for (let dx = -11; dx <= 11; dx += 1) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clear(PLAN_MID + dx, FLOOR_1 + 22, PLAN_D - 6, PLAN_MID + dx, FLOOR_1 + 22 + dyMax, porchZ1 + 3);
  }
  // Low-pitched heavy stone-slab roof over entrance porch.
  for (let dz = 1; dz <= 18; dz += 1) {
    const ry = 63 - Math.floor(dz * 0.35);
    g.box(PLAN_MID - 19, ry, PLAN_D + dz, PLAN_MID + 19, ry + 1, PLAN_D + dz, mat.roofSlab);
  }
  // Windproof iron-cage warm wall lanterns (`emissive_lamp`) on front, rear & right walls.
  addIronCageLantern(g, PLAN_MID - 15, FLOOR_1 + 26, porchZ1 + 2, mat);
  addIronCageLantern(g, PLAN_MID + 15, FLOOR_1 + 26, porchZ1 + 2, mat);
  addIronCageLantern(g, PLAN_A + 32, FLOOR_1 + 28, PLAN_D + 3, mat);
  addIronCageLantern(g, PLAN_B - 32, FLOOR_1 + 28, PLAN_D + 3, mat);
  addIronCageLantern(g, PLAN_A + 30, FLOOR_1 + 42, PLAN_C - 3, mat);
  addIronCageLantern(g, PLAN_B - 30, FLOOR_1 + 42, PLAN_C - 3, mat);
  addIronCageLantern(g, PLAN_B + 3, FLOOR_1 + 44, PLAN_C + 22, mat);
  addIronCageLantern(g, PLAN_B + 3, FLOOR_1 + 44, PLAN_D - 22, mat);

  // =========================================================================
  // 5. RIGHT-FLANK MASSIVE BOULDER FIREPLACE CHIMNEY (HOLLOW FLUE, ZERO FIRE/SMOKE!)
  // =========================================================================
  const chimZ0 = 78;
  const chimZ1 = 96;
  g.box(PLAN_B - 6, 0, chimZ0, PLAN_B + 6, 128, chimZ1, mat.boulderDark);
  g.box(PLAN_B + 6, 0, chimZ0 + 1, PLAN_B + 10, 44, chimZ1 - 1, mat.boulderBase);
  g.box(PLAN_B + 6, 44, chimZ0 + 1, PLAN_B + 10, 46, chimZ1 - 1, mat.boulderCap);
  // Graduated stone chimney shoulders & weather-bands for rich right-flank relief.
  g.box(PLAN_B + 6, 46, chimZ0 + 3, PLAN_B + 8, 74, chimZ1 - 3, mat.boulderDark);
  g.box(PLAN_B + 6, 74, chimZ0 + 2, PLAN_B + 9, 76, chimZ1 - 2, mat.boulderCap);
  g.box(PLAN_B - 7, 102, chimZ0 - 1, PLAN_B + 7, 104, chimZ1 + 1, mat.boulderCap);
  g.box(PLAN_B - 7, 124, chimZ0 - 1, PLAN_B + 7, 128, chimZ1 + 1, mat.boulderCap);
  // Completely open hollow vertical flue shaft all the way to the top + clean empty boulder hearth firebox!
  g.clear(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 2, 132, chimZ1 - 4);
  g.clear(PLAN_B - 7, FLOOR_1 + 1, chimZ0 + 3, PLAN_B - 1, FLOOR_1 + 16, chimZ1 - 3);
  g.box(PLAN_B - 8, FLOOR_1 + 16, chimZ0 + 1, PLAN_B - 5, FLOOR_1 + 20, chimZ1 - 1, mat.boulderCap);
  // Heavy iron wind-baffle chimney cap on 4 corner posts.
  for (const px of [PLAN_B - 4, PLAN_B + 3]) {
    for (const pz of [chimZ0 + 3, chimZ1 - 3]) {
      g.box(px, 129, pz, px, 132, pz, mat.iron);
    }
  }
  g.box(PLAN_B - 5, 132, chimZ0 + 2, PLAN_B + 4, 133, chimZ1 - 2, mat.iron);

  // =========================================================================
  // 6. WALKABLE INTERIOR: LONG COUNCIL TABLE, STONE BENCHES & FIREWOOD RACK
  // =========================================================================
  // Heavy timber roof-truss tie beams.
  for (const px of [PLAN_A + 36, PLAN_MID, PLAN_B - 36]) {
    g.box(px - 2, PLATE - 5, PLAN_C + 5, px + 2, PLATE - 2, PLAN_D - 5, mat.timberDark);
  }
  // Long heavy oak council table at hall center.
  g.box(82, FLOOR_1 + 1, 78, 142, FLOOR_1 + 11, 96, mat.timberDark);
  g.clear(86, FLOOR_1 + 1, 80, 138, FLOOR_1 + 9, 94);
  g.box(81, FLOOR_1 + 11, 77, 143, FLOOR_1 + 12, 97, mat.timberLight);
  // Rough-hewn stone benches flanking both sides of the council table.
  g.box(86, FLOOR_1 + 1, 68, 138, FLOOR_1 + 6, 73, mat.boulderCap);
  g.box(86, FLOOR_1 + 1, 101, 138, FLOOR_1 + 6, 106, mat.boulderCap);
  // Timber firewood storage rack along the northwest wall.
  g.box(PLAN_A + 8, FLOOR_1 + 1, PLAN_C + 8, PLAN_A + 32, FLOOR_1 + 22, PLAN_C + 18, mat.timberDark);
  g.box(PLAN_A + 10, FLOOR_1 + 3, PLAN_C + 9, PLAN_A + 30, FLOOR_1 + 19, PLAN_C + 17, mat.firewood);

  // =========================================================================
  // 7. LOW-SLUNG WIND-RESISTANT STONE-SLAB & TIMBER-WEIGHTED PITCHED ROOF
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 30,
    hip: true,
    kick: 0,
    sag: 0,
    cover: mat.roofSlab,
    wall: mat.boulderWall,
    over: 6,
  });
  // Heavy horizontal oak wind-ballast purlin beams & ballast boulders anchored across roof slopes.
  for (const [ry, rzOff] of [[PLATE + 10, 32], [PLATE + 20, 16]]) {
    g.box(PLAN_A + 16, ry, 87 + rzOff, PLAN_B - 16, ry + 2, 87 + rzOff + 2, mat.timberDark);
    g.box(PLAN_A + 16, ry, 87 - rzOff - 2, PLAN_B - 16, ry + 2, 87 - rzOff, mat.timberDark);
    for (let wx = PLAN_A + 28; wx <= PLAN_B - 28; wx += 24) {
      g.box(wx - 2, ry + 2, 87 + rzOff, wx + 2, ry + 5, 87 + rzOff + 3, mat.boulderCap);
      g.box(wx - 2, ry + 2, 87 - rzOff - 3, wx + 2, ry + 5, 87 - rzOff, mat.boulderCap);
    }
  }
  // Re-assert right-flank boulder chimney & open hollow flue cleanly through roof slope.
  g.box(PLAN_B - 6, PLATE, chimZ0, PLAN_B + 6, 128, chimZ1, mat.boulderDark);
  g.box(PLAN_B - 7, 102, chimZ0 - 1, PLAN_B + 7, 104, chimZ1 + 1, mat.boulderCap);
  g.box(PLAN_B - 7, 124, chimZ0 - 1, PLAN_B + 7, 128, chimZ1 + 1, mat.boulderCap);
  g.clear(PLAN_B - 3, FLOOR_1 + 12, chimZ0 + 4, PLAN_B + 2, 132, chimZ1 - 4);
  g.box(PLAN_A + 32, PLATE + 30, 86, PLAN_B - 32, PLATE + 33, 88, mat.roofRidge);

  // =========================================================================
  // 8. COMPUTE OCCUPIED CENTER & CARVE 18 DEEP BOULDER WINDOWS + 10 FELT CURTAINS/BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front deep-set thick-stone-framed windproof windows (4 panes).
  for (const wx of [PLAN_A + 30, PLAN_A + 62, PLAN_B - 62, PLAN_B - 30]) {
    carveBoulderWindow(g, 'front', PLAN_D, wx, FLOOR_1 + 20, 6, 18, mat, glassPanes, local);
  }

  // Rear deep-set windproof windows above the curved boulder windbreak glacis (4 panes).
  for (const wx of [PLAN_A + 30, PLAN_A + 62, PLAN_B - 62, PLAN_B - 30]) {
    carveBoulderWindow(g, 'rear', PLAN_C, wx, FLOOR_1 + 24, 6, 16, mat, glassPanes, local);
  }

  // Left flank deep-set windows (4 panes: 2 bays x 2 tiers).
  for (const wz of [PLAN_C + 28, PLAN_D - 28]) {
    carveBoulderWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 14, 6, 16, mat, glassPanes, local);
    carveBoulderWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 38, 6, 14, mat, glassPanes, local);
  }

  // Right flank deep-set windows flanking the boulder chimney (2 panes).
  for (const wz of [PLAN_C + 22, PLAN_D - 22]) {
    carveBoulderWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 20, 6, 18, mat, glassPanes, local);
  }

  // 4 Stout Stone-Cheeked Roof Dormers (2 front + 2 rear -> total 18 glassPanes >= 16).
  addBoulderDormer(g, PLAN_A + 42, PLAN_D - 8, PLATE + 5, 1, mat, glassPanes, local);
  addBoulderDormer(g, PLAN_B - 42, PLAN_D - 8, PLATE + 5, 1, mat, glassPanes, local);
  addBoulderDormer(g, PLAN_A + 42, PLAN_C + 8, PLATE + 5, -1, mat, glassPanes, local);
  addBoulderDormer(g, PLAN_B - 42, PLAN_C + 8, PLATE + 5, -1, mat, glassPanes, local);

  // 10 Heavy Wool-Felt Windbreak Door Curtains & Ridgeborn Highland Clan Banners (`clothParts >= 8`).
  // Twin thick felt windbreak curtains inside the stone porch arch.
  clothParts.push({
    position: local(PLAN_MID - 6, FLOOR_1 + 26, porchZ1 - 2),
    size: [0.68, 1.85],
    tint: 0x6b4b38,
    pin: 'top',
    amplitude: 0.04,
  });
  clothParts.push({
    position: local(PLAN_MID + 6, FLOOR_1 + 26, porchZ1 - 2),
    size: [0.68, 1.85],
    tint: 0x6b4b38,
    pin: 'top',
    amplitude: 0.04,
  });
  // 4 Front & 2 Rear Ridgeborn highland banners.
  for (const [bx, tint] of [
    [PLAN_A + 14, 0x3b4e63],
    [PLAN_A + 48, 0x993e2b],
    [PLAN_B - 48, 0x993e2b],
    [PLAN_B - 14, 0x3b4e63],
  ]) {
    clothParts.push({
      position: local(bx, 62, PLAN_D + 5),
      size: [0.7, 1.9],
      tint,
      pin: 'top',
      amplitude: 0.09,
    });
  }
  for (const bx of [PLAN_A + 48, PLAN_B - 48]) {
    clothParts.push({
      position: local(bx, 62, PLAN_C - 5),
      size: [0.7, 1.9],
      tint: 0xc29234,
      rotationY: Math.PI,
      pin: 'top',
      amplitude: 0.09,
    });
  }
  // 2 Side clan banners.
  clothParts.push({
    position: local(PLAN_A - 5, 62, 87),
    size: [0.72, 1.9],
    tint: 0x3b4e63,
    rotationY: -Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.09,
  });
  clothParts.push({
    position: local(PLAN_B + 5, 62, PLAN_D - 22),
    size: [0.72, 1.9],
    tint: 0x993e2b,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.09,
  });

  // =========================================================================
  // 9. FINALIZE V3 MASTERCRAFT HANDLE WITH EXACT BUFFER-LEVEL GRADE SHIFT
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    windbreakBaffleFootings: true,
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.9688},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.0688},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.9688},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1878,"y":0,"z":0.1172},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1878,"y":0,"z":-0.6328},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1878,"y":0,"z":0.1172},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1878,"y":0,"z":1.1297},"yaw":3.1416},"contactLocal":{"position":{"x":1.1878,"y":0,"z":0.3797},"yaw":3.1416},"exitLocal":{"position":{"x":1.1878,"y":0,"z":1.1297},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1878,"y":0,"z":-0.0594},"yaw":3.1416},"contactLocal":{"position":{"x":1.1878,"y":0,"z":-0.7594},"yaw":3.1416},"exitLocal":{"position":{"x":1.1878,"y":0,"z":-0.0594},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.0688]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1878,0,-0.6328],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1878,0,0.3797]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1878,0,-0.7594],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.1126,9.175,9.2376],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4073,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.0634,"z":0,"hx":2.2354,"hz":3.2063,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.2754,"z":0,"hx":2.0234,"hz":3.2063,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.9457,0,0],[1.2637,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.0634,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.2754,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.4073,"z":0,"hx":1.8915,"hz":3.2063,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.9315,"z":0,"hx":2.3674,"hz":3.2063,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.4616,0,0],[0.7478,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.4073,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.9315,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
