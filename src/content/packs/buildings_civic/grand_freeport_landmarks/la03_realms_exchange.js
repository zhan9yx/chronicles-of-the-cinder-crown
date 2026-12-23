/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_realms_exchange.js
 * Skill 15 Mastercraft standalone building module for LA03 Grand Freeport Landmarks:
 * `c9_fpt_four_realms_exchange` (Four-Realms Caravan Exchange Hall).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_four_realms_exchange';

const VOXEL_M = 1 / 16;
const DIM_X = 212;
const DIM_Y = 184;
const DIM_Z = 182;

// Fixed outer plinth bounds X=4..207, Z=4..177 guarantee exact bottom-center pivot at (106, 0, 91).
const PLINTH_X0 = 4;
const PLINTH_X1 = 207;
const PLINTH_Z0 = 4;
const PLINTH_Z1 = 177;
const ORIGIN_X = (PLINTH_X0 + PLINTH_X1 + 1) * 0.5; // 106
const ORIGIN_Z = (PLINTH_Z0 + PLINTH_Z1 + 1) * 0.5; // 91

const GRADE = 8;
const FLOOR2_Y = 74;
const PLATE = 128;

export const facadePlan = Object.freeze({
  a: 16,
  b: 196,
  c: 30,
  d: 152,
  grade: GRADE,
  plate: PLATE,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    Number(((FLOOR2_Y - GRADE) * VOXEL_M).toFixed(4)),
    Number(((PLATE - FLOOR2_Y) * VOXEL_M).toFixed(4)),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'public_exchange_hall',
      name: 'Public Exchange Hall',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 22, y0: 9, z0: 84, x1: 190, y1: 69, z1: 146 }),
    }),
    Object.freeze({
      id: 'bullion_vault_chamber',
      name: 'Rear Bullion Vault Chamber',
      floor: 0,
      boundsVoxels: Object.freeze({ x0: 40, y0: 9, z0: 36, x1: 172, y1: 69, z1: 77 }),
    }),
    Object.freeze({
      id: 'merchant_ledger_gallery',
      name: 'Merchant-Ledger Gallery',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 76, y0: 75, z0: 36, x1: 190, y1: 127, z1: 146 }),
    }),
    Object.freeze({
      id: 'assay_and_counting_room',
      name: 'Assay and Counting Room',
      floor: 1,
      boundsVoxels: Object.freeze({ x0: 22, y0: 75, z0: 36, x1: 71, y1: 127, z1: 146 }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_ledger_stair',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 164, y0: 9, z0: 84, x1: 188, y1: 74, z1: 142 }),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_main_portal',
      face: 'front',
      floor: 0,
      clearWidthMeters: Number((45 * VOXEL_M).toFixed(4)),
      clearHeightMeters: Number((56 * VOXEL_M).toFixed(4)),
      boundsVoxels: Object.freeze({ x0: 84, y0: 9, z0: 146, x1: 128, y1: 64, z1: 156 }),
    }),
    Object.freeze({
      id: 'rear_bullion_portcullis',
      face: 'rear',
      floor: 0,
      clearWidthMeters: Number((45 * VOXEL_M).toFixed(4)),
      clearHeightMeters: Number((54 * VOXEL_M).toFixed(4)),
      boundsVoxels: Object.freeze({ x0: 84, y0: 9, z0: 10, x1: 128, y1: 62, z1: 35 }),
    }),
    Object.freeze({
      id: 'vault_inner_arch',
      face: 'interior',
      floor: 0,
      clearWidthMeters: Number((29 * VOXEL_M).toFixed(4)),
      clearHeightMeters: Number((48 * VOXEL_M).toFixed(4)),
      boundsVoxels: Object.freeze({ x0: 92, y0: 9, z0: 78, x1: 120, y1: 56, z1: 83 }),
    }),
    Object.freeze({
      id: 'assay_gallery_door',
      face: 'interior',
      floor: 1,
      clearWidthMeters: Number((25 * VOXEL_M).toFixed(4)),
      clearHeightMeters: Number((44 * VOXEL_M).toFixed(4)),
      boundsVoxels: Object.freeze({ x0: 71, y0: 75, z0: 84, x1: 76, y1: 118, z1: 108 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'counting_house_flue',
      boundsVoxels: Object.freeze({ x0: 25, y0: 14, z0: 41, x1: 31, y1: 171, z1: 47 }),
      hearthFloors: Object.freeze([0, 1]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '四国商队汇兑',
  nameEn: 'Four-Realms Caravan Exchange Hall',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  districtId: 'freeport_royal_auction_promenade',
  paletteKey: 'promenade_sandstone_gilt',
  silhouetteType: 'exchange_hall',
  stories: 2,
  footprintW: 12.6,
  footprintD: 10.8,
  wallHeightM: 7.8,
  doorClearWidthM: 2.6,
  doorClearHeightM: 3.3,
  voxelSizeMeters: VOXEL_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
});

function localPos(x, y, z) {
  return [(x - ORIGIN_X) * VOXEL_M, y * VOXEL_M, (z - ORIGIN_Z) * VOXEL_M];
}

function makePainters() {
  const pal = FREEPORT_DISTRICT_PALETTES.promenade_sandstone_gilt;
  return {
    pal,
    plinthDark: paint('ashlar', pal.foundationA),
    plinthMid: paint('ashlar', pal.foundationB),
    plinthTrim: pal.foundationTrim,
    mossA: pal.tideMossA,
    mossB: pal.tideMossB,
    wall: paint('ashlar', pal.wallPrimary),
    wallMid: paint('ashlar', pal.wallSecondary),
    wallShade: pal.wallTertiary,
    wallShadow: pal.wallShadow,
    plaster: paint('plaster', pal.wallPrimary),
    quoinDark: pal.quoinDark,
    quoinLight: pal.quoinLight,
    pilaster: pal.pilasterStone,
    cornice: pal.corniceTrim,
    oak: paint('timber', pal.timberFrame),
    plank: paint('timber', pal.timberPlank),
    plankLight: pal.timberLight,
    roof: paint('tile', pal.roofPrimary),
    roofSub: pal.roofSecondary,
    ridge: pal.roofRidge,
    iron: pal.metalDark,
    bronze: pal.bronzeMid,
    gilt: pal.bronzeBright,
    verdigris: paint('tile', pal.verdigrisHex),
    floorLight: pal.corniceTrim,
    floorWarm: pal.wallSecondary,
  };
}

function stampRusticatedCourse(stamp, u0, u1, y0, y1, P) {
  for (let y = y0; y <= y1; y += 8) {
    const top = Math.min(y1, y + 6);
    const col = ((y - y0) / 8) % 2 === 0 ? P.wall : P.wallMid;
    stamp(u0, y + 1, 1, u1, top, 2, col);
  }
}

function stampQuoins(g, cx, cz, sx, sz, y0, y1, P) {
  for (let y = y0; y <= y1; y += 6) {
    const idx = Math.floor((y - y0) / 6);
    const longX = idx % 2 === 0;
    const lenX = longX ? 9 : 5;
    const lenZ = longX ? 5 : 9;
    const xA = sx < 0 ? cx - 2 : cx - lenX + 1;
    const xB = sx < 0 ? cx + lenX - 1 : cx + 2;
    const zA = sz < 0 ? cz - 2 : cz - lenZ + 1;
    const zB = sz < 0 ? cz + lenZ - 1 : cz + 2;
    const col = idx % 2 === 0 ? P.quoinLight : P.quoinDark;
    g.box(xA, y, zA, xB, Math.min(y1, y + 4), zB, col);
  }
}

function stampTellerWindow(g, face, plane, uCenter, yBase, height, halfW, isSide, sign, P, glassPanes) {
  const stamp = wallFrame(g, face, plane);
  // Clear wall aperture through 6-voxel wall thickness
  if (isSide) {
    const x0 = Math.min(plane - sign * 6, plane + sign * 2);
    const x1 = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(x0, yBase, uCenter - halfW, x1, yBase + height, uCenter + halfW);
  } else {
    const z0 = Math.min(plane - sign * 6, plane + sign * 2);
    const z1 = Math.max(plane - sign * 6, plane + sign * 2);
    g.clearBox(uCenter - halfW, yBase, z0, uCenter + halfW, yBase + height, z1);
  }

  // Projecting stone sill + corbel brackets
  stamp(uCenter - halfW - 3, yBase - 3, -2, uCenter + halfW + 3, yBase - 1, 4, P.cornice);
  for (const du of [-halfW - 1, halfW + 1]) {
    stamp(uCenter + du - 1, yBase - 6, 1, uCenter + du + 1, yBase - 4, 3, P.quoinLight);
  }

  // Stone jambs and molded lintel / hood
  for (const s of [-1, 1]) {
    stamp(uCenter + s * (halfW + 1), yBase, -3, uCenter + s * (halfW + 2), yBase + height + 1, 3, P.pilaster);
  }
  stamp(uCenter - halfW - 3, yBase + height + 1, -2, uCenter + halfW + 3, yBase + height + 3, 4, P.cornice);
  stamp(uCenter - halfW - 1, yBase + height + 4, 0, uCenter + halfW + 1, yBase + height + 5, 3, P.quoinLight);

  // Recessed bronze security mullions (bars + horizontal transoms)
  for (let du = -halfW + 3; du <= halfW - 3; du += 4) {
    stamp(uCenter + du, yBase, -2, uCenter + du, yBase + height, -1, P.bronze, 'forged_metal');
  }
  for (const dy of [Math.floor(height * 0.35), Math.floor(height * 0.7)]) {
    stamp(uCenter - halfW, yBase + dy, -2, uCenter + halfW, yBase + dy, -1, P.gilt, 'forged_metal');
  }

  // Register glassPane seated behind bronze mullions at d = -3
  const wM = (halfW * 2 + 1) * VOXEL_M;
  const hM = (height + 1) * VOXEL_M;
  const yMid = yBase + height * 0.5;
  if (isSide) {
    glassPanes.push({
      position: localPos(plane - sign * 3, yMid, uCenter),
      rotation: [0, Math.PI * 0.5, 0],
      size: [wM, hM],
      tint: 0x8fb5bf,
    });
  } else {
    glassPanes.push({
      position: localPos(uCenter, yMid, plane - sign * 3),
      size: [wM, hM],
      tint: 0x8fb5bf,
    });
  }
}

function stampWallLantern(g, x, y, z, dx, dz, P) {
  if (dx !== 0) {
    g.box(Math.min(x, x + dx * 5), y + 5, z, Math.max(x, x + dx * 5), y + 6, z, P.iron, 'forged_metal');
  }
  if (dz !== 0) {
    g.box(x, y + 5, Math.min(z, z + dz * 5), x, y + 6, Math.max(z, z + dz * 5), P.iron, 'forged_metal');
  }
  g.box(x - 1, y, z - 1, x + 1, y, z + 1, P.bronze, 'forged_metal');
  g.box(x - 2, y + 1, z - 2, x + 2, y + 4, z + 2, P.pal.lanternCore, 'emissive_lamp');
  g.box(x - 2, y + 5, z - 2, x + 2, y + 5, z + 2, P.gilt, 'forged_metal');
  g.box(x - 1, y + 6, z - 1, x + 1, y + 7, z + 1, P.iron, 'forged_metal');
}

function stampBalanceScaleEmblem(g, cx, cy, z, P) {
  // Sculpted gilt-bronze balance-scale relief inside the front pediment tympanum
  g.box(cx - 2, cy - 2, z, cx + 2, cy, z + 2, P.gilt, 'forged_metal');
  g.box(cx - 1, cy, z, cx + 1, cy + 12, z + 2, P.gilt, 'forged_metal');
  g.box(cx - 14, cy + 9, z, cx + 14, cy + 10, z + 2, P.gilt, 'forged_metal');
  // Central finial ring
  g.box(cx - 2, cy + 12, z, cx + 2, cy + 14, z + 2, P.bronze, 'forged_metal');
  // Twin hanging chains and weighing pans
  for (const s of [-1, 1]) {
    const px = cx + s * 12;
    g.box(px, cy + 3, z + 1, px, cy + 9, z + 2, P.bronze, 'forged_metal');
    g.box(px - 4, cy + 1, z, px + 4, cy + 2, z + 3, P.gilt, 'forged_metal');
    g.box(px - 3, cy, z, px + 3, cy, z + 2, P.bronze, 'forged_metal');
  }
}

function stampClassicalColumn(g, cx, cz, yBase, yTop, P) {
  // Square stone plinth and molded base
  g.box(cx - 5, yBase, cz - 5, cx + 5, yBase + 5, cz + 5, P.quoinDark);
  g.box(cx - 4, yBase + 6, cz - 4, cx + 4, yBase + 8, cz + 4, P.cornice);
  // Chamfered classical stone shaft
  g.box(cx - 3, yBase + 9, cz - 2, cx + 3, yTop - 7, cz + 2, P.pilaster);
  g.box(cx - 2, yBase + 9, cz - 3, cx + 2, yTop - 7, cz + 3, P.pilaster);
  // Necking ring and stepped capital with bronze astragal
  g.box(cx - 4, yTop - 6, cz - 4, cx + 4, yTop - 6, cz + 4, P.bronze, 'forged_metal');
  g.box(cx - 4, yTop - 5, cz - 4, cx + 4, yTop - 3, cz + 4, P.pilaster);
  g.box(cx - 5, yTop - 2, cz - 5, cx + 5, yTop, cz + 5, P.cornice);
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_M);
  const P = makePainters();
  const glassPanes = [];
  const clothParts = [];

  const { a, b, c, d, grade, plate } = facadePlan;
  const cx = Math.round((a + b) * 0.5); // 106
  const cz = Math.round((c + d) * 0.5); // 91

  // 1. Solid grounded foundation plinth (y = 0..grade) with fixed outer extents
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, 3, PLINTH_Z1, P.plinthDark);
  g.box(PLINTH_X0 + 2, 4, PLINTH_Z0 + 2, PLINTH_X1 - 2, 5, PLINTH_Z1 - 2, P.plinthMid);
  g.box(a - 4, 6, c - 4, b + 4, grade, d + 4, P.plinthTrim);

  // Subtle coastal moss tufts along lower plinth joints
  for (let x = PLINTH_X0; x <= PLINTH_X1; x += 11) {
    g.box(x, 0, PLINTH_Z0, Math.min(PLINTH_X1, x + 2), 1, PLINTH_Z0, x % 2 === 0 ? P.mossA : P.mossB);
    g.box(x, 0, PLINTH_Z1, Math.min(PLINTH_X1, x + 2), 1, PLINTH_Z1, x % 2 === 0 ? P.mossB : P.mossA);
  }
  for (let z = PLINTH_Z0; z <= PLINTH_Z1; z += 11) {
    g.box(PLINTH_X0, 0, z, PLINTH_X0, 1, Math.min(PLINTH_Z1, z + 2), z % 2 === 0 ? P.mossA : P.mossB);
    g.box(PLINTH_X1, 0, z, PLINTH_X1, 1, Math.min(PLINTH_Z1, z + 2), z % 2 === 0 ? P.mossB : P.mossA);
  }

  // 2. Main 2-story structural stone shell (6-voxel thick exterior walls)
  g.box(a, grade + 1, c, b, plate, d, P.wall);
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, plate - 1, d - 6);

  // Ground-floor checkered stone exchange floor (y = grade)
  for (let x = a + 6; x <= b - 6; x += 12) {
    for (let z = c + 6; z <= d - 6; z += 12) {
      const alt = (Math.floor(x / 12) + Math.floor(z / 12)) % 2 === 0;
      g.box(x, grade, z, Math.min(b - 6, x + 11), grade, Math.min(d - 6, z + 11), alt ? P.floorLight : P.floorWarm);
    }
  }

  // 3. Four-side rusticated ground floor + belt course + dentiled stone cornice
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Rusticated ashlar courses on ground story (y = grade+1 .. 65)
  stampRusticatedCourse(fFront, a + 6, b - 6, grade + 1, 65, P);
  stampRusticatedCourse(fRear, a + 6, b - 6, grade + 1, 65, P);
  stampRusticatedCourse(fLeft, c + 6, d - 6, grade + 1, 65, P);
  stampRusticatedCourse(fRight, c + 6, d - 6, grade + 1, 65, P);

  // Projecting belt course separating Story 1 & Story 2 (y = 66..73)
  for (const f of [fFront, fRear]) {
    f(a - 2, 66, 0, b + 2, 68, 2, P.quoinLight);
    f(a - 3, 69, 0, b + 3, 71, 4, P.cornice);
    f(a - 2, 72, 0, b + 2, 73, 2, P.pilaster);
  }
  for (const f of [fLeft, fRight]) {
    f(c - 2, 66, 0, d + 2, 68, 2, P.quoinLight);
    f(c - 3, 69, 0, d + 3, 71, 4, P.cornice);
    f(c - 2, 72, 0, d + 2, 73, 2, P.pilaster);
  }

  // Upper-story molded stone stringcourse & dentiled cornice (y = 117..128)
  for (const f of [fFront, fRear]) {
    f(a - 2, 117, 0, b + 2, 119, 2, P.pilaster);
    f(a - 3, 120, 0, b + 3, 122, 3, P.quoinLight);
    for (let u = a - 2; u <= b + 2; u += 4) {
      f(u, 121, 3, Math.min(b + 2, u + 1), 123, 5, P.cornice);
    }
    f(a - 4, 124, 0, b + 4, 128, 5, P.cornice);
  }
  for (const f of [fLeft, fRight]) {
    f(c - 2, 117, 0, d + 2, 119, 2, P.pilaster);
    f(c - 3, 120, 0, d + 3, 122, 3, P.quoinLight);
    for (let u = c - 2; u <= d + 2; u += 4) {
      f(u, 121, 3, Math.min(d + 2, u + 1), 123, 5, P.cornice);
    }
    f(c - 4, 124, 0, d + 4, 128, 5, P.cornice);
  }

  // Corner stone quoins at all 4 corners
  stampQuoins(g, a, c, -1, -1, grade + 1, 119, P);
  stampQuoins(g, b, c, 1, -1, grade + 1, 119, P);
  stampQuoins(g, a, d, -1, 1, grade + 1, 119, P);
  stampQuoins(g, b, d, 1, 1, grade + 1, 119, P);

  // 4. Front Facade: Monumental 4-Column Pedimented Portico + Grand Portal + Flanking Teller Bays
  // Front portico podium & wide ceremonial stone stairs (z = 153..176)
  g.box(50, 4, 152, 162, grade, 171, P.plinthTrim);
  for (let step = 0; step < 5; step += 1) {
    const sy = 4 + step;
    const sz = 176 - step;
    g.box(58, sy, sz, 154, sy, sz, step % 2 === 0 ? P.cornice : P.plinthTrim);
  }
  // Flanking stair cheek-walls with gilt-bronze braziers
  for (const sx of [52, 155]) {
    g.box(sx, 4, 171, sx + 5, 16, 177, P.quoinLight);
    g.box(sx - 1, 17, 170, sx + 6, 18, 177, P.cornice);
    g.box(sx + 1, 19, 172, sx + 4, 21, 175, P.bronze, 'forged_metal');
    g.box(sx + 2, 22, 173, sx + 3, 25, 174, P.pal.lanternCore, 'emissive_lamp');
  }

  // Four monumental classical columns supporting the front portico
  for (const colX of [58, 84, 128, 154]) {
    stampClassicalColumn(g, colX, 166, grade + 1, 117, P);
  }
  // Portico coffered soffit ceiling and entablature (y = 118..126, z = 152..172)
  g.box(50, 118, 152, 162, 126, 172, P.pilaster);
  g.clearBox(58, 118, 154, 154, 121, 165);
  // Entablature gilt frieze band & dentils
  g.box(49, 122, 172, 163, 123, 173, P.gilt, 'forged_metal');
  for (let x = 50; x <= 162; x += 4) {
    g.box(x, 124, 172, Math.min(162, x + 1), 125, 174, P.cornice);
  }
  g.box(48, 126, 151, 164, 128, 174, P.cornice);

  // Classical triangular pediment with sculpted bronze balance-scale emblem
  for (let dy = 0; dy <= 18; dy += 1) {
    const inset = dy * 3;
    const x0 = 50 + inset;
    const x1 = 162 - inset;
    if (x0 > x1) break;
    g.box(x0, 129 + dy, 153, x1, 129 + dy, 170, P.wallShade);
    // Raking cornice edge
    g.box(x0 - 2, 129 + dy, 170, x0 + 2, 130 + dy, 174, P.cornice);
    g.box(x1 - 2, 129 + dy, 170, x1 + 2, 130 + dy, 174, P.cornice);
    // Pediment roof slope back to main hipped roof
    g.box(x0 - 2, 130 + dy, 146, x1 + 2, 131 + dy, 172, P.roof);
  }
  // Recessed pediment tympanum & balance-scale relief
  g.clearBox(68, 129, 168, 144, 141, 170);
  g.box(68, 129, 167, 144, 141, 167, P.wallShadow);
  stampBalanceScaleEmblem(g, cx, 131, 168, P);

  // Clear monumental main portal (width = 45 voxels = 2.8125m, height = 56 voxels = 3.50m)
  g.clearBox(84, grade + 1, d - 6, 128, grade + 56, d + 4);
  archRing(fFront, { center: cx, spring: 44, radius: 22, thickness: 5, depth: 5, stone: P.pilaster, joint: P.wallShadow, key: P.gilt });
  // Deep molded stone portal jambs
  for (const jx of [81, 129]) {
    g.box(jx, grade + 1, d - 5, jx + 2, 46, d + 3, P.pilaster);
  }
  // Open oak-and-bronze double portal leaves folded inward
  for (const s of [-1, 1]) {
    const dx0 = s < 0 ? 84 : 126;
    const dx1 = s < 0 ? 86 : 128;
    g.box(dx0, grade + 1, d - 18, dx1, 56, d - 6, P.oak);
    for (const hy of [18, 36, 50]) {
      g.box(dx0, hy, d - 18, dx1, hy + 1, d - 6, P.bronze, 'forged_metal');
    }
  }

  // Front flanking ground-floor & upper-floor bays + upper center gallery windows
  for (const bx of [36, 176]) {
    steppedPier(fFront, { center: bx - 14, base: grade + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    steppedPier(fFront, { center: bx + 14, base: grade + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    archRing(fFront, { center: bx, spring: 44, radius: 11, thickness: 4, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
    stampTellerWindow(g, 'front', d, bx, 20, 26, 8, false, 1, P, glassPanes);
    // Upper story pilaster frame & ledger window
    fFront(bx - 13, 74, 0, bx - 10, 116, 3, P.pilaster);
    fFront(bx + 10, 74, 0, bx + 13, 116, 3, P.pilaster);
    stampTellerWindow(g, 'front', d, bx, 84, 24, 7, false, 1, P, glassPanes);
    stampWallLantern(g, bx, 58, d + 5, 0, -1, P);
  }
  // Front upper story portico-framed windows (3 tall gallery windows behind columns)
  for (const wx of [71, 106, 141]) {
    stampTellerWindow(g, 'front', d, wx, 82, 26, 7, false, 1, P, glassPanes);
  }

  // Four-realm heraldic silk banners (clothParts) hung from forged bronze crossbars on front facade
  const realmTints = [0x8f3326, 0x295678, 0x2f6b4e, 0xb8862d];
  const bannerXs = [58, 84, 128, 154];
  for (let i = 0; i < bannerXs.length; i += 1) {
    const bx = bannerXs[i];
    g.box(bx - 6, 111, 171, bx + 6, 112, 174, P.gilt, 'forged_metal');
    clothParts.push({
      position: localPos(bx, 93, 173.5),
      size: [0.68, 2.25],
      tint: realmTints[i],
      pin: 'top',
      amplitude: 0.06,
      phase: i * 0.9,
    });
  }

  // 5. Left & Right Side Facades (3-bay rusticated arcade + recessed teller windows + pilasters)
  const sideBays = [54, 91, 128];
  const sidePiers = [36, 72, 110, 146];
  for (const [faceName, plane, sign] of [['left', a, -1], ['right', b, 1]]) {
    const fSide = wallFrame(g, faceName, plane);
    for (const pz of sidePiers) {
      steppedPier(fSide, { center: pz, base: grade + 1, spring: 46, half: 3, stone: P.pilaster, trim: P.cornice });
      // Upper-story fluted pilaster
      fSide(pz - 3, 74, 0, pz + 3, 116, 3, P.pilaster);
      fSide(pz - 4, 74, 0, pz + 4, 76, 4, P.cornice);
      fSide(pz - 4, 114, 0, pz + 4, 116, 4, P.cornice);
    }
    for (const bz of sideBays) {
      archRing(fSide, { center: bz, spring: 46, radius: 13, thickness: 4, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
      // Ground floor recessed bronze-mullioned teller window (left-rear bay has fortified hearth grille)
      if (faceName === 'left' && bz === 54) {
        fSide(bz - 8, 20, -1, bz + 8, 44, 2, P.quoinDark);
        fSide(bz - 6, 26, 2, bz + 6, 38, 3, P.bronze, 'forged_metal');
      } else {
        stampTellerWindow(g, faceName, plane, bz, 20, 26, 9, true, sign, P, glassPanes);
      }
      // Upper story ledger-hall window
      stampTellerWindow(g, faceName, plane, bz, 84, 24, 8, true, sign, P, glassPanes);
      // Side wall bronze lantern on pier
      const lx = plane + sign * 5;
      stampWallLantern(g, lx, 58, bz, -sign, 0, P);
    }
  }

  // 6. Rear Facade: Fortified Bullion-Cart Loading Portico with Iron Portcullis Frame
  // Projecting stone loading bay (x = 72..140, z = 10..30, y = grade+1..74)
  g.box(72, 4, 6, 140, grade, 30, P.plinthMid);
  // Sloped cart ramp paving at z = 5..10
  for (let step = 0; step < 4; step += 1) {
    g.box(80, 4 + step, 5 + step, 132, 4 + step, 5 + step, P.plinthTrim);
  }
  g.box(72, grade + 1, 10, 140, 70, 30, P.wallMid);
  g.clearBox(84, grade + 1, 10, 128, 62, 35);
  // Heavy corner piers on rear portico
  for (const px of [72, 134]) {
    g.box(px, grade + 1, 8, px + 6, 70, 16, P.quoinDark);
  }
  const fPortico = wallFrame(g, 'rear', 10);
  archRing(fPortico, { center: cx, spring: 42, radius: 22, thickness: 5, depth: 5, stone: P.quoinLight, joint: P.wallShadow, key: P.cornice });
  // Rear portico cornice & fortified crenellated parapet (y = 70..77)
  g.box(70, 68, 8, 142, 71, 31, P.cornice);
  for (let x = 72; x <= 136; x += 12) {
    g.box(x, 72, 9, x + 7, 77, 13, P.quoinLight);
  }

  // Raised iron portcullis grille & toothed spikes across the upper loading archway
  for (let x = 86; x <= 126; x += 5) {
    g.box(x, 46, 12, x + 1, 63, 13, P.iron, 'forged_metal');
    g.box(x, 44, 12, x, 45, 13, P.bronze, 'forged_metal');
  }
  for (const py of [48, 55, 61]) {
    g.box(84, py, 12, 128, py + 1, 13, P.iron, 'forged_metal');
  }
  // Iron wheel-guard bollards flanking the bullion-cart entrance
  for (const bx of [81, 131]) {
    g.box(bx - 1, grade + 1, 7, bx + 1, grade + 11, 9, P.iron, 'forged_metal');
    g.box(bx - 1, grade + 12, 7, bx + 1, grade + 13, 9, P.bronze, 'forged_metal');
  }

  // Rear flanking bays & upper clerestory windows
  for (const bx of [42, 170]) {
    steppedPier(fRear, { center: bx - 14, base: grade + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    steppedPier(fRear, { center: bx + 14, base: grade + 1, spring: 44, half: 3, stone: P.pilaster, trim: P.cornice });
    archRing(fRear, { center: bx, spring: 44, radius: 11, thickness: 4, depth: 4, stone: P.pilaster, joint: P.wallShadow, key: P.cornice });
    stampTellerWindow(g, 'rear', c, bx, 22, 24, 8, false, -1, P, glassPanes);
    fRear(bx - 13, 74, 0, bx - 10, 116, 3, P.pilaster);
    fRear(bx + 10, 74, 0, bx + 13, 116, 3, P.pilaster);
    stampTellerWindow(g, 'rear', c, bx, 84, 24, 7, false, -1, P, glassPanes);
    stampWallLantern(g, bx, 58, c - 5, 0, 1, P);
  }
  // Rear upper center windows above loading portico
  for (const wx of [86, 106, 126]) {
    fRear(wx - 10, 74, 0, wx - 8, 116, 3, P.pilaster);
    stampTellerWindow(g, 'rear', c, wx, 84, 24, 6, false, -1, P, glassPanes);
  }
  fRear(134, 74, 0, 136, 116, 3, P.pilaster);

  // 7. True 2-Story Walkable Interior
  // Vault partition wall separating ground public hall from rear bullion vault (z = 78..83)
  g.box(a + 6, grade + 1, 78, b - 6, FLOOR2_Y - 5, 83, P.wallShade);
  // Clear arched vault passage (x = 92..120, y = 9..56)
  g.clearBox(92, grade + 1, 78, 120, 56, 83);
  g.box(90, grade + 1, 77, 91, 58, 84, P.quoinDark);
  g.box(121, grade + 1, 77, 122, 58, 84, P.quoinDark);
  g.box(90, 57, 77, 122, 59, 84, P.iron, 'forged_metal');

  // Public Exchange Hall teller counter & bronze teller cages (z = 104..112, x = 44..148)
  g.box(44, grade + 1, 104, 148, grade + 15, 112, P.oak);
  g.box(43, grade + 16, 103, 149, grade + 17, 113, P.plankLight);
  for (let x = 46; x <= 146; x += 16) {
    g.box(x, grade + 18, 107, x + 1, grade + 34, 108, P.bronze, 'forged_metal');
    if (x + 14 <= 146) {
      g.box(x + 2, grade + 33, 107, x + 14, grade + 34, 108, P.gilt, 'forged_metal');
      // Small brass balance scale on counter
      g.box(x + 8, grade + 18, 108, x + 8, grade + 24, 108, P.gilt, 'forged_metal');
      g.box(x + 5, grade + 23, 108, x + 11, grade + 23, 108, P.gilt, 'forged_metal');
    }
  }

  // Bullion Vault strongboxes & stone bullion racks
  for (const bx of [52, 68, 142, 158]) {
    g.box(bx - 5, grade + 1, 44, bx + 5, grade + 9, 52, P.oak);
    g.box(bx - 5, grade + 4, 44, bx + 5, grade + 5, 52, P.iron, 'forged_metal');
    g.box(bx - 2, grade + 10, 46, bx + 2, grade + 12, 50, P.gilt, 'forged_metal');
  }

  // Second-floor timber joist slab (y = 70..73) with central skylight atrium & east stairwell cutout
  g.box(a + 6, 70, c + 6, b - 6, 72, d - 6, P.oak);
  g.box(a + 6, 73, c + 6, b - 6, 73, d - 6, P.plank);
  // Central atrium overlooking the public exchange hall (x = 88..124, z = 104..130)
  g.clearBox(88, 70, 104, 124, 73, 130);
  // Oak atrium railing on 2nd floor
  for (let x = 87; x <= 125; x += 6) {
    g.box(x, FLOOR2_Y, 103, x, FLOOR2_Y + 13, 103, P.oak);
    g.box(x, FLOOR2_Y, 131, x, FLOOR2_Y + 13, 131, P.oak);
  }
  for (let z = 103; z <= 131; z += 6) {
    g.box(87, FLOOR2_Y, z, 87, FLOOR2_Y + 13, z, P.oak);
    g.box(125, FLOOR2_Y, z, 125, FLOOR2_Y + 13, z, P.oak);
  }
  g.box(87, FLOOR2_Y + 14, 103, 125, FLOOR2_Y + 15, 103, P.plankLight);
  g.box(87, FLOOR2_Y + 14, 131, 125, FLOOR2_Y + 15, 131, P.plankLight);
  g.box(87, FLOOR2_Y + 14, 103, 87, FLOOR2_Y + 15, 131, P.plankLight);
  g.box(125, FLOOR2_Y + 14, 103, 125, FLOOR2_Y + 15, 131, P.plankLight);

  // Carved East Staircase rising from ground (y = 9, z = 138) to 2nd floor (y = 74, z = 84)
  g.clearBox(164, 70, 82, 188, 73, 140);
  const stairSteps = 22;
  for (let i = 0; i < stairSteps; i += 1) {
    const sy = grade + 1 + i * 3;
    const sz = 138 - i * 2;
    g.box(168, sy, sz - 2, 188, Math.min(FLOOR2_Y - 1, sy + 2), sz, i % 2 === 0 ? P.oak : P.plank);
    // Stairway baluster & handrail
    if (i % 2 === 0) {
      g.box(167, sy, sz, 167, sy + 12, sz, P.oak);
    }
    g.box(166, sy + 13, sz - 2, 168, sy + 14, sz, P.plankLight);
  }

  // Second-floor Assay Room partition wall (x = 72..75) with clear doorway (z = 84..108)
  g.box(72, FLOOR2_Y, c + 6, 75, plate - 2, d - 6, P.plaster);
  g.clearBox(72, FLOOR2_Y, 84, 75, FLOOR2_Y + 44, 108);
  g.box(71, FLOOR2_Y, 82, 76, FLOOR2_Y + 46, 83, P.oak);
  g.box(71, FLOOR2_Y, 109, 76, FLOOR2_Y + 46, 110, P.oak);
  g.box(71, FLOOR2_Y + 45, 82, 76, FLOOR2_Y + 47, 110, P.oak);

  // Ledger desks in 2nd-floor gallery & assay table
  g.box(134, FLOOR2_Y, 54, 154, FLOOR2_Y + 11, 68, P.oak);
  g.box(133, FLOOR2_Y + 12, 53, 155, FLOOR2_Y + 13, 69, P.plankLight);
  g.box(42, FLOOR2_Y, 96, 58, FLOOR2_Y + 11, 116, P.oak);
  g.box(41, FLOOR2_Y + 12, 95, 59, FLOOR2_Y + 13, 117, P.plankLight);

  // Warm interior hanging chandeliers
  for (const [lx, ly, lz] of [[cx, 62, 118], [cx, 62, 56], [cx, 122, 116], [48, 122, 92]]) {
    g.box(lx, ly + 4, lz, lx, ly + 7, lz, P.iron, 'forged_metal');
    g.box(lx - 3, ly + 2, lz - 3, lx + 3, ly + 3, lz + 3, P.bronze, 'forged_metal');
    g.box(lx - 2, ly, lz - 2, lx + 2, ly + 2, lz + 2, P.pal.lanternCore, 'emissive_lamp');
  }

  // 8. Hipped Terracotta Roof (y = 129..156) + Glazed Clerestory Lantern Cupola (y = 154..181)
  const rx0 = a - 6;
  const rx1 = b + 6;
  const rz0 = c - 6;
  const rz1 = d + 6;
  const hipHeight = 27;
  for (let dy = 0; dy <= hipHeight; dy += 1) {
    const insetX = Math.round(dy * 2.0);
    const insetZ = Math.round(dy * 1.35);
    const x0 = rx0 + insetX;
    const x1 = rx1 - insetX;
    const z0 = rz0 + insetZ;
    const z1 = rz1 - insetZ;
    if (x0 >= x1 || z0 >= z1) break;
    const y = plate + 1 + dy;
    g.box(x0, y, z0, x1, y, z1, P.roof);
    // Hollow underside of roof attic for clean interior headroom
    if (dy > 1 && x1 - x0 > 12 && z1 - z0 > 12) {
      g.clearBox(x0 + 4, y, z0 + 4, x1 - 4, y, z1 - 4);
    }
    // Corner hip ridges in gilt bronze
    g.box(x0, y, z0, x0 + 2, y + 1, z0 + 2, P.ridge, 'forged_metal');
    g.box(x1 - 2, y, z0, x1, y + 1, z0 + 2, P.ridge, 'forged_metal');
    g.box(x0, y, z1 - 2, x0 + 2, y + 1, z1, P.ridge, 'forged_metal');
    g.box(x1 - 2, y, z1 - 2, x1, y + 1, z1, P.ridge, 'forged_metal');
  }

  // Glazed Rectangular Clerestory Lantern / Verdigris Skylight Cupola (x = 70..142, z = 68..114)
  const lx0 = 70;
  const lx1 = 142;
  const lz0 = 68;
  const lz1 = 114;
  g.box(lx0 - 2, 152, lz0 - 2, lx1 + 2, 155, lz1 + 2, P.cornice);
  g.box(lx0, 156, lz0, lx1, 171, lz1, P.verdigris);
  g.clearBox(lx0 + 3, 152, lz0 + 3, lx1 - 3, 171, lz1 - 3);

  // Clerestory lantern glazed bays (front/rear 4 bays, left/right 2 bays)
  for (const bx of [81, 97, 115, 131]) {
    for (const lz of [lz0, lz1]) {
      g.clearBox(bx - 5, 157, lz - 2, bx + 5, 169, lz + 2);
      g.box(bx, 157, lz, bx, 169, lz, P.gilt, 'forged_metal');
      g.box(bx - 5, 163, lz, bx + 5, 163, lz, P.gilt, 'forged_metal');
      glassPanes.push({
        position: localPos(bx, 163, lz),
        size: [11 * VOXEL_M, 13 * VOXEL_M],
        tint: 0x9ec9cf,
      });
    }
  }
  for (const bz of [80, 102]) {
    for (const lx of [lx0, lx1]) {
      g.clearBox(lx - 2, 157, bz - 6, lx + 2, 169, bz + 6);
      g.box(lx, 157, bz, lx, 169, bz, P.gilt, 'forged_metal');
      g.box(lx, 163, bz - 6, lx, 163, bz + 6, P.gilt, 'forged_metal');
      glassPanes.push({
        position: localPos(lx, 163, bz),
        rotation: [0, Math.PI * 0.5, 0],
        size: [13 * VOXEL_M, 13 * VOXEL_M],
        tint: 0x9ec9cf,
      });
    }
  }

  // Verdigris copper cupola hipped roof & twin gilt crest finials (y = 171..181)
  g.box(lx0 - 3, 171, lz0 - 3, lx1 + 3, 172, lz1 + 3, P.verdigris);
  for (let dy = 0; dy <= 6; dy += 1) {
    const ix = dy * 4;
    const iz = dy * 3;
    g.box(lx0 - 2 + ix, 173 + dy, lz0 - 2 + iz, lx1 + 2 - ix, 173 + dy, lz1 + 2 - iz, dy % 2 === 0 ? P.verdigris : P.roofSub);
  }
  // Crest rail & twin gilt-bronze finials
  g.box(88, 179, cz - 1, 124, 179, cz + 1, P.gilt, 'forged_metal');
  for (const fx of [88, 124]) {
    g.box(fx - 1, 179, cz - 1, fx + 1, 181, cz + 1, P.gilt, 'forged_metal');
  }

  // 9. True Hollow Counting-House Chimney Flue (left-rear quadrant x = 22..34, z = 38..50)
  // Rises from ground hearth through 2nd-floor assay room and pierces terracotta roof to y = 174
  g.box(22, grade + 1, 38, 34, 168, 50, P.quoinDark);
  // Corbeled brick/stone chimney crown & bronze spark cap
  g.box(20, 169, 36, 36, 171, 52, P.cornice);
  g.box(21, 172, 37, 35, 173, 51, P.quoinLight);
  g.box(22, 174, 38, 34, 174, 50, P.bronze, 'forged_metal');
  // Hollow flue shaft continuous from y = 14 to y = 174
  g.clearBox(25, 14, 41, 31, 174, 47);
  // Ground-floor vault/counting hearth firebox opening facing +x
  g.clearBox(32, grade + 2, 41, 34, grade + 18, 47);
  g.box(26, grade + 2, 42, 30, grade + 4, 46, P.pal.windowGlow, 'emissive_lamp');
  // 2nd-floor assay furnace hearth opening facing +x
  g.clearBox(32, FLOOR2_Y + 2, 41, 34, FLOOR2_Y + 18, 47);
  g.box(26, FLOOR2_Y + 2, 42, 30, FLOOR2_Y + 4, 46, P.pal.windowGlow, 'emissive_lamp');

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.1875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.2875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.1875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.3387,"y":0,"z":-0.0656},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3387,"y":0,"z":-0.8156},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3387,"y":0,"z":-0.0656},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.3387,"y":0,"z":1.2394},"yaw":3.1416},"contactLocal":{"position":{"x":1.3387,"y":0,"z":0.4894},"yaw":3.1416},"exitLocal":{"position":{"x":1.3387,"y":0,"z":1.2394},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.9563,"y":0.85,"z":-0.1156},"yaw":3.1416},"contactLocal":{"position":{"x":0.9563,"y":0.85,"z":-0.8156},"yaw":3.1416},"exitLocal":{"position":{"x":0.9563,"y":0.85,"z":-0.1156},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.2875]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.3387,0,-0.8156],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.3387,0,0.4894]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.9563,0.85,-0.8156]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.55,12.175,11.675],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.7132,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.3256,"z":0,"hx":2.5194,"hz":4.1325,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.5594,"z":0,"hx":2.2856,"hz":4.1325,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.0659,0,0],[1.4166,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.3256,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.5594,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.7132,"z":0,"hx":2.1318,"hz":4.1325,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.1718,"z":0,"hx":2.6732,"hz":4.1325,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.6473,0,0],[0.8352,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.7132,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.1718,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
