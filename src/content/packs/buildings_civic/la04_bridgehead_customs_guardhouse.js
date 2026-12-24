import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_bridgehead_customs_guardhouse';

const VS = 1 / 16; // 0.0625m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 66; // +3.25m
const PLATE = 116; // +6.375m

const PLAN_A = 36;
const PLAN_B = 180;
const PLAN_C = 34;
const PLAN_D = 138;
const PLAN_MID = 108;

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
    (FLOOR_2 - FLOOR_1) * VS,
    (PLATE - FLOOR_2) * VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: PLAN_MID,
    y: GRADE,
    z: PLAN_D,
    widthMeters: 24 * VS,
    heightMeters: 34 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'customs_inspection_vault_hall',
      name: '一层通关登记查验厅与税库',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'bridgehead_watch_lookout_room',
      name: '二层桥头哨长值守瞭望室',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'bridgehead_customs_guardhouse',
  category: 'building',
  stories: 2,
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
  if (handle.bounds) {
    handle.bounds.min.y -= gradeMeters;
    handle.bounds.max.y -= gradeMeters;
  }
  if (Array.isArray(handle.buffers)) {
    for (const buf of handle.buffers) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] -= gradeMeters;
      }
    }
  }
  if (handle.object3D) {
    handle.object3D.traverse?.((obj) => {
      const posAttr = obj?.geometry?.attributes?.position;
      if (!posAttr) return;
      const arr = posAttr.array;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= gradeMeters;
      }
      posAttr.needsUpdate = true;
      obj.geometry.computeBoundingBox?.();
      obj.geometry.computeBoundingSphere?.();
    });
  }
}

function carveBarredArchWindow(g, face, plane, uCenter, yBase, halfW, height, mat, glassList, localFn) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const pt = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);

  const rectH = height - halfW;
  const p0 = pt(uCenter - halfW, yBase, -6);
  const p1 = pt(uCenter + halfW, yBase + rectH, 3);
  g.clearBox(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2]),
  );
  for (let dy = 0; dy <= halfW; dy += 1) {
    const span = Math.floor(Math.sqrt(Math.max(0, halfW * halfW - dy * dy)));
    if (span > 0) {
      const q0 = pt(uCenter - span, yBase + rectH + dy, -6);
      const q1 = pt(uCenter + span, yBase + rectH + dy, 3);
      g.clearBox(
        Math.min(q0[0], q1[0]),
        Math.min(q0[1], q1[1]),
        Math.min(q0[2], q1[2]),
        Math.max(q0[0], q1[0]),
        Math.max(q0[1], q1[1]),
        Math.max(q0[2], q1[2]),
      );
    }
    stamp(uCenter - span - 2, yBase + rectH + dy, 0, uCenter - span - 1, yBase + rectH + dy, 3, mat.trim);
    stamp(uCenter + span + 1, yBase + rectH + dy, 0, uCenter + span + 2, yBase + rectH + dy, 3, mat.trim);
  }
  stamp(uCenter - 1, yBase + height, 0, uCenter + 1, yBase + height + 2, 4, mat.trim);
  stamp(uCenter - halfW - 2, yBase - 2, -2, uCenter + halfW + 2, yBase - 1, 3, mat.trim);
  stamp(uCenter - halfW - 1, yBase, -3, uCenter - halfW - 1, yBase + rectH, 2, mat.stoneDark);
  stamp(uCenter + halfW + 1, yBase, -3, uCenter + halfW + 1, yBase + rectH, 2, mat.stoneDark);

  // Forged-iron customs grille bars.
  for (let bu = -halfW + 2; bu <= halfW - 2; bu += 3) {
    stamp(uCenter + bu, yBase, 0, uCenter + bu, yBase + rectH + Math.floor(halfW * 0.5), 0, mat.iron, 'forged_metal');
  }
  const midY = yBase + Math.floor(rectH * 0.5);
  stamp(uCenter - halfW, midY, 0, uCenter + halfW, midY, 0, mat.iron, 'forged_metal');

  const glassD = face === 'right' ? (halfW <= 4 ? -4.5 : -2.5) : -2;
  const gp = pt(uCenter, yBase + height * 0.48, glassD);
  const c0 = pt(uCenter - halfW, yBase, -5);
  const c1 = pt(uCenter + halfW, yBase + height, -1);
  g.clearBox(
    Math.min(c0[0], c1[0]), Math.min(c0[1], c1[1]), Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]), Math.max(c0[1], c1[1]), Math.max(c0[2], c1[2]),
  );
  glassList.push({
    position: localFn(gp[0], gp[1], gp[2]),
    size: [(halfW * 2 - 2) * VS, (height - 2) * VS],
    rotationY: side ? Math.PI * 0.5 : 0,
    tint: 0x92b4c2,
  });
}

function addLantern(g, face, plane, u, y, mat) {
  const stamp = wallFrame(g, face, plane);
  stamp(u, y + 3, 1, u, y + 4, 4, mat.iron, 'forged_metal');
  stamp(u - 1, y, 3, u + 1, y + 2, 5, mat.lampGlow, 'emissive_lamp');
  stamp(u - 1, y + 3, 3, u + 1, y + 3, 5, mat.iron, 'forged_metal');
  stamp(u - 1, y - 1, 3, u + 1, y - 1, 5, mat.iron, 'forged_metal');
}

function buildInteriorStair(g, x0, x1, zStart, zEnd, yFrom, yTo, mat) {
  const steps = Math.max(10, Math.floor((yTo - yFrom) / 2));
  const dir = zEnd >= zStart ? 1 : -1;
  const spanZ = Math.abs(zEnd - zStart);
  for (let i = 0; i < steps; i += 1) {
    const za = Math.round(zStart + dir * spanZ * (i / steps));
    const zb = Math.round(zStart + dir * spanZ * ((i + 1) / steps));
    const yTop = yFrom + Math.round((yTo - yFrom) * ((i + 1) / steps));
    g.box(x0, Math.max(yFrom, yTop - 3), Math.min(za, zb), x1, yTop, Math.max(za, zb), mat.stone);
  }
}

function addDormer(g, cx, zFront, yBase, mat, glassList, localFn, facingSign) {
  const zBack = zFront - facingSign * 14;
  const zMin = Math.min(zFront, zBack);
  const zMax = Math.max(zFront, zBack);
  g.box(cx - 8, yBase, zMin, cx - 7, yBase + 16, zMax, mat.stone);
  g.box(cx + 7, yBase, zMin, cx + 8, yBase + 16, zMax, mat.stone);
  g.box(cx - 8, yBase, zFront, cx + 8, yBase + 16, zFront + facingSign, mat.trim);
  g.clearBox(cx - 5, yBase + 3, zFront - facingSign * 2, cx + 5, yBase + 13, zFront + facingSign * 2);
  g.box(cx, yBase + 3, zFront, cx, yBase + 13, zFront, mat.iron, 'forged_metal');
  for (let dx = -10; dx <= 10; dx += 1) {
    const ry = yBase + 16 + Math.max(0, 10 - Math.abs(dx));
    g.box(cx + dx, ry, zMin - 1, cx + dx, ry + 1, zMax + 2, mat.roofSlate);
  }
  glassList.push({
    position: localFn(cx, yBase + 8, zFront - facingSign * 1.5),
    size: [10 * VS, 10 * VS],
    rotationY: 0,
    tint: 0x92b4c2,
  });
}

function buildSideWatchBartizan(g, sideSign, wallX, zCenter, mat) {
  const outX = wallX + sideSign * 14;
  const xMin = Math.min(wallX, outX);
  const xMax = Math.max(wallX, outX);
  // Stepped stone corbel brackets supporting the cantilevered 2F lookout turret.
  for (let k = 0; k < 7; k += 1) {
    const bx = wallX + sideSign * (k * 2 + 1);
    const lo = Math.min(wallX, bx);
    const hi = Math.max(wallX, bx);
    g.box(lo, FLOOR_2 - 12 + k, zCenter - 12 + Math.floor(k * 0.4), hi, FLOOR_2 - 11 + k, zCenter + 12 - Math.floor(k * 0.4), mat.trim);
  }
  // Bartizan masonry shell & hollow interior connected to 2F watch room.
  g.box(xMin, FLOOR_2 - 4, zCenter - 13, xMax, PLATE + 4, zCenter + 13, mat.stone);
  g.clearBox(xMin + (sideSign < 0 ? 3 : -2), FLOOR_2, zCenter - 9, xMax - (sideSign > 0 ? 3 : -2), PLATE, zCenter + 9);
  g.box(xMin - 1, PLATE + 3, zCenter - 14, xMax + 1, PLATE + 6, zCenter + 14, mat.trim);
  // Pitched slate hood over lookout bartizan.
  for (let dy = 0; dy <= 12; dy += 1) {
    const spanZ = Math.max(2, 14 - dy);
    const rx = sideSign < 0 ? outX + Math.floor(dy * 0.7) : outX - Math.floor(dy * 0.7);
    g.box(Math.min(wallX, rx), PLATE + 7 + dy, zCenter - spanZ, Math.max(wallX, rx), PLATE + 7 + dy, zCenter + spanZ, mat.roofSlate);
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(216, 188, 184, VS);

  const mat = {
    plinth: paint('ashlar', 0x5c605e),
    waterline: paint('ashlar', 0x454d4a),
    stone: paint('ashlar', 0xa69e8e),
    stoneDark: paint('ashlar', 0x7a756b),
    trim: paint('ashlar', 0xd1c7b2),
    floorStone: paint('tile', 0x8e887a),
    floorWood: paint('timber', 0x765337),
    timber: paint('timber', 0x62422b),
    timberDark: paint('timber', 0x412b1c),
    roofSlate: paint('tile', 0x334756),
    iron: paint('metal', 0x2f343a),
    bronze: paint('metal', 0xbf913b),
    lampGlow: shadeColorHex(0xffcf78, 1.0),
  };

  // =========================================================================
  // 1. DEEP SOLID FOUNDATION (gy = 0..14) + UPSTREAM CUTWATER PIER TO gy = 0
  // =========================================================================
  g.box(PLAN_A - 2, 0, PLAN_C - 2, PLAN_B + 2, GRADE, PLAN_D + 2, mat.plinth);
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 7, PLAN_D + 6, mat.waterline);
  // Front inspection canopy & sentry booth solid footings to gy = 0.
  g.box(44, 0, PLAN_D, 172, GRADE, 170, mat.plinth);
  g.box(40, 0, PLAN_D, 176, 6, 173, mat.waterline);
  // Upstream Triangular Pointed Stone Cutwater Pier (x = 12..36, z = 60..112, solid gy = 0..42!).
  for (let dx = 0; dx <= 24; dx += 1) {
    const x = PLAN_A - dx;
    const halfZ = Math.max(1, Math.round(26 - dx * 1.04));
    const topY = dx > 20 ? 32 : 40 - Math.floor(dx * 0.25);
    g.box(x, 0, 86 - halfZ, x, 10, 86 + halfZ, mat.waterline);
    g.box(x, 11, 86 - halfZ, x, topY - 2, 86 + halfZ, mat.stoneDark);
    g.box(x, topY - 1, 86 - halfZ, x, topY, 86 + halfZ, mat.trim);
  }
  // Left-rear duty hearth chimney footing solid to gy = 0.
  g.box(24, 0, 38, PLAN_A + 2, GRADE, 56, mat.plinth);

  // =========================================================================
  // 2. MAIN 2-STORY GUARDHOUSE SHELL & REAL WALKABLE INTERIOR
  // =========================================================================
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.stone);
  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, FLOOR_2 - 3, PLAN_D - 4);
  g.clearBox(PLAN_A + 4, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 3, PLAN_D - 4);

  // Story 1 flagstone floor & Story 2 timber plank floor.
  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone);
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood);

  // Structural interior piers & ceiling joists.
  for (const cx of [78, 138]) {
    for (const cz of [62, 110]) {
      g.box(cx - 2, FLOOR_1 + 1, cz - 2, cx + 2, FLOOR_2 - 3, cz + 2, mat.stoneDark);
      g.box(cx - 2, FLOOR_2 + 1, cz - 2, cx + 2, PLATE - 3, cz + 2, mat.stoneDark);
    }
  }
  for (let bx = PLAN_A + 16; bx <= PLAN_B - 16; bx += 22) {
    g.box(bx - 1, FLOOR_2 - 3, PLAN_C + 4, bx + 1, FLOOR_2 - 2, PLAN_D - 4, mat.timberDark);
    g.box(bx - 1, PLATE - 3, PLAN_C + 4, bx + 1, PLATE - 2, PLAN_D - 4, mat.timberDark);
  }
  // Story 1 tax vault iron-barred alcove partition on east-front interior (with open doorway).
  g.box(144, FLOOR_1 + 1, 96, 146, FLOOR_2 - 3, PLAN_D - 4, mat.stoneDark);
  g.clearBox(144, FLOOR_1 + 1, 108, 146, FLOOR_1 + 26, 122);
  // Walkable interior stone staircase rising along west interior wall Story 1 -> Story 2.
  g.clearBox(44, FLOOR_2 - 2, 54, 60, FLOOR_2, 104);
  buildInteriorStair(g, 45, 58, 100, 58, FLOOR_1 + 1, FLOOR_2, mat);

  // =========================================================================
  // 3. CONTINUOUS HORIZONTAL MOLDINGS, CORBELS & CRENELLATED PARAPET
  // =========================================================================
  const frontW = wallFrame(g, 'front', PLAN_D);
  const rearW = wallFrame(g, 'rear', PLAN_C);
  const leftW = wallFrame(g, 'left', PLAN_A);
  const rightW = wallFrame(g, 'right', PLAN_B);

  const bands = [
    [frontW, PLAN_A, PLAN_B],
    [rearW, PLAN_A, PLAN_B],
    [leftW, PLAN_C, PLAN_D],
    [rightW, PLAN_C, PLAN_D],
  ];
  for (const [w, u0, u1] of bands) {
    w(u0 - 1, GRADE, 0, u1 + 1, GRADE + 4, 3, mat.trim);
    w(u0, GRADE + 5, 0, u1, GRADE + 6, 2, mat.stoneDark);
    w(u0, 38, 0, u1, 40, 2, mat.trim);
    w(u0 - 1, FLOOR_2 - 2, 0, u1 + 1, FLOOR_2 + 2, 4, mat.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      w(u - 1, FLOOR_2 - 6, 1, u + 1, FLOOR_2 - 3, 3, mat.stoneDark);
    }
    w(u0, 90, 0, u1, 92, 2, mat.trim);
    w(u0 - 1, PLATE - 4, 0, u1 + 1, PLATE + 1, 4, mat.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      w(u - 1, PLATE - 8, 1, u + 1, PLATE - 5, 4, mat.stoneDark);
    }
    for (let u = u0 + 2; u <= u1 - 6; u += 10) {
      w(u, PLATE + 2, 0, u + 5, PLATE + 8, 3, mat.stoneDark);
    }
  }

  // =========================================================================
  // 4. FRONT FACADE: CUSTOMS ARCH, INSPECTION CANOPY, BOOM GATE, SENTRY BOOTH & CREST
  // =========================================================================
  for (const x of [52, 86, 130, 164]) {
    steppedPier(frontW, { center: x, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    frontW(x - 2, FLOOR_2 + 3, 0, x + 2, PLATE - 5, 3, mat.trim);
  }
  // Open Customs Inspection Stone Archway Portal (unobstructed).
  g.clearBox(PLAN_MID - 12, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 12, FLOOR_1 + 35, PLAN_D + 5);
  archRing(frontW, { center: PLAN_MID, spring: FLOOR_1 + 23, radius: 12, thickness: 4, depth: 5, stone: mat.stone, joint: mat.stoneDark, key: mat.trim });

  // Cantilevered Front Inspection Rain Canopy (x = 76..140, z = 138..164) on stone-footed posts.
  for (const px of [78, 138]) {
    g.box(px - 3, GRADE, 158, px + 3, GRADE + 8, 164, mat.trim);
    g.box(px - 2, GRADE + 9, 159, px + 2, 48, 163, mat.timberDark);
    for (let k = 0; k < 6; k += 1) {
      g.box(px - 1, 42 + k, 158 - k, px + 1, 43 + k, 159 - k, mat.timber);
    }
  }
  for (let dz = 0; dz <= 26; dz += 1) {
    const ry = 58 - Math.floor(dz * 0.38);
    g.box(74, ry, PLAN_D + dz, 142, ry + 2, PLAN_D + dz, mat.roofSlate);
  }

  // Checkpoint Sentry Booth on front-west corner (x = 46..68, z = 138..160), grounded to gy = 0.
  g.box(46, GRADE, PLAN_D, 68, 52, 160, mat.stone);
  g.clearBox(50, GRADE + 1, PLAN_D + 2, 64, 48, 156);
  g.clearBox(53, GRADE + 14, 155, 61, 38, 162);
  g.clearBox(63, GRADE + 1, 142, 70, 40, 154);
  for (let dy = 0; dy <= 10; dy += 1) {
    const shrink = Math.floor(dy * 0.9);
    g.box(45 + shrink, 52 + dy, PLAN_D + shrink, 69 - shrink, 52 + dy, 161 - shrink, mat.roofSlate);
  }

  // Raisable Forged-Iron Customs Boom Barrier on counterweight stanchion (z = 166).
  g.box(76, GRADE, 164, 80, GRADE + 16, 168, mat.iron, 'forged_metal');
  g.box(136, GRADE, 164, 140, GRADE + 14, 168, mat.iron, 'forged_metal');
  // Angled lifted boom arm allowing clear passage underneath while reading unmistakably as a toll barrier.
  for (let i = 0; i <= 54; i += 1) {
    const bx = 79 + i;
    const by = GRADE + 14 + Math.round(i * 0.38);
    g.box(bx, by, 165, bx, by + 1, 167, (i % 6) < 3 ? mat.iron : mat.bronze, 'forged_metal');
  }

  // Carved Stone Customs Crest Gable Pediment (x = 92..124, y = 116..148).
  for (let dx = -16; dx <= 16; dx += 1) {
    const gh = 118 + Math.max(0, 28 - Math.round(Math.abs(dx) * 1.65));
    g.box(PLAN_MID + dx, 117, PLAN_D - 1, PLAN_MID + dx, gh, PLAN_D + 3, mat.stone);
    g.box(PLAN_MID + dx, gh, PLAN_D, PLAN_MID + dx, gh + 2, PLAN_D + 4, mat.trim);
  }
  // Bronze Customs Key & Bridge-Arch Emblem on Gable.
  g.box(PLAN_MID - 1, 122, PLAN_D + 4, PLAN_MID + 1, 140, PLAN_D + 5, mat.bronze, 'forged_metal');
  g.box(PLAN_MID - 5, 136, PLAN_D + 4, PLAN_MID + 5, 140, PLAN_D + 5, mat.bronze, 'forged_metal');
  g.box(PLAN_MID + 1, 125, PLAN_D + 4, PLAN_MID + 6, 128, PLAN_D + 5, mat.bronze, 'forged_metal');

  // Banner crossbars & lanterns on front.
  for (const bx of [52, 86, 130, 164]) {
    g.box(bx - 4, 108, PLAN_D + 4, bx + 4, 109, PLAN_D + 8, mat.iron, 'forged_metal');
  }
  addLantern(g, 'front', PLAN_D, 90, 38, mat);
  addLantern(g, 'front', PLAN_D, 126, 38, mat);
  addLantern(g, 'front', 160, 57, 42, mat);

  // =========================================================================
  // 5. REAR FACADE: CARGO ARCH, OVERHANGING WEIGHING HOIST BEAM, BUTTRESSES & DOWNSPOUTS
  // =========================================================================
  for (const x of [50, 86, 126, 166]) {
    steppedPier(rearW, { center: x, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    rearW(x - 2, FLOOR_2 + 3, 0, x + 2, PLATE - 5, 3, mat.trim);
  }
  // Rear Courtyard Cargo Inspection Archway (x = 136..156, open pass-through).
  g.clearBox(137, FLOOR_1 + 1, PLAN_C - 5, 155, FLOOR_1 + 30, PLAN_C + 5);
  archRing(rearW, { center: 146, spring: FLOOR_1 + 21, radius: 9, thickness: 3, depth: 5, stone: mat.stone, joint: mat.stoneDark, key: mat.trim });
  g.box(132, GRADE, PLAN_C - 6, 135, GRADE + 10, PLAN_C - 3, mat.stoneDark);
  g.box(157, GRADE, PLAN_C - 6, 160, GRADE + 10, PLAN_C - 3, mat.stoneDark);

  // Overhanging Weighing Hoist Beam + Pulley & Cargo Hook above Rear Cargo Arch!
  g.box(144, 108, 18, 148, 112, PLAN_C + 4, mat.timberDark);
  for (let k = 0; k < 6; k += 1) {
    g.box(145, 102 + k, PLAN_C - 2 - k, 147, 103 + k, PLAN_C - 1 - k, mat.timber);
  }
  // Iron pulley wheel, hanging chain & weighing scale hook.
  g.box(145, 104, 19, 147, 107, 22, mat.iron, 'forged_metal');
  g.box(146, 86, 20, 146, 104, 20, mat.iron, 'forged_metal');
  g.box(144, 82, 19, 148, 86, 21, mat.bronze, 'forged_metal');

  // Rear forged-iron drainage downspouts down to stone splash blocks.
  for (const dx of [PLAN_A + 3, PLAN_B - 3]) {
    g.box(dx - 1, GRADE + 2, PLAN_C - 3, dx + 1, PLATE - 2, PLAN_C - 1, mat.iron, 'forged_metal');
    g.box(dx - 2, PLATE - 3, PLAN_C - 4, dx + 2, PLATE, PLAN_C - 1, mat.iron, 'forged_metal');
    g.box(dx - 2, GRADE, PLAN_C - 5, dx + 2, GRADE + 2, PLAN_C - 1, mat.trim);
  }
  addLantern(g, 'rear', PLAN_C, 132, 38, mat);
  addLantern(g, 'rear', PLAN_C, 160, 38, mat);

  // =========================================================================
  // 6. LEFT & RIGHT FACADES: CANTILEVERED 2F WATCH BARTIZANS & TRUE HOLLOW CHIMNEY
  // =========================================================================
  for (const bz of [48, 74, 100, 126]) {
    steppedPier(leftW, { center: bz, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    leftW(bz - 2, FLOOR_2 + 3, 0, bz + 2, PLATE - 5, 3, mat.trim);
    steppedPier(rightW, { center: bz, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    rightW(bz - 2, FLOOR_2 + 3, 0, bz + 2, PLATE - 5, 3, mat.trim);
  }
  // 2F Cantilevered Stone Lookout Bartizans on both river (left) and road (right) flanks!
  buildSideWatchBartizan(g, -1, PLAN_A, 86, mat);
  buildSideWatchBartizan(g, 1, PLAN_B, 86, mat);

  // Duty Hearth Stone Chimney Stack on Left-Rear Flank (gy = 0..176) with TRUE HOLLOW FLUE!
  g.box(25, GRADE, 40, PLAN_A + 1, 174, 54, mat.stoneDark);
  g.box(23, 170, 38, PLAN_A + 2, 172, 56, mat.trim);
  g.box(24, 173, 39, PLAN_A + 1, 176, 55, mat.stone);
  g.clearBox(28, FLOOR_1 + 2, 44, PLAN_A + 5, FLOOR_1 + 20, 50);
  g.clearBox(29, FLOOR_1 + 16, 45, 33, 178, 49);

  addLantern(g, 'left', PLAN_A, 62, 42, mat);
  addLantern(g, 'left', PLAN_A, 114, 42, mat);
  addLantern(g, 'right', PLAN_B, 62, 42, mat);
  addLantern(g, 'right', PLAN_B, 114, 42, mat);

  // =========================================================================
  // 7. MAIN PITCHED SLATE ROOF, RIDGE CREST & CHIMNEY FLUE CLEARANCE
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A + 2,
    x1: PLAN_B - 2,
    z0: PLAN_C + 2,
    z1: PLAN_D - 2,
    plate: PLATE + 2,
    rise: 46,
    hip: false,
    kick: 2,
    sag: 0,
    cover: mat.roofSlate,
    wall: mat.stone,
    over: 5,
  });
  g.box(PLAN_A, PLATE + 48, 85, PLAN_B, PLATE + 52, 87, mat.iron, 'forged_metal');
  g.clearBox(29, FLOOR_1 + 16, 45, 33, 178, 49);

  // =========================================================================
  // 8. COMPUTE OCCUPIED CENTER & CARVE ALL TRUE GLASS WINDOWS + DORMERS + BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front barred arch windows (Story 1 east bay + Story 2 across front -> 4 panes).
  carveBarredArchWindow(g, 'front', PLAN_D, 148, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
  for (const wx of [69, PLAN_MID, 148]) {
    carveBarredArchWindow(g, 'front', PLAN_D, wx, FLOOR_2 + 10, 5, 22, mat, glassPanes, local);
  }

  // Rear barred arch windows (Story 1 & Story 2 -> 4 panes).
  carveBarredArchWindow(g, 'rear', PLAN_C, 68, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'rear', PLAN_C, 106, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'rear', PLAN_C, 68, FLOOR_2 + 10, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'rear', PLAN_C, 106, FLOOR_2 + 10, 5, 22, mat, glassPanes, local);

  // Left & Right barred arch windows + 2F lookout bartizan windows (6 panes).
  carveBarredArchWindow(g, 'left', PLAN_A, 113, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'left', PLAN_A, 113, FLOOR_2 + 10, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'left', PLAN_A - 14, 86, FLOOR_2 + 10, 4, 20, mat, glassPanes, local);
  carveBarredArchWindow(g, 'right', PLAN_B, 61, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'right', PLAN_B, 113, FLOOR_1 + 12, 5, 22, mat, glassPanes, local);
  carveBarredArchWindow(g, 'right', PLAN_B + 14, 86, FLOOR_2 + 10, 4, 20, mat, glassPanes, local);

  // Front & rear roof dormers (4 panes -> total 18 glassPanes >= 14).
  addDormer(g, 72, PLAN_D - 8, PLATE + 8, mat, glassPanes, local, 1);
  addDormer(g, 144, PLAN_D - 8, PLATE + 8, mat, glassPanes, local, 1);
  addDormer(g, 72, PLAN_C + 8, PLATE + 8, mat, glassPanes, local, -1);
  addDormer(g, 144, PLAN_C + 8, PLATE + 8, mat, glassPanes, local, -1);

  // 6 Wind-Driven Customs Guardhouse Banners (`clothParts >= 4`).
  for (const bx of [52, 86, 130, 164]) {
    const topY = Math.round(94 + (1.85 * 0.5) / VS);
    g.box(bx - 5, topY - 1, PLAN_D + 1, bx + 5, topY + 1, PLAN_D + 3, mat.iron, 'forged_metal');
    g.box(bx - 1, topY - 1, PLAN_D - 1, bx + 1, topY + 1, PLAN_D + 2, mat.iron, 'forged_metal');
    clothParts.push({
      position: local(bx, 94, PLAN_D + 2),
      size: [0.65, 1.85],
      tint: bx === 86 || bx === 130 ? 0x264c6b : 0xb8862e,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  clothParts.push({
    position: local(PLAN_A - 16, 102, 86),
    size: [0.55, 1.6],
    tint: 0x264c6b,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.06,
  });
  clothParts.push({
    position: local(PLAN_B + 16, 102, 86),
    size: [0.55, 1.6],
    tint: 0x264c6b,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.06,
  });

  // =========================================================================
  // 9. FINALIZE V3 MASTERCRAFT HANDLE WITH GRADE SHIFT & METADATA
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    cutwaterPierFooting: true,
  });

  const shellSpec = Object.freeze({
    id,
    category: 'building',
    stories: 2,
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
    groundOffsetY: -(GRADE * VS),
  });

  shiftHandleByGrade(handle, GRADE * VS);
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.725},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.2272,"y":0,"z":0.0188},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2272,"y":0,"z":-0.7312},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2272,"y":0,"z":0.0188},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2272,"y":0,"z":-0.1775},"yaw":3.1416},"contactLocal":{"position":{"x":1.2272,"y":0,"z":-0.8775},"yaw":3.1416},"exitLocal":{"position":{"x":1.2272,"y":0,"z":-0.1775},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.725]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.2272,0,-0.7312],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2272,0,-0.8775],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.4876,11.8625,10.55],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4871,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.1318,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.4871,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.1318,"z":0,"hx":2.3095,"hz":3.705,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.3495,"z":0,"hx":2.0918,"hz":3.705,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.1318,"z":0,"hx":2.3095,"hz":3.705,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.3495,"z":0,"hx":2.0918,"hz":3.705,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.9771,0,0],[1.3036,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.9771,3.25,0],[1.3036,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.1318,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.3495,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.1318,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.3495,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.4871,"z":0,"hx":1.9542,"hz":3.705,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.9942,"z":0,"hx":2.4472,"hz":3.705,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.4871,"z":0,"hx":1.9542,"hz":3.705,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.9942,"z":0,"hx":2.4472,"hz":3.705,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.51,0,0],[0.7706,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.51,3.25,0],[0.7706,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.4871,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.9942,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.4871,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.9942,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
