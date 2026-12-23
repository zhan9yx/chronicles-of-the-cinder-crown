import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { MASTER, finish, grid, lockRoof, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_civic_dawn_crown_twin_belfry_sanctuary';

const VS = 5 / 64; // 0.078125m exact binary fraction
const GRADE = 14;
const FLOOR_1 = GRADE; // 14 -> 0.0m
const FLOOR_2 = 78; // +5.0m (grand nave arcade height)
const PLATE = 134; // +9.375m (clerestory eaves)

const PLAN_A = 40;
const PLAN_B = 184;
const PLAN_C = 38;
const PLAN_D = 154;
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
    (FLOOR_2 - FLOOR_1) * VS,
    (PLATE - FLOOR_2) * VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: PLAN_MID,
    y: GRADE,
    z: PLAN_D,
    widthMeters: 24 * VS,
    heightMeters: 38 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sanctuary_grand_nave',
      name: '一层高耸中殿与侧廊',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR_2 - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
    Object.freeze({
      id: 'choir_organ_gallery',
      name: '二层唱诗班与管风琴回廊',
      story: 2,
      floorY: (FLOOR_2 - FLOOR_1) * VS,
      ceilingY: (PLATE - FLOOR_1 - 3) * VS,
      boundsVoxels: Object.freeze({ x0: PLAN_A + 4, x1: PLAN_B - 4, z0: PLAN_C + 4, z1: PLAN_D - 4 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'dawn_crown_twin_belfry_sanctuary',
  category: 'complex',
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

function carveLancetWindow(g, face, plane, uCenter, yBase, halfW, height, mat, glassList, localFn, tint = 0x8eb8d9) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const pt = (u, v, d) => (side ? [plane + sign * d, v, u] : [u, v, plane + sign * d]);

  // Clear deep through-wall pointed lancet opening.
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
  // Pointed Gothic arch head cutout + molded hood.
  for (let dy = 0; dy <= halfW + 2; dy += 1) {
    const span = Math.max(0, halfW - Math.floor(dy * 0.85));
    const q0 = pt(uCenter - span, yBase + rectH + dy, -6);
    const q1 = pt(uCenter + span, yBase + rectH + dy, 3);
    if (span > 0) {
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

  // Sill ledge, jamb moldings, and slim stone Gothic mullion + transom.
  stamp(uCenter - halfW - 2, yBase - 2, -2, uCenter + halfW + 2, yBase - 1, 3, mat.trim);
  stamp(uCenter - halfW - 1, yBase, -3, uCenter - halfW - 1, yBase + rectH, 2, mat.stoneDark);
  stamp(uCenter + halfW + 1, yBase, -3, uCenter + halfW + 1, yBase + rectH, 2, mat.stoneDark);
  stamp(uCenter, yBase, -1, uCenter, yBase + rectH + Math.floor(halfW * 0.6), 0, mat.trim);
  const midY = yBase + Math.floor(rectH * 0.5);
  stamp(uCenter - halfW, midY, -1, uCenter + halfW, midY, 0, mat.trim);

  const gp = pt(uCenter, yBase + height * 0.48, -1);
  glassList.push({
    position: localFn(gp[0], gp[1], gp[2]),
    size: [(halfW * 2 + 1) * VS, (height + 1) * VS],
    rotationY: side ? Math.PI * 0.5 : 0,
    tint,
  });
}

function carveRoseWindow(g, cx, cy, zPlane, radius, mat, glassList, localFn) {
  // Cut circular rose aperture completely through front wall.
  for (let dy = -radius; dy <= radius; dy += 1) {
    const span = Math.floor(Math.sqrt(Math.max(0, radius * radius - dy * dy)));
    g.clearBox(cx - span, cy + dy, zPlane - 6, cx + span, cy + dy, zPlane + 4);
  }
  // Outer carved stone ring & inner tracery wheel spokes.
  for (let dy = -(radius + 3); dy <= radius + 3; dy += 1) {
    for (let dx = -(radius + 3); dx <= radius + 3; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r >= radius - 0.6 && r <= radius + 2.6) {
        const depth = r > radius + 1.0 ? 3 : 2;
        g.box(cx + dx, cy + dy, zPlane - 2, cx + dx, cy + dy, zPlane + depth, mat.trim);
      } else if (r >= radius * 0.45 && r <= radius * 0.54) {
        g.box(cx + dx, cy + dy, zPlane - 1, cx + dx, cy + dy, zPlane + 1, mat.trim);
      } else if (r <= 2.4) {
        g.box(cx + dx, cy + dy, zPlane - 1, cx + dx, cy + dy, zPlane + 2, mat.gold, 'forged_metal');
      }
    }
  }
  // 8 radial stone tracery mullions.
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    for (let s = 3; s <= radius - 1; s += 1) {
      const rx = cx + Math.round(Math.cos(ang) * s);
      const ry = cy + Math.round(Math.sin(ang) * s);
      g.box(rx, ry, zPlane - 1, rx, ry, zPlane, mat.trim);
    }
  }
  glassList.push({
    position: localFn(cx, cy, zPlane - 1),
    size: [radius * 2 * VS, radius * 2 * VS],
    rotationY: 0,
    tint: 0xd9a86c,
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

function buildBelfryTower(g, cx, cz, mat) {
  const half = 16;
  const x0 = cx - half;
  const x1 = cx + half;
  const z0 = cz - half;
  const z1 = cz + half;

  // Solid foundation footing down to gy = 0 + sloped ground skirt.
  g.box(x0 - 2, 0, z0 - 2, x1 + 2, GRADE, z1 + 2, mat.plinth);
  g.box(x0 - 5, 0, z0 - 5, x1 + 5, 7, z1 + 5, mat.stoneDark);

  // Main tower shaft (gy = 14..176), hollow inside.
  g.box(x0, GRADE, z0, x1, 176, z1, mat.stone);
  g.clearBox(x0 + 4, GRADE + 1, z0 + 4, x1 - 4, 172, z1 - 4);

  // Corner stepped buttresses along full tower height.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx = sx < 0 ? x0 : x1;
      const bz = sz < 0 ? z0 : z1;
      g.box(bx - 3, 0, bz - 3, bx + 3, 174, bz + 3, mat.trim);
      g.box(bx - 4, 0, bz - 4, bx + 4, FLOOR_2, bz + 4, mat.stoneDark);
    }
  }
  // Horizontal tower stringcourses.
  for (const ty of [GRADE + 2, 46, FLOOR_2, 106, PLATE, 160, 174]) {
    g.box(x0 - 2, ty - 1, z0 - 2, x1 + 2, ty + 1, z1 + 2, mat.trim);
  }

  // Open Louvered Belfry Chamber (gy = 176..204) with 4 corner piers & bronze sanctuary bell!
  g.box(x0 + 1, 176, z0 + 1, x1 - 1, 204, z1 - 1, mat.stone);
  g.clearBox(x0 + 5, 176, z0 + 5, x1 - 5, 202, z1 - 5);
  // Open tall belfry sound arches on all 4 sides with stone louvers.
  g.clearBox(cx - 7, 178, z0, cx + 7, 198, z1);
  g.clearBox(x0, 178, cz - 7, x1, 198, cz + 7);
  for (let ly = 180; ly <= 194; ly += 4) {
    g.box(cx - 6, ly, z0 + 1, cx + 6, ly, z0 + 2, mat.timberDark);
    g.box(cx - 6, ly, z1 - 2, cx + 6, ly, z1 - 1, mat.timberDark);
    g.box(x0 + 1, ly, cz - 6, x0 + 2, ly, cz + 6, mat.timberDark);
    g.box(x1 - 2, ly, cz - 6, x1 - 1, ly, cz + 6, mat.timberDark);
  }
  // Cast Bronze Great Bell suspended from timber yoke inside belfry.
  g.box(x0 + 4, 199, cz - 1, x1 - 4, 201, cz + 1, mat.timberDark);
  g.box(cx - 2, 194, cz - 2, cx + 2, 198, cz + 2, mat.bronze, 'forged_metal');
  g.box(cx - 4, 188, cz - 4, cx + 4, 193, cz + 4, mat.bronze, 'forged_metal');
  g.box(cx - 5, 185, cz - 5, cx + 5, 187, cz + 5, mat.gold, 'forged_metal');

  // Belfry cornice & Dawn-Crown gilded battlement ring.
  g.box(x0 - 2, 203, z0 - 2, x1 + 2, 206, z1 + 2, mat.trim);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx < 0 ? x0 - 1 : x1 - 1;
      const pz = sz < 0 ? z0 - 1 : z1 - 1;
      g.box(px, 207, pz, px + 2, 218, pz + 2, mat.gold, 'forged_metal');
    }
  }

  // Steep Octagonal/Pyramidal Slate Spire (gy = 206..238) + Golden Dawn-Crown Finial.
  for (let dy = 0; dy <= 32; dy += 1) {
    const r = Math.max(1, Math.round(14 - dy * 0.41));
    g.box(cx - r, 206 + dy, cz - r, cx + r, 206 + dy, cz + r, mat.roofSlate);
  }
  g.box(cx - 1, 238, cz - 1, cx + 1, 247, cz + 1, mat.gold, 'forged_metal');
  g.box(cx - 4, 242, cz, cx + 4, 243, cz, mat.gold, 'forged_metal');
  g.box(cx, 242, cz - 4, cx, 243, cz + 4, mat.gold, 'forged_metal');
}

function buildFlyingButtress(g, sideSign, wallX, zCenter, mat) {
  const pierX = wallX + sideSign * 16;
  const xMin = Math.min(pierX - 3, pierX + 3);
  const xMax = Math.max(pierX - 3, pierX + 3);
  // Outer buttress pier grounded 100% solid to gy = 0.
  g.box(xMin - 2, 0, zCenter - 5, xMax + 2, GRADE, zCenter + 5, mat.plinth);
  g.box(xMin, GRADE, zCenter - 3, xMax, 114, zCenter + 3, mat.stone);
  // Stepped masonry caps & spire pinnacle on top of outer pier.
  g.box(xMin - 1, 46, zCenter - 4, xMax + 1, 48, zCenter + 4, mat.trim);
  g.box(xMin - 1, 82, zCenter - 4, xMax + 1, 84, zCenter + 4, mat.trim);
  g.box(xMin - 1, 112, zCenter - 4, xMax + 1, 115, zCenter + 4, mat.trim);
  for (let py = 0; py <= 14; py += 1) {
    const r = Math.max(0, 2 - Math.floor(py / 5));
    g.box(pierX - r, 116 + py, zCenter - r, pierX + r, 116 + py, zCenter + r, mat.trim);
  }
  // Gargoyle waterspout projecting outward from pier cornice.
  g.box(
    Math.min(pierX + sideSign * 3, pierX + sideSign * 8),
    112,
    zCenter - 1,
    Math.max(pierX + sideSign * 3, pierX + sideSign * 8),
    114,
    zCenter + 1,
    mat.stoneDark,
  );
  // Two-tier sweeping stone flying-buttress flyers arching into nave wall.
  for (let i = 0; i <= 16; i += 1) {
    const fx = wallX + sideSign * i;
    const archY1 = 104 - Math.round(i * 0.85 + (i * i) * 0.015);
    const archY2 = 124 - Math.round(i * 0.85 + (i * i) * 0.015);
    g.box(fx, archY1, zCenter - 2, fx, archY1 + 3, zCenter + 2, mat.trim);
    g.box(fx, archY2, zCenter - 2, fx, archY2 + 3, zCenter + 2, mat.stone);
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(224, 252, 204, VS);

  const mat = {
    plinth: paint('ashlar', 0x736c64),
    stone: paint('ashlar', 0xc9bea9),
    stoneDark: paint('ashlar', 0x978d7d),
    trim: paint('ashlar', 0xe5dcc7),
    floorStone: paint('tile', 0xb3a895),
    floorWood: paint('timber', 0x785235),
    timberDark: paint('timber', 0x472f1f),
    roofSlate: paint('tile', 0x2f4354),
    roofRidge: paint('metal', 0x4b6a7a),
    iron: paint('metal', 0x35393e),
    bronze: paint('metal', 0x9e7438),
    gold: paint('metal', 0xd6a93e),
    lampGlow: shadeColorHex(0xffd282, 1.0),
  };

  // =========================================================================
  // 1. DEEP SOLID FOUNDATION PLINTH (gy = 0..14) + SLOPED SKIRT
  // =========================================================================
  g.box(PLAN_A - 2, 0, PLAN_C - 2, PLAN_B + 2, GRADE, PLAN_D + 2, mat.plinth);
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, 7, PLAN_D + 6, mat.stoneDark);
  // Front triple-portal landing & ceremonial steps solid footing to gy = 0.
  g.box(74, 0, PLAN_D, 150, GRADE, 186, mat.plinth);
  g.box(70, 0, PLAN_D, 154, 6, 188, mat.stoneDark);
  // Rear polygonal apse solid footing to gy = 0.
  g.box(72, 0, 12, 152, GRADE, PLAN_C, mat.plinth);
  g.box(68, 0, 9, 156, 6, PLAN_C, mat.stoneDark);

  // =========================================================================
  // 2. MAIN NAVE SHELL, SIDE AISLES & REAL 2-STORY WALKABLE INTERIOR
  // =========================================================================
  g.box(PLAN_A, FLOOR_1, PLAN_C, PLAN_B, PLATE, PLAN_D, mat.stone);
  // Hollow out central nave & 2nd floor choir gallery.
  g.clearBox(PLAN_A + 4, FLOOR_1 + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 3, PLAN_D - 4);
  g.box(PLAN_A + 4, FLOOR_1, PLAN_C + 4, PLAN_B - 4, FLOOR_1, PLAN_D - 4, mat.floorStone);

  // Story 2 Choir & Pipe-Organ Gallery Decks (front organ loft + left/right choir aisles, open central nave void!).
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_C + 4, PLAN_A + 28, FLOOR_2, PLAN_D - 4, mat.floorWood);
  g.box(PLAN_B - 28, FLOOR_2 - 2, PLAN_C + 4, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood);
  g.box(PLAN_A + 4, FLOOR_2 - 2, PLAN_D - 28, PLAN_B - 4, FLOOR_2, PLAN_D - 4, mat.floorWood);
  // Gallery stone parapet rails overlooking central nave.
  g.box(PLAN_A + 27, FLOOR_2 + 1, PLAN_C + 4, PLAN_A + 28, FLOOR_2 + 9, PLAN_D - 28, mat.trim);
  g.box(PLAN_B - 28, FLOOR_2 + 1, PLAN_C + 4, PLAN_B - 27, FLOOR_2 + 9, PLAN_D - 28, mat.trim);
  g.box(PLAN_A + 28, FLOOR_2 + 1, PLAN_D - 28, PLAN_B - 28, FLOOR_2 + 9, PLAN_D - 27, mat.trim);

  // Nave arcade stone structural piers (Story 1 & Story 2).
  for (const px of [PLAN_A + 26, PLAN_B - 26]) {
    for (const pz of [56, 82, 108, 134]) {
      g.box(px - 2, FLOOR_1 + 1, pz - 2, px + 2, PLATE - 3, pz + 2, mat.trim);
    }
  }
  // Connect Story 1 -> Story 2 choir gallery with two clean interior staircases along west/east aisles.
  g.clearBox(PLAN_A + 6, FLOOR_2 - 2, 62, PLAN_A + 20, FLOOR_2, 114);
  buildInteriorStair(g, PLAN_A + 7, PLAN_A + 18, 110, 66, FLOOR_1 + 1, FLOOR_2, mat);
  g.clearBox(PLAN_B - 20, FLOOR_2 - 2, 62, PLAN_B - 6, FLOOR_2, 114);
  buildInteriorStair(g, PLAN_B - 18, PLAN_B - 7, 110, 66, FLOOR_1 + 1, FLOOR_2, mat);

  // =========================================================================
  // 3. CONTINUOUS HORIZONTAL GOTHIC MOLDINGS & CORBEL CORNICES (ALL 4 FACES)
  // =========================================================================
  const frontW = wallFrame(g, 'front', PLAN_D);
  const rearW = wallFrame(g, 'rear', PLAN_C);
  const leftW = wallFrame(g, 'left', PLAN_A);
  const rightW = wallFrame(g, 'right', PLAN_B);

  const wallBands = [
    [frontW, PLAN_A, PLAN_B],
    [rearW, PLAN_A, PLAN_B],
    [leftW, PLAN_C, PLAN_D],
    [rightW, PLAN_C, PLAN_D],
  ];
  for (const [w, u0, u1] of wallBands) {
    // Stepped plinth water-table cap.
    w(u0 - 1, GRADE, 0, u1 + 1, GRADE + 3, 3, mat.trim);
    w(u0, GRADE + 4, 0, u1, GRADE + 5, 2, mat.stoneDark);
    // Mid-nave sill stringcourse.
    w(u0, 44, 0, u1, 46, 2, mat.trim);
    // Triforium / Story 2 cornice with Gothic dentil corbels.
    w(u0 - 1, FLOOR_2 - 2, 0, u1 + 1, FLOOR_2 + 1, 3, mat.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      w(u - 1, FLOOR_2 - 5, 1, u + 1, FLOOR_2 - 3, 3, mat.stoneDark);
    }
    // Clerestory mid-stringcourse.
    w(u0, 106, 0, u1, 108, 2, mat.trim);
    // Upper eaves corbel table cornice.
    w(u0 - 1, PLATE - 4, 0, u1 + 1, PLATE, 4, mat.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      w(u - 1, PLATE - 7, 1, u + 1, PLATE - 5, 3, mat.stoneDark);
    }
  }

  // =========================================================================
  // 4. TWIN DAWN-CROWN BELFRY TOWERS (LEFT & RIGHT FRONT CORNERS)
  // =========================================================================
  buildBelfryTower(g, 52, 148, mat);
  buildBelfryTower(g, 172, 148, mat);

  // =========================================================================
  // 5. FRONT FACADE: TRIPLE RECESSED GOTHIC PORTAL, STEPS & BANNER BARS
  // =========================================================================
  // Triple stepped recessed entrance archways (z = 154..166).
  for (let tier = 0; tier < 3; tier += 1) {
    const zp = PLAN_D + tier * 4;
    const fw = wallFrame(g, 'front', zp);
    const r = 12 + tier * 3;
    const springY = FLOOR_1 + 26 + tier;
    steppedPier(fw, { center: PLAN_MID - r - 2, base: GRADE, spring: springY, half: 2, stone: mat.stone, trim: mat.trim });
    steppedPier(fw, { center: PLAN_MID + r + 2, base: GRADE, spring: springY, half: 2, stone: mat.stone, trim: mat.trim });
    archRing(fw, { center: PLAN_MID, spring: springY, radius: r, thickness: 3, depth: 4, stone: mat.stone, joint: mat.stoneDark, key: mat.trim });
  }
  // Clear unobstructed central doorway through front nave wall.
  g.clearBox(PLAN_MID - 11, FLOOR_1 + 1, PLAN_D - 5, PLAN_MID + 11, FLOOR_1 + 38, PLAN_D + 14);
  // Gabled hood pediment over triple portal.
  for (let dx = -22; dx <= 22; dx += 1) {
    const py = FLOOR_1 + 42 + Math.max(0, 22 - Math.abs(dx));
    g.box(PLAN_MID + dx, py, PLAN_D + 6, PLAN_MID + dx, py + 2, PLAN_D + 12, mat.trim);
  }
  // Ceremonial front stone steps.
  for (let s = 0; s < 5; s += 1) {
    g.box(84 - s * 2, GRADE, 166 + s * 3, 140 + s * 2, GRADE + 4 - s, 168 + s * 3, mat.trim);
  }
  // Front vertical blind-arcade shafts flanking rose window.
  for (const x of [76, 86, 138, 148]) {
    frontW(x - 1, FLOOR_2 + 2, 0, x + 1, PLATE - 5, 2, mat.trim);
  }
  // Forged-iron banner crossbars on twin belfries.
  for (const bx of [44, 60, 164, 180]) {
    g.box(bx - 4, 122, 166, bx + 4, 123, 170, mat.iron, 'forged_metal');
  }
  addLantern(g, 'front', 164, 88, 36, mat);
  addLantern(g, 'front', 164, 136, 36, mat);

  // =========================================================================
  // 6. REAR FACADE: POLYGONAL APSE, RADIAL BUTTRESSES & SACRISTY SIDE DOOR
  // =========================================================================
  // Polygonal Apse Sanctuary projecting at z = 14..38, x = 76..148.
  for (let z = 14; z <= PLAN_C; z += 1) {
    const t = Math.max(0, (PLAN_C - z) / 24);
    const halfW = Math.round(36 - t * 14);
    g.box(PLAN_MID - halfW, GRADE, z, PLAN_MID + halfW, PLATE - 6, z, mat.stone);
    if (z > 18) {
      g.clearBox(PLAN_MID - halfW + 4, GRADE + 2, z, PLAN_MID + halfW - 4, PLATE - 10, z);
    }
  }
  // Open chancel arch linking nave into polygonal apse interior.
  g.clearBox(PLAN_MID - 24, GRADE + 1, PLAN_C - 4, PLAN_MID + 24, FLOOR_2 + 24, PLAN_C + 5);
  // Radial stepped buttresses around polygonal apse, grounded solid to gy = 0.
  for (const [bx, bz] of [[78, 30], [92, 18], [112, 13], [132, 18], [146, 30]]) {
    g.box(bx - 3, 0, bz - 3, bx + 3, PLATE - 4, bz + 3, mat.trim);
    g.box(bx - 4, 0, bz - 4, bx + 4, FLOOR_2, bz + 4, mat.stoneDark);
    g.box(bx - 1, PLATE - 3, bz - 1, bx + 1, PLATE + 12, bz + 1, mat.trim);
  }
  // Faceted conical slate roof over polygonal apse (gy = 128..164).
  for (let dy = 0; dy <= 34; dy += 1) {
    const zBack = 12 + Math.floor(dy * 0.72);
    const halfW = Math.max(2, Math.round(38 - dy * 1.02));
    if (zBack <= PLAN_C + 2) {
      g.box(PLAN_MID - halfW, PLATE - 6 + dy, zBack, PLAN_MID + halfW, PLATE - 5 + dy, PLAN_C + 2, mat.roofSlate);
    }
  }

  // Rear Sacristy Service Doorway (west-rear bay x = 48..66) + rear stepped piers.
  for (const x of [46, 70, 154, 178]) {
    steppedPier(rearW, { center: x, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    rearW(x - 2, FLOOR_2 + 2, 0, x + 2, PLATE - 5, 2, mat.trim);
  }
  g.clearBox(52, FLOOR_1 + 1, PLAN_C - 5, 64, FLOOR_1 + 26, PLAN_C + 5);
  archRing(rearW, { center: 58, spring: FLOOR_1 + 19, radius: 6, thickness: 3, depth: 5, stone: mat.stone, joint: mat.stoneDark, key: mat.trim });
  addLantern(g, 'rear', PLAN_C, 49, 34, mat);
  addLantern(g, 'rear', PLAN_C, 67, 34, mat);

  // =========================================================================
  // 7. LEFT & RIGHT FACADES: FLYING BUTTRESSES, SIDE-AISLE ROOFS & GARGOYLES
  // =========================================================================
  const buttressZs = [48, 76, 104, 130];
  for (const bz of buttressZs) {
    steppedPier(leftW, { center: bz, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    leftW(bz - 2, FLOOR_2 + 2, 0, bz + 2, PLATE - 5, 2, mat.trim);
    steppedPier(rightW, { center: bz, base: GRADE, spring: FLOOR_2 - 4, half: 3, stone: mat.stone, trim: mat.trim });
    rightW(bz - 2, FLOOR_2 + 2, 0, bz + 2, PLATE - 5, 2, mat.trim);
    buildFlyingButtress(g, -1, PLAN_A, bz, mat);
    buildFlyingButtress(g, 1, PLAN_B, bz, mat);
  }
  // Low sloped side-aisle lean-to roofs tucked between flying buttresses (gy = 64..76).
  for (let dx = 0; dx <= 12; dx += 1) {
    const ry = 76 - Math.floor(dx * 0.75);
    g.box(PLAN_A - dx, ry, 44, PLAN_A - dx, ry + 2, 132, mat.roofSlate);
    g.box(PLAN_B + dx, ry, 44, PLAN_B + dx, ry + 2, 132, mat.roofSlate);
  }
  addLantern(g, 'left', PLAN_A, 62, 42, mat);
  addLantern(g, 'left', PLAN_A, 118, 42, mat);
  addLantern(g, 'right', PLAN_B, 62, 42, mat);
  addLantern(g, 'right', PLAN_B, 118, 42, mat);

  // =========================================================================
  // 8. MAIN PITCHED NAVE ROOF, RIDGE CREST & DORMER LIGHTS
  // =========================================================================
  lockRoof(g, {
    x0: PLAN_A,
    x1: PLAN_B,
    z0: PLAN_C,
    z1: PLAN_D,
    plate: PLATE,
    rise: 54,
    hip: false,
    kick: 3,
    sag: 0,
    cover: mat.roofSlate,
    wall: mat.stone,
    over: 6,
  });
  // Gilded cathedral ridge cresting seated strictly along the actual X-axis gable spine (zero floating overhang).
  const naveRidgeZ = Math.round((PLAN_C + PLAN_D) * 0.5);
  g.box(PLAN_A + 4, PLATE + 55, naveRidgeZ - 2, PLAN_B - 4, PLATE + 58, naveRidgeZ + 2, mat.roofRidge, 'forged_metal');
  for (let rx = PLAN_A + 12; rx <= PLAN_B - 12; rx += 16) {
    g.box(rx - 1, PLATE + 58, naveRidgeZ - 1, rx + 1, PLATE + 65, naveRidgeZ + 1, mat.gold, 'forged_metal');
  }

  // =========================================================================
  // 9. COMPUTE OCCUPIED CENTER & CARVE ALL TRUE GLASS WINDOWS + BANNERS
  // =========================================================================
  const occ = measureOccupiedCenter(g);
  const local = (gx, gy, gz) => [
    (gx - occ.cx) * VS,
    (gy - GRADE) * VS,
    (gz - occ.cz) * VS,
  ];

  const glassPanes = [];
  const clothParts = [];

  // Front Grand Gothic Rose Window + Twin Belfry Lancet Windows.
  carveRoseWindow(g, PLAN_MID, 102, PLAN_D, 15, mat, glassPanes, local);
  for (const tx of [52, 172]) {
    carveLancetWindow(g, 'front', 164, tx, FLOOR_1 + 14, 4, 24, mat, glassPanes, local, 0xd4b276);
    carveLancetWindow(g, 'front', 164, tx, FLOOR_2 + 10, 4, 26, mat, glassPanes, local, 0x8eb8d9);
    carveLancetWindow(g, 'front', 164, tx, PLATE + 8, 4, 22, mat, glassPanes, local, 0xd4b276);
  }

  // Left & Right Side-Aisle & Upper Clerestory Pointed Lancet Windows (12 panes).
  for (const wz of [62, 90, 118]) {
    carveLancetWindow(g, 'left', PLAN_A, wz, FLOOR_1 + 14, 5, 24, mat, glassPanes, local, 0x8eb8d9);
    carveLancetWindow(g, 'left', PLAN_A, wz, FLOOR_2 + 12, 5, 28, mat, glassPanes, local, 0xd4b276);
    carveLancetWindow(g, 'right', PLAN_B, wz, FLOOR_1 + 14, 5, 24, mat, glassPanes, local, 0x8eb8d9);
    carveLancetWindow(g, 'right', PLAN_B, wz, FLOOR_2 + 12, 5, 28, mat, glassPanes, local, 0xd4b276);
  }

  // Rear Apse & Flank Lancet Windows (6 panes).
  carveLancetWindow(g, 'rear', PLAN_C, 58, FLOOR_2 + 12, 5, 26, mat, glassPanes, local, 0x8eb8d9);
  carveLancetWindow(g, 'rear', PLAN_C, 166, FLOOR_1 + 14, 5, 24, mat, glassPanes, local, 0x8eb8d9);
  carveLancetWindow(g, 'rear', PLAN_C, 166, FLOOR_2 + 12, 5, 26, mat, glassPanes, local, 0xd4b276);
  // Central apse choir stained-glass lancets at z = 14..18.
  for (const ax of [102, 112, 122]) {
    const az = ax === 112 ? 14 : 18;
    carveLancetWindow(g, 'rear', az, ax, FLOOR_2 + 8, 3, 28, mat, glassPanes, local, 0xe0b25c);
  }

  // 6 Wind-Driven Sanctuary Banners (`clothParts >= 4`).
  for (const bx of [44, 60, 164, 180]) {
    clothParts.push({
      position: local(bx, 108, 169),
      size: [0.8, 2.3],
      tint: bx === 60 || bx === 164 ? 0xd4a437 : 0xe8dfd0,
      pin: 'top',
      amplitude: 0.06,
    });
  }
  clothParts.push({
    position: local(PLAN_A - 4, 118, 90),
    size: [0.75, 2.0],
    tint: 0xd4a437,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.06,
  });
  clothParts.push({
    position: local(PLAN_B + 4, 118, 90),
    size: [0.75, 2.0],
    tint: 0xd4a437,
    rotationY: Math.PI * 0.5,
    pin: 'top',
    amplitude: 0.06,
  });

  // =========================================================================
  // 10. FINALIZE V3 MASTERCRAFT HANDLE WITH GRADE SHIFT & METADATA
  // =========================================================================
  const foundationMeta = Object.freeze({
    gradeVoxels: GRADE,
    depthMeters: GRADE * VS,
    minY: -(GRADE * VS),
    slopeSkirt: true,
    solidFootings: true,
    twinBelfryFootings: true,
  });

  const shellSpec = Object.freeze({
    id,
    category: 'complex',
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":7.7813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":6.8813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":7.7813},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.5832,"y":0,"z":-0.3047},"yaw":3.1416},"contactLocal":{"position":{"x":-1.5832,"y":0,"z":-1.0547},"yaw":3.1416},"exitLocal":{"position":{"x":-1.5832,"y":0,"z":-0.3047},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.5832,"y":0,"z":1.3828},"yaw":3.1416},"contactLocal":{"position":{"x":1.5832,"y":0,"z":0.6328},"yaw":3.1416},"exitLocal":{"position":{"x":1.5832,"y":0,"z":1.3828},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":1.1309,"y":0.85,"z":-0.3547},"yaw":3.1416},"contactLocal":{"position":{"x":1.1309,"y":0.85,"z":-1.0547},"yaw":3.1416},"exitLocal":{"position":{"x":1.1309,"y":0.85,"z":-0.3547},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,6.8813]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.5832,0,-1.0547],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.5832,0,0.6328]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[1.1309,0.85,-1.0547]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.8782,20.175,14.8626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.2087,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.7503,0,0],"yaw":0,"sizeM":[0.93,5.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.2087,0,0],"yaw":0,"sizeM":[0.93,5.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,5,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.7503,"z":0,"hx":2.9795,"hz":5.3438,"floorY":0,"ceiling":4.85},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":3.0195,"z":0,"hx":2.7103,"hz":5.3438,"floorY":0,"ceiling":4.85},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-2.7503,"z":0,"hx":2.9795,"hz":5.3438,"floorY":5,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":3.0195,"z":0,"hx":2.7103,"hz":5.3438,"floorY":5,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.2606,0,0],[1.6643,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.2606,5,0],[1.6643,5,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.7503,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[3.0195,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-2.7503,5,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[3.0195,5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,5,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-3.2087,"z":0,"hx":2.521,"hz":5.3438,"floorY":0,"ceiling":4.85},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.5611,"z":0,"hx":3.1687,"hz":5.3438,"floorY":0,"ceiling":4.85},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-3.2087,"z":0,"hx":2.521,"hz":5.3438,"floorY":5,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":2.5611,"z":0,"hx":3.1687,"hz":5.3438,"floorY":5,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.9482,0,0],[0.9768,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.9482,5,0],[0.9768,5,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-3.2087,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.5611,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-3.2087,5,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[2.5611,5,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
