import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_cap_wb_living_bough_gatehouse';

const VS = 1 / 16;
const GX = 204;
const GY = 188;
const GZ = 152;

const GRADE = 14;
const PLAN_A = 24;
const PLAN_B = 180;
const PLAN_C = 24;
const PLAN_D = 128;
const PLAN_MID = 102;
const Z_MID = 76;
const TOWER_W_END = 72;
const TOWER_E_START = 132;
const FLOOR2 = 58; // GRADE(14) + 22 steps * 2 = 58
const PLATE = 112;
const ARCH_HALF = 20;

// Semantic material palette aligned with docs/architecture_research/semantic_material_table.json (1-voxel paint() sampling)
const PAL = Object.freeze({
  plinth: paint('ashlar', 0x556056), // stone_mossy_plinth
  plinthAlt: paint('ashlar', 0x475148), // stone_mossy_dark
  socle: paint('ashlar', 0x6c776b), // stone_mossy_socle
  paleStone: paint('ashlar', 0xe3ded0), // stone_whitebirch_ashlar
  paleAlt: paint('ashlar', 0xd4cfc0), // stone_whitebirch_course
  trim: paint('ashlar', 0xf1ede2), // stone_limestone_trim
  birchBark: paint('plaster', 0xd9d2c3), // wood_birch_bark
  birchWood: paint('timber', 0x8a6b46), // wood_birch_timber
  timberDark: paint('timber', 0x583f27), // wood_oak_dark
  floor1: paint('ashlar', 0xc7c2b4), // stone_floor_guardhall
  floor2: paint('timber', 0x9a7952), // wood_floor_bridge
  roof: paint('tile', 0x2a694f), // roof_shingle_emerald
  roofAlt: paint('tile', 0x1f523d), // roof_shingle_deep
  vine: paint('thatch', 0x3a8248), // organic_vine_living
  vineBright: paint('thatch', 0x56a35e), // organic_vine_sunlit
  blossom: paint('silk', 0xf4dda0), // organic_blossom_cream
  bronze: paint('metal', 0xc99f44), // metal_bronze_gilt
  lamp: 0xffd972, // emissive_lamp
  cobble: paint('ashlar', 0xb8b4a8), // stone_cobble_road
  cobbleAlt: paint('ashlar', 0xa8a498), // stone_cobble_center
});

function box(g, x0, y0, z0, x1, y1, z1, color, key = 'dressed_stone') {
  const ix0 = Math.max(0, Math.min(x0, x1) | 0);
  const ix1 = Math.min(GX - 1, Math.max(x0, x1) | 0);
  const iy0 = Math.max(0, Math.min(y0, y1) | 0);
  const iy1 = Math.min(GY - 1, Math.max(y0, y1) | 0);
  const iz0 = Math.max(0, Math.min(z0, z1) | 0);
  const iz1 = Math.min(GZ - 1, Math.max(z0, z1) | 0);
  g.box(ix0, iy0, iz0, ix1, iy1, iz1, color, key);
}

function stampBoughCurveZ(g, x0, y0, x1, y1, z0, z1, thick, color, key = 'timber') {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    box(g, cx - thick, cy - thick, z0, cx + thick, cy + thick, z1, color, key);
  }
}

function stampBoughCurveX(g, z0, y0, z1, y1, x0, x1, thick, color, key = 'foliage') {
  const steps = Math.max(Math.abs(z1 - z0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const cz = Math.round(z0 + (z1 - z0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    box(g, x0, cy - thick, cz - thick, x1, cy + thick, cz + thick, color, key);
  }
}

function carveSylvanWindowZ(g, { wx, wy, zWall, dirZ, halfW, height, panes, isFar, tint = 0xdcf0e6 }) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zGlass = dirZ > 0 ? zWall - 2 : zWall + 2;
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  const z3 = zWall + dirZ * 3;
  const z4 = zWall + dirZ * 4;

  g.clearBox(wx - halfW, wy, zIn, wx + halfW, wy + height - 1, zOut);

  for (const s of [-1, 1]) {
    box(g, wx + s * halfW, wy - 1, Math.min(zIn, z2), wx + s * (halfW + 2), wy + height + 1, Math.max(zOut, z2), PAL.birchWood, 'timber');
    box(g, wx + s * (halfW - 2), wy + height - 3, Math.min(zIn, z2), wx + s * (halfW - 1), wy + height - 1, Math.max(zOut, z2), PAL.trim, 'dressed_stone');
  }
  box(g, wx - halfW - 3, wy - 3, Math.min(z1, z3), wx + halfW + 3, wy - 1, Math.max(z1, z3), PAL.trim, 'dressed_stone');
  box(g, wx - halfW - 3, wy + height, Math.min(z1, z3), wx + halfW + 3, wy + height + 2, Math.max(z1, z3), PAL.birchWood, 'timber');
  box(g, wx - halfW - 4, wy + height + 2, Math.min(z1, z4), wx + halfW + 4, wy + height + 3, Math.max(z1, z4), PAL.roof, 'slate_roof');
  box(g, wx - halfW - 3, wy + height + 1, Math.min(z3, z4), wx - halfW - 1, wy + height + 3, Math.max(z3, z4), PAL.vineBright, 'foliage');

  if (!isFar) {
    box(g, wx, wy, zGlass, wx, wy + height - 1, zGlass, PAL.birchWood, 'timber');
    box(g, wx - halfW + 1, wy + Math.floor(height * 0.55), zGlass, wx + halfW - 1, wy + Math.floor(height * 0.55), zGlass, PAL.birchWood, 'timber');
  }

  panes.push({
    gx: wx + 0.5,
    gy: wy + height * 0.5,
    gz: zGlass + 0.5,
    rot: [0, 0, 0],
    size: [+((halfW * 2) * VS).toFixed(4), +(height * VS).toFixed(4)],
    tint,
  });
}

function carveSylvanWindowX(g, { xWall, wy, wz, dirX, halfW, height, panes, isFar, blindInterior = false, tint = 0xdcf0e6 }) {
  const depthClear = blindInterior ? 2 : 4;
  const xIn = dirX > 0 ? xWall - depthClear : xWall;
  const xOut = dirX > 0 ? xWall : xWall + depthClear;
  const xGlass = dirX > 0 ? xWall - 1 : xWall + 1;
  const x1 = xWall + dirX;
  const x2 = xWall + dirX * 2;
  const x3 = xWall + dirX * 3;
  const x4 = xWall + dirX * 4;

  g.clearBox(xIn, wy, wz - halfW, xOut, wy + height - 1, wz + halfW);

  for (const s of [-1, 1]) {
    box(g, Math.min(xIn, x2), wy - 1, wz + s * halfW, Math.max(xOut, x2), wy + height + 1, wz + s * (halfW + 2), PAL.birchWood, 'timber');
    box(g, Math.min(xIn, x2), wy + height - 3, wz + s * (halfW - 2), Math.max(xOut, x2), wy + height - 1, wz + s * (halfW - 1), PAL.trim, 'dressed_stone');
  }
  box(g, Math.min(x1, x3), wy - 3, wz - halfW - 3, Math.max(x1, x3), wy - 1, wz + halfW + 3, PAL.trim, 'dressed_stone');
  box(g, Math.min(x1, x3), wy + height, wz - halfW - 3, Math.max(x1, x3), wy + height + 2, wz + halfW + 3, PAL.birchWood, 'timber');
  box(g, Math.min(x1, x4), wy + height + 2, wz - halfW - 4, Math.max(x1, x4), wy + height + 3, wz + halfW + 4, PAL.roof, 'slate_roof');
  box(g, Math.min(x3, x4), wy + height + 1, wz - halfW - 3, Math.max(x3, x4), wy + height + 3, wz - halfW - 1, PAL.vineBright, 'foliage');

  if (!isFar) {
    box(g, xGlass, wy, wz, xGlass, wy + height - 1, wz, PAL.birchWood, 'timber');
    box(g, xGlass, wy + Math.floor(height * 0.55), wz - halfW + 1, xGlass, wy + Math.floor(height * 0.55), wz + halfW - 1, PAL.birchWood, 'timber');
  }

  if (!blindInterior) {
    panes.push({
      gx: xGlass + 0.5,
      gy: wy + height * 0.5,
      gz: wz + 0.5,
      rot: [0, Math.PI * 0.5, 0],
      size: [+((halfW * 2) * VS).toFixed(4), +(height * VS).toFixed(4)],
      tint,
    });
  }
}

function stampVineGarlandPedimentZ(g, cx, yBase, zFace, dirZ) {
  const z1 = zFace + dirZ;
  const z2 = zFace + dirZ * 2;
  const z3 = zFace + dirZ * 3;
  for (let dx = -24; dx <= 24; dx += 1) {
    const h = Math.max(0, Math.round((24 - Math.abs(dx)) * 0.72));
    box(g, cx + dx, yBase, Math.min(zFace, z1), cx + dx, yBase + h, Math.max(zFace, z1), PAL.paleStone, 'dressed_stone');
    if (h >= 1) {
      box(g, cx + dx, yBase + h, Math.min(z1, z3), cx + dx, yBase + h + 2, Math.max(z1, z3), PAL.roof, 'slate_roof');
    }
  }
  for (const s of [-1, 1]) {
    stampBoughCurveZ(g, cx + s * 18, yBase + 1, cx + s * 2, yBase + 14, Math.min(z2, z3), Math.max(z2, z3), 1, PAL.birchWood, 'timber');
    box(g, cx + s * 12, yBase + 5, Math.min(z2, z3), cx + s * 15, yBase + 8, Math.max(z2, z3), PAL.vineBright, 'foliage');
    box(g, cx + s * 7, yBase + 9, Math.min(z2, z3), cx + s * 10, yBase + 12, Math.max(z2, z3), PAL.vine, 'foliage');
    box(g, cx + s * 9, yBase + 7, Math.min(z3, z3 + dirZ), cx + s * 11, yBase + 9, Math.max(z3, z3 + dirZ), PAL.blossom, 'foliage');
  }
  box(g, cx - 4, yBase + 4, Math.min(z2, z3), cx + 4, yBase + 11, Math.max(z2, z3), PAL.vine, 'foliage');
  box(g, cx - 2, yBase + 6, Math.min(z3, z3 + dirZ), cx + 2, yBase + 9, Math.max(z3, z3 + dirZ), PAL.bronze, 'forged_metal');
}

function stampWatchtowerSpire(g, x0, x1, z0, z1, yBase) {
  const cx = Math.floor((x0 + x1) * 0.5);
  const cz = Math.floor((z0 + z1) * 0.5);
  const halfX = Math.floor((x1 - x0) * 0.5) + 5;
  const halfZ = Math.floor((z1 - z0) * 0.5) + 5;
  const spireH = 54;

  for (let dy = 0; dy <= spireH; dy += 1) {
    const t = dy / spireH;
    const rx = Math.max(1, Math.round(halfX * (1 - t * 0.94)));
    const rz = Math.max(1, Math.round(halfZ * (1 - t * 0.94)));
    const ry = yBase + dy;
    const col = dy % 9 < 2 ? PAL.roofAlt : PAL.roof;
    box(g, cx - rx, ry, cz - rz, cx + rx, ry, cz - rz + 2, col, 'slate_roof');
    box(g, cx - rx, ry, cz + rz - 2, cx + rx, ry, cz + rz, col, 'slate_roof');
    box(g, cx - rx, ry, cz - rz, cx - rx + 2, ry, cz + rz, col, 'slate_roof');
    box(g, cx + rx - 2, ry, cz - rz, cx + rx, ry, cz + rz, col, 'slate_roof');
    if (dy % 2 === 0 && rx > 2 && rz > 2) {
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          box(g, cx + sx * rx, ry, cz + sz * rz, cx + sx * rx, ry, cz + sz * rz, PAL.birchWood, 'timber');
        }
      }
    }
  }
  const tipY = yBase + spireH + 1;
  box(g, cx - 2, tipY, cz - 2, cx + 2, tipY + 2, cz + 2, PAL.bronze, 'forged_metal');
  box(g, cx - 1, tipY + 3, cz - 1, cx + 1, tipY + 12, cz + 1, PAL.bronze, 'forged_metal');
  box(g, cx - 3, tipY + 7, cz, cx + 3, tipY + 8, cz, PAL.bronze, 'forged_metal');
  box(g, cx, tipY + 7, cz - 3, cx, tipY + 8, cz + 3, PAL.bronze, 'forged_metal');
}

function measureOccupied(g) {
  let minX = g.dimX, maxX = -1;
  let minY = g.dimY, maxY = -1;
  let minZ = g.dimZ, maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const g = grid(GX, GY, GZ, VS);
  const isFar = (ctx.lodLevel ?? 0) >= 1;

  const a = PLAN_A;
  const b = PLAN_B;
  const c = PLAN_C;
  const d = PLAN_D;
  const mid = PLAN_MID;
  const zMid = Z_MID;

  const panes = [];
  const clothRaw = [];

  // 1. Grounded Mossy-Limestone Plinth & Through-Passage Flagstone Roadbed (y = 0..GRADE)
  box(g, a - 4, 0, c - 4, b + 4, GRADE - 2, d + 4, PAL.plinth, 'rough_stone');
  box(g, a - 4, GRADE - 1, c - 4, b + 4, GRADE, d + 4, PAL.plinthAlt, 'rough_stone');
  box(g, mid - ARCH_HALF - 4, GRADE - 1, c - 6, mid + ARCH_HALF + 4, GRADE, d + 6, PAL.cobble, 'cobble');
  box(g, mid - 12, GRADE, c - 6, mid + 12, GRADE, d + 6, PAL.cobbleAlt, 'cobble');
  box(g, a + 5, GRADE, c + 5, TOWER_W_END - 4, GRADE, d - 5, PAL.floor1, 'dressed_stone');
  box(g, TOWER_E_START + 4, GRADE, c + 5, b - 5, GRADE, d - 5, PAL.floor1, 'dressed_stone');

  // Perimeter structural masonry walls (5 voxels thick)
  const buildWall = (x0, z0, x1, z1) => {
    box(g, x0, GRADE + 1, z0, x1, GRADE + 13, z1, PAL.socle, 'dressed_stone');
    box(g, x0, GRADE + 14, z0, x1, PLATE, z1, PAL.paleStone, 'dressed_stone');
    for (let y = GRADE + 22; y < PLATE; y += 16) {
      box(g, x0, y, z0, x1, y + 1, z1, PAL.paleAlt, 'dressed_stone');
    }
  };
  buildWall(a, c, b, c + 4);
  buildWall(a, d - 4, b, d);
  buildWall(a, c, a + 4, d);
  buildWall(b - 4, c, b, d);

  // Internal dividing walls separating central through-passage from West & East 1F guard halls
  box(g, TOWER_W_END - 3, GRADE + 1, c + 4, TOWER_W_END, FLOOR2 - 2, d - 4, PAL.paleStone, 'dressed_stone');
  box(g, TOWER_E_START, GRADE + 1, c + 4, TOWER_E_START + 3, FLOOR2 - 2, d - 4, PAL.paleStone, 'dressed_stone');
  // Generously wide & tall guard-hall side doorways (25 cells wide x 41 cells tall) into central passage
  g.clearBox(TOWER_W_END - 4, GRADE + 1, zMid - 12, TOWER_W_END + 1, FLOOR2 - 3, zMid + 12);
  g.clearBox(TOWER_E_START - 1, GRADE + 1, zMid - 12, TOWER_E_START + 4, FLOOR2 - 3, zMid + 12);

  const wallF = wallFrame(g, 'front', d);
  const wallR = wallFrame(g, 'rear', c);
  const wallL = wallFrame(g, 'left', a);
  const wallE = wallFrame(g, 'right', b);

  // Projecting mossy-limestone water-table drip-ledge
  for (const frame of [wallF, wallR]) {
    frame(a, 26, 1, mid - ARCH_HALF - 7, 28, 3, PAL.trim, 'dressed_stone');
    frame(mid + ARCH_HALF + 7, 26, 1, b, 28, 3, PAL.trim, 'dressed_stone');
  }
  wallL(c, 26, 1, d, 28, 3, PAL.trim, 'dressed_stone');
  wallE(c, 26, 1, d, 28, 3, PAL.trim, 'dressed_stone');

  // 2. Twin Watchtower Stepped Pilasters, Birch Half-Timbering & Vine Corbels
  const zPiers = [a + 3, 48, TOWER_W_END + 2, TOWER_E_START - 2, 156, b - 3];
  const sidePiers = [c + 3, 48, zMid, 104, d - 3];

  for (const frame of [wallF, wallR]) {
    for (const u of zPiers) {
      steppedPier(frame, { center: u, base: GRADE + 1, spring: FLOOR2 - 1, half: 3, stone: PAL.trim, trim: PAL.birchBark });
      steppedPier(frame, { center: u, base: FLOOR2, spring: PLATE - 3, half: 2, stone: PAL.birchWood, trim: PAL.trim });
    }
    frame(a - 2, FLOOR2 - 2, 1, b + 2, FLOOR2 + 1, 3, PAL.birchWood, 'timber');
    frame(a - 2, FLOOR2 + 1, 3, b + 2, FLOOR2 + 2, 4, PAL.trim, 'dressed_stone');
    frame(a - 2, PLATE - 6, 1, b + 2, PLATE, 3, PAL.birchWood, 'timber');
    frame(a - 3, PLATE - 2, 2, b + 3, PLATE, 4, PAL.trim, 'dressed_stone');
    for (let u = a + 8; u <= b - 8; u += 10) {
      frame(u - 1, PLATE - 9, 1, u + 1, PLATE - 6, 3, PAL.birchWood, 'timber');
      if (u % 20 === 12) {
        frame(u - 2, PLATE - 8, 3, u + 2, PLATE - 6, 4, PAL.vineBright, 'foliage');
      }
    }
  }

  for (const frame of [wallL, wallE]) {
    for (const u of sidePiers) {
      steppedPier(frame, { center: u, base: GRADE + 1, spring: FLOOR2 - 1, half: 3, stone: PAL.trim, trim: PAL.birchBark });
      steppedPier(frame, { center: u, base: FLOOR2, spring: PLATE - 3, half: 2, stone: PAL.birchWood, trim: PAL.trim });
    }
    frame(c - 2, FLOOR2 - 2, 1, d + 2, FLOOR2 + 1, 3, PAL.birchWood, 'timber');
    frame(c - 2, FLOOR2 + 1, 3, d + 2, FLOOR2 + 2, 4, PAL.trim, 'dressed_stone');
    frame(c - 2, PLATE - 6, 1, d + 2, PLATE, 3, PAL.birchWood, 'timber');
    frame(c - 3, PLATE - 2, 2, d + 3, PLATE, 4, PAL.trim, 'dressed_stone');
    for (let u = c + 8; u <= d - 8; u += 10) {
      frame(u - 1, PLATE - 9, 1, u + 1, PLATE - 6, 3, PAL.birchWood, 'timber');
      if (u % 20 === 12) {
        frame(u - 2, PLATE - 8, 3, u + 2, PLATE - 6, 4, PAL.vineBright, 'foliage');
      }
    }
  }

  // Sculpted diagonal birch braces & climbing ivy vines across side watchtower bays
  for (const [xWall, dirX] of [[a, -1], [b, 1]]) {
    const x1 = xWall + dirX;
    const x2 = xWall + dirX * 2;
    for (const [z0, z1] of [[28, 46], [50, 74], [78, 102], [106, 124]]) {
      box(g, Math.min(x1, x2), 50, z0, Math.max(x1, x2), 52, z1, PAL.birchWood, 'timber');
      box(g, Math.min(x1, x2), 97, z0, Math.max(x1, x2), 99, z1, PAL.birchWood, 'timber');
    }
    stampBoughCurveX(g, 48, 28, 52, 56, Math.min(x1, x2), Math.max(x1, x2), 1, PAL.vine, 'foliage');
    stampBoughCurveX(g, 104, 28, 100, 56, Math.min(x1, x2), Math.max(x1, x2), 1, PAL.vineBright, 'foliage');
    box(g, Math.min(x2, x2 + dirX), 42, 49, Math.max(x2, x2 + dirX), 45, 51, PAL.blossom, 'foliage');
    box(g, Math.min(x2, x2 + dirX), 46, 101, Math.max(x2, x2 + dirX), 49, 103, PAL.blossom, 'foliage');
  }

  // 3. Central Through-Passage Living-Bough Archway & Intertwined Bough Ribs
  const archSpring = GRADE + 22; // 36
  const archTopY = GRADE + 40; // 54 (cleanly below FLOOR2-2 = 56)
  for (const [frame, zWall, dirZ] of [[wallF, d, 1], [wallR, c, -1]]) {
    archRing(frame, {
      center: mid,
      spring: archSpring,
      radius: ARCH_HALF - 1,
      thickness: 4,
      depth: 5,
      stone: PAL.trim,
      joint: PAL.birchWood,
      key: PAL.bronze,
    });
    const z1 = zWall + dirZ;
    const z3 = zWall + dirZ * 3;
    for (const s of [-1, 1]) {
      stampBoughCurveZ(g, mid + s * (ARCH_HALF + 5), GRADE + 4, mid + s * (ARCH_HALF + 2), archTopY - 4, Math.min(z1, z3), Math.max(z1, z3), 1, PAL.birchWood, 'timber');
      stampBoughCurveZ(g, mid + s * (ARCH_HALF + 2), archTopY - 4, mid + s * 6, archTopY + 5, Math.min(z1, z3), Math.max(z1, z3), 1, PAL.vine, 'foliage');
      const lx = mid + s * (ARCH_HALF + 4);
      box(g, lx - 1, archTopY - 14, Math.min(z1, zWall + dirZ * 5), lx + 1, archTopY - 13, Math.max(z1, zWall + dirZ * 5), PAL.bronze, 'forged_metal');
      box(g, lx - 1, archTopY - 19, Math.min(zWall + dirZ * 4, zWall + dirZ * 5), lx + 1, archTopY - 15, Math.max(zWall + dirZ * 4, zWall + dirZ * 5), PAL.lamp, 'emissive_lamp');
    }
  }
  // Completely unobstructed central through-passage archway from Front (+z) to Rear (-z)
  g.clearBox(mid - ARCH_HALF, GRADE + 1, c - 6, mid + ARCH_HALF, archSpring, d + 6);
  for (let dx = -ARCH_HALF; dx <= ARCH_HALF; dx += 1) {
    const ry = archSpring + Math.floor(Math.sqrt(Math.max(0, (ARCH_HALF - 1) ** 2 - dx * dx)));
    g.clearBox(mid + dx, archSpring, c - 6, mid + dx, Math.min(archTopY, ry), d + 6);
  }
  if (!isFar) {
    for (const lz of [48, zMid, 104]) {
      box(g, mid - 1, FLOOR2 - 4, lz - 1, mid + 1, FLOOR2 - 3, lz + 1, PAL.lamp, 'emissive_lamp');
    }
  }

  // 4. Four-Facade Openwork Fretwork Glazed Windows (1F & 2F + Bridge Loggia)
  for (const [zWall, dirZ] of [[d, 1], [c, -1]]) {
    for (const wx of [37, 59, 145, 167]) {
      carveSylvanWindowZ(g, { wx, wy: 32, zWall, dirZ, halfW: 5, height: 17, panes, isFar });
      carveSylvanWindowZ(g, { wx, wy: 72, zWall, dirZ, halfW: 5, height: 20, panes, isFar, tint: 0xf2e4c2 });
    }
    for (const wx of [84, mid, 120]) {
      carveSylvanWindowZ(g, { wx, wy: 72, zWall, dirZ, halfW: 6, height: 22, panes, isFar, tint: 0xf4e6c4 });
    }
  }

  for (const [xWall, dirX] of [[a, -1], [b, 1]]) {
    for (const wz of [37, 62, 90, 115]) {
      const eastStairBacked = dirX === 1 && (wz === 62 || wz === 90);
      carveSylvanWindowX(g, { xWall, wy: 32, wz, dirX, halfW: 5, height: 17, panes, isFar, blindInterior: eastStairBacked });
      carveSylvanWindowX(g, { xWall, wy: 72, wz, dirX, halfW: 5, height: 20, panes, isFar, tint: 0xf2e4c2 });
    }
  }

  // 5. Twin Emerald-Shingle Watchtower Spires, Bridge Roof & Vine-Garland Pediments
  stampWatchtowerSpire(g, a, TOWER_W_END, c, d, PLATE + 1);
  stampWatchtowerSpire(g, TOWER_E_START, b, c, d, PLATE + 1);

  const bridgeHalfZ = Math.floor((d - c) / 2); // 52
  const bridgePitch = 0.56;
  for (let dz = -(bridgeHalfZ + 5); dz <= bridgeHalfZ + 5; dz += 1) {
    const gz = zMid + dz;
    const h = Math.round((bridgeHalfZ - Math.abs(dz)) * bridgePitch);
    const ry = PLATE + h;
    if (ry < PLATE - 4) continue;
    box(g, TOWER_W_END - 2, ry, gz, TOWER_E_START + 2, ry + 2, gz, Math.abs(dz) % 6 < 2 ? PAL.roofAlt : PAL.roof, 'slate_roof');
  }
  const bridgePeakY = PLATE + Math.round(bridgeHalfZ * bridgePitch);
  box(g, TOWER_W_END - 2, bridgePeakY + 1, zMid - 2, TOWER_E_START + 2, bridgePeakY + 4, zMid + 2, PAL.birchWood, 'timber');
  box(g, mid - 2, bridgePeakY + 5, zMid - 2, mid + 2, bridgePeakY + 12, zMid + 2, PAL.bronze, 'forged_metal');

  stampVineGarlandPedimentZ(g, mid, PLATE + 2, d, 1);
  stampVineGarlandPedimentZ(g, mid, PLATE + 2, c, -1);

  // 6. Emerald-and-Gold Whitebirch Welcome Banners (clothParts)
  for (const bx of [48, 156]) {
    box(g, bx - 5, 100, d + 1, bx + 5, 101, d + 6, PAL.bronze, 'forged_metal');
    clothRaw.push({ gx: bx, gy: 85, gz: d + 6, rot: [0, 0, 0], size: [0.66, 1.88], tint: 0x1f6b4a, pin: 'top', amplitude: 0.072 });
    box(g, bx - 5, 100, c - 6, bx + 5, 101, c - 1, PAL.bronze, 'forged_metal');
    clothRaw.push({ gx: bx, gy: 85, gz: c - 6, rot: [0, Math.PI, 0], size: [0.66, 1.88], tint: 0xd4a63a, pin: 'top', amplitude: 0.072 });
  }

  // 7. Continuous 2F Birch-Timber Deck & Solid-Cribbed Even-Aligned Birch Staircase (1F -> 2F)
  box(g, a + 5, FLOOR2 - 2, c + 5, b - 5, FLOOR2 - 1, d - 5, PAL.birchWood, 'timber');
  box(g, a + 5, FLOOR2, c + 5, b - 5, FLOOR2, d - 5, PAL.floor2, 'wood_planks');

  // GRADE=14 -> FLOOR2=58 (deltaY = 44 = 22 steps * rise 2, run 3 => 66 cells along Z)
  // Placed inside East Watchtower flush against inner east wall (x = 160..175, width = 16 cells)
  const stairX0 = b - 20; // 160
  const stairX1 = b - 5; // 175 (width = 16, even-aligned)
  const stairStartZ = 42; // north bottom landing z = 29..41 (13 cells deep)
  const stepRise = 2;
  const stepRun = 3;
  const numSteps = (FLOOR2 - GRADE) / stepRise; // 22
  const stairEndZ = stairStartZ + numSteps * stepRun - 1; // 107 (south top landing z = 108..123, 16 cells deep)

  // Cut stairwell opening through 2F slab & clear full shaft + north/south landings
  g.clearBox(stairX0, FLOOR2 - 2, stairStartZ, stairX1, PLATE - 2, stairEndZ);
  g.clearBox(stairX0 - 12, GRADE + 1, c + 5, stairX1, FLOOR2 - 3, stairStartZ - 1);
  g.clearBox(stairX0 - 12, FLOOR2 + 1, stairEndZ + 1, stairX1, PLATE - 2, d - 5);

  for (let i = 0; i < numSteps; i += 1) {
    const ty = GRADE + (i + 1) * stepRise;
    const sz0 = stairStartZ + i * stepRun;
    const sz1 = sz0 + stepRun - 1;
    // Solid birch-and-stone cribbing underneath each tread down to base floor
    box(g, stairX0, GRADE + 1, sz0, stairX1, ty - 1, sz1, PAL.paleAlt, 'dressed_stone');
    // Birch timber tread surface with dark nosing
    box(g, stairX0, ty, sz0, stairX1, ty, sz1, PAL.birchWood, 'wood_planks');
    box(g, stairX0, ty, sz0, stairX1, ty, sz0, PAL.timberDark, 'timber');
    // Guarantee >= 44 voxels clear headroom directly above every tread
    g.clearBox(stairX0, ty + 1, sz0, stairX1, Math.min(PLATE - 2, ty + 46), sz1);
  }

  // 2F stairwell safety balustrade strictly OUTSIDE tread width (west edge x = 159, north edge z = 41)
  box(g, stairX0 - 1, FLOOR2 + 1, stairStartZ - 1, stairX0 - 1, FLOOR2 + 2, stairEndZ, PAL.timberDark, 'timber');
  box(g, stairX0 - 1, FLOOR2 + 9, stairStartZ - 1, stairX0 - 1, FLOOR2 + 10, stairEndZ, PAL.timberDark, 'timber');
  for (let z = stairStartZ; z <= stairEndZ; z += 8) {
    box(g, stairX0 - 1, FLOOR2 + 3, z, stairX0 - 1, FLOOR2 + 8, z + 1, PAL.birchWood, 'timber');
  }
  box(g, stairX0 - 1, FLOOR2 + 1, stairStartZ - 1, stairX1, FLOOR2 + 2, stairStartZ - 1, PAL.timberDark, 'timber');
  box(g, stairX0 - 1, FLOOR2 + 9, stairStartZ - 1, stairX1, FLOOR2 + 10, stairStartZ - 1, PAL.timberDark, 'timber');

  // Interior guard-hall bench (west hall corner) & 2F welcome gallery reading table (center, clear of paths)
  if (!isFar) {
    box(g, a + 10, GRADE + 1, c + 12, a + 24, GRADE + 10, c + 24, PAL.birchWood, 'timber');
    box(g, mid - 12, FLOOR2 + 1, zMid - 6, mid + 12, FLOOR2 + 11, zMid + 6, PAL.birchWood, 'timber');
  }

  // Final clearance guarantee on central through-passage archway, guard-hall doors & stair landings
  g.clearBox(mid - ARCH_HALF + 1, GRADE + 1, c - 6, mid + ARCH_HALF - 1, archSpring, d + 6);
  g.clearBox(TOWER_W_END - 4, GRADE + 1, zMid - 12, TOWER_W_END + 1, FLOOR2 - 3, zMid + 12);
  g.clearBox(TOWER_E_START - 1, GRADE + 1, zMid - 12, TOWER_E_START + 4, FLOOR2 - 3, zMid + 12);
  g.clearBox(stairX0 - 12, GRADE + 1, c + 5, stairX1, FLOOR2 - 3, stairStartZ - 1);
  g.clearBox(stairX0 - 12, FLOOR2 + 1, stairEndZ + 1, stairX1, PLATE - 2, d - 5);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - occ.minY) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const floor1Y = ly(GRADE + 1);
  const floor2Y = ly(FLOOR2 + 1);

  const glassPanes = panes.map((p) => ({
    position: [lx(p.gx), ly(p.gy), lz(p.gz)],
    rotation: [...p.rot],
    size: [...p.size],
    tint: p.tint ?? 0xdcf0e6,
  }));

  const clothParts = clothRaw.map((cp, idx) => ({
    position: [lx(cp.gx), ly(cp.gy), lz(cp.gz)],
    rotation: [...cp.rot],
    size: [...cp.size],
    tint: cp.tint,
    pin: cp.pin ?? 'top',
    amplitude: cp.amplitude ?? 0.072,
    phase: +(idx * 0.83).toFixed(2),
  }));

  const interiorMeta = {
    interiorMode: 'procedural',
    throughPassage: true,
    floors: [floor1Y, floor2Y],
    rooms: [
      {
        id: 'living_bough_through_passage_archway_1f',
        name: 'Living-Bough Through-Passage Archway',
        floor: 0,
        floorY: floor1Y,
        bounds: {
          min: [lx(mid - ARCH_HALF), floor1Y, lz(c + 5)],
          max: [lx(mid + ARCH_HALF), ly(archTopY), lz(d - 5)],
        },
      },
      {
        id: 'west_watchtower_wayfinder_guard_hall_1f',
        name: 'West Watchtower Wayfinder Guard Hall',
        floor: 0,
        floorY: floor1Y,
        bounds: {
          min: [lx(a + 5), floor1Y, lz(c + 5)],
          max: [lx(TOWER_W_END - 4), ly(FLOOR2 - 3), lz(d - 5)],
        },
      },
      {
        id: 'east_watchtower_pilgrim_tea_guard_hall_1f',
        name: 'East Watchtower Pilgrim Tea Guard Hall',
        floor: 0,
        floorY: floor1Y,
        bounds: {
          min: [lx(TOWER_E_START + 4), floor1Y, lz(c + 5)],
          max: [lx(b - 5), ly(FLOOR2 - 3), lz(d - 5)],
        },
      },
      {
        id: 'overgate_welcome_bridge_gallery_2f',
        name: 'Over-Gate Welcome Bridge Gallery',
        floor: 1,
        floorY: floor2Y,
        bounds: {
          min: [lx(a + 5), floor2Y, lz(c + 5)],
          max: [lx(b - 5), ly(PLATE - 2), lz(d - 5)],
        },
      },
    ],
    portals: [
      {
        id: 'pilgrim_arch_south',
        position: [lx(mid), floor1Y, lz(d)],
        width: +((ARCH_HALF * 2) * VS).toFixed(4),
        height: +((archTopY - GRADE) * VS).toFixed(4),
        normal: [0, 0, 1],
      },
      {
        id: 'pilgrim_arch_north',
        position: [lx(mid), floor1Y, lz(c)],
        width: +((ARCH_HALF * 2) * VS).toFixed(4),
        height: +((archTopY - GRADE) * VS).toFixed(4),
        normal: [0, 0, -1],
      },
    ],
    stairs: [
      {
        id: 'east_watchtower_birch_stair',
        fromFloor: 0,
        toFloor: 1,
        start: [lx((stairX0 + stairX1) * 0.5), floor1Y, lz(stairStartZ)],
        end: [lx((stairX0 + stairX1) * 0.5), floor2Y, lz(stairEndZ)],
        width: +(16 * VS).toFixed(4),
      },
    ],
  };

  const facadePlan = {
    style: 'whitebirch_living_bough_gatehouse',
    frontAxis: '+z',
    stories: 2,
    throughPassage: true,
    features: [
      'twin_emerald_shingle_spires',
      'living_bough_through_archway',
      'vine_garland_blossom_pediment',
      'openwork_birch_fretwork_windows',
      'overgate_welcome_bridge_gallery',
      'emerald_gold_welcome_banners',
    ],
  };

  return finish(entryId, g, ctx, {
    interiorMeta,
    facadePlan,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "partial";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,11.375,7.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.334,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.002,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.334,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.002,"z":0,"hx":2.148,"hz":2.7287,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":2.168,"z":-1.2652,"hx":1.982,"hz":1.4635,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":2.168,"z":1.4835,"hx":1.982,"hz":1.2453,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.002,"z":0,"hx":2.148,"hz":2.7287,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":2.168,"z":0,"hx":1.982,"hz":2.7287,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.7132,0,-1.2652],[0.9788,0,-1.2652]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[2.168,0,-0.3871],[2.168,0,0.7363]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.7132,4.2,0],[0.9788,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.002,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[2.168,0,-1.2652]},{"id":"target_f0_armory_store","kind":"room","at":[2.168,0,1.4835]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.002,4.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[2.168,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-2.334,"z":0,"hx":1.816,"hz":2.7287,"floorY":0,"ceiling":4.02},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":1.836,"z":-1.4835,"hx":2.314,"hz":1.2453,"floorY":0,"ceiling":4.02},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":1.836,"z":1.2652,"hx":2.314,"hz":1.4635,"floorY":0,"ceiling":4.02},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-2.334,"z":0,"hx":1.816,"hz":2.7287,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":1.836,"z":0,"hx":2.314,"hz":2.7287,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.2444,0,-1.4835],[0.4476,0,-1.4835]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[1.836,0,-0.7363],[1.836,0,0.3871]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-1.2444,4.2,0],[0.4476,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-2.334,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[1.836,0,-1.4835]},{"id":"target_f0_armory_store","kind":"room","at":[1.836,0,1.2652]},{"id":"target_f1_watch_deck","kind":"room","at":[-2.334,4.2,0]},{"id":"target_f1_captain_office","kind":"room","at":[1.836,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const entryId = "c9_cap_wb_living_bough_gatehouse";
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.9375,"z":4.4063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.9375,"z":3.5063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.9375,"z":4.4063},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0959,"y":0.9375,"z":0.2016},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0959,"y":0.9375,"z":-0.5484},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0959,"y":0.9375,"z":0.2016},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0959,"y":0.9375,"z":0.0419},"yaw":3.1416},"contactLocal":{"position":{"x":1.0959,"y":0.9375,"z":-0.6581},"yaw":3.1416},"exitLocal":{"position":{"x":1.0959,"y":0.9375,"z":0.0419},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.3375,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.3375,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.9375,3.5063]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0959,0.9375,-0.5484],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0959,0.9375,-0.6581],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.3375,0]}]});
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
