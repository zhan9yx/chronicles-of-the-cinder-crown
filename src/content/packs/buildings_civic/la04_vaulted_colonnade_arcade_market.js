/**
 * @file src/content/packs/buildings_civic/la04_vaulted_colonnade_arcade_market.js
 * Session 4 LA04 Batch B - c5_civ_vaulted_colonnade_arcade_market (石拱连廊条纹彩棚有顶市集坊, 真实 2 层).
 * Independent V3 Mastercraft module at 5/64m lattice (0.078125m), GRADE = 14 (minY = -1.09375m),
 * 5-bay front/rear and 3-bay side vaulted stone arcade colonnades, striped market awnings,
 * merchant guild banners, raised clerestory lantern roof, true glass panes, and 2 walkable stories.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_civ_vaulted_colonnade_arcade_market';

const VS = 5 / 64;
const W = 200;
const H = 176;
const D = 144;

const A = 18;
const B = 182;
const C = 20;
const D_WALL = 124;
const MID = 100;
const GRADE = 14;
const PLATE = 112;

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
  shortName: 'vaulted_colonnade_arcade_market',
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
  storyHeightsMeters: Object.freeze([3.75, 3.671875]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0,
    z: (D_WALL - 72) * VS,
    widthMeters: 22 * VS,
    heightMeters: 38 * VS,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_vaulted_market_hall',
      name: '一层石拱市集交易大厅',
      story: 1,
      floorY: 0,
      ceilingY: 3.75,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - 72) * VS,
        maxZ: (D_WALL - 5 - 72) * VS,
      }),
    }),
    Object.freeze({
      id: 'second_mezzanine_merchant_gallery',
      name: '二层环绕回廊商铺与采光层',
      story: 2,
      floorY: 3.984375,
      ceilingY: 7.65625,
      bounds: Object.freeze({
        minX: (A + 5 - MID) * VS,
        maxX: (B - 5 - MID) * VS,
        minZ: (C + 5 - 72) * VS,
        maxZ: (D_WALL - 5 - 72) * VS,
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

function carveArcadeWindow(g, face, plane, u0, u1, v0, v1, pal, panes, pushPane) {
  const wf = wallFrame(g, face, plane);
  const isSide = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const uMid = Math.round((u0 + u1) / 2);
  const halfW = Math.floor((u1 - u0) / 2);
  const archR = Math.min(halfW, 7);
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
    wf(u, topY + 1, 0, u, topY + 2, 3, pal.trim);
  }
  wf(u0 - 2, v0 - 2, -1, u1 + 2, v0 - 1, 4, pal.trim);
  wf(u0 - 2, v0, -1, u0 - 1, springY + 1, 3, pal.trim);
  wf(u1 + 1, v0, -1, u1 + 2, springY + 1, 3, pal.trim);

  const vMid = Math.round((v0 + springY) / 2);
  wf(uMid, v0, -2, uMid, v1 - 1, -1, pal.timber);
  wf(u0, vMid, -2, u1, vMid, -1, pal.timber);
  wf(u0, v0, -2, u1, v0, -1, pal.timber);

  const uCenter = (u0 + u1) / 2;
  const vCenter = (v0 + springY + archR * 0.4) / 2;
  const spanW = (u1 - u0 + 1) * VS;
  const spanH = (springY + archR * 0.4 - v0 + 1) * VS;
  const depthPlane = plane - sign * 2;
  if (isSide) {
    pushPane(panes, depthPlane, vCenter, uCenter, spanW, spanH, Math.PI / 2, 0xa2c6d4);
  } else {
    pushPane(panes, uCenter, vCenter, depthPlane, spanW, spanH, 0, 0xa2c6d4);
  }
}

function buildStripedAwning(wf, u0, u1, yTop, colorA, colorB, pal) {
  for (let dStep = 1; dStep <= 7; dStep++) {
    const ay = yTop - Math.floor(dStep * 0.65);
    for (let u = u0; u <= u1; u++) {
      const col = Math.floor((u - u0) / 4) % 2 === 0 ? colorA : colorB;
      wf(u, ay, dStep, u, ay + 1, dStep, col);
    }
  }
  wf(u0, yTop - 6, 1, u0 + 1, yTop, 5, pal.iron, 'forged_metal');
  wf(u1 - 1, yTop - 6, 1, u1, yTop, 5, pal.iron, 'forged_metal');
}

function buildLantern(wf, u, v, d, pal) {
  wf(u - 1, v + 3, 1, u + 1, v + 4, d + 1, pal.iron, 'forged_metal');
  wf(u, v + 2, d, u, v + 4, d, pal.iron, 'forged_metal');
  wf(u - 1, v - 1, d - 1, u + 1, v + 1, d + 1, pal.lamp, 'emissive_lamp');
  wf(u - 1, v + 2, d - 1, u + 1, v + 2, d + 1, pal.brass, 'forged_metal');
  wf(u - 1, v - 2, d - 1, u + 1, v - 2, d + 1, pal.iron, 'forged_metal');
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  const pal = {
    plinth: 0x6f6860,
    stone: paint('ashlar', 0xcbb99d),
    stoneDark: paint('ashlar', 0x9c8b73),
    trim: 0xead9bb,
    plaster: paint('plaster', 0xe2d2b5),
    floorStone: 0xb0a593,
    floorAlt: 0x948978,
    timber: 0x633e27,
    parquet: 0xa67648,
    tileRed: 0x994935,
    tileSlate: 0x3b4d5c,
    copper: 0x457c6d,
    brass: 0xd4a442,
    iron: 0x2b2e34,
    awningRed: 0xa62e36,
    awningOchre: 0xe6ae42,
    awningBlue: 0x2c5682,
    awningCream: 0xf2e7d2,
    lamp: 0xffd782,
  };

  const rawPanes = [];
  const rawCloths = [];
  const pushPane = (list, gx, gy, gz, w, h, rotY = 0, tint = 0xa2c6d4) => {
    list.push({ gx, gy, gz, size: [w, h], rotY, tint });
  };
  const pushCloth = (list, gx, gy, gz, w, h, tint, amplitude = 0.06) => {
    list.push({ gx, gy, gz, size: [w, h], tint, pin: 'top', amplitude });
  };

  // 1. Solid deep stone foundation & market terrace plinth (gy = 0 .. GRADE) across full footprint.
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 3, D_WALL + 4, pal.plinth);
  g.box(A - 2, GRADE - 2, C - 2, B + 2, GRADE, D_WALL + 2, pal.stoneDark);
  g.box(A - 1, GRADE + 1, C - 1, B + 1, GRADE + 2, D_WALL + 1, pal.trim);

  // 2. Main 2-story market hall shell (5-voxel thick masonry walls).
  g.box(A, GRADE + 1, C, B, PLATE, D_WALL, pal.plaster);
  g.clearBox(A + 5, GRADE + 1, C + 5, B - 5, 62, D_WALL - 5);
  g.clearBox(A + 5, 66, C + 5, B - 5, PLATE - 2, D_WALL - 5);

  // Ground-floor ashlar cladding.
  for (const [x0, z0, x1, z1] of [
    [A, D_WALL - 1, B, D_WALL],
    [A, C, B, C + 1],
    [A, C, A + 1, D_WALL],
    [B - 1, C, B, D_WALL],
  ]) {
    g.box(x0, GRADE + 3, z0, x1, 61, z1, pal.stone);
  }

  // 3. Real 2-story walkable interior: flagstone ground market floor, wrap-around 2F mezzanine & dual staircases.
  for (let x = A + 5; x <= B - 5; x += 8) {
    for (let z = C + 5; z <= D_WALL - 5; z += 8) {
      const col = (((x - A) / 8 + (z - C) / 8) & 1) === 0 ? pal.floorStone : pal.floorAlt;
      g.box(x, GRADE, z, Math.min(B - 5, x + 7), GRADE, Math.min(D_WALL - 5, z + 7), col);
    }
  }
  // Story 2 wrap-around mezzanine floor (y = 63..65) with grand open central atrium lightwell.
  g.box(A + 5, 63, C + 5, B - 5, 65, D_WALL - 5, pal.parquet);
  g.clearBox(58, 63, 50, 142, 65, 94);
  // Stairwell cutouts on East & West galleries.
  g.clearBox(152, 63, 46, 174, 65, 66);
  g.clearBox(26, 63, 46, 48, 65, 66);

  // Atrium balustrade railing around the Story 2 lightwell.
  for (const [x0, z0, x1, z1] of [
    [57, 49, 143, 50],
    [57, 94, 143, 95],
    [57, 49, 58, 95],
    [142, 49, 143, 95],
  ]) {
    g.box(x0, 74, z0, x1, 75, z1, pal.timber);
  }
  for (let x = 58; x <= 142; x += 6) {
    g.box(x, 66, 49, x, 73, 50, pal.iron, 'forged_metal');
    g.box(x, 66, 94, x, 73, 95, pal.iron, 'forged_metal');
  }
  for (let z = 50; z <= 94; z += 6) {
    g.box(57, 66, z, 58, 73, z, pal.iron, 'forged_metal');
    g.box(142, 66, z, 143, 73, z, pal.iron, 'forged_metal');
  }

  // 4 interior structural arcade columns rising through both stories.
  for (const cx of [56, 144]) {
    for (const cz of [48, 96]) {
      g.box(cx - 2, GRADE + 1, cz - 2, cx + 2, PLATE - 2, cz + 2, pal.stone);
      g.box(cx - 3, 60, cz - 3, cx + 3, 62, cz + 3, pal.trim);
      g.box(cx - 3, 108, cz - 3, cx + 3, 110, cz + 3, pal.trim);
    }
  }

  // Dual walkable oak staircases (East & West bays, climbing y = 15..65).
  for (let step = 0; step < 25; step++) {
    const sy = GRADE + 1 + step * 2;
    const sz = 92 - step * 2;
    if (sz >= 48) {
      g.box(156, sy, sz - 1, 170, sy + 1, sz, pal.timber);
      g.box(30, sy, sz - 1, 44, sy + 1, sz, pal.timber);
    }
  }

  // 4. Continuous molded stringcourses & corbelled eaves cornice on ALL 4 faces.
  const frontW = wallFrame(g, 'front', D_WALL);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const [wf, u0, u1] of [
    [frontW, A - 2, B + 2],
    [rearW, A - 2, B + 2],
    [leftW, C - 2, D_WALL + 2],
    [rightW, C - 2, D_WALL + 2],
  ]) {
    wf(u0, 62, 0, u1, 63, 3, pal.stoneDark);
    wf(u0, 64, 0, u1, 66, 5, pal.trim);
    wf(u0, 108, 0, u1, 110, 3, pal.stoneDark);
    wf(u0, 111, 0, u1, 113, 6, pal.trim);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      wf(u - 1, 105, 1, u + 1, 109, 4, pal.trim);
    }
  }

  // 5. FRONT (d = 124) & REAR (c = 20): 5-bay vaulted stone colonnade, striped awnings, guild banners & clerestory.
  for (const [face, plane, wf, isFront] of [
    ['front', D_WALL, frontW, true],
    ['rear', C, rearW, false],
  ]) {
    // 6 stepped piers defining 5 bays (x = 22, 54, 84, 116, 146, 178).
    for (const px of [22, 54, 84, 116, 146, 178]) {
      steppedPier(wf, { center: px, base: GRADE + 1, spring: 61, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: px, base: 67, spring: 107, half: 3, stone: pal.stone, trim: pal.trim });
      buildLantern(wf, px, 52, 5, pal);
      buildLantern(wf, px, 101, 5, pal);
    }

    // Grand central walk-through portal arch (x = 89..111, y = 15..52) + grounded entrance apron.
    const zClear0 = isFront ? D_WALL - 6 : C - 4;
    const zClear1 = isFront ? D_WALL + 4 : C + 6;
    g.clearBox(89, GRADE + 1, zClear0, 111, 50, zClear1);
    archRing(wf, { center: MID, spring: 39, radius: 11, thickness: 4, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.brass });
    const stepZ0 = isFront ? D_WALL + 1 : C - 8;
    const stepZ1 = isFront ? D_WALL + 8 : C - 1;
    g.box(84, 0, stepZ0, 116, GRADE, stepZ1, pal.plinth);

    // 4 flanking ground-floor open/glazed arcade bays with striped market awnings.
    const sideBays = [[28, 48, 38], [60, 78, 69], [122, 140, 131], [152, 172, 162]];
    for (let i = 0; i < sideBays.length; i++) {
      const [u0, u1, uc] = sideBays[i];
      g.clearBox(u0, GRADE + 1, zClear0, u1, 48, zClear1);
      archRing(wf, { center: uc, spring: 39, radius: 9, thickness: 3, depth: 5, stone: pal.stone, joint: pal.stoneDark, key: pal.trim });
      const colA = i % 2 === 0 ? pal.awningRed : pal.awningBlue;
      const colB = i % 2 === 0 ? pal.awningOchre : pal.awningCream;
      buildStripedAwning(wf, u0 - 2, u1 + 2, 60, colA, colB, pal);
    }

    // Story 2 arched gallery windows across all 5 bays (5 glassPanes per face = 10).
    for (const [u0, u1] of [[29, 47], [60, 78], [89, 111], [122, 140], [153, 171]]) {
      carveArcadeWindow(g, face, plane, u0, u1, 72, 102, pal, rawPanes, pushPane);
    }

    // 4 hanging merchant guild banners on front & rear piers (total 8 clothParts >= 6).
    const bXs = [54, 84, 116, 146];
    const bCols = isFront ? [0xa62e36, 0x2c5682, 0x2c5682, 0xa62e36] : [0xe6ae42, 0x3b6e5c, 0x3b6e5c, 0xe6ae42];
    const sign = isFront ? 1 : -1;
    for (let i = 0; i < bXs.length; i++) {
      const bx = bXs[i];
      wf(bx - 4, 96, 2, bx + 4, 97, 8, pal.brass, 'forged_metal');
      pushCloth(rawCloths, bx, 84, plane + sign * 8, 0.72, 1.85, bCols[i], 0.065);
    }
  }

  // 6. LEFT (a = 18) & RIGHT (b = 182): 3-bay vaulted arcade, 2F merchant balconies & arched windows.
  for (const [face, plane, wf] of [
    ['left', A, leftW],
    ['right', B, rightW],
  ]) {
    for (const pz of [24, 56, 88, 120]) {
      steppedPier(wf, { center: pz, base: GRADE + 1, spring: 61, half: 3, stone: pal.stone, trim: pal.trim });
      steppedPier(wf, { center: pz, base: 67, spring: 107, half: 3, stone: pal.stone, trim: pal.trim });
      buildLantern(wf, pz, 52, 5, pal);
      buildLantern(wf, pz, 101, 5, pal);
    }
    // 3 ground-floor arched market bays with awnings + 3 Story 2 arched windows + merchant gallery rail.
    const zBays = [[30, 50, 40], [62, 82, 72], [94, 114, 104]];
    for (let i = 0; i < zBays.length; i++) {
      const [u0, u1, uc] = zBays[i];
      carveArcadeWindow(g, face, plane, u0, u1, 22, 52, pal, rawPanes, pushPane);
      buildStripedAwning(wf, u0 - 2, u1 + 2, 60, i === 1 ? pal.awningBlue : pal.awningRed, pal.awningCream, pal);
      carveArcadeWindow(g, face, plane, u0, u1, 72, 102, pal, rawPanes, pushPane);
    }
    // Story 2 projecting side gallery walkway rail across central bay (z = 58..86).
    wf(58, 64, 1, 86, 67, 7, pal.trim);
    wf(59, 76, 6, 85, 77, 7, pal.iron, 'forged_metal');
    for (let rz = 60; rz <= 84; rz += 4) {
      wf(rz, 68, 6, rz, 75, 6, pal.iron, 'forged_metal');
    }
  }

  // 7. Double-Slope Terracotta Market Roof + Raised Glazed Clerestory Monitor Lantern (y = 113..166).
  // Lower roof slopes rising from Z = C - 5 and Z = D_WALL + 5 up to clerestory drum at Z = 54..90.
  const zMid = 72;
  for (let z = C - 5; z <= D_WALL + 5; z++) {
    const dz = Math.abs(z - zMid);
    if (dz < 18) continue; // Leave open center for raised glazed clerestory lantern monitor!
    const t = (dz - 18) / (57 - 18);
    const roofY = 142 - Math.round(t * 28);
    const isEdgeTrim = dz >= 53 || dz <= 19;
    const isCourseRib = !isEdgeTrim && (dz % 6 === 0);
    const col = isEdgeTrim ? pal.tileSlate : isCourseRib ? 0x8a4834 : pal.tileRed;
    g.box(A - 4, roofY - 2, z, B + 4, roofY, z, col);
    // Solid side gable walls at Left (A) & Right (B).
    if (z >= C && z <= D_WALL && roofY > PLATE + 1) {
      g.box(A, PLATE + 1, z, A + 4, roofY - 2, z, pal.plaster);
      g.box(B - 4, PLATE + 1, z, B, roofY - 2, z, pal.plaster);
    }
  }

  // Raised Clerestory Monitor Drum (x = A + 6 .. B - 6, z = 54 .. 90, y = 140 .. 154) with 8 true clerestory glassPanes!
  const monZ0 = 54;
  const monZ1 = 90;
  g.box(A + 4, 140, monZ0, B - 4, 142, monZ1, pal.trim);
  g.clearBox(A + 8, 140, monZ0 + 3, B - 8, 142, monZ1 - 3);
  g.box(A + 4, 152, monZ0, B - 4, 154, monZ1, pal.trim);
  g.clearBox(A + 8, 152, monZ0 + 3, B - 8, 154, monZ1 - 3);
  // Clerestory mullion posts along North & South monitor walls.
  for (let mx = A + 6; mx <= B - 6; mx += 18) {
    g.box(mx - 1, 142, monZ0, mx + 1, 152, monZ0 + 2, pal.timber);
    g.box(mx - 1, 142, monZ1 - 2, mx + 1, 152, monZ1, pal.timber);
  }
  // End gable closures on monitor drum with framed timber louvers & glazed transom panels (eliminates blank rectangular opening on SIDE +X/-X).
  g.box(A + 4, 142, monZ0, A + 7, 152, monZ1, pal.plaster);
  g.box(B - 7, 142, monZ0, B - 4, 152, monZ1, pal.plaster);
  for (const [gxOuter, gxInner] of [[A + 4, A + 6], [B - 4, B - 6]]) {
    const xMin = Math.min(gxOuter, gxInner);
    const xMax = Math.max(gxOuter, gxInner);
    // Stone frame surround flush with monitor end
    g.box(xMin, 142, monZ0 + 2, xMax, 143, monZ1 - 2, pal.trim);
    g.box(xMin, 151, monZ0 + 2, xMax, 152, monZ1 - 2, pal.trim);
    g.box(xMin, 142, monZ0 + 2, xMax, 152, monZ0 + 4, pal.trim);
    g.box(xMin, 142, monZ1 - 4, xMax, 152, monZ1 - 2, pal.trim);
    // Recessed dark timber backplate & angled louver slats / glazing mullions
    g.box(gxInner, 144, monZ0 + 5, gxInner, 150, monZ1 - 5, 0x3b4d58);
    for (let mz = monZ0 + 9; mz <= monZ1 - 9; mz += 7) {
      g.box(xMin, 143, mz, xMax, 151, mz + 1, pal.timber);
    }
    for (const ly of [145, 147, 149]) {
      g.box(xMin, ly, monZ0 + 5, xMax, ly, monZ1 - 5, pal.timber);
    }
  }
  // Close the lower gable rectangle (y = PLATE+1..141, z = monZ0..monZ1) beneath the monitor drum on both SIDE (+X/-X) walls
  for (const [x0, x1] of [[A, A + 4], [B - 4, B]]) {
    g.box(x0, PLATE + 1, monZ0, x1, 141, monZ1, pal.plaster);
    g.box(x0, 140, monZ0 - 1, x1, 141, monZ1 + 1, pal.trim);
  }
  // Register 8 true clerestory glass panes (4 South + 4 North along the monitor lantern!).
  for (const cx of [44, 80, 120, 156]) {
    pushPane(rawPanes, cx, 147, monZ1 - 1, 32 * VS, 10 * VS, 0, 0xb2d8e6);
    pushPane(rawPanes, cx, 147, monZ0 + 1, 32 * VS, 10 * VS, 0, 0xb2d8e6);
  }

  // Pitched copper-and-slate roof cap over the clerestory monitor (y = 155..168).
  for (let z = monZ0 - 4; z <= monZ1 + 4; z++) {
    const dz = Math.abs(z - zMid);
    const capY = 166 - Math.round((dz / 22) * 12);
    g.box(A + 2, capY - 1, z, B - 2, capY, z, dz <= 2 ? pal.copper : pal.tileSlate, dz <= 2 ? 'forged_metal' : 1);
  }
  // Central arched portal gable pediment rising above Front & Rear entrances (y = 113..136).
  for (const [pZ, sign] of [[D_WALL, 1], [C, -1]]) {
    for (let dx = -20; dx <= 20; dx++) {
      const topY = 135 - Math.round(Math.abs(dx) * 0.95);
      g.box(MID + dx, PLATE + 1, pZ - (sign > 0 ? 3 : 0), MID + dx, topY, pZ + (sign > 0 ? 0 : 3), pal.plaster);
      g.box(MID + dx, topY, pZ + sign, MID + dx, topY + 2, pZ + sign * 3, pal.trim);
    }
    // Gilt finial orb atop front & rear market gables.
    g.box(MID - 1, 138, pZ + sign, MID + 1, 142, pZ + sign * 2, pal.brass, 'forged_metal');
  }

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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.4766},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.5766},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.4766},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.2586,"y":0.9,"z":0.1328},"yaw":3.1416},"contactLocal":{"position":{"x":-1.2586,"y":0.9,"z":-0.5672},"yaw":3.1416},"exitLocal":{"position":{"x":-1.2586,"y":0.9,"z":0.1328},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.4684,"y":0,"z":-0.1508},"yaw":3.1416},"contactLocal":{"position":{"x":1.4684,"y":0,"z":-0.8508},"yaw":3.1416},"exitLocal":{"position":{"x":1.4684,"y":0,"z":-0.1508},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.5766]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.2586,0.9,-0.5672]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.4684,0,-0.8508],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.7844,13.8469,10.2532],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.9759,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.5507,0,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.9759,0,0],"yaw":0,"sizeM":[0.93,4.2,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.5507,"z":0,"hx":2.7634,"hz":3.5922,"floorY":0,"ceiling":3.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.8034,"z":0,"hx":2.5107,"hz":3.5922,"floorY":0,"ceiling":3.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.5507,"z":0,"hx":2.7634,"hz":3.5922,"floorY":4,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.8034,"z":0,"hx":2.5107,"hz":3.5922,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.169,0,0],[1.5481,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.169,4,0],[1.5481,4,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.5507,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.8034,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.5507,4,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.8034,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,4,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.9759,"z":0,"hx":2.3382,"hz":3.5922,"floorY":0,"ceiling":3.85},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.3782,"z":0,"hx":2.9359,"hz":3.5922,"floorY":0,"ceiling":3.85},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.9759,"z":0,"hx":2.3382,"hz":3.5922,"floorY":4,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.3782,"z":0,"hx":2.9359,"hz":3.5922,"floorY":4,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.8068,0,0],[0.9103,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.8068,4,0],[0.9103,4,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.9759,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.3782,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.9759,4,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.3782,4,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
