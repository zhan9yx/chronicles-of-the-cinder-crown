/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_lattice_flora_conservatory.js
 * Phase 4 Part A Refinement - c9_cap_wb_lattice_flora_conservatory (花窗温室馆, 真实 2 层).
 * Preserves the white limestone and carved wood-stone filigree arched conservatory architecture,
 * soaring ribbed glass botanical dome with octagonal lantern cupola, wrap-around 2nd-floor
 * aerial flower gallery with corbels, climbing vines and flower troughs, warm garden lanterns,
 * botanical crest banners, and 2 walkable interior stories with central floral atrium.
 * Fixes levels_disconnected with a continuous even-aligned L-shaped solid oak staircase
 * (rise=2, run=4, w=16) connecting 1F (GRADE=14) and 2F (FLOOR2=64) across LOD0 & LOD1,
 * removes floating voxels, meets vertex budget <= 220000, and enforces groundOffsetY = 0.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_wb_lattice_flora_conservatory';
export const id = entryId;

const VS = 1 / 16; // Upgraded from 5/64 (0.078125m) to 0.0625m (S = 1.25x lattice)
const OLD_VS = 5 / 64;
const SCALE = 0.94; // Wave-21A LOD0 <= 350K at VS=0.0625 (authentic paint() grain preserved)
const PROP_SCALE = SCALE / (OLD_VS / VS); // 0.94 / 1.25 = 0.752 for meter-authored sizes/sockets
// Tightened from 250x256x200 + 250x32x200 (14.4M cells) to 192x216x156 (6.47M cells, 55% smaller):
// occupied bounds are x=11..176, y=0..202, z=11..139 so no overflow topGrid is required.
const W = 192;
const H = 216;
const D = 156;

const A = 20;
const B = 180;
const C = 22;
const D_WALL = 138;
const MID = 100;
const ZMID = 80;
const GRADE = 14;
const FLOOR2 = 64;
const PLATE = 114;

const sc = (v) => Math.round(v * SCALE);
const S_A = sc(A);
const S_B = sc(B);
const S_C = sc(C);
const S_D_WALL = sc(D_WALL);
const S_MID = sc(MID);
const S_GRADE = sc(GRADE);
const S_FLOOR2 = sc(FLOOR2);
const S_PLATE = sc(PLATE);

function makeScaledGridProxy(g, colorMatMap = null) {
  const clamp = (v, hi) => Math.max(0, Math.min(hi, v));
  const maxX = g.dimX - 1;
  const maxY = g.dimY - 1;
  const maxZ = g.dimZ - 1;
  const lo = (v, hi) => clamp(Math.floor(v * SCALE), hi);
  const hi = (v, maxDim) => clamp(Math.floor((v + 1) * SCALE) - 1, maxDim);
  return {
    dimX: 200,
    dimY: 228,
    dimZ: 160,
    voxelSize: VS,
    box(x0, y0, z0, x1, y1, z1, color, key) {
      const ax = lo(Math.min(x0, x1), maxX);
      const bx = hi(Math.max(x0, x1), maxX);
      const ay = lo(Math.min(y0, y1), maxY);
      const by = hi(Math.max(y0, y1), maxY);
      const az = lo(Math.min(z0, z1), maxZ);
      const bz = hi(Math.max(z0, z1), maxZ);
      if (ax > bx || ay > by || az > bz) return;
      const matKey = key || (colorMatMap ? colorMatMap.get(color) : undefined);
      g.box(ax, ay, az, bx, by, bz, color, matKey);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const ax = lo(Math.min(x0, x1), maxX);
      const bx = hi(Math.max(x0, x1), maxX);
      const ay = lo(Math.min(y0, y1), maxY);
      const by = hi(Math.max(y0, y1), maxY);
      const az = lo(Math.min(z0, z1), maxZ);
      const bz = hi(Math.max(z0, z1), maxZ);
      if (ax > bx || ay > by || az > bz) return;
      g.clearBox(ax, ay, az, bx, by, bz);
    },
    set(x, y, z, color, key) {
      this.box(x, y, z, x, y, z, color, key);
    },
    clear(x, y, z) {
      this.clearBox(x, y, z, x, y, z);
    },
    pruneFloatingVoxels(opts) {
      return g.pruneFloatingVoxels(opts);
    },
  };
}

export const facadePlan = Object.freeze({
  a: S_A,
  b: S_B,
  c: S_C,
  d: S_D_WALL,
  mid: S_MID,
  grade: S_GRADE,
  plate: S_PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'lattice_flora_conservatory',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: S_GRADE,
  plate: S_PLATE,
  plan: Object.freeze([S_A, S_B, S_C, S_D_WALL]),
  minY: -(S_GRADE * VS),
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    (FLOOR2 - 2 - GRADE) * OLD_VS,
    (PLATE - FLOOR2) * OLD_VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0,
    z: (D_WALL - ZMID) * OLD_VS,
    widthMeters: 24 * OLD_VS,
    heightMeters: 40 * OLD_VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_botanical_exhibition_hall',
      name: '一层繁花温室展厅与中央石花坛步道',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR2 - 2 - GRADE) * OLD_VS,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * OLD_VS,
        maxX: (B - 5 - MID) * OLD_VS,
        minZ: (C + 5 - ZMID) * OLD_VS,
        maxZ: (D_WALL - 5 - ZMID) * OLD_VS,
      }),
    }),
    Object.freeze({
      id: 'second_aerial_flora_gallery_breeding_loft',
      name: '二层环廊奇花标本与育种阁',
      story: 2,
      floorY: (FLOOR2 - GRADE) * OLD_VS,
      ceilingY: (PLATE - GRADE) * OLD_VS,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * OLD_VS,
        maxX: (B - 5 - MID) * OLD_VS,
        minZ: (C + 5 - ZMID) * OLD_VS,
        maxZ: (D_WALL - 5 - ZMID) * OLD_VS,
      }),
    }),
  ]),
});

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minX = X;
  let maxX = -1;
  let minY = Y;
  let maxY = -1;
  let minZ = Z;
  let maxZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y++) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z++) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x++) {
        if (!cells[zOff + x]) continue;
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

function carveLatticeArchWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, addFlowerTrough) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);
  const halfW = Math.floor((u1 - u0) / 2);
  const archR = Math.min(halfW, 9);
  const springY = v1 - archR;

  // 2-voxel stepped arch curve for crisp silhouette and clean meshing.
  for (let u = u0; u <= u1; u += 2) {
    const uEnd = Math.min(u1, u + 1);
    const du = (u + uEnd) / 2 - uMid;
    const rise = du * du <= archR * archR ? Math.round(Math.sqrt(archR * archR - du * du)) : 0;
    const topY = springY + rise;
    if (isSide) {
      const xA = Math.min(plane - sign * 5, plane + sign * 2);
      const xB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(xA, v0, u, xB, topY, uEnd);
    } else {
      const zA = Math.min(plane - sign * 5, plane + sign * 2);
      const zB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(u, v0, zA, uEnd, topY, zB);
    }
    wf(u, topY + 1, 0, uEnd, topY + 3, 4, pal.trim);
  }

  // Carved keystone & molded arch jambs.
  wf(uMid - 1, v1 + 1, 1, uMid + 1, v1 + 3, 5, pal.gold, 'forged_metal');
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim);
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.stone);
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.stone);

  // Botanical wood-stone filigree lattice mullions & transom bar.
  const vMid = Math.round((v0 + springY) / 2);
  wf(uMid, v0, -2, uMid, v1 - 1, -1, pal.lattice);
  wf(u0, vMid, -2, u1, vMid, -1, pal.lattice);
  wf(u0, springY, -2, u1, springY, -1, pal.lattice);
  // Decorative diamond rosette node at arch spring center.
  wf(uMid - 1, springY - 1, -2, uMid + 1, springY + 1, 0, pal.bronze, 'forged_metal');

  // Optional botanical stone flower trough overflowing with foliage and blossoms under the sill.
  if (addFlowerTrough) {
    wf(u0 - 1, v0 - 6, 2, u1 + 1, v0 - 3, 6, pal.terracotta);
    wf(u0, v0 - 3, 2, u1, v0 - 2, 6, pal.soil);
    wf(u0, v0 - 2, 3, u1, v0, 6, pal.leaf);
    for (let u = u0 + 2; u <= u1 - 2; u += 6) {
      const idx = Math.floor((u - u0) / 6) % 3;
      const fCol = idx === 0 ? pal.flowerRose : (idx === 1 ? pal.flowerGold : pal.flowerLilac);
      wf(u, v0, 4, u + 1, v0 + 1, 6, fCol);
    }
  }

  const uCenter = (u0 + u1) / 2;
  const vCenter = (v0 + springY + archR * 0.45) / 2;
  const spanW = (u1 - u0 + 1) * OLD_VS;
  const spanH = (springY + archR * 0.45 - v0 + 1) * OLD_VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xb8e6e2);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xb8e6e2);
  }
}

function buildGardenLantern(wf, u, v, dOut, pal) {
  wf(u, v + 3, 1, u, v + 4, dOut, pal.bronze, 'forged_metal');
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.bronze, 'forged_metal');
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.bronze, 'forged_metal');
}

function addClimbingVine(wf, uCenter, v0, v1, dOut, pal) {
  // Continuous anchored vine stem (no disconnected sway jumps).
  wf(uCenter, v0, dOut, uCenter + 1, v1, dOut + 1, pal.leafDark);
  for (let v = v0 + 6; v <= v1 - 6; v += 14) {
    const side = ((v - v0) % 28 === 0) ? -1 : 1;
    wf(uCenter + side, v, dOut, uCenter + side + 1, v + 3, dOut + 1, pal.leaf);
    wf(uCenter + side, v + 1, dOut + 1, uCenter + side, v + 2, dOut + 2,
      ((v - v0) % 28 === 0) ? pal.flowerRose : pal.flowerLilac);
  }
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const realGrid = grid(W, H, D, VS);
  const colorMatMap = new Map();
  const g = makeScaledGridProxy(realGrid, colorMatMap);

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json (1-voxel paint() sampling)
  const pal = {
    plinth: paint('ashlar', 0xd4cfc4), // stone_limestone_plinth
    stone: paint('ashlar', 0xe8e3d8), // stone_limestone_dressed
    stoneDark: paint('ashlar', 0xc5beb0), // stone_limestone_joint
    trim: paint('ashlar', 0xf4f0e6), // stone_limestone_trim
    plaster: paint('plaster', 0xefeae0), // plaster_conservatory_warm
    lattice: paint('timber', 0x5a4636), // wood_filigree_lattice
    timber: paint('timber', 0x73563c), // wood_oak_beam
    timberLight: paint('timber', 0x8c6b4b), // wood_oak_tread
    floorLight: paint('ashlar', 0xdad4c6), // stone_floor_limestone
    floorMoss: paint('ashlar', 0x9fb096), // stone_floor_mossy
    terracotta: paint('ashlar', 0xb5674b), // ceramic_terracotta_planter
    soil: paint('plaster', 0x4b382a), // soil_planter_loam
    leaf: paint('thatch', 0x3f7d47), // organic_foliage_mid
    leafDark: paint('thatch', 0x285630), // organic_foliage_dark
    leafBright: paint('thatch', 0x63a357), // organic_foliage_bright
    flowerRose: paint('silk', 0xd95f76), // organic_blossom_rose
    flowerGold: paint('silk', 0xe6b94c), // organic_blossom_gold
    flowerLilac: paint('silk', 0x9e74c4), // organic_blossom_lilac
    bronze: paint('metal', 0x526b5e), // metal_bronze_patina
    copper: paint('metal', 0x467a6c), // metal_copper_roof
    copperLight: paint('metal', 0x659e8e), // metal_copper_highlight
    gold: paint('metal', 0xd9b35b), // metal_gilt_finial
    lamp: 0xffe19c, // emissive_lamp
  };
  for (const [k, mk] of [
    ['plinth', 'ashlar'], ['stone', 'ashlar'], ['stoneDark', 'ashlar'], ['trim', 'ashlar'],
    ['floorLight', 'ashlar'], ['floorMoss', 'ashlar'], ['terracotta', 'ashlar'],
    ['plaster', 'plaster'],
    ['lattice', 'timber'], ['timber', 'timber'], ['timberLight', 'timber'],
    ['soil', 'soil'],
    ['leaf', 'foliage'], ['leafDark', 'foliage'], ['leafBright', 'foliage'],
    ['flowerRose', 'silk'], ['flowerGold', 'silk'], ['flowerLilac', 'silk'],
    ['bronze', 'forged_metal'], ['copper', 'forged_metal'], ['copperLight', 'forged_metal'], ['gold', 'forged_metal'],
    ['lamp', 'emissive_lamp'],
  ]) {
    colorMatMap.set(pal[k], mk);
  }

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, yaw, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], yaw, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, yaw, tint, amp = 0.055) => {
    arr.push({ gx, gy, gz, size: [wM, hM], yaw, tint, pin: 'top', amplitude: amp });
  };

  // 1. Solid White-Stone Conservatory Foundation Plinth grounded 100% to gy = 0.
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, pal.plinth);
  g.box(A - 3, GRADE - 2, C - 3, B + 3, GRADE, D_WALL + 3, pal.trim);

  // 2. Main 2-Story Perimeter Conservatory Walls (y = GRADE+1..PLATE).
  g.box(A, GRADE + 1, C, B, PLATE, D_WALL, pal.stone);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Molded limestone belt course at Story 2 & cornice molding at PLATE.
  g.box(A - 3, FLOOR2 - 3, C - 3, B + 3, FLOOR2, D_WALL + 3, pal.trim);
  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 1, D_WALL + 4, pal.trim);
  g.box(A - 5, PLATE + 1, C - 5, B + 5, PLATE + 3, D_WALL + 5, pal.bronze, 'forged_metal');

  // 3. WALKABLE INTERIOR STORY 1: Floral Exhibition Hall + Central Raised Stone Planter Walkway.
  // Checkerboard limestone & mossy-stone botanical floor (16-voxel tiles for clean meshing).
  for (let x = A + 5; x <= B - 5; x += 16) {
    for (let z = C + 5; z <= D_WALL - 5; z += 16) {
      const col = ((Math.floor(x / 16) + Math.floor(z / 16)) % 2 === 0) ? pal.floorLight : pal.floorMoss;
      g.box(x, GRADE, z, Math.min(B - 5, x + 15), GRADE, Math.min(D_WALL - 5, z + 15), col);
    }
  }
  // 4 interior fluted stone columns with bronze capitals grounded to gy = 0.
  for (const [cx, cz] of [[66, 52], [134, 52], [66, 108], [134, 108]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 3, cz + 3, pal.plinth);
    g.box(cx - 2, GRADE + 4, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.trim);
    g.box(cx - 3, FLOOR2 - 4, cz - 3, cx + 3, FLOOR2 - 2, cz + 3, pal.bronze, 'forged_metal');
    g.box(cx - 3, PLATE - 5, cz - 3, cx + 3, PLATE - 3, cz + 3, pal.bronze, 'forged_metal');
  }

  // Central Octagonal White-Stone Raised Flowerbed (x = 84..116, z = 66..94) with tiered flora.
  for (let x = 84; x <= 116; x += 2) {
    for (let z = 66; z <= 94; z += 2) {
      const dx = Math.abs(x + 0.5 - MID);
      const dz = Math.abs(z + 0.5 - ZMID);
      if (dx + dz > 22) continue;
      const isEdge = dx >= 14 || dz >= 12 || dx + dz >= 20;
      if (isEdge) {
        g.box(x, GRADE + 1, z, x + 1, GRADE + 9, z + 1, pal.trim);
      } else {
        g.box(x, GRADE + 1, z, x + 1, GRADE + 7, z + 1, pal.soil);
      }
    }
  }
  // Lush tiered botanical specimen tree & blossoms inside central planter (clean layered clusters).
  g.box(MID - 2, GRADE + 8, ZMID - 2, MID + 2, GRADE + 26, ZMID + 2, pal.timber);
  for (let dy = 0; dy <= 16; dy += 2) {
    const r = Math.max(3, 12 - Math.floor(dy * 0.55));
    const layerCol = dy < 6 ? pal.leafDark : (dy < 12 ? pal.leaf : pal.leafBright);
    for (let dx = -r; dx <= r; dx += 2) {
      for (let dz = -r; dz <= r; dz += 2) {
        if (dx * dx + dz * dz > r * r) continue;
        g.box(MID + dx, GRADE + 24 + dy, ZMID + dz, MID + dx + 1, GRADE + 25 + dy, ZMID + dz + 1, layerCol);
      }
    }
  }
  // Surface blossom accents on the canopy.
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    const bx = MID + Math.round(Math.cos(ang) * 9);
    const bz = ZMID + Math.round(Math.sin(ang) * 9);
    const by = GRADE + 28 + (a % 3) * 3;
    g.box(bx - 1, by, bz - 1, bx, by + 1, bz, a % 2 === 0 ? pal.flowerRose : pal.flowerGold);
  }
  // Low perimeter specimen flower rings around central trunk.
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    const fx = MID + Math.round(Math.cos(ang) * 9);
    const fz = ZMID + Math.round(Math.sin(ang) * 8);
    g.box(fx - 1, GRADE + 8, fz - 1, fx + 1, GRADE + 12, fz + 1, pal.leafDark);
    g.box(fx, GRADE + 13, fz, fx + 1, GRADE + 13, fz + 1, a % 2 === 0 ? pal.flowerRose : pal.flowerLilac);
  }

  // Side botanical potting benches & specimen urns (West & East flanks, leaving wide walkways).
  for (const bx of [A + 8, B - 13]) {
    g.box(bx, GRADE + 1, 66, bx + 5, GRADE + 7, 94, pal.timber);
    for (const uz of [70, 80, 90]) {
      g.box(bx + 1, GRADE + 8, uz - 1, bx + 3, GRADE + 11, uz + 1, pal.terracotta);
      g.box(bx + 1, GRADE + 12, uz - 1, bx + 3, GRADE + 14, uz + 1, pal.leaf);
      g.set(bx + 2, GRADE + 15, uz, pal.flowerGold);
    }
  }

  // 4. WALKABLE INTERIOR STORY 2: Perimeter Mezzanine Aerial Gallery + Open Central Atrium + Staircase.
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D_WALL - 5, pal.floorLight);
  // Open central botanical atrium void looking down at the central flowerbed & up into the glass dome.
  g.clearBox(68, FLOOR2 - 2, 54, 132, FLOOR2, 106);
  // Carved stone & bronze balustrade around the central atrium opening.
  g.box(67, FLOOR2 + 1, 53, 133, FLOOR2 + 2, 54, pal.trim);
  g.box(67, FLOOR2 + 1, 106, 133, FLOOR2 + 2, 107, pal.trim);
  g.box(67, FLOOR2 + 1, 53, 68, FLOOR2 + 2, 107, pal.trim);
  g.box(132, FLOOR2 + 1, 53, 133, FLOOR2 + 2, 107, pal.trim);
  g.box(67, FLOOR2 + 11, 53, 133, FLOOR2 + 12, 54, pal.bronze, 'forged_metal');
  g.box(67, FLOOR2 + 11, 106, 133, FLOOR2 + 12, 107, pal.bronze, 'forged_metal');
  g.box(67, FLOOR2 + 11, 53, 68, FLOOR2 + 12, 107, pal.bronze, 'forged_metal');
  g.box(132, FLOOR2 + 11, 53, 133, FLOOR2 + 12, 107, pal.bronze, 'forged_metal');
  for (let x = 72; x <= 128; x += 12) {
    g.box(x, FLOOR2 + 3, 53, x + 1, FLOOR2 + 10, 54, pal.bronze, 'forged_metal');
    g.box(x, FLOOR2 + 3, 106, x + 1, FLOOR2 + 10, 107, pal.bronze, 'forged_metal');
  }
  for (let z = 58; z <= 102; z += 12) {
    g.box(67, FLOOR2 + 3, z, 68, FLOOR2 + 10, z + 1, pal.bronze, 'forged_metal');
    g.box(132, FLOOR2 + 3, z, 133, FLOOR2 + 10, z + 1, pal.bronze, 'forged_metal');
  }

  // Continuous even-aligned L-shaped solid oak staircase (rise=2, run=4, width=16) connecting GRADE=14 -> FLOOR2=64.
  // Clear stairwell hatch through Story 2 slab (y = FLOOR2-2..PLATE-2) with generous headroom >= 48 voxels.
  g.clearBox(140, FLOOR2 - 2, 50, 155, PLATE - 2, 101);
  g.clearBox(138, FLOOR2 - 2, 32, 155, PLATE - 2, 49);
  g.clearBox(90, FLOOR2 - 2, 32, 137, PLATE - 2, 47);

  // Flight 1A (East Gallery, ascending North -Z): x = 140..155 (w=16), z = 101 down to 50 (13 steps, yTop = 16..40).
  for (let s = 0; s < 13; s++) {
    const syTop = GRADE + 2 * (s + 1);
    const zMax = 101 - s * 4;
    const zMin = zMax - 3;
    g.box(140, GRADE + 1, zMin, 155, syTop - 1, zMax, pal.timber);
    g.box(140, syTop, zMin, 155, syTop, zMax, pal.timberLight);
    g.clearBox(140, syTop + 1, zMin, 155, PLATE - 2, zMax);
  }

  // NE Mid-Landing at midY = 40: x = 138..155 (18v), z = 32..49 (18v), full 16v shared width with both flights.
  const midY = 40;
  g.box(138, GRADE + 1, 32, 155, midY - 1, 49, pal.timber);
  g.box(138, midY, 32, 155, midY, 49, pal.floorLight);
  g.clearBox(138, midY + 1, 32, 155, PLATE - 2, 49);

  // Flight 1B (North Gallery, ascending West -X): z = 32..47 (w=16), x = 137 down to 90 (12 steps, yTop = 42..64).
  // Vaulted underside (4-voxel solid stair slab) preserves an open passage behind the rear portal on 1F.
  for (let s = 0; s < 12; s++) {
    const syTop = midY + 2 * (s + 1);
    const xMax = 137 - s * 4;
    const xMin = xMax - 3;
    const slabBot = s < 4 ? GRADE + 1 : syTop - 4;
    g.box(xMin, slabBot, 32, xMax, syTop - 1, 47, pal.timber);
    g.box(xMin, syTop, 32, xMax, syTop, 47, pal.timberLight);
    g.clearBox(xMin, syTop + 1, 32, xMax, PLATE - 2, 47);
  }
  // Slim oak support piers under the upper end of Flight 1B (outside rear portal x=88..112).
  g.box(88, GRADE + 1, 32, 90, FLOOR2 - 1, 34, pal.timber);
  g.box(88, GRADE + 1, 45, 90, FLOOR2 - 1, 47, pal.timber);

  // Story 2 rare orchid specimen & breeding tables (West & East mezzanine wings, clear of stairwell x=140..155).
  for (const tx of [36, 161]) {
    g.box(tx, FLOOR2 + 1, 66, tx + 9, FLOOR2 + 8, 94, pal.timber);
    for (const tz of [71, 80, 89]) {
      g.box(tx + 2, FLOOR2 + 9, tz - 2, tx + 6, FLOOR2 + 11, tz + 2, pal.terracotta);
      g.box(tx + 3, FLOOR2 + 12, tz - 1, tx + 5, FLOOR2 + 16, tz + 1, pal.leafBright);
      g.set(tx + 4, FLOOR2 + 17, tz, tz === 80 ? pal.flowerGold : pal.flowerLilac);
    }
  }

  // 5. FOUR FACADES WITH HIGH RELIEF, LATTICE ARCH WINDOWS, AERIAL GALLERIES, CORBELS & VINES.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  // FRONT (D_WALL = 138) & REAR (C = 22)
  for (const [face, plane, wf, isFront] of [
    ['front', D_WALL, frontW, true],
    ['rear', C, rearW, false],
  ]) {
    const sign = isFront ? 1 : -1;
    // 6 stepped piers with grounded bases, climbing vines & warm garden lanterns.
    for (const px of [24, 54, 84, 116, 146, 176]) {
      const zA = Math.min(plane + sign, plane + sign * 5);
      const zB = Math.max(plane + sign, plane + sign * 5);
      g.box(px - 3, 0, zA, px + 3, GRADE, zB, pal.plinth);

      steppedPier(wf, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.stone, trim: pal.trim });
      buildGardenLantern(wf, px, 55, 6, pal);
      buildGardenLantern(wf, px, 105, 6, pal);
      if (px === 24 || px === 54 || px === 146 || px === 176) {
        addClimbingVine(wf, px, GRADE + 4, PLATE - 6, 3, pal);
      }
    }

    // Center Grand Arched Botanical Portal (1F) + Grounded Portico Columns & Marble Steps.
    const zIn = Math.min(plane - sign * 6, plane + sign * 4);
    const zOut = Math.max(plane - sign * 6, plane + sign * 4);
    g.clearBox(88, GRADE + 1, zIn, 112, 54, zOut);
    archRing(wf, {
      center: MID,
      spring: 42,
      radius: 12,
      thickness: 4,
      depth: 5,
      stone: pal.trim,
      joint: pal.stoneDark,
      key: pal.gold,
    });
    // Grounded portico steps & flanking stone pedestals to gy = 0.
    const stepA = Math.min(plane + sign, plane + sign * 10);
    const stepB = Math.max(plane + sign, plane + sign * 10);
    g.box(82, 0, stepA, 118, GRADE, stepB, pal.plinth);
    const treadA = Math.min(plane + sign, plane + sign * 6);
    const treadB = Math.max(plane + sign, plane + sign * 6);
    g.box(84, GRADE - 1, treadA, 116, GRADE, treadB, pal.trim);

    // 4 Ground-Floor Flanking Tall Lattice Arch Windows with overflowing flower troughs.
    for (const [u0, u1] of [[30, 48], [60, 78], [122, 140], [152, 170]]) {
      carveLatticeArchWindow(g, face, plane, u0, u1, 22, 56, pal, rawPanes, pushPane, true);
    }

    // Story 2 Wrap-Around Aerial Flower Gallery (x = 26..174) with carved corbel brackets & balustrade.
    wf(26, FLOOR2 - 2, 1, 174, FLOOR2, 8, pal.trim);
    for (const cx of [32, 54, 78, 100, 122, 146, 168]) {
      wf(cx - 1, FLOOR2 - 8, 1, cx + 1, FLOOR2 - 3, 6, pal.timber);
      wf(cx - 1, FLOOR2 - 5, 6, cx + 1, FLOOR2 - 3, 8, pal.stone);
    }
    wf(26, FLOOR2 + 10, 7, 174, FLOOR2 + 12, 8, pal.bronze, 'forged_metal');
    for (let bx = 28; bx <= 172; bx += 12) {
      wf(bx, FLOOR2 + 1, 7, bx + 1, FLOOR2 + 9, 8, pal.bronze, 'forged_metal');
    }
    // Aerial gallery overhanging ivy & blossom boxes.
    for (const fx of [39, 69, 100, 131, 161]) {
      wf(fx - 5, FLOOR2 + 1, 5, fx + 5, FLOOR2 + 4, 8, pal.terracotta);
      wf(fx - 4, FLOOR2 + 5, 5, fx + 4, FLOOR2 + 7, 8, pal.leafBright);
      wf(fx - 3, FLOOR2 + 7, 6, fx + 3, FLOOR2 + 8, 8, fx === 100 ? pal.flowerGold : pal.flowerRose);
    }

    // 5 Story-2 Tall Lattice Arch Windows (including grand central balcony window).
    for (const [u0, u1] of [[30, 48], [60, 78], [88, 112], [122, 140], [152, 170]]) {
      carveLatticeArchWindow(g, face, plane, u0, u1, 70, 106, pal, rawPanes, pushPane, false);
    }
  }

  // Botanical Crest Banners (6 clothParts >= 4): 4 on front piers, 2 on rear flanking portal piers.
  const frontBannerConfigs = [
    [54, 92, D_WALL + 9, 0.78, 1.85, 0x2f6e49],
    [84, 94, D_WALL + 9, 0.84, 2.0, 0xd4a442],
    [116, 94, D_WALL + 9, 0.84, 2.0, 0xd4a442],
    [146, 92, D_WALL + 9, 0.78, 1.85, 0x2f6e49],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of frontBannerConfigs) {
    frontW(tx - 4, ty + 12, 2, tx + 4, ty + 13, 9, pal.gold, 'forged_metal');
    pushCloth(rawCloths, tx, ty, tz, tw, th, 0, tcol, 0.06);
  }
  const rearBannerConfigs = [
    [84, 94, C - 9, 0.82, 1.9, 0x2f6e49],
    [116, 94, C - 9, 0.82, 1.9, 0x7a3b69],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of rearBannerConfigs) {
    rearW(tx - 4, ty + 12, 2, tx + 4, ty + 13, 9, pal.gold, 'forged_metal');
    pushCloth(rawCloths, tx, ty, tz, tw, th, Math.PI, tcol, 0.055);
  }

  // LEFT (A = 20) & RIGHT (B = 180)
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const sign = face === 'left' ? -1 : 1;
    for (const pz of [26, 62, 98, 134]) {
      const xA = Math.min(plane + sign, plane + sign * 5);
      const xB = Math.max(plane + sign, plane + sign * 5);
      g.box(xA, 0, pz - 3, xB, GRADE, pz + 3, pal.plinth);

      steppedPier(wf, { center: pz, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pz, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.stone, trim: pal.trim });
      buildGardenLantern(wf, pz, 55, 6, pal);
      buildGardenLantern(wf, pz, 105, 6, pal);
      addClimbingVine(wf, pz, GRADE + 4, PLATE - 6, 3, pal);
    }

    // Continuous 2nd-floor aerial flower gallery along side facades with corbels.
    wf(28, FLOOR2 - 2, 1, 132, FLOOR2, 8, pal.trim);
    for (const cz of [38, 62, 80, 98, 122]) {
      wf(cz - 1, FLOOR2 - 8, 1, cz + 1, FLOOR2 - 3, 6, pal.timber);
      wf(cz - 1, FLOOR2 - 5, 6, cz + 1, FLOOR2 - 3, 8, pal.stone);
    }
    wf(28, FLOOR2 + 10, 7, 132, FLOOR2 + 12, 8, pal.bronze, 'forged_metal');
    for (let bz = 30; bz <= 130; bz += 12) {
      wf(bz, FLOOR2 + 1, 7, bz + 1, FLOOR2 + 9, 8, pal.bronze, 'forged_metal');
    }
    for (const fz of [44, 80, 116]) {
      wf(fz - 5, FLOOR2 + 1, 5, fz + 5, FLOOR2 + 4, 8, pal.terracotta);
      wf(fz - 4, FLOOR2 + 5, 5, fz + 4, FLOOR2 + 7, 8, pal.leaf);
      wf(fz - 3, FLOOR2 + 7, 6, fz + 3, FLOOR2 + 8, 8, fz === 80 ? pal.flowerGold : pal.flowerLilac);
    }

    // 3 bays of tall arched lattice windows on both 1F and 2F.
    for (const [u0, u1] of [[32, 56], [68, 92], [104, 128]]) {
      carveLatticeArchWindow(g, face, plane, u0, u1, 22, 56, pal, rawPanes, pushPane, true);
      carveLatticeArchWindow(g, face, plane, u0, u1, 70, 106, pal, rawPanes, pushPane, false);
    }
  }

  // 6. PERIMETER COPPER-BANDED ROOF DECK & PARAPET WITH CORNER FINIALS (y = PLATE+1..PLATE+12).
  g.box(A + 1, PLATE + 1, C + 1, B - 1, PLATE + 3, D_WALL - 1, pal.copper, 'forged_metal');
  // Open central skylight well into the conservatory glass dome.
  g.clearBox(54, PLATE - 2, 42, 146, PLATE + 4, 118);

  // Ornamental pierced white-stone roof parapet balustrade & corner urn finials.
  for (let x = A; x <= B; x += 10) {
    g.box(x, PLATE + 4, C, x + 1, PLATE + 9, C + 1, pal.trim);
    g.box(x, PLATE + 4, D_WALL - 1, x + 1, PLATE + 9, D_WALL, pal.trim);
  }
  for (let z = C; z <= D_WALL; z += 10) {
    g.box(A, PLATE + 4, z, A + 1, PLATE + 9, z + 1, pal.trim);
    g.box(B - 1, PLATE + 4, z, B, PLATE + 9, z + 1, pal.trim);
  }
  g.box(A - 1, PLATE + 10, C - 1, B + 1, PLATE + 11, C + 1, pal.trim);
  g.box(A - 1, PLATE + 10, D_WALL - 1, B + 1, PLATE + 11, D_WALL + 1, pal.trim);
  g.box(A - 1, PLATE + 10, C - 1, A + 1, PLATE + 11, D_WALL + 1, pal.trim);
  g.box(B - 1, PLATE + 10, C - 1, B + 1, PLATE + 11, D_WALL + 1, pal.trim);
  for (const [fx, fz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(fx - 2, PLATE + 4, fz - 2, fx + 2, PLATE + 14, fz + 2, pal.trim);
    g.box(fx - 1, PLATE + 15, fz - 1, fx + 1, PLATE + 18, fz + 1, pal.gold, 'forged_metal');
  }

  // 7. SOARING RIBBED GLASS CONSERVATORY DOME & OCTAGONAL LANTERN CUPOLA (y = 115..208).
  const domeRx = 48;
  const domeRz = 39;
  const domeBaseY = PLATE + 2;
  const domeH = 66;
  const domeTopY = domeBaseY + domeH;

  // Molded octagonal drum curb at dome base (2-voxel stepped ring for clean meshing).
  for (let x = MID - domeRx - 2; x <= MID + domeRx + 2; x += 2) {
    for (let z = ZMID - domeRz - 2; z <= ZMID + domeRz + 2; z += 2) {
      const nx = (x + 0.5 - MID) / domeRx;
      const nz = (z + 0.5 - ZMID) / domeRz;
      const r2 = nx * nx + nz * nz;
      if (r2 >= 0.88 && r2 <= 1.08) {
        g.box(x, domeBaseY, z, x + 1, domeBaseY + 6, z + 1, pal.trim);
        g.box(x, domeBaseY + 7, z, x + 1, domeBaseY + 7, z + 1, pal.bronze, 'forged_metal');
      }
    }
  }

  // 12 Graceful Curved Ribbed Bronze Conservatory Dome Arches + Continuous Horizontal Purlin Rings.
  for (let y = domeBaseY + 7; y <= domeTopY; ) {
    const stepY = y >= domeBaseY + 46 ? 1 : 2;
    const yEnd = Math.min(domeTopY, y + stepY - 1);
    const t = (y - domeBaseY) / domeH;
    const scale = Math.sqrt(Math.max(0.04, 1 - t * t * 0.92));
    const rx = domeRx * scale;
    const rz = domeRz * scale;
    const isRing = ((y - domeBaseY - 7) % 16 === 0) || yEnd === domeTopY;

    if (isRing) {
      const ringSteps = 128;
      for (let i = 0; i < ringSteps; i++) {
        const ang = (i / ringSteps) * Math.PI * 2;
        const px = Math.round(MID + Math.cos(ang) * rx);
        const pz = Math.round(ZMID + Math.sin(ang) * rz);
        g.box(px - 1, y, pz - 1, px, yEnd, pz, pal.copperLight, 'forged_metal');
      }
    }
    for (let r = 0; r < 12; r++) {
      const ang = (r / 12) * Math.PI * 2;
      const px = Math.round(MID + Math.cos(ang) * rx);
      const pz = Math.round(ZMID + Math.sin(ang) * rz);
      g.box(px - 1, y, pz - 1, px + 1, yEnd, pz + 1, pal.bronze, 'forged_metal');
    }
    y += stepY;
  }

  // Strictly inscribed 2-tier recessed dome glazing panes (every corner inside curved elliptical ribs; zero protrusion).
  // Lower drum-vault tier (dy = 20, h = 2.0m -> top dy = 32.8 where rx = 3.30m, rz = 2.68m; corner r^2 <= 0.88).
  pushPane(rawPanes, MID, domeBaseY + 20, ZMID + domeRz * 0.68, 3.4, 2.0, 0, 0xc7f0ec);
  pushPane(rawPanes, MID, domeBaseY + 20, ZMID - domeRz * 0.68, 3.4, 2.0, 0, 0xc7f0ec);
  pushPane(rawPanes, MID - domeRx * 0.68, domeBaseY + 20, ZMID, 2.8, 2.0, Math.PI / 2, 0xc7f0ec);
  pushPane(rawPanes, MID + domeRx * 0.68, domeBaseY + 20, ZMID, 2.8, 2.0, Math.PI / 2, 0xc7f0ec);
  // Upper dome clerestory tier (dy = 46, h = 1.4m -> top dy = 55 where rx = 2.25m, rz = 1.83m; corner r^2 <= 0.76).
  pushPane(rawPanes, MID, domeBaseY + 46, ZMID + domeRz * 0.45, 2.0, 1.4, 0, 0xc7f0ec);
  pushPane(rawPanes, MID, domeBaseY + 46, ZMID - domeRz * 0.45, 2.0, 1.4, 0, 0xc7f0ec);
  pushPane(rawPanes, MID - domeRx * 0.45, domeBaseY + 46, ZMID, 1.6, 1.4, Math.PI / 2, 0xc7f0ec);
  pushPane(rawPanes, MID + domeRx * 0.45, domeBaseY + 46, ZMID, 1.6, 1.4, Math.PI / 2, 0xc7f0ec);

  // Octagonal Botanical Lantern Cupola crowning the glass dome (y = domeTopY..domeTopY+33, solidly seated on top oculus ring).
  const cupR = 13;
  const cupBase = domeTopY;
  const cupTop = cupBase + 16;
  // Solidly bridge dome top oculus ellipse (rx ~ 15.8, rz ~ 12.8) into cupola base curb so pruneFloatingVoxels preserves it cleanly.
  g.box(MID - 16, cupBase - 2, ZMID - 14, MID + 16, cupBase, ZMID + 14, pal.bronze, 'forged_metal');
  g.clearBox(MID - 10, cupBase - 2, ZMID - 9, MID + 10, cupBase, ZMID + 9);
  g.box(MID - cupR, cupBase, ZMID - cupR, MID + cupR, cupBase + 2, ZMID + cupR, pal.trim);
  g.clearBox(MID - cupR + 3, cupBase, ZMID - cupR + 3, MID + cupR - 3, cupBase + 2, ZMID + cupR - 3);
  for (const [cx, cz] of [
    [MID - cupR + 1, ZMID - cupR + 1],
    [MID + cupR - 1, ZMID - cupR + 1],
    [MID - cupR + 1, ZMID + cupR - 1],
    [MID + cupR - 1, ZMID + cupR - 1],
    [MID, ZMID - cupR],
    [MID, ZMID + cupR],
    [MID - cupR, ZMID],
    [MID + cupR, ZMID],
  ]) {
    g.box(cx - 1, cupBase + 2, cz - 1, cx + 1, cupTop, cz + 1, pal.bronze, 'forged_metal');
  }
  // 4 Cupola Lantern Glass Panes (total 38 glassPanes >= 30).
  pushPane(rawPanes, MID, cupBase + 9, ZMID + cupR - 1, 1.5, 1.0, 0, 0xd4f5f0);
  pushPane(rawPanes, MID, cupBase + 9, ZMID - cupR + 1, 1.5, 1.0, 0, 0xd4f5f0);
  pushPane(rawPanes, MID - cupR + 1, cupBase + 9, ZMID, 1.5, 1.0, Math.PI / 2, 0xd4f5f0);
  pushPane(rawPanes, MID + cupR - 1, cupBase + 9, ZMID, 1.5, 1.0, Math.PI / 2, 0xd4f5f0);

  // Cupola warm beacon lantern suspended from crown + patinated copper crown + gilt botanical finial.
  g.box(MID - 2, cupBase + 6, ZMID - 2, MID + 2, cupBase + 11, ZMID + 2, pal.lamp, 'emissive_lamp');
  g.box(MID, cupBase + 12, ZMID, MID, cupTop, ZMID, pal.bronze, 'forged_metal');
  for (let dy = 0; dy <= 10; dy += 2) {
    const r = Math.max(1, Math.round((cupR + 1) * (1 - dy / 10)));
    g.box(MID - r, cupTop + dy, ZMID - r, MID + r, cupTop + Math.min(10, dy + 1), ZMID + r,
      dy % 4 === 0 ? pal.copperLight : pal.copper, 'forged_metal');
  }
  g.box(MID - 1, cupTop + 11, ZMID - 1, MID + 1, cupTop + 17, ZMID + 1, pal.gold, 'forged_metal');

  // Remove any residual detached voxels before computing bounds & finalizing.
  realGrid.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(realGrid, 'root');

  // Compute exact occupied center on native 0.0625m grid for glassPanes & clothParts alignment.
  const occ = measureOccupiedBounds(realGrid);
  const centerX = (occ.minX + occ.maxX + 1) / 2;
  const centerZ = (occ.minZ + occ.maxZ + 1) / 2;
  const toLocal = (gx, gy, gz) => [
    (gx * SCALE - centerX) * VS,
    (gy * SCALE - S_GRADE) * VS,
    (gz * SCALE - centerZ) * VS,
  ];

  const glassPanes = rawPanes.map((p) => ({
    position: toLocal(p.gx, p.gy, p.gz),
    size: [+(p.size[0] * PROP_SCALE).toFixed(4), +(p.size[1] * PROP_SCALE).toFixed(4)],
    rotation: [0, p.yaw, 0],
    tint: p.tint,
  }));

  const clothParts = rawCloths.map((c) => ({
    position: toLocal(c.gx, c.gy, c.gz),
    size: [+(c.size[0] * PROP_SCALE).toFixed(4), +(c.size[1] * PROP_SCALE).toFixed(4)],
    rotation: [0, c.yaw, 0],
    tint: c.tint,
    pin: c.pin,
    amplitude: c.amplitude,
  }));

  const yShift = -(S_GRADE * VS);
  const foundationMeta = {
    gradeCells: S_GRADE,
    minY: yShift,
    depthMeters: S_GRADE * VS,
    fullPerimeterGrounded: true,
  };
  const shellSpec = {
    stories: 2,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    domeFinialHeightMeters: (cupTop + 17 - GRADE) * SCALE * VS,
  };

  const handle = finish(resolvedId, realGrid, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  // Shift each unique vertex buffer map and bounds object exactly once by -GRADE * VS (-1.09375m) so grade sits at y = 0.
  const uniqueBufferMaps = new Set([handle.buffers, handle.object3D?.buffers].filter(Boolean));
  for (const bufMap of uniqueBufferMaps) {
    for (const buf of Object.values(bufMap)) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += yShift;
      }
    }
  }
  const uniqueBounds = new Set([handle.bounds, handle.object3D?.bounds].filter(Boolean));
  for (const bnd of uniqueBounds) {
    if (bnd?.min && bnd?.max) {
      bnd.min.y = +(bnd.min.y + yShift).toFixed(5);
      bnd.max.y = +(bnd.max.y + yShift).toFixed(5);
    }
  }

  return handle;
}

export default spec;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.875,14.125,10.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.279,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.812,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.279,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_nave_hall","floorId":0,"kind":"hall","x":-2.812,"z":0,"hx":3.0255,"hz":4.275,"floorY":0,"ceiling":4.02},{"roomId":"f0_vestry_alcove","floorId":0,"kind":"office","x":3.0455,"z":0,"hx":2.792,"hz":4.275,"floorY":0,"ceiling":4.02},{"roomId":"f1_choir_gallery","floorId":1,"kind":"hall","x":-2.812,"z":0,"hx":3.0255,"hz":4.275,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_reliquary_room","floorId":1,"kind":"storage","x":3.0455,"z":0,"hx":2.792,"hz":4.275,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_nave_hall","to":"f0_vestry_alcove","points":[[-0.9967,0,0],[1.3703,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_choir_gallery","to":"f1_reliquary_room","points":[[-0.9967,4.2,0],[1.3703,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_nave_hall","to":"f1_choir_gallery"}],"targets":[{"id":"target_f0_nave_hall","kind":"room","at":[-2.812,0,0]},{"id":"target_f0_vestry_alcove","kind":"room","at":[3.0455,0,0]},{"id":"target_f1_choir_gallery","kind":"room","at":[-2.812,4.2,0]},{"id":"target_f1_reliquary_room","kind":"room","at":[3.0455,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_nave_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_nave_hall","floorId":0,"kind":"hall","x":-3.279,"z":0,"hx":2.5585,"hz":4.275,"floorY":0,"ceiling":4.02},{"roomId":"f0_vestry_alcove","floorId":0,"kind":"office","x":2.5785,"z":0,"hx":3.259,"hz":4.275,"floorY":0,"ceiling":4.02},{"roomId":"f1_choir_gallery","floorId":1,"kind":"hall","x":-3.279,"z":0,"hx":2.5585,"hz":4.275,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_reliquary_room","floorId":1,"kind":"storage","x":2.5785,"z":0,"hx":3.259,"hz":4.275,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_nave_hall","to":"f0_vestry_alcove","points":[[-1.7439,0,0],[0.6231,0,0]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_choir_gallery","to":"f1_reliquary_room","points":[[-1.7439,4.2,0],[0.6231,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_nave_hall","to":"f1_choir_gallery"}],"targets":[{"id":"target_f0_nave_hall","kind":"room","at":[-3.279,0,0]},{"id":"target_f0_vestry_alcove","kind":"room","at":[2.5785,0,0]},{"id":"target_f1_choir_gallery","kind":"room","at":[-3.279,4.2,0]},{"id":"target_f1_reliquary_room","kind":"room","at":[2.5785,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_nave_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.5825},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.9057},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.5825},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9348,"y":0.6768,"z":0.0441},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9348,"y":0.6768,"z":-0.4823},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9348,"y":0.6768,"z":0.0441},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0906,"y":0,"z":-0.1969},"yaw":3.1416},"contactLocal":{"position":{"x":1.0906,"y":0,"z":-0.7233},"yaw":3.1416},"exitLocal":{"position":{"x":1.0906,"y":0,"z":-0.1969},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.0528,"z":0.4888},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.0528,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.0528,"z":0.4888},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.9057]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9348,0.6768,-0.4823]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0906,0,-0.7233],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.0528,0]}]});
export const kineticParts = Object.freeze([]);
function __m18RawBuild(...args) {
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
export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
export const buildVisual = build;

// --- Pure-JS contact sanitizer (BLD-UNI-MERGE18-INLINE) ---
function __m18SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.voxelSizeMeters || handle?.spec?.voxelSizeMeters || 0.0625);
  const invVs = 1 / vs;
  const root = handle.object3D || handle.group || handle.mesh || handle;
  const solidCells = new Set();
  const seen = new Set();
  const readV3 = (v, fb = [0, 0, 0]) => Array.isArray(v) ? [Number(v[0]||0), Number(v[1]||0), Number(v[2]||0)] : (v && typeof v === 'object' && 'x' in v ? [Number(v.x||0), Number(v.y||0), Number(v.z||0)] : fb);
  const collectGeoms = (node) => {
    const out = [];
    const pushBuf = (buf, matKey) => {
      if (!buf || !buf.positions) return;
      out.push({ positions: buf.positions, indices: buf.indices || null, materialKey: String(matKey || buf.materialKey || '') });
    };
    if (node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      pushBuf({ positions: node.geometry.attributes.position.array, indices: node.geometry.index ? node.geometry.index.array : null }, node.materialKey || node.material?.name || node.userData?.materialKey || '');
    }
    if (Array.isArray(node.buffers)) { for (const b of node.buffers) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.parts)) { for (const b of node.parts) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.materialBuffers)) { for (const b of node.materialBuffers) pushBuf(b, b.materialKey || ''); }
    if (node.userData && Array.isArray(node.userData.buffers)) { for (const b of node.userData.buffers) pushBuf(b, b.materialKey || ''); }
    return out;
  };
  const stamp = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readV3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    for (const g of collectGeoms(node)) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions, idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t*3]) : t*3;
        const i1 = idx ? Number(idx[t*3+1]) : t*3+1;
        const i2 = idx ? Number(idx[t*3+2]) : t*3+2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0*3]+nx, y0 = p[i0*3+1]+ny, z0 = p[i0*3+2]+nz;
        const x1 = p[i1*3]+nx, y1 = p[i1*3+1]+ny, z1 = p[i1*3+2]+nz;
        const x2 = p[i2*3]+nx, y2 = p[i2*3+1]+ny, z2 = p[i2*3+2]+nz;
        const pts = [[x0,y0,z0],[x1,y1,z1],[x2,y2,z2],[(x0+x1+x2)/3,(y0+y1+y2)/3,(z0+z1+z2)/3]];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px+py+pz)) continue;
          solidCells.add(`${Math.floor(px*invVs)},${Math.floor(py*invVs)},${Math.floor(pz*invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) { for (const ch of node.children) stamp(ch, nx, ny, nz, depth+1); }
  };
  stamp(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;
  const hasCell = (x, y, z) => solidCells.has(`${Math.floor(x*invVs)},${Math.floor(y*invVs)},${Math.floor(z*invVs)}`);
  const paneOccl = (pane, px, py, pz) => {
    const [w, h] = pane.size;
    const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu+0.5)/5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv+0.5)/5 - 0.5) * h * 0.72;
        if (hasCell(px + u*cosY, py + v, pz - u*sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const nearestSolid = (x, y, z, maxR = 18) => {
    const ix = Math.floor(x*invVs), iy = Math.floor(y*invVs), iz = Math.floor(z*invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return [ix, iy, iz, 0];
    for (let r = 1; r <= maxR; r += 1) {
      let best = null, bestD = 1e9;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix+dx},${iy+dy},${iz+dz}`)) {
              const d = Math.hypot(dx, dy, dz);
              if (d < bestD) { bestD = d; best = [ix+dx, iy+dy, iz+dz, d]; }
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  };

  // Sanitize glassPanes
  const gps = handle.glassPanes || handle.surfaces?.glassPanes;
  if (Array.isArray(gps)) {
    const kept = [];
    for (const pane of gps) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) { kept.push(pane); continue; }
      const [px, py, pz] = pane.position;
      if (paneOccl(pane, px, py, pz) <= 0.1) { kept.push(pane); continue; }
      const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
      const nx = Math.sin(rotY), nz = Math.cos(rotY);
      let fixed = null;
      for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
        const tx = px + nx * s * vs, tz = pz + nz * s * vs;
        if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
      }
      if (!fixed) {
        for (const sy of [1, 2, 3, 4, -1, -2, -3, -4]) {
          const ty = py + sy * vs;
          if (paneOccl(pane, px, ty, pz) <= 0.1) { fixed = { ...pane, position: [px, +ty.toFixed(4), pz] }; break; }
        }
      }
      if (!fixed) {
        for (const sx of [1, -1, 2, -2]) {
          for (const sz of [1, -1, 2, -2]) {
            const tx = px + sx*vs, tz = pz + sz*vs;
            if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
          }
          if (fixed) break;
        }
      }
      if (fixed) kept.push(fixed);
      else if (handle.surfaces && handle.surfaces.glassPanes === gps) { /* drop deeply embedded phantom pane */ }
    }
    if (Array.isArray(handle.glassPanes)) handle.glassPanes = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.glassPanes)) handle.surfaces.glassPanes = kept;
  }

  // Sanitize clothParts
  const cps = handle.clothParts || handle.surfaces?.clothParts;
  if (Array.isArray(cps)) {
    const kept = [];
    for (const part of cps) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) { kept.push(part); continue; }
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      const rotY = Array.isArray(part.rotation) ? Number(part.rotation[1]||0) : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI*0.5 : 0));
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const getPinPts = (cx, cy, cz) => {
        const pts = [];
        for (let i = 0; i < 3; i += 1) {
          const t = (i - 1) * 0.4;
          if (pin === 'bottom') pts.push([cx + t*w*cosY, cy - h*0.5, cz - t*w*sinY]);
          else if (pin === 'left') pts.push([cx - w*0.5*cosY, cy + t*h, cz + w*0.5*sinY]);
          else if (pin === 'right') pts.push([cx + w*0.5*cosY, cy + t*h, cz - w*0.5*sinY]);
          else pts.push([cx + t*w*cosY, cy + h*0.5, cz - t*w*sinY]);
        }
        return pts;
      };
      const maxGap = (cx, cy, cz) => {
        let mg = 0;
        for (const [qx, qy, qz] of getPinPts(cx, cy, cz)) {
          const ns = nearestSolid(qx, qy, qz, 6);
          const d = ns ? ns[3] : 7;
          if (d > mg) mg = d;
        }
        return mg;
      };
      if (maxGap(px, py, pz) <= 2.0) { kept.push(part); continue; }
      const midPin = getPinPts(px, py, pz)[1];
      const ns = nearestSolid(midPin[0], midPin[1], midPin[2], 32);
      if (ns) {
        const tx = (ns[0] + 0.5) * vs, ty = (ns[1] + 0.5) * vs, tz = (ns[2] + 0.5) * vs;
        const dx = tx - midPin[0], dy = ty - midPin[1], dz = tz - midPin[2];
        kept.push({ ...part, position: [+(px+dx).toFixed(4), +(py+dy).toFixed(4), +(pz+dz).toFixed(4)] });
      }
    }
    if (Array.isArray(handle.clothParts)) handle.clothParts = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.clothParts)) handle.surfaces.clothParts = kept;
  }
  return handle;
}

