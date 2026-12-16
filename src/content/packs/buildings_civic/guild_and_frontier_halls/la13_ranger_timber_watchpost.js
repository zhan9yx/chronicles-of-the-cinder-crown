/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la13_ranger_timber_watchpost.js
 * Session 4 LA13 Batch B - c6_guild_ranger_timber_watchpost (猎人哨楼, 真实 2 层).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * battered rough-stone watchtower plinth and corner timber struts grounded to gy = 0,
 * thick stone 1F bastion walls with splayed embrasure windows and front antler-and-bow wood
 * relief emblem, 2F four-way projecting timber lookout gallery with diagonal knee braces and
 * shield-board parapet, West flank hollow-flue stone heating chimney (zero static flames or smoke),
 * double-eave steep timber-shingle spire roof with signal beacon cupola, 26 real glass panes,
 * 8 Forest Ranger pennants, warm signal lanterns, and 2 walkable interior stories.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_ranger_timber_watchpost';

const VS = 1 / 16;
const W = 168;
const H = 208;
const D = 168;

const A = 24;
const B = 144;
const C = 24;
const D_WALL = 144;
const MID = 84;
const GRADE = 14;
const FLOOR2 = 70;
const PLATE = 124;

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
  shortName: 'ranger_timber_watchpost',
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
    heightMeters: 40 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_ranger_supply_duty_room',
      name: '一层游侠补给与狩猎战利品值班室',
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
      id: 'second_panoramic_watch_chamber_map_room',
      name: '二层四面观景瞭望哨室与地图桌',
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

function carveWatchWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane, isTimber = false) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);

  if (isSide) {
    const xA = Math.min(plane - sign * 6, plane + sign * 2);
    const xB = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 6, plane + sign * 2);
    const zB = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // Deep-recessed stone/timber embrasure frame, heavy lintel & sill.
  wf(u0 - 3, v0 - 3, -1, u1 + 3, v0 - 1, 4, isTimber ? pal.timber : pal.trim);
  wf(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 4, pal.timber);
  wf(u0 - 2, v0, -1, u0 - 1, v1, 3, isTimber ? pal.timber : pal.stoneDark);
  wf(u1 + 1, v0, -1, u1 + 2, v1, 3, isTimber ? pal.timber : pal.stoneDark);

  // Timber cross-grid lookout mullions.
  const vMid = Math.round((v0 + v1) / 2);
  wf(uMid, v0, -2, uMid, v1, -1, pal.timber);
  wf(u0, vMid, -2, u1, vMid, -1, pal.timber);

  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (v1 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, (v0 + v1) / 2, uMid, spanW, spanH, Math.PI / 2, 0xb8d4cc);
  } else {
    pushPane(panes, uMid, (v0 + v1) / 2, depthPlane, spanW, spanH, 0, 0xb8d4cc);
  }
}

function buildSignalLantern(wf, u, v, dOut, pal) {
  wf(u, v + 3, 1, u, v + 4, dOut, pal.iron, 'forged_metal');
  wf(u - 1, v + 1, dOut - 1, u + 1, v + 2, dOut + 1, pal.iron, 'forged_metal');
  wf(u - 1, v - 2, dOut - 1, u + 1, v, dOut + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v - 3, dOut - 1, u + 1, v - 3, dOut + 1, pal.iron, 'forged_metal');
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x62605b,
    stone: paint('ashlar', 0x99958c),
    stoneDark: paint('ashlar', 0x737069),
    trim: 0xc9c2b4,
    plaster: paint('plaster', 0xd6cbb8),
    soot: 0x262424,
    floorStone: 0x8f8a80,
    floorAlt: 0x757068,
    timber: 0x4f3521,
    timberLight: 0x7d5738,
    plank: 0x735034,
    shingle: 0x3b4d3e,
    shingleAlt: 0x2c3b2f,
    pineGreen: 0x2e5e3e,
    antler: 0xded3be,
    mapParchment: 0xe6d6b5,
    iron: 0x2a2d33,
    bronze: 0x8c6d3b,
    gold: 0xd4a948,
    lamp: 0xffd97d,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (arr, gx, gy, gz, wM, hM, rotY, tint) => {
    arr.push({ gx, gy, gz, size: [wM, hM], rotY, tint });
  };
  const pushCloth = (arr, gx, gy, gz, wM, hM, tint, amp = 0.06) => {
    arr.push({ gx, gy, gz, size: [wM, hM], tint, pin: 'top', amplitude: amp });
  };

  // 1. BATTERED ROUGH-STONE WATCHTOWER PLINTH GROUNDED 100% TO gy = 0.
  // Stepped sloped batter from gy = 0 (outset 6) up to y = 24 (outset 1).
  g.box(A - 6, 0, C - 6, B + 6, GRADE - 2, D_WALL + 6, pal.plinth);
  g.box(A - 4, GRADE - 1, C - 4, B + 4, GRADE + 4, D_WALL + 4, pal.stoneDark);
  g.box(A - 2, GRADE + 5, C - 2, B + 2, GRADE + 9, D_WALL + 2, pal.stone);

  // 4 Heavy Corner Timber Strut Piers with grounded stone footings (gy = 0 .. FLOOR2).
  for (const [cx, cz] of [[A - 4, C - 4], [B + 4, C - 4], [A - 4, D_WALL + 4], [B + 4, D_WALL + 4]]) {
    g.box(cx - 3, 0, cz - 3, cx + 3, GRADE + 6, cz + 3, pal.plinth);
    g.box(cx - 2, GRADE + 7, cz - 2, cx + 2, FLOOR2 - 1, cz + 2, pal.timber);
  }

  // 2. MAIN 2-STORY WATCHPOST SHELL: Thick Stone 1F Bastion + Timber-Framed 2F Lookout Chamber.
  g.box(A, GRADE + 1, C, B, FLOOR2, D_WALL, pal.stone);
  g.box(A, FLOOR2 + 1, C, B, PLATE, D_WALL, pal.plaster);
  g.clearBox(A + 6, GRADE + 1, C + 6, B - 6, PLATE - 2, D_WALL - 6);

  // 3. WEST FLANK HOLLOW-FLUE STONE HEATING CHIMNEY (x = 14..26, z = 74..94, y = 0..188, ZERO FAKE FIRE).
  g.box(14, 0, 74, 26, FLOOR2 + 10, 94, pal.stoneDark);
  for (let y = FLOOR2 + 11; y <= 188; y++) {
    const t = Math.min(1, (y - (FLOOR2 + 11)) / 50);
    const rx = Math.max(5, Math.round(6 - t * 1));
    const rz = Math.max(6, Math.round(10 - t * 4));
    g.box(20 - rx, y, MID - rz, 20 + rx, y, MID + rz, y % 7 === 0 ? pal.stone : pal.stoneDark);
    if (y === 126 || y === 160 || y === 185) {
      g.box(20 - rx - 1, y, MID - rz - 1, 20 + rx + 1, y + 1, MID + rz + 1, pal.trim);
    }
  }
  // Interior 1F hearth firebox cavity & continuous hollow chimney flue straight out the crown!
  g.clearBox(22, GRADE + 2, 78, 32, GRADE + 16, 90);
  g.box(22, GRADE + 1, 78, 30, GRADE + 1, 90, pal.soot);
  g.clearBox(18, GRADE + 12, 81, 22, 190, 87);

  // 4. WALKABLE INTERIOR STORY 1: Ranger Supply & Hunting Trophy Duty Room.
  for (let x = A + 6; x <= B - 6; x += 6) {
    for (let z = C + 6; z <= D_WALL - 6; z += 6) {
      const col = ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) ? pal.floorStone : pal.floorAlt;
      g.box(x, GRADE, z, Math.min(B - 6, x + 5), GRADE, Math.min(D_WALL - 6, z + 5), col);
    }
  }
  // 4 interior heavy oak posts grounded to gy = 0.
  for (const [cx, cz] of [[54, 54], [114, 54], [54, 114], [114, 114]]) {
    g.box(cx - 2, 0, cz - 2, cx + 2, GRADE + 3, cz + 2, pal.plinth);
    g.box(cx - 2, GRADE + 4, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.timber);
  }
  // East Wall: Ranger Bow/Quiver Supply Rack & Hunting Trophy Shield Mounts.
  g.box(B - 10, GRADE + 1, 66, B - 7, GRADE + 14, 102, pal.timber);
  g.box(B - 8, GRADE + 18, 76, B - 7, GRADE + 28, 92, pal.timberLight);
  g.box(B - 9, GRADE + 22, 80, B - 8, GRADE + 26, 88, pal.antler);

  // 5. WALKABLE INTERIOR STORY 2: Four-Way Panoramic Lookout Watch Chamber & Tactical Map Table.
  g.box(A + 6, FLOOR2 - 2, C + 6, B - 6, FLOOR2, D_WALL - 6, pal.plank);
  // Wide unobstructed frontier oak staircase along North-East interior bay (x = 96..132, z = 32..44).
  g.clearBox(96, FLOOR2 - 2, 31, 134, FLOOR2, 45);
  for (let s = 0; s < 28; s++) {
    const sx = 98 + Math.floor(s * 1.2);
    const sy = GRADE + 1 + s * 2;
    g.box(sx, sy, 32, sx + 2, sy + 1, 44, pal.timber);
    if (s % 3 === 0) {
      g.box(sx, sy + 2, 44, sx, sy + 10, 44, pal.timberLight);
    }
  }
  // Central Carved-Oak Frontier Tactical Map Table (x = 70..98, z = 72..96).
  g.box(70, FLOOR2 + 1, 72, 98, FLOOR2 + 12, 96, pal.timber);
  g.box(72, FLOOR2 + 13, 74, 96, FLOOR2 + 13, 94, pal.mapParchment);
  g.box(82, FLOOR2 + 14, 82, 86, FLOOR2 + 14, 86, pal.bronze, 'forged_metal');

  // 6. FOUR-FACE HIGH-RELIEF BASTION, 2F PROJECTING TIMBER LOOKOUT GALLERY, SHIELD PARAPET & BANNERS.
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

    // 4 stepped stone/timber piers per face.
    for (const pu of [30, 62, 106, 138]) {
      steppedPier(wf, { center: pu, base: GRADE + 1, spring: FLOOR2 - 3, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pu, base: FLOOR2 + 1, spring: PLATE - 3, half: 3, stone: pal.timber, trim: pal.timberLight });
      // Heavy diagonal timber knee-brace struts supporting the 2F projecting lookout gallery!
      for (let d = 1; d <= 8; d++) {
        wf(pu - 1, FLOOR2 - 12 + d, d, pu + 1, FLOOR2 - 9 + d, d + 1, pal.timber);
      }
      buildSignalLantern(wf, pu, 114, 10, pal);
    }

    // Story 2 Projecting Timber Lookout Gallery Deck (outset 1..9) + Shield-Board Parapet (盾板女墙)!
    wf(22, FLOOR2 - 2, 1, 146, FLOOR2 + 1, 9, pal.timber);
    wf(22, FLOOR2 + 2, 8, 146, FLOOR2 + 12, 9, pal.timberLight);
    // Crenellated shield-board parapet cutouts & carved pine-green ranger shield medallions.
    for (let bu = 26; bu <= 142; bu += 14) {
      wf(bu, FLOOR2 + 13, 8, bu + 8, FLOOR2 + 16, 9, pal.timber);
      wf(bu + 2, FLOOR2 + 5, 9, bu + 6, FLOOR2 + 11, 10, pal.pineGreen);
      wf(bu + 3, FLOOR2 + 7, 10, bu + 5, FLOOR2 + 9, 10, pal.gold, 'forged_metal');
    }
    // Corner gallery timber posts supporting the overhanging lower roof eave.
    for (const pu of [26, 62, 106, 142]) {
      wf(pu - 1, FLOOR2 + 2, 7, pu + 1, PLATE, 9, pal.timber);
    }

    // 2 Forest Ranger Guild Pennants per face (total 8 clothParts >= 6).
    for (const [bu, col] of [[62, 0x2e5e3e], [106, 0xb87a2e]]) {
      wf(bu - 3, 104, 8, bu + 3, 105, 11, pal.iron, 'forged_metal');
      if (isSide) {
        pushCloth(rawCloths, plane + sign * 11, 92, bu, 0.72, 1.75, col, 0.06);
      } else {
        pushCloth(rawCloths, bu, 92, plane + sign * 11, 0.72, 1.75, col, 0.06);
      }
    }

    // Story 2 Panoramic Timber-Mullioned Lookout Windows (3 per face = 12 glassPanes).
    for (const [u0, u1] of [[36, 56], [70, 98], [112, 132]]) {
      carveWatchWindow(g, face, plane, u0, u1, 84, 114, pal, rawPanes, pushPane, true);
    }

    // Story 1 Deep Bastion Embrasure Watch Windows (skip center on Front for door, skip center on Left for chimney).
    if (face === 'front') {
      // Front Ranger Stone-Arched Main Entrance + Grounded Stone Approach Steps.
      g.clearBox(72, GRADE + 1, D_WALL - 6, 96, 54, D_WALL + 5);
      archRing(frontW, { center: MID, spring: 42, radius: 12, thickness: 4, depth: 5, stone: pal.stoneDark, joint: pal.trim, key: pal.gold });
      g.box(68, 0, D_WALL + 1, 100, GRADE, D_WALL + 11, pal.plinth);
      g.box(70, GRADE - 2, D_WALL + 1, 98, GRADE, D_WALL + 7, pal.trim);

      // Carved Antler & Crossed Bow-and-Arrow Wood Relief Emblem directly above the front doorway!
      frontW(MID - 10, 56, 2, MID + 10, 66, 4, pal.timber);
      frontW(MID - 8, 58, 4, MID + 8, 64, 5, pal.pineGreen);
      // Carved pale bone antlers branching outward + golden arrow shaft.
      frontW(MID - 1, 58, 5, MID + 1, 61, 6, pal.antler);
      frontW(MID - 6, 61, 5, MID - 2, 62, 6, pal.antler);
      frontW(MID + 2, 61, 5, MID + 6, 62, 6, pal.antler);
      frontW(MID - 7, 62, 5, MID - 5, 65, 6, pal.antler);
      frontW(MID + 5, 62, 5, MID + 7, 65, 6, pal.antler);
      frontW(MID - 6, 59, 5, MID + 6, 59, 6, pal.gold, 'forged_metal');

      carveWatchWindow(g, face, plane, 38, 54, 28, 54, pal, rawPanes, pushPane, false);
      carveWatchWindow(g, face, plane, 114, 130, 28, 54, pal, rawPanes, pushPane, false);
    } else if (face === 'left') {
      // Left flanks flanking the West stone heating chimney.
      carveWatchWindow(g, face, plane, 38, 54, 28, 54, pal, rawPanes, pushPane, false);
      carveWatchWindow(g, face, plane, 114, 130, 28, 54, pal, rawPanes, pushPane, false);
    } else {
      // Rear & Right: 3 deep embrasure bastion windows on Story 1.
      carveWatchWindow(g, face, plane, 38, 54, 28, 54, pal, rawPanes, pushPane, false);
      carveWatchWindow(g, face, plane, 74, 94, 28, 54, pal, rawPanes, pushPane, false);
      carveWatchWindow(g, face, plane, 114, 130, 28, 54, pal, rawPanes, pushPane, false);
    }
  }

  // 7. DOUBLE-EAVE STEEP TIMBER-SHINGLE WATCHTOWER ROOF & SIGNAL BEACON CUPOLA (y = 125..205).
  // Lower projecting timber-shingle eave skirt overhanging the 4-way gallery (y = 125..150).
  for (let y = PLATE + 1; y <= 150; y++) {
    const t = (y - (PLATE + 1)) / 25;
    const rad = Math.round(74 * (1 - t * 0.62));
    const col = (y % 4 === 0) ? pal.shingleAlt : pal.shingle;
    g.box(MID - rad, y, MID - rad, MID + rad, y, MID + rad, col);
    if (rad > 10) {
      g.clearBox(MID - rad + 4, y, MID - rad + 4, MID + rad - 4, y, MID + rad - 4);
    }
  }

  // Lookout Signal Lantern Cupola (y = 151..169) with 4 skylight watch panes (+4 = 26 glassPanes >= 16).
  const cupR = 24;
  g.box(MID - cupR, 150, MID - cupR, MID + cupR, 152, MID + cupR, pal.timber);
  g.clearBox(MID - cupR + 4, 150, MID - cupR + 4, MID + cupR - 4, 152, MID + cupR - 4);
  for (const [dx, dz] of [
    [-cupR + 1, -cupR + 1], [cupR - 1, -cupR + 1], [-cupR + 1, cupR - 1], [cupR - 1, cupR - 1],
    [0, -cupR + 1], [0, cupR - 1], [-cupR + 1, 0], [cupR - 1, 0],
  ]) {
    g.box(MID + dx - 1, 152, MID + dz - 1, MID + dx + 1, 169, MID + dz + 1, pal.timber);
  }
  pushPane(rawPanes, MID, 160, MID + cupR - 1, 2.4, 1.0, 0, 0xc8e4dc);
  pushPane(rawPanes, MID, 160, MID - cupR + 1, 2.4, 1.0, 0, 0xc8e4dc);
  pushPane(rawPanes, MID - cupR + 1, 160, MID, 2.4, 1.0, Math.PI / 2, 0xc8e4dc);
  pushPane(rawPanes, MID + cupR - 1, 160, MID, 2.4, 1.0, Math.PI / 2, 0xc8e4dc);
  // Central warm signal beacon lantern inside cupola (emissive_lamp, zero fake fire).
  g.box(MID - 3, 156, MID - 3, MID + 3, 163, MID + 3, pal.lamp, 'emissive_lamp');
  g.box(MID - 4, 154, MID - 4, MID + 4, 155, MID + 4, pal.iron, 'forged_metal');

  // Steep Pointed Upper Timber-Shingle Watchtower Spire Roof (y = 169..198) + Iron Arrow Weathervane.
  for (let y = 169; y <= 197; y++) {
    const t = (y - 169) / 28;
    const rad = Math.max(2, Math.round(30 * (1 - t)));
    const col = (y % 4 === 0) ? pal.shingleAlt : pal.shingle;
    g.box(MID - rad, y, MID - rad, MID + rad, y, MID + rad, col);
    if (rad > 5 && y < 194) {
      g.clearBox(MID - rad + 3, y, MID - rad + 3, MID + rad - 3, y, MID + rad - 3);
    }
  }
  g.box(MID - 1, 198, MID - 1, MID + 1, 205, MID + 1, pal.iron, 'forged_metal');
  g.box(MID - 7, 202, MID, MID + 7, 203, MID, pal.gold, 'forged_metal');

  // Re-clear West chimney flue through lower roof skirt so flue stays 100% open to sky!
  g.clearBox(18, GRADE + 12, 81, 22, 190, 87);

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
    hollowChimneyFlue: { id: 'west_heating_chimney', topY: (188 - GRADE) * VS, hollow: true },
    spireHeightMeters: (205 - GRADE) * VS,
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
