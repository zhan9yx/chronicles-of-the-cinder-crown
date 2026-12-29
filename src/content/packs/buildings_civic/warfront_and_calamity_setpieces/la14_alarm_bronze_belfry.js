/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/la14_alarm_bronze_belfry.js
 * Session 4 LA14 Batch B - c8_war_alarm_bronze_belfry (警报铜钟台, 真实 2 层).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * fortified cut-stone belfry plinth, four corner stepped buttresses, and entry stairs
 * grounded to gy = 0, 1F fortified bellringer duty room with rope winch capstan and splayed
 * embrasure windows, 2F four-way wide open-arch bell chamber housing a colossal hanging bronze
 * alarm bell and suspended iron-capped timber striking ram beam, corbelled eaves with air-raid
 * warning signal lanterns, 8 long warfront alarm banners, double-eave patinated copper spire
 * with forged-iron lightning-rod finial, 23 real glass panes, and 2 walkable stories.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_alarm_bronze_belfry';

const VS = 1 / 16;
const W = 160;
const H = 224;
const D = 160;

const A = 24;
const B = 136;
const C = 24;
const D_WALL = 136;
const MID = 80;
const GRADE = 14;
const FLOOR2 = 72;
const PLATE = 136;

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
  shortName: 'alarm_bronze_belfry',
  category: 'building',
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
    z: (D_WALL - MID) * VS,
    widthMeters: 24 * VS,
    heightMeters: 42 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_bellringer_duty_winch_room',
      name: '一层司钟兵值班室与拉索绞盘架',
      story: 1,
      floorY: 0,
      ceilingY: (FLOOR2 - 2 - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 6 - MID) * VS,
        maxX: (B - 6 - MID) * VS,
        minZ: (C + 6 - MID) * VS,
        maxZ: (D_WALL - 6 - MID) * VS,
      }),
    }),
    Object.freeze({
      id: 'second_open_arch_bell_ringing_deck',
      name: '二层四面通透鸣钟台',
      story: 2,
      floorY: (FLOOR2 - GRADE) * VS,
      ceilingY: (PLATE - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 6 - MID) * VS,
        maxX: (B - 6 - MID) * VS,
        minZ: (C + 6 - MID) * VS,
        maxZ: (D_WALL - 6 - MID) * VS,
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

function carveBelfryWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);
  const halfW = Math.floor((u1 - u0) / 2);
  const archR = Math.min(halfW, 6);
  const springY = v1 - archR;

  for (let u = u0; u <= u1; u++) {
    const du = u - uMid;
    const rise = du * du <= archR * archR ? Math.round(Math.sqrt(archR * archR - du * du)) : 0;
    const topY = springY + rise;
    if (isSide) {
      const xA = Math.min(plane - sign * 6, plane + sign * 2);
      const xB = Math.max(plane - sign * 6, plane + sign * 2);
      g.clearBox(xA, v0, u, xB, topY, u);
    } else {
      const zA = Math.min(plane - sign * 6, plane + sign * 2);
      const zB = Math.max(plane - sign * 6, plane + sign * 2);
      g.clearBox(u, v0, zA, u, topY, zB);
    }
    wf(u, topY + 1, 0, u, topY + 3, 4, pal.trim);
  }

  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, pal.trim);
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.stoneDark);
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.stoneDark);
  const vMid = Math.round((v0 + springY) / 2);
  wf(uMid, v0, -2, uMid, v1 - 1, 0, pal.iron, 'forged_metal');
  wf(u0, vMid, -2, u1, vMid, 0, pal.iron, 'forged_metal');

  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (springY + archR * 0.45 - v0 + 1) * VS;
  const vCenter = (v0 + springY + archR * 0.45) / 2;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uMid, spanW, spanH, Math.PI / 2, 0xaec8d6);
  } else {
    pushPane(panes, uMid, vCenter, depthPlane, spanW, spanH, 0, 0xaec8d6);
  }
}

function buildWarningBeacon(wf, u, v, dOut, pal) {
  wf(u, v + 3, 1, u, v + 4, dOut, pal.iron, 'forged_metal');
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.iron, 'forged_metal');
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.iron, 'forged_metal');
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x626569,
    stone: paint('ashlar', 0xa6a8ab),
    stoneDark: paint('ashlar', 0x7a7d82),
    trim: 0xd4d2cc,
    floorStone: 0x919396,
    floorAlt: 0x76797d,
    timber: 0x523723,
    timberLight: 0x7d573a,
    rope: 0xbda77e,
    copper: 0x3b7d72,
    copperLight: 0x569c90,
    bronze: 0x9e7438,
    bronzeDark: 0x755324,
    gold: 0xdcb24c,
    iron: 0x2b2f36,
    crimson: 0x9e292e,
    lamp: 0xffd26e,
  };
  {
    const matByFn = new Map([
      [pal.stone, 'ashlar'],
      [pal.stoneDark, 'ashlar'],
    ]);
    const matByHex = new Map([
      [pal.plinth, 'stone'], [pal.trim, 'ashlar'],
      [pal.floorStone, 'stone'], [pal.floorAlt, 'stone'],
      [pal.timber, 'timber'], [pal.timberLight, 'timber'],
      [pal.rope, 'fabric'],
      [pal.copper, 'metal'], [pal.copperLight, 'metal'],
      [pal.bronze, 'brass'], [pal.bronzeDark, 'brass'], [pal.gold, 'brass'],
      [pal.iron, 'iron'], [pal.crimson, 'fabric'],
      [pal.lamp, 'emissive_rune'],
    ]);
    const paletteRgb = [...matByHex.entries()].map(([h, m]) => [(h >> 16) & 255, (h >> 8) & 255, h & 255, m]);
    const pickHex = (h) => {
      const k = h & 0xffffff;
      const exact = matByHex.get(k);
      if (exact) return exact;
      const r = (k >> 16) & 255, gr = (k >> 8) & 255, b = k & 255;
      let best = 'ashlar', bestD = Infinity;
      for (const [pr, pg, pb, m] of paletteRgb) {
        const d = (r - pr) ** 2 + (gr - pg) ** 2 + (b - pb) ** 2;
        if (d < bestD) { bestD = d; best = m; }
      }
      return best;
    };
    const isDefaultMat = (m) => m == null || m === 1;
    const origBox = g.box.bind(g);
    const origSet = g.set.bind(g);
    let activeMat = null;
    g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
      if (isDefaultMat(matKey)) {
        const resolved = typeof colorHex === 'function' ? (matByFn.get(colorHex) || 'ashlar') : pickHex(colorHex);
        const prev = activeMat;
        activeMat = resolved;
        try { return origBox(x0, y0, z0, x1, y1, z1, colorHex, resolved); } finally { activeMat = prev; }
      }
      return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
    };
    g.set = (x, y, z, colorHex, matKey = 1) => {
      if (isDefaultMat(matKey)) {
        return origSet(x, y, z, colorHex, activeMat || pickHex(colorHex));
      }
      return origSet(x, y, z, colorHex, matKey);
    };
  }

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, tint, amp = 0.065) => {
    arr.push({ gx, gy, gz, size: [wM, hM], tint, pin: 'top', amplitude: amp });
  };

  // 1. FORTIFIED CUT-STONE BELFRY PLINTH & 4 CORNER STEPPED BUTTRESS FOOTINGS GROUNDED TO gy = 0.
  g.box(A - 6, 0, C - 6, B + 6, GRADE + 1, D_WALL + 6, pal.plinth);
  g.box(A - 4, GRADE + 2, C - 4, B + 4, GRADE + 7, D_WALL + 4, pal.stoneDark);
  g.box(A - 2, GRADE + 8, C - 2, B + 2, GRADE + 10, D_WALL + 2, pal.trim);

  for (const [cx, cz] of [[A - 3, C - 3], [B + 3, C - 3], [A - 3, D_WALL + 3], [B + 3, D_WALL + 3]]) {
    g.box(cx - 4, 0, cz - 4, cx + 4, GRADE + 12, cz + 4, pal.plinth);
    g.box(cx - 3, GRADE + 13, cz - 3, cx + 3, FLOOR2, cz + 3, pal.stoneDark);
    g.box(cx - 2, FLOOR2 + 1, cz - 2, cx + 2, PLATE, cz + 2, pal.stone);
  }

  // 2. MAIN 2-STORY FORTIFIED BELFRY MASONRY SHELL (6-voxel thick walls).
  g.box(A, GRADE + 1, C, B, PLATE, D_WALL, pal.stone);
  g.clearBox(A + 6, GRADE + 1, C + 6, B - 6, PLATE - 2, D_WALL - 6);

  // Corbelled stone belt course at Story 2 (FLOOR2) & heavy machicolated corbelled eaves at PLATE.
  g.box(A - 4, FLOOR2 - 3, C - 4, B + 4, FLOOR2 + 1, D_WALL + 4, pal.trim);
  g.box(A - 5, PLATE - 3, C - 5, B + 5, PLATE + 1, D_WALL + 5, pal.trim);
  for (let u = A - 2; u <= B + 2; u += 7) {
    g.box(u, PLATE - 8, C - 5, u + 2, PLATE - 4, C - 1, pal.stoneDark);
    g.box(u, PLATE - 8, D_WALL + 1, u + 2, PLATE - 4, D_WALL + 5, pal.stoneDark);
    g.box(A - 5, PLATE - 8, u, A - 1, PLATE - 4, u + 2, pal.stoneDark);
    g.box(B + 1, PLATE - 8, u, B + 5, PLATE - 4, u + 2, pal.stoneDark);
  }

  // 3. WALKABLE INTERIOR STORY 1: Bellringer Duty Room & Bell-Rope Winch Capstan.
  for (let x = A + 6; x <= B - 6; x += 6) {
    for (let z = C + 6; z <= D_WALL - 6; z += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? pal.floorStone : pal.floorAlt;
      g.box(x, GRADE, z, Math.min(B - 6, x + 5), GRADE, Math.min(D_WALL - 6, z + 5), col);
    }
  }
  // 4 interior stone piers grounded to gy = 0.
  for (const [cx, cz] of [[52, 52], [108, 52], [52, 108], [108, 108]]) {
    g.box(cx - 2, 0, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.stoneDark);
  }
  // Central Timber & Iron Bell-Rope Winch Capstan (拉索绞盘架) + vertical hemp pull-rope rising to 2F.
  g.box(MID - 8, GRADE + 1, MID - 4, MID - 6, GRADE + 18, MID + 4, pal.timber);
  g.box(MID + 6, GRADE + 1, MID - 4, MID + 8, GRADE + 18, MID + 4, pal.timber);
  g.box(MID - 7, GRADE + 10, MID - 2, MID + 7, GRADE + 14, MID + 2, pal.timberLight);
  g.box(MID + 8, GRADE + 11, MID - 5, MID + 10, GRADE + 13, MID + 5, pal.iron, 'forged_metal');
  g.box(MID, GRADE + 14, MID, MID, 92, MID, pal.rope);
  // West duty desk & lantern.
  g.box(34, GRADE + 1, 68, 44, GRADE + 12, 92, pal.timber);
  g.box(37, GRADE + 13, 78, 41, GRADE + 17, 82, pal.lamp, 'emissive_lamp');

  // 4. WALKABLE INTERIOR STORY 2: Four-Way Open-Arch Bell-Ringing Deck + Colossal Bronze Alarm Bell!
  g.box(A + 6, FLOOR2 - 2, C + 6, B - 6, FLOOR2, D_WALL - 6, pal.floorStone);
  // Wide unobstructed oak staircase along North-East interior bay (x = 92..126, z = 32..44).
  g.clearBox(92, FLOOR2 - 2, 31, 128, FLOOR2, 45);
  for (let s = 0; s < 29; s++) {
    const sx = 94 + Math.floor(s * 1.15);
    const sy = GRADE + 1 + s * 2;
    g.box(sx, sy, 32, sx + 2, sy + 1, 44, pal.timber);
    if (s % 3 === 0) {
      g.box(sx, sy + 2, 44, sx, sy + 10, 44, pal.iron, 'forged_metal');
    }
  }

  // Heavy Oak Bell-Yoke Beam Truss spanning Story 2 ceiling (y = 123..128).
  g.box(A + 5, 123, MID - 3, B - 5, 128, MID + 3, pal.timber);
  g.box(MID - 3, 123, C + 5, MID + 3, 128, D_WALL - 5, pal.timber);
  g.box(MID - 6, 122, MID - 6, MID + 6, 129, MID + 6, pal.iron, 'forged_metal');

  // COLOSSAL HANGING BRONZE ALARM BELL (巨型青铜警报大钟, y = 92..122, hollow bell skirt + iron clapper!).
  for (let y = 92; y <= 122; y++) {
    const t = (y - 92) / 30;
    const rad = Math.max(4, Math.round(13 * Math.pow(1 - t * 0.68, 0.85)));
    const inner = Math.max(0, rad - 2);
    for (let dx = -rad; dx <= rad; dx++) {
      for (let dz = -rad; dz <= rad; dz++) {
        const r = Math.sqrt(dx * dx + dz * dz);
        if (r > rad + 0.3) continue;
        if (y < 118 && r < inner) continue;
        const col = (y <= 95 || y === 106 || y === 116) ? pal.gold : (y % 4 === 0 ? pal.bronzeDark : pal.bronze);
        g.set(MID + dx, y, MID + dz, col, 'forged_metal');
      }
    }
  }
  // Heavy iron clapper hanging inside the bronze bell.
  g.box(MID - 1, 89, MID - 1, MID + 1, 115, MID + 1, pal.iron, 'forged_metal');
  g.box(MID - 2, 87, MID - 2, MID + 2, 91, MID + 2, pal.iron, 'forged_metal');

  // Heavy Iron-Capped Timber Striking Battering Ram Beam (重木撞钟撞木梁) hung beside the bell!
  g.box(MID - 2, 97, 50, MID + 2, 101, 66, pal.timber);
  g.box(MID - 3, 96, 65, MID + 3, 102, 68, pal.iron, 'forged_metal');
  g.box(MID, 102, 54, MID, 123, 54, pal.iron, 'forged_metal');
  g.box(MID, 102, 64, MID, 123, 64, pal.iron, 'forged_metal');

  // 5. FOUR FACADES: 1F FORTIFIED EMBRASURES + 2F GRAND OPEN BELL ARCHES + WARNING BEACONS + 8 BANNERS.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const [face, plane, wf] of [
    ['front', D_WALL, frontW],
    ['rear', C, rearW],
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    const isSide = face === 'left' || face === 'right';
    const sign = face === 'left' || face === 'rear' ? -1 : 1;

    // 4 stepped stone buttress piers per face across both stories.
    for (const pu of [30, 56, 104, 130]) {
      steppedPier(wf, { center: pu, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pu, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.stone, trim: pal.trim });
      buildWarningBeacon(wf, pu, 126, 6, pal);
      if (pu === 30 || pu === 130) {
        buildWarningBeacon(wf, pu, 62, 6, pal);
      }
    }

    // Story 2 Center Grand Wide Open Bell Arch (u = 60..100, y = 84..126) revealing the colossal bronze bell!
    for (let u = 60; u <= 100; u++) {
      const du = u - MID;
      const archR = 20;
      const rise = du * du <= archR * archR ? Math.round(Math.sqrt(archR * archR - du * du)) : 0;
      const topY = 106 + rise;
      if (isSide) {
        const xA = Math.min(plane - sign * 6, plane + sign * 2);
        const xB = Math.max(plane - sign * 6, plane + sign * 2);
        g.clearBox(xA, 84, u, xB, topY, u);
      } else {
        const zA = Math.min(plane - sign * 6, plane + sign * 2);
        const zB = Math.max(plane - sign * 6, plane + sign * 2);
        g.clearBox(u, 84, zA, u, topY, zB);
      }
    }
    archRing(wf, {
      center: MID,
      spring: 106,
      radius: 20,
      thickness: 4,
      depth: 5,
      stone: pal.trim,
      joint: pal.stoneDark,
      key: pal.gold,
    });
    // Carved stone bell-chamber balustrade below the open bell arch (y = 73..84).
    wf(60, FLOOR2 + 1, -2, 100, FLOOR2 + 3, 2, pal.trim);
    wf(60, FLOOR2 + 11, -2, 100, FLOOR2 + 13, 3, pal.trim);
    for (let bu = 62; bu <= 98; bu += 5) {
      wf(bu, FLOOR2 + 4, -1, bu + 1, FLOOR2 + 10, 1, pal.stoneDark);
    }

    // Story 2 Flanking Tall Arched Watch/Acoustic Windows (2 per face = 8 glassPanes).
    carveBelfryWindow(g, face, plane, 36, 50, 82, 120, pal, rawPanes, pushPane);
    carveBelfryWindow(g, face, plane, 110, 124, 82, 120, pal, rawPanes, pushPane);

    // 2 Long Warfront Alarm Banners per face (total 8 clothParts >= 6).
    for (const [bu, col] of [[56, 0x9e292e], [104, 0xd4a135]]) {
      wf(bu - 3, 116, 2, bu + 3, 117, 9, pal.iron, 'forged_metal');
      if (isSide) {
        pushCloth(rawCloths, plane + sign * 9, 98, bu, 0.72, 2.35, col, 0.065);
      } else {
        pushCloth(rawCloths, bu, 98, plane + sign * 9, 0.72, 2.35, col, 0.065);
      }
    }

    // Story 1 Fortified Base: Front arched portal + grounded stairs, or 3 splayed embrasure watch windows.
    if (face === 'front') {
      g.clearBox(68, GRADE + 1, D_WALL - 6, 92, 56, D_WALL + 4);
      archRing(frontW, { center: MID, spring: 44, radius: 12, thickness: 4, depth: 5, stone: pal.trim, joint: pal.stoneDark, key: pal.gold });
      g.box(64, 0, D_WALL + 1, 96, GRADE, D_WALL + 11, pal.plinth);
      g.box(66, GRADE - 2, D_WALL + 1, 94, GRADE, D_WALL + 7, pal.trim);

      carveBelfryWindow(g, face, plane, 36, 50, 28, 56, pal, rawPanes, pushPane);
      carveBelfryWindow(g, face, plane, 110, 124, 28, 56, pal, rawPanes, pushPane);
    } else {
      carveBelfryWindow(g, face, plane, 36, 50, 28, 56, pal, rawPanes, pushPane);
      carveBelfryWindow(g, face, plane, 70, 90, 28, 56, pal, rawPanes, pushPane);
      carveBelfryWindow(g, face, plane, 110, 124, 28, 56, pal, rawPanes, pushPane);
    }
  }

  // 6. DOUBLE-EAVE PATINATED COPPER SPIRE ROOF + BEACON DRUM + IRON LIGHTNING-ROD FINIAL (y = 137..221).
  // Lower projecting patinated-copper eave skirt (y = 137..158).
  for (let y = PLATE + 1; y <= 158; y++) {
    const t = (y - (PLATE + 1)) / 21;
    const rad = Math.round(64 * (1 - t * 0.56));
    const inner = Math.max(20, rad - 5);
    const octOut = Math.round(rad * 1.414);
    const octIn = Math.round(inner * 1.414);
    for (let x = MID - rad; x <= MID + rad; x++) {
      const ax = Math.abs(x - MID);
      for (let z = MID - rad; z <= MID + rad; z++) {
        const az = Math.abs(z - MID);
        if (ax + az > octOut) continue;
        if (ax < inner && az < inner && ax + az < octIn) continue;
        const isRib = Math.abs(ax - az) <= 1 || ax <= 1 || az <= 1;
        const col = isRib ? pal.gold : (y % 4 === 0 ? pal.copperLight : pal.copper);
        g.set(x, y, z, col, 'forged_metal');
      }
    }
  }

  // Upper Alarm Beacon Lantern Drum (y = 159..174) with 4 glass panes (+4 = 23 glassPanes >= 16).
  const cupR = 22;
  g.box(MID - cupR, 158, MID - cupR, MID + cupR, 160, MID + cupR, pal.trim);
  g.clearBox(MID - cupR + 4, 158, MID - cupR + 4, MID + cupR - 4, 160, MID + cupR - 4);
  for (const [dx, dz] of [
    [-cupR + 1, -cupR + 1], [cupR - 1, -cupR + 1], [-cupR + 1, cupR - 1], [cupR - 1, cupR - 1],
    [0, -cupR + 1], [0, cupR - 1], [-cupR + 1, 0], [cupR - 1, 0],
  ]) {
    g.box(MID + dx - 1, 160, MID + dz - 1, MID + dx + 1, 174, MID + dz + 1, pal.iron, 'forged_metal');
  }
  pushPane(rawPanes, MID, 167, MID + cupR - 1, 2.2, 0.85, 0, 0xc2e6e0);
  pushPane(rawPanes, MID, 167, MID - cupR + 1, 2.2, 0.85, 0, 0xc2e6e0);
  pushPane(rawPanes, MID - cupR + 1, 167, MID, 2.2, 0.85, Math.PI / 2, 0xc2e6e0);
  pushPane(rawPanes, MID + cupR - 1, 167, MID, 2.2, 0.85, Math.PI / 2, 0xc2e6e0);
  g.box(MID - 3, 163, MID - 3, MID + 3, 170, MID + 3, pal.lamp, 'emissive_lamp');

  // Soaring Octagonal Patinated-Copper Spire (y = 175..210) + Forged-Iron Lightning-Rod Finial (y = 211..221).
  for (let y = 175; y <= 210; y++) {
    const t = (y - 175) / 35;
    const rad = Math.max(2, Math.round(26 * (1 - t)));
    const inner = Math.max(0, rad - 3);
    const octOut = Math.round(rad * 1.414);
    const octIn = Math.round(inner * 1.414);
    for (let x = MID - rad; x <= MID + rad; x++) {
      const ax = Math.abs(x - MID);
      for (let z = MID - rad; z <= MID + rad; z++) {
        const az = Math.abs(z - MID);
        if (ax + az > octOut) continue;
        if (inner > 0 && ax < inner && az < inner && ax + az < octIn) continue;
        const isRib = Math.abs(ax - az) <= 1;
        const col = isRib ? pal.gold : (y % 5 === 0 ? pal.copperLight : pal.copper);
        g.set(x, y, z, col, 'forged_metal');
      }
    }
  }
  g.box(MID - 2, 211, MID - 2, MID + 2, 213, MID + 2, pal.gold, 'forged_metal');
  g.box(MID, 214, MID, MID, 221, MID, pal.iron, 'forged_metal');
  g.box(MID - 3, 217, MID, MID + 3, 217, MID, pal.iron, 'forged_metal');
  g.box(MID, 217, MID - 3, MID, 217, MID + 3, pal.iron, 'forged_metal');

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
    lightningRodHeightMeters: (221 - GRADE) * VS,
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

  // Shift generated vertex buffers and bounds by -GRADE/16 (-0.875m) so grade sits at y = 0.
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.9063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.0063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.9063},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.8597,"y":0,"z":0.1266},"yaw":3.1416},"contactLocal":{"position":{"x":-0.8597,"y":0,"z":-0.6234},"yaw":3.1416},"exitLocal":{"position":{"x":-0.8597,"y":0,"z":0.1266},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.8597,"y":0,"z":1.1241},"yaw":3.1416},"contactLocal":{"position":{"x":0.8597,"y":0,"z":0.3741},"yaw":3.1416},"exitLocal":{"position":{"x":0.8597,"y":0,"z":1.1241},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.6141,"y":0.85,"z":0.0766},"yaw":3.1416},"contactLocal":{"position":{"x":0.6141,"y":0.85,"z":-0.6234},"yaw":3.1416},"exitLocal":{"position":{"x":0.6141,"y":0.85,"z":0.0766},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.0063]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.8597,0,-0.6234],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.8597,0,0.3741]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.6141,0.85,-0.6234]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.9876,14.675,9.1126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.7423,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.4934,0,0],"yaw":0,"sizeM":[0.93,3.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.7423,0,0],"yaw":0,"sizeM":[0.93,3.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.4934,"z":0,"hx":1.6179,"hz":3.1588,"floorY":0,"ceiling":3.6},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.6579,"z":0,"hx":1.4534,"hz":3.1588,"floorY":0,"ceiling":3.6},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-1.4934,"z":0,"hx":1.6179,"hz":3.1588,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":1.6579,"z":0,"hx":1.4534,"hz":3.1588,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.6845,0,0],[0.9312,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-0.6845,3.75,0],[0.9312,3.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.4934,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.6579,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-1.4934,3.75,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[1.6579,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.7423,"z":0,"hx":1.3689,"hz":3.1588,"floorY":0,"ceiling":3.6},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.409,"z":0,"hx":1.7024,"hz":3.1588,"floorY":0,"ceiling":3.6},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-1.7423,"z":0,"hx":1.3689,"hz":3.1588,"floorY":3.75,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":1.409,"z":0,"hx":1.7024,"hz":3.1588,"floorY":3.75,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.0578,0,0],[0.5578,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-1.0578,3.75,0],[0.5578,3.75,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.7423,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.409,0,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-1.7423,3.75,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[1.409,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
