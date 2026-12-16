/**
 * @file src/content/packs/buildings_civic/la04_copper_eave_municipal_bulletin_kiosk.js
 * Session 4 LA04 Batch B - c5_civ_copper_eave_municipal_bulletin_kiosk (铜瓦飞檐市政布告阅报亭配街灯长凳).
 * Independent V3 Mastercraft module at 1/16m lattice, GRADE = 14 (minY = -0.875m),
 * walk-in municipal shelter with deep recessed weatherproof glass bulletin & newspaper cases,
 * twin outdoor stone-and-timber reading benches, twin wrought-iron streetlamps,
 * flying-eave double-tier copper spire roof with glass cupola, gilt civic finial, and 4 banners.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_copper_eave_municipal_bulletin_kiosk';

const VS = 1 / 16;
const W = 144;
const H = 160;
const D = 144;

const A = 24;
const B = 120;
const C = 24;
const D_WALL = 120;
const MID = 72;
const GRADE = 14;
const PLATE = 76;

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
  shortName: 'copper_eave_municipal_bulletin_kiosk',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: -(GRADE * VS),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.875]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 2 * VS,
    z: (D_WALL - MID) * VS,
    widthMeters: 24 * VS,
    heightMeters: 42 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'municipal_reading_shelter_hall',
      name: '市政布告阅报避雨亭内厅',
      story: 1,
      floorY: 2 * VS,
      ceilingY: (PLATE - GRADE) * VS,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - MID) * VS,
        maxZ: (D_WALL - 5 - MID) * VS,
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

function carveBulletinCase(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // Clear full wall thickness for see-through weatherproof reading showcase.
  if (isSide) {
    const xA = Math.min(plane - sign * 5, plane + sign * 2);
    const xB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(xA, v0, u0, xB, v1, u1);
  } else {
    const zA = Math.min(plane - sign * 5, plane + sign * 2);
    const zB = Math.max(plane - sign * 5, plane + sign * 2);
    g.clearBox(u0, v0, zA, u1, v1, zB);
  }

  // Deep molded reading sill & corbel brackets below showcase.
  wf(u0 - 2, v0 - 3, -1, u1 + 2, v0 - 1, 5, pal.trim);
  wf(u0 - 1, v0 - 6, 0, u0 + 1, v0 - 4, 4, pal.stoneDark);
  wf(u1 - 1, v0 - 6, 0, u1 + 1, v0 - 4, 4, pal.stoneDark);

  // Projecting oak newspaper frame & copper rain-hood drip cap.
  wf(u0 - 2, v0, -1, u0 - 1, v1 + 1, 3, pal.timber);
  wf(u1 + 1, v0, -1, u1 + 2, v1 + 1, 3, pal.timber);
  wf(u0 - 2, v1 + 1, -1, u1 + 2, v1 + 3, 5, pal.copper, 'forged_metal');
  wf(u0 - 1, v1 + 4, 0, u1 + 1, v1 + 4, 4, pal.gold, 'forged_metal');

  // Recessed interior oak muntin bars & lower parchment notice strip (leaving upper glass see-through).
  const uMid = Math.round((u0 + u1) / 2);
  wf(uMid, v0, -2, uMid, v1, -1, pal.timber);
  wf(u0, v0 + 12, -2, u1, v0 + 12, -1, pal.timber);
  // Lower posted parchment bulletin notices with crimson wax seal accents.
  wf(u0 + 2, v0 + 2, -3, uMid - 2, v0 + 10, -3, pal.parchment);
  wf(uMid + 2, v0 + 2, -3, u1 - 2, v0 + 10, -3, pal.parchment);
  wf(u0 + 4, v0 + 9, -2, u0 + 5, v0 + 9, -2, pal.sealRed);
  wf(uMid + 4, v0 + 9, -2, uMid + 5, v0 + 9, -2, pal.sealRed);

  // Register true transparent weatherproof glass pane.
  const uCenter = (u0 + u1) / 2;
  const vCenter = (v0 + v1) / 2;
  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (v1 - v0 + 1) * VS;
  const depthPlane = plane - sign * 1;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa8d0de);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa8d0de);
  }
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 1, u + 1, v + 4, d + 1, pal.iron, 'forged_metal');
  wf(u, v + 2, d, u, v + 4, d, pal.gold, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.copper, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'forged_metal');
}

function buildStreetlamp(g, lx, lz, pal) {
  // Grounded octagonal cast-iron pedestal base down to gy = 0.
  g.box(lx - 3, 0, lz - 3, lx + 3, GRADE + 4, lz + 3, pal.plinth);
  g.box(lx - 2, GRADE + 5, lz - 2, lx + 2, GRADE + 10, lz + 2, pal.iron, 'forged_metal');
  // Fluted iron lamp post.
  g.box(lx - 1, GRADE + 11, lz - 1, lx + 1, 64, lz + 1, pal.iron, 'forged_metal');
  g.box(lx - 2, 42, lz - 2, lx + 2, 44, lz + 2, pal.gold, 'forged_metal');
  // Lantern head with glowing warm lamp core & copper spire cap.
  g.box(lx - 3, 64, lz - 3, lx + 3, 65, lz + 3, pal.iron, 'forged_metal');
  g.box(lx - 2, 66, lz - 2, lx + 2, 71, lz + 2, pal.lamp, 'emissive_lamp');
  for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    g.box(lx + dx, 66, lz + dz, lx + dx, 71, lz + dz, pal.iron, 'forged_metal');
  }
  g.box(lx - 3, 72, lz - 3, lx + 3, 73, lz + 3, pal.copper, 'forged_metal');
  g.box(lx - 1, 74, lz - 1, lx + 1, 77, lz + 1, pal.gold, 'forged_metal');
}

function buildReadingBench(g, side, pal) {
  const isLeft = side === 'left';
  const bx0 = isLeft ? 13 : 123;
  const bx1 = isLeft ? 21 : 131;
  const z0 = 56;
  const z1 = 88;
  // Grounded stone bench plinth legs down to gy = 0.
  for (const lz of [z0 + 2, MID, z1 - 2]) {
    g.box(bx0, 0, lz - 2, bx1, GRADE + 6, lz + 2, pal.stoneDark);
  }
  // Slatted oak seat (y = 21..22).
  g.box(bx0, GRADE + 7, z0, bx1, GRADE + 8, z1, pal.timber);
  // Slatted oak backrest facing outward from kiosk wall.
  const backX0 = isLeft ? bx1 - 1 : bx0;
  const backX1 = isLeft ? bx1 : bx0 + 1;
  g.box(backX0, GRADE + 9, z0, backX1, GRADE + 16, z1, pal.timber);
  g.box(backX0, GRADE + 17, z0 - 1, backX1, GRADE + 17, z1 + 1, pal.gold, 'forged_metal');
  // Wrought-iron armrests at both ends.
  for (const az of [z0, z1]) {
    g.box(bx0, GRADE + 9, az, bx1, GRADE + 12, az, pal.iron, 'forged_metal');
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x6f6b64,
    stone: paint('ashlar', 0xd1c3aa),
    stoneDark: paint('ashlar', 0xa1947e),
    trim: 0xede1c9,
    plaster: paint('plaster', 0xe6dac2),
    floorLight: 0xd4c8b2,
    floorDark: 0xa69b88,
    timber: 0x663f26,
    copper: 0x3b786a,
    copperLight: 0x529484,
    iron: 0x2a2d33,
    gold: 0xd9aa42,
    parchment: 0xf2e8cf,
    sealRed: 0xa82e36,
    lamp: 0xffd782,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotY = 0, tint = 0xa8d0de) => {
    list.push({ gx, gy, gz, size: [w, h], rotY, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [w, h], tint, pin: 'top', amplitude });
  };

  // 1. Solid grounded stone plaza apron & stepped kiosk terrace (gy = 0 .. GRADE + 2).
  g.box(12, 0, 12, 132, GRADE, 132, pal.plinth);
  g.box(19, GRADE + 1, 19, 125, GRADE + 2, 125, pal.stoneDark);
  // Checker stone kiosk floor at y = 16.
  for (let x = A + 4; x <= B - 4; x += 8) {
    for (let z = C + 4; z <= D_WALL - 4; z += 8) {
      const col = (((x - A) / 8 + (z - C) / 8) & 1) === 0 ? pal.floorLight : pal.floorDark;
      g.box(x, GRADE + 2, z, Math.min(B - 4, x + 7), GRADE + 2, Math.min(D_WALL - 4, z + 7), col);
    }
  }

  // 2. Kiosk masonry walls (5-voxel thick, hollow walk-in interior y = 17..74).
  g.box(A, GRADE + 2, C, B, PLATE, D_WALL, pal.plaster);
  g.clearBox(A + 5, GRADE + 3, C + 5, B - 5, PLATE - 2, D_WALL - 5);
  // Lower rusticated stone wainscot.
  for (const [x0, z0, x1, z1] of [
    [A, D_WALL - 1, B, D_WALL],
    [A, C, B, C + 1],
    [A, C, A + 1, D_WALL],
    [B - 1, C, B, D_WALL],
  ]) {
    g.box(x0, GRADE + 3, z0, x1, 34, z1, pal.stone);
  }

  // 3. Four-face stepped stone piers, timber corbel brackets, eaves cornice & lanterns.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const wf of [frontW, rearW, leftW, rightW]) {
    for (const pu of [28, 56, 88, 116]) {
      steppedPier(wf, { center: pu, base: GRADE + 3, spring: 68, half: 3, stone: pal.stone, trim: pal.trim });
      // Stepped timber corbel eaves brackets (牛腿木撑) supporting flying copper eaves.
      for (let i = 0; i < 6; i++) {
        wf(pu - 1, 66 + i, 1, pu + 1, 67 + i, 3 + i, pal.timber);
      }
      buildLantern(wf, pu, 60, 5, pal);
    }
    // Molded eaves frieze & overhanging cornice.
    wf(A - 2, 71, 0, B + 2, 73, 3, pal.stoneDark);
    wf(A - 3, 74, 0, B + 3, 76, 6, pal.trim);
  }

  // 4. FRONT (d = 120) & REAR (c = 24): unobstructed arched walk-in portals + flanking glass bulletin cases.
  for (const [face, plane, wf, isFront] of [
    ['front', D_WALL, frontW, true],
    ['rear', C, rearW, false],
  ]) {
    const zClear0 = isFront ? D_WALL - 6 : C - 4;
    const zClear1 = isFront ? D_WALL + 4 : C + 6;
    g.clearBox(61, GRADE + 3, zClear0, 83, 58, zClear1);
    archRing(wf, { center: MID, spring: 48, radius: 11, thickness: 4, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.gold });
    // Flanking weatherproof glass municipal bulletin cases (2 per face = 4).
    carveBulletinCase(g, face, plane, 33, 51, 25, 58, pal, rawPanes, pushPane);
    carveBulletinCase(g, face, plane, 93, 111, 25, 58, pal, rawPanes, pushPane);
  }

  // 5. LEFT (a = 24) & RIGHT (b = 120): 3 deep recessed glass bulletin & newspaper cases per side (6 total).
  for (const [face, plane] of [['left', A], ['right', B]]) {
    carveBulletinCase(g, face, plane, 33, 51, 25, 58, pal, rawPanes, pushPane);
    carveBulletinCase(g, face, plane, 61, 83, 25, 58, pal, rawPanes, pushPane);
    carveBulletinCase(g, face, plane, 93, 111, 25, 58, pal, rawPanes, pushPane);
  }

  // 6. Outdoor Reading Benches (Left & Right) + Twin Wrought-Iron Streetlamps (Front-Left & Front-Right).
  buildReadingBench(g, 'left', pal);
  buildReadingBench(g, 'right', pal);
  buildStreetlamp(g, 17, 127, pal);
  buildStreetlamp(g, 127, 127, pal);

  // 7. 4 Flowing Municipal Banners (clothParts = 4) mounted on forged-gold arms at the 4 faces.
  frontW(51, 66, 2, 61, 67, 8, pal.gold, 'forged_metal');
  pushCloth(rawCloths, 56, 54, D_WALL + 8, 0.62, 1.55, 0x244c7a, 0.06);
  rearW(83, 66, 2, 93, 67, 8, pal.gold, 'forged_metal');
  pushCloth(rawCloths, 88, 54, C - 8, 0.62, 1.55, 0x244c7a, 0.06);
  leftW(51, 66, 2, 61, 67, 8, pal.gold, 'forged_metal');
  pushCloth(rawCloths, A - 8, 54, 56, 0.62, 1.55, 0x9b2e3b, 0.06);
  rightW(83, 66, 2, 93, 67, 8, pal.gold, 'forged_metal');
  pushCloth(rawCloths, B + 8, 54, 88, 0.62, 1.55, 0x9b2e3b, 0.06);

  // 8. Sweeping Flying-Eave Double-Tier Copper-Tile Roof (y = 77..110) with upturned corners (飞檐翘角).
  for (let y = 77; y <= 110; y++) {
    const t = (y - 77) / 33;
    const kick = Math.pow(1 - t, 3) * 8;
    const half = Math.max(18, Math.round(52 - t * 34 + kick));
    const inner = Math.max(14, half - 4);
    for (let x = MID - half; x <= MID + half; x++) {
      const ax = Math.abs(x - MID);
      for (let z = MID - half; z <= MID + half; z++) {
        const az = Math.abs(z - MID);
        if (ax < inner && az < inner) continue;
        // Upturned flying eave lift at the 4 corners.
        const cornerLift = t < 0.25 && ax > half - 10 && az > half - 10
          ? Math.round(((ax + az - (half - 10) * 2) / 20) * 4)
          : 0;
        const isHip = Math.abs(ax - az) <= 1;
        const col = isHip ? pal.gold : (y % 5 === 0 ? pal.copperLight : pal.copper);
        g.set(x, Math.min(H - 1, y + cornerLift), z, col, 'forged_metal');
      }
    }
  }

  // 9. Four-Sided True Glass Clerestory Lantern Cupola (y = 111..130, 4 glassPanes -> 14 total >= 12).
  const cHalf = 17;
  g.box(MID - cHalf - 1, 110, MID - cHalf - 1, MID + cHalf + 1, 112, MID + cHalf + 1, pal.trim);
  g.clearBox(MID - cHalf + 2, 110, MID - cHalf + 2, MID + cHalf - 2, 112, MID + cHalf - 2);
  g.box(MID - cHalf - 1, 128, MID - cHalf - 1, MID + cHalf + 1, 130, MID + cHalf + 1, pal.trim);
  g.clearBox(MID - cHalf + 2, 128, MID - cHalf + 2, MID + cHalf - 2, 130, MID + cHalf - 2);
  // Corner and center cupola mullions.
  for (const [cx, cz] of [
    [MID - cHalf, MID - cHalf], [MID + cHalf, MID - cHalf],
    [MID - cHalf, MID + cHalf], [MID + cHalf, MID + cHalf],
    [MID, MID - cHalf], [MID, MID + cHalf],
    [MID - cHalf, MID], [MID + cHalf, MID],
  ]) {
    g.box(cx - 1, 112, cz - 1, cx + 1, 128, cz + 1, pal.iron, 'forged_metal');
  }
  // 4 true clerestory glass panes on N/S/W/E cupola faces.
  pushPane(rawPanes, MID, 120, MID + cHalf, 31 * VS, 16 * VS, 0, 0xb2d8e6);
  pushPane(rawPanes, MID, 120, MID - cHalf, 31 * VS, 16 * VS, 0, 0xb2d8e6);
  pushPane(rawPanes, MID - cHalf, 120, MID, 31 * VS, 16 * VS, Math.PI / 2, 0xb2d8e6);
  pushPane(rawPanes, MID + cHalf, 120, MID, 31 * VS, 16 * VS, Math.PI / 2, 0xb2d8e6);
  // Warm interior cupola beacon lamp.
  g.box(MID - 2, 118, MID - 2, MID + 2, 122, MID + 2, pal.lamp, 'emissive_lamp');

  // 10. Upper Copper Spire Roof & Gilt Municipal Crest Finial (y = 131..156).
  for (let y = 131; y <= 148; y++) {
    const t = (y - 131) / 17;
    const half = Math.max(1, Math.round(21 * (1 - t)));
    const inner = Math.max(0, half - 3);
    for (let x = MID - half; x <= MID + half; x++) {
      for (let z = MID - half; z <= MID + half; z++) {
        if (Math.abs(x - MID) < inner && Math.abs(z - MID) < inner) continue;
        const isHip = Math.abs(Math.abs(x - MID) - Math.abs(z - MID)) <= 1;
        g.set(x, y, z, isHip ? pal.gold : pal.copper, 'forged_metal');
      }
    }
  }
  // Crowning gilt municipal emblem finial.
  g.box(MID - 2, 149, MID - 2, MID + 2, 152, MID + 2, pal.gold, 'forged_metal');
  g.box(MID - 1, 153, MID - 1, MID + 1, 157, MID + 1, pal.gold, 'forged_metal');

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
    stories: 1,
    plan: facadePlan,
    glassPaneCount: glassPanes.length,
    clothPartCount: clothParts.length,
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
