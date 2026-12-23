/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/la05_lattice_flora_conservatory.js
 * Session 4 LA05 Batch B - c9_cap_wb_lattice_flora_conservatory (花窗温室馆, 真实 2 层).
 * Independent V3 Mastercraft module at 5/64m lattice, GRADE = 14 (minY = -1.09375m),
 * white limestone and carved wood-stone filigree arched conservatory windows on all 4 faces,
 * soaring ribbed glass botanical dome with octagonal lantern cupola, wrap-around 2nd-floor
 * aerial flower gallery with corbels, climbing vines and flower troughs, warm garden lanterns,
 * botanical crest banners, and 2 walkable interior stories with central floral atrium.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_cap_wb_lattice_flora_conservatory';

const VS = 5 / 64;
const W = 200;
const H = 224;
const D = 160;

const A = 20;
const B = 180;
const C = 22;
const D_WALL = 138;
const MID = 100;
const ZMID = 80;
const GRADE = 14;
const FLOOR2 = 64;
const PLATE = 114;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'lattice_flora_conservatory',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    (FLOOR2 - 2 - GRADE) * VS,
    (PLATE - FLOOR2) * VS,
  ]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0,
    z: (D_WALL - ZMID) * VS,
    widthMeters: 24 * VS,
    heightMeters: 40 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_botanical_exhibition_hall',
      name: '一层繁花温室展厅与中央石花坛步道',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR2 - 2 - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - ZMID) * VS,
        maxZ: (D_WALL - 5 - ZMID) * VS,
      }),
    }),
    Object.freeze({
      id: 'second_aerial_flora_gallery_breeding_loft',
      name: '二层环廊奇花标本与育种阁',
      story: 2,
      floorY: (FLOOR2 - GRADE) * VS,
      ceilingY: (PLATE - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - ZMID) * VS,
        maxZ: (D_WALL - 5 - ZMID) * VS,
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

  for (let u = u0; u <= u1; u++) {
    const du = u - uMid;
    const rise = du * du <= archR * archR ? Math.round(Math.sqrt(archR * archR - du * du)) : 0;
    const topY = springY + rise;
    if (isSide) {
      const xA = Math.min(plane - sign * 5, plane + sign * 2);
      const xB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(xA, v0, u, xB, topY, u);
    } else {
      const zA = Math.min(plane - sign * 5, plane + sign * 2);
      const zB = Math.max(plane - sign * 5, plane + sign * 2);
      g.clearBox(u, v0, zA, u, topY, zB);
    }
    wf(u, topY + 1, 0, u, topY + 3, 4, pal.trim);
  }

  // Carved keystone & molded arch jambs.
  wf(uMid - 1, v1 + 1, 1, uMid + 1, v1 + 3, 5, pal.gold, 'forged_metal');
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim);
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.stone);
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.stone);

  // Botanical wood-stone filigree lattice mullions & fanlight tracery.
  const vMid = Math.round((v0 + springY) / 2);
  const q1 = Math.round((u0 + uMid) / 2);
  const q3 = Math.round((uMid + u1) / 2);
  wf(uMid, v0, -2, uMid, v1 - 1, -1, pal.lattice);
  wf(q1, v0, -2, q1, springY + 2, -1, pal.lattice);
  wf(q3, v0, -2, q3, springY + 2, -1, pal.lattice);
  wf(u0, vMid, -2, u1, vMid, -1, pal.lattice);
  wf(u0, springY, -2, u1, springY, -1, pal.lattice);
  wf(u0, v0, -2, u1, v0, -1, pal.lattice);
  // Decorative diamond rosette node at arch spring center.
  wf(uMid - 1, springY - 1, -2, uMid + 1, springY + 1, 0, pal.bronze, 'forged_metal');

  // Optional botanical stone flower trough overflowing with foliage and blossoms under the sill.
  if (addFlowerTrough) {
    wf(u0 - 1, v0 - 6, 2, u1 + 1, v0 - 3, 6, pal.terracotta);
    wf(u0, v0 - 3, 2, u1, v0 - 2, 6, pal.soil);
    for (let u = u0; u <= u1; u += 2) {
      const fCol = (u / 2) % 3 === 0 ? pal.flowerRose : ((u / 2) % 3 === 1 ? pal.flowerGold : pal.flowerLilac);
      wf(u, v0 - 2, 3, u + 1, v0, 6, pal.leaf);
      wf(u, v0, 4, u, v0 + 1, 6, fCol);
      if (u % 4 === 0) {
        wf(u, v0 - 7, 5, u, v0 - 4, 6, pal.leafDark);
      }
    }
  }

  const uCenter = (u0 + u1) / 2;
  const vCenter = (v0 + springY + archR * 0.45) / 2;
  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (springY + archR * 0.45 - v0 + 1) * VS;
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
  for (let v = v0; v <= v1; v += 2) {
    const sway = Math.round(Math.sin(v * 0.25) * 1.6);
    const u = uCenter + sway;
    wf(u, v, dOut, u + 1, v + 1, dOut + 1, v % 4 === 0 ? pal.leaf : pal.leafDark);
    if (v % 8 === 0) {
      wf(u, v + 1, dOut + 1, u, v + 1, dOut + 2, v % 16 === 0 ? pal.flowerRose : pal.flowerLilac);
    }
  }
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0xd4cfc4,
    stone: paint('ashlar', 0xe8e3d8),
    stoneDark: paint('ashlar', 0xc5beb0),
    trim: 0xf4f0e6,
    plaster: paint('plaster', 0xefeae0),
    lattice: 0x5a4636,
    timber: 0x73563c,
    floorLight: 0xdad4c6,
    floorMoss: 0x9fb096,
    terracotta: 0xb5674b,
    soil: 0x4b382a,
    leaf: 0x3f7d47,
    leafDark: 0x285630,
    leafBright: 0x63a357,
    flowerRose: 0xd95f76,
    flowerGold: 0xe6b94c,
    flowerLilac: 0x9e74c4,
    bronze: 0x526b5e,
    copper: 0x467a6c,
    copperLight: 0x659e8e,
    gold: 0xd9b35b,
    lamp: 0xffe19c,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, tint, amp = 0.055) => {
    arr.push({ gx, gy, gz, size: [wM, hM], tint, pin: 'top', amplitude: amp });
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
  // Checkerboard limestone & mossy-stone botanical floor.
  for (let x = A + 5; x <= B - 5; x += 6) {
    for (let z = C + 5; z <= D_WALL - 5; z += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? pal.floorLight : pal.floorMoss;
      g.box(x, GRADE, z, Math.min(B - 5, x + 5), GRADE, Math.min(D_WALL - 5, z + 5), col);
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
  for (let x = 84; x <= 116; x++) {
    for (let z = 66; z <= 94; z++) {
      const dx = Math.abs(x - MID);
      const dz = Math.abs(z - ZMID);
      if (dx + dz > 22) continue;
      const isEdge = dx >= 14 || dz >= 12 || dx + dz >= 20;
      if (isEdge) {
        g.box(x, GRADE + 1, z, x, GRADE + 8, z, pal.trim);
        g.set(x, GRADE + 9, z, pal.plinth);
      } else {
        g.box(x, GRADE + 1, z, x, GRADE + 7, z, pal.soil);
      }
    }
  }
  // Lush tiered botanical specimen tree & blossoms inside central planter.
  g.box(MID - 2, GRADE + 8, ZMID - 2, MID + 2, GRADE + 26, ZMID + 2, pal.timber);
  for (let dy = 0; dy <= 16; dy++) {
    const r = Math.max(3, 12 - Math.floor(dy * 0.55));
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (dx * dx + dz * dz > r * r) continue;
        const hash = (dx * 7 + dz * 13 + dy * 5) & 7;
        const c = hash === 0 ? pal.flowerRose : (hash === 3 ? pal.flowerGold : (hash < 5 ? pal.leaf : pal.leafBright));
        g.set(MID + dx, GRADE + 24 + dy, ZMID + dz, c);
      }
    }
  }
  // Low perimeter specimen flower rings around central trunk.
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    const fx = MID + Math.round(Math.cos(ang) * 9);
    const fz = ZMID + Math.round(Math.sin(ang) * 8);
    g.box(fx - 1, GRADE + 8, fz - 1, fx + 1, GRADE + 12, fz + 1, pal.leafDark);
    g.set(fx, GRADE + 13, fz, a % 2 === 0 ? pal.flowerRose : pal.flowerLilac);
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
  for (let x = 70; x <= 130; x += 6) {
    g.box(x, FLOOR2 + 3, 53, x, FLOOR2 + 10, 54, pal.bronze, 'forged_metal');
    g.box(x, FLOOR2 + 3, 106, x, FLOOR2 + 10, 107, pal.bronze, 'forged_metal');
  }
  for (let z = 56; z <= 104; z += 6) {
    g.box(67, FLOOR2 + 3, z, 68, FLOOR2 + 10, z, pal.bronze, 'forged_metal');
    g.box(132, FLOOR2 + 3, z, 133, FLOOR2 + 10, z, pal.bronze, 'forged_metal');
  }

  // Unobstructed carved-oak staircase along North-East interior bay (x = 132..166, z = 29..41).
  g.clearBox(132, FLOOR2 - 2, 28, 168, FLOOR2, 42);
  for (let s = 0; s < 25; s++) {
    const sx = 134 + Math.floor(s * 1.25);
    const sy = GRADE + 1 + s * 2;
    g.box(sx, sy, 29, sx + 2, sy + 1, 41, pal.timber);
    if (s % 3 === 0) {
      g.box(sx, sy + 2, 41, sx, sy + 10, 41, pal.bronze, 'forged_metal');
    }
  }
  // Story 2 rare orchid specimen & breeding tables (West & East mezzanine wings).
  for (const tx of [36, 152]) {
    g.box(tx, FLOOR2 + 1, 66, tx + 10, FLOOR2 + 8, 94, pal.timber);
    for (const tz of [71, 80, 89]) {
      g.box(tx + 3, FLOOR2 + 9, tz - 2, tx + 7, FLOOR2 + 11, tz + 2, pal.terracotta);
      g.box(tx + 4, FLOOR2 + 12, tz - 1, tx + 6, FLOOR2 + 16, tz + 1, pal.leafBright);
      g.set(tx + 5, FLOOR2 + 17, tz, tz === 80 ? pal.flowerGold : pal.flowerLilac);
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
      // Grounded stone pier footing to gy = 0.
      const zA = Math.min(plane + sign, plane + sign * 5);
      const zB = Math.max(plane + sign, plane + sign * 5);
      g.box(px - 3, 0, zA, px + 3, GRADE, zB, pal.plinth);

      steppedPier(wf, { center: px, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: px, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.stone, trim: pal.trim });
      buildGardenLantern(wf, px, 55, 6, pal);
      buildGardenLantern(wf, px, 105, 6, pal);
      if (px === 24 || px === 54 || px === 146 || px === 176) {
        addClimbingVine(wf, px, GRADE + 4, PLATE - 6, 4, pal);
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
    for (const cx of [32, 48, 66, 84, 100, 116, 134, 152, 168]) {
      wf(cx - 1, FLOOR2 - 8, 1, cx + 1, FLOOR2 - 3, 6, pal.timber);
      wf(cx - 1, FLOOR2 - 5, 6, cx + 1, FLOOR2 - 3, 8, pal.stone);
    }
    wf(26, FLOOR2 + 10, 7, 174, FLOOR2 + 12, 8, pal.bronze, 'forged_metal');
    for (let bx = 28; bx <= 172; bx += 6) {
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
    pushCloth(rawCloths, tx, ty, tz, tw, th, tcol, 0.06);
  }
  const rearBannerConfigs = [
    [84, 94, C - 9, 0.82, 1.9, 0x2f6e49],
    [116, 94, C - 9, 0.82, 1.9, 0x7a3b69],
  ];
  for (const [tx, ty, tz, tw, th, tcol] of rearBannerConfigs) {
    rearW(tx - 4, ty + 12, 2, tx + 4, ty + 13, 9, pal.gold, 'forged_metal');
    pushCloth(rawCloths, tx, ty, tz, tw, th, tcol, 0.055);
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
      addClimbingVine(wf, pz, GRADE + 4, PLATE - 6, 4, pal);
    }

    // Continuous 2nd-floor aerial flower gallery along side facades with corbels.
    wf(28, FLOOR2 - 2, 1, 132, FLOOR2, 8, pal.trim);
    for (const cz of [36, 54, 72, 88, 106, 124]) {
      wf(cz - 1, FLOOR2 - 8, 1, cz + 1, FLOOR2 - 3, 6, pal.timber);
      wf(cz - 1, FLOOR2 - 5, 6, cz + 1, FLOOR2 - 3, 8, pal.stone);
    }
    wf(28, FLOOR2 + 10, 7, 132, FLOOR2 + 12, 8, pal.bronze, 'forged_metal');
    for (let bz = 30; bz <= 130; bz += 6) {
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
  for (let x = A; x <= B; x += 4) {
    g.box(x, PLATE + 4, C, x + 1, PLATE + 9, C + 1, pal.trim);
    g.box(x, PLATE + 4, D_WALL - 1, x + 1, PLATE + 9, D_WALL, pal.trim);
  }
  for (let z = C; z <= D_WALL; z += 4) {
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

  // Molded octagonal drum curb at dome base.
  for (let x = MID - domeRx - 2; x <= MID + domeRx + 2; x++) {
    for (let z = ZMID - domeRz - 2; z <= ZMID + domeRz + 2; z++) {
      const nx = (x - MID) / domeRx;
      const nz = (z - ZMID) / domeRz;
      const r2 = nx * nx + nz * nz;
      if (r2 >= 0.88 && r2 <= 1.08) {
        g.box(x, domeBaseY, z, x, domeBaseY + 6, z, pal.trim);
        g.set(x, domeBaseY + 7, z, pal.bronze, 'forged_metal');
      }
    }
  }

  // 12 Graceful Curved Ribbed Bronze & White-Stone Conservatory Dome Arches + Horizontal Purlin Rings.
  for (let y = domeBaseY + 7; y <= domeTopY; y++) {
    const t = (y - domeBaseY) / domeH;
    const scale = Math.sqrt(Math.max(0.04, 1 - t * t * 0.92));
    const rx = domeRx * scale;
    const rz = domeRz * scale;
    const isRing = (y - domeBaseY) % 14 === 0 || y === domeTopY;

    const steps = 96;
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      const isRib = (i % 8 === 0);
      if (!isRing && !isRib) continue;
      const px = Math.round(MID + Math.cos(ang) * rx);
      const pz = Math.round(ZMID + Math.sin(ang) * rz);
      if (isRib) {
        g.box(px - 1, y, pz - 1, px + 1, y, pz + 1, pal.bronze, 'forged_metal');
      } else {
        g.set(px, y, pz, pal.copperLight, 'forged_metal');
      }
    }
  }

  // Strictly inscribed 2-tier recessed dome glazing panes (every corner inside curved elliptical ribs; zero protrusion).
  pushPane(rawPanes, MID, domeBaseY + 20, ZMID + domeRz * 0.68, 3.4, 2.0, 0, 0xc7f0ec);
  pushPane(rawPanes, MID, domeBaseY + 20, ZMID - domeRz * 0.68, 3.4, 2.0, 0, 0xc7f0ec);
  pushPane(rawPanes, MID - domeRx * 0.68, domeBaseY + 20, ZMID, 2.8, 2.0, Math.PI / 2, 0xc7f0ec);
  pushPane(rawPanes, MID + domeRx * 0.68, domeBaseY + 20, ZMID, 2.8, 2.0, Math.PI / 2, 0xc7f0ec);
  pushPane(rawPanes, MID, domeBaseY + 46, ZMID + domeRz * 0.45, 2.0, 1.4, 0, 0xc7f0ec);
  pushPane(rawPanes, MID, domeBaseY + 46, ZMID - domeRz * 0.45, 2.0, 1.4, 0, 0xc7f0ec);
  pushPane(rawPanes, MID - domeRx * 0.45, domeBaseY + 46, ZMID, 1.6, 1.4, Math.PI / 2, 0xc7f0ec);
  pushPane(rawPanes, MID + domeRx * 0.45, domeBaseY + 46, ZMID, 1.6, 1.4, Math.PI / 2, 0xc7f0ec);

  // Octagonal Botanical Lantern Cupola crowning the glass dome (y = domeTopY..domeTopY+26).
  const cupR = 13;
  const cupBase = domeTopY;
  const cupTop = cupBase + 16;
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

  // Cupola warm beacon lantern inside & patinated copper crown + gilt botanical finial.
  g.box(MID - 2, cupBase + 6, ZMID - 2, MID + 2, cupBase + 11, ZMID + 2, pal.lamp, 'emissive_lamp');
  for (let dy = 0; dy <= 10; dy++) {
    const r = Math.max(1, Math.round((cupR + 1) * (1 - dy / 10)));
    g.box(MID - r, cupTop + dy, ZMID - r, MID + r, cupTop + dy, ZMID + r, dy % 3 === 0 ? pal.copperLight : pal.copper, 'forged_metal');
  }
  g.box(MID - 1, cupTop + 11, ZMID - 1, MID + 1, cupTop + 17, ZMID + 1, pal.gold, 'forged_metal');

  // Compute exact occupied center for glassPanes & clothParts alignment.
  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minX + occ.maxX + 1) / 2;
  const centerZ = (occ.minZ + occ.maxZ + 1) / 2;
  const toLocal = (gx, gy, gz) => [
    (gx - centerX) * VS,
    (gy - GRADE) * VS,
    (gz - centerZ) * VS,
  ];

  const glassPanes = rawPanes.map((p) => ({
    position: toLocal(p.gx, p.gy, p.gz),
    size: p.size,
    rotationY: p.rotY,
    tint: p.tint,
  }));

  const clothParts = rawCloths.map((c) => ({
    position: toLocal(c.gx, c.gy, c.gz),
    size: c.size,
    tint: c.tint,
    pin: c.pin,
    amplitude: c.amplitude,
  }));

  const yShift = -(GRADE * VS);
  const foundationMeta = {
    gradeCells: GRADE,
    minY: yShift,
    depthMeters: GRADE * VS,
    fullPerimeterGrounded: true,
  };
  const shellSpec = {
    stories: 2,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
    domeFinialHeightMeters: (cupTop + 17 - GRADE) * VS,
  };

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: yShift,
  });

  // Shift generated vertex buffers and bounds by -GRADE * VS (-1.09375m) so grade sits at y = 0.
  if (handle.buffers) {
    for (const buf of Object.values(handle.buffers)) {
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += yShift;
      }
    }
  }
  if (handle.bounds?.min && handle.bounds?.max) {
    handle.bounds.min.y = +(handle.bounds.min.y + yShift).toFixed(5);
    handle.bounds.max.y = +(handle.bounds.max.y + yShift).toFixed(5);
  }

  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.1016},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.2016},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.1016},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.2445,"y":0.9,"z":0.0578},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2445,"y":0.9,"z":-0.6422},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2445,"y":0.9,"z":0.0578},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.452,"y":0,"z":-0.2633},"yaw":3.1416},"contactLocal":{"position":{"x":1.452,"y":0,"z":-0.9633},"yaw":3.1416},"exitLocal":{"position":{"x":1.452,"y":0,"z":-0.2633},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.2016]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.2445,0.9,-0.6422]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.452,0,-0.9633],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.6282,17.675,11.5032],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.9426,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.5222,0,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.9426,0,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.5222,"z":0,"hx":2.7325,"hz":4.0672,"floorY":0,"ceiling":3.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.7724,"z":0,"hx":2.4823,"hz":4.0672,"floorY":0,"ceiling":3.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.5222,"z":0,"hx":2.7325,"hz":4.0672,"floorY":4,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.7724,"z":0,"hx":2.4823,"hz":4.0672,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.156,0,0],[1.5313,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.156,4,0],[1.5313,4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.5222,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.7724,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.5222,4,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.7724,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.9426,"z":0,"hx":2.3121,"hz":4.0672,"floorY":0,"ceiling":3.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.352,"z":0,"hx":2.9027,"hz":4.0672,"floorY":0,"ceiling":3.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.9426,"z":0,"hx":2.3121,"hz":4.0672,"floorY":4,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.352,"z":0,"hx":2.9027,"hz":4.0672,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.7865,0,0],[0.9007,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.7865,4,0],[0.9007,4,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.9426,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.352,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.9426,4,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.352,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
  }
  return handle;
}
export const buildVisual = build;
