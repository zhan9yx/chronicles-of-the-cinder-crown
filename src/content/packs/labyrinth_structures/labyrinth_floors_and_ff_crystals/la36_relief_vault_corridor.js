// Relief Vault Corridor Hall (c6_lab_relief_vault_corridor)
// 1-story ancient imperial ribbed stone vault corridor: monumental front/rear stepped arch portals,
// exterior stepped buttresses & carved historical relief tablet niches, stone ribbed barrel vault
// with bronze ridge crest & skylight lantern band, 16 imperial tapestries/banners, 24 real glass windows,
// bronze standing pillar lamps, and spacious walkable interior with stone display plinths & relief columns.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_relief_vault_corridor';

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 160;
const DIM_Y = 172;
const DIM_Z = 216;

const A = 26;
const B = 134;
const C = 24;
const D_WALL = 192;
const MID_X = Math.floor((A + B) * 0.5); // 80
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 108

const FLOOR1_Y = GRADE; // 14 (0.0m)
const MID_Y = 56; // +2.625m relief frieze & clerestory sill
const PLATE = 94; // +5.0m vault springing cornice
const VAULT_TOP = 138; // +7.75m stone barrel vault crown

const qPaint = (kind, hex, step = 8) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x - (x % step), y - (y % step), z - (z % step));
};

const PALETTE = Object.freeze({
  stoneDark: 0x45494e,
  stoneMid: 0x62676d,
  stoneLight: 0x878b8e,
  stoneCream: 0xa7a396,
  stoneJoint: 0x383c40,
  mossStone: qPaint('scale', 0x4b5c49, 12),
  slateDark: 0x333c46,
  slateMid: 0x475360,
  bronzeDark: 0x5c4a2e,
  bronzeMid: 0x8b6f3d,
  bronzeBright: paint('metal', 0xb89652),
  verdigris: paint('metal', 0x4e7a6d),
  crimsonStone: paint('ashlar', 0x733a34),
  lanternGlow: 0xffd682,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_Y,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'relief_vault_corridor',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR1_Y) * VS).toFixed(3)]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(3),
    widthMeters: +(30 * VS).toFixed(3),
    heightMeters: +(46 * VS).toFixed(3),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'imperial_relief_vault_hall',
      name: 'Ancient Imperial Relief Vault Corridor Hall',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 6 - MID_X) * VS).toFixed(3),
        maxX: +((B - 6 - MID_X) * VS).toFixed(3),
        minZ: +((C + 6 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 6 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) {
    h.groundOffsetY = 0;
    return h;
  }
  const shiftedBounds = new Set();
  const shiftBox = (box) => {
    if (!box?.min || !box?.max || shiftedBounds.has(box)) return;
    shiftedBounds.add(box);
    box.min.y = +(box.min.y + dy).toFixed(5);
    box.max.y = +(box.max.y + dy).toFixed(5);
  };
  for (const buf of h.object3D?.buffers ?? []) {
    const pos = buf.positions;
    if (pos) {
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += dy;
      }
    }
    shiftBox(buf.bounds);
  }
  shiftBox(h.object3D?.bounds);
  shiftBox(h.bounds);
  h.groundOffsetY = 0;
  return h;
}

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { cx: (minX + maxX + 1) * 0.5, cz: (minZ + maxZ + 1) * 0.5 };
}

function buildBronzePillarLamp(g, x, baseY, z, shaftH = 20) {
  g.box(x - 2, baseY, z - 2, x + 2, baseY + 3, z + 2, PALETTE.stoneLight, 'ashlar');
  g.box(x - 1, baseY + 4, z - 1, x + 1, baseY + shaftH, z + 1, PALETTE.bronzeDark, 'metal');
  g.box(x - 2, baseY + shaftH + 1, z - 2, x + 2, baseY + shaftH + 2, z + 2, PALETTE.bronzeBright, 'metal');
  g.box(x - 1, baseY + shaftH + 3, z - 1, x + 1, baseY + shaftH + 7, z + 1, PALETTE.lanternGlow, 'emissive_lamp');
  g.box(x - 2, baseY + shaftH + 8, z - 2, x + 2, baseY + shaftH + 9, z + 2, PALETTE.bronzeDark, 'metal');
}

function buildArchedClerestoryWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), PALETTE.stoneCream, 'ashlar');
    g.box(centerU - halfW - 3, y1 + 1, plane - 2, centerU + halfW + 3, y1 + 3, plane + outDir * (proj + 1), PALETTE.stoneCream, 'ashlar');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, PALETTE.stoneLight, 'ashlar');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, PALETTE.stoneLight, 'ashlar');
    // Bronze gothic mullions
    g.box(centerU, y0, plane, centerU, y1, plane + outDir * (proj - 1), PALETTE.bronzeDark, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir * (proj - 1), PALETTE.bronzeDark, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj - 1),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xd2e6ec,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, PALETTE.stoneCream, 'ashlar');
    g.box(plane - 2, y1 + 1, centerU - halfW - 3, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 3, PALETTE.stoneCream, 'ashlar');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, PALETTE.stoneLight, 'ashlar');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, PALETTE.stoneLight, 'ashlar');
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1, centerU, PALETTE.bronzeDark, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir * (proj - 1), midY, centerU + halfW, PALETTE.bronzeDark, 'metal');
    paneRecords.push({
      x: plane + outDir * (proj - 1),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint: 0xd2e6ec,
    });
  }
}

function buildReliefTabletNiche(g, { stamp, plane, outDir, centerZ }) {
  // Recessed stone relief tablet bay with carved bronze & cream bas-relief stele
  const xMin = Math.min(plane, plane + outDir * 2);
  const xMax = Math.max(plane, plane + outDir * 2);
  g.clearBox(xMin, FLOOR1_Y + 12, centerZ - 9, xMax, FLOOR1_Y + 36, centerZ + 9);
  // Carved stepped relief plaque inside the recessed niche
  g.box(plane - outDir, FLOOR1_Y + 14, centerZ - 7, plane + outDir, FLOOR1_Y + 34, centerZ + 7, PALETTE.stoneCream, 'ashlar');
  g.box(plane + outDir, FLOOR1_Y + 18, centerZ - 5, plane + outDir * 2, FLOOR1_Y + 30, centerZ + 5, PALETTE.bronzeMid, 'metal');
  g.box(plane + outDir, FLOOR1_Y + 22, centerZ - 2, plane + outDir * 3, FLOOR1_Y + 26, centerZ + 2, PALETTE.bronzeBright, 'metal');
  // Stone arch hood framing the relief niche
  const archStamp = (u0, v0, d0, u1, v1, d1, c, k) =>
    stamp(u0, v0, d0, u1, v1, d1, c, k || (c === PALETTE.bronzeBright ? 'brass' : 'ashlar'));
  archRing(archStamp, {
    center: centerZ,
    spring: FLOOR1_Y + 31,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: PALETTE.stoneCream,
    joint: PALETTE.stoneJoint,
    key: PALETTE.bronzeBright,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  const ashlarStamp = (s) => (u0, v0, d0, u1, v1, d1, c, k) =>
    s(u0, v0, d0, u1, v1, d1, c, k || 'ashlar');
  const portalArchStamp = (s) => (u0, v0, d0, u1, v1, d1, c, k) =>
    s(u0, v0, d0, u1, v1, d1, c, k || (c === PALETTE.bronzeBright || c === PALETTE.bronzeMid ? 'brass' : 'ashlar'));

  // 1. Solid Ashlar Corridor Plinth & Monumental Front/Rear Entry Steps (100% grounded to gy = 0)
  g.box(A - 8, 0, C - 8, B + 8, 6, D_WALL + 8, PALETTE.stoneDark, 'ashlar');
  g.box(A - 6, 7, C - 6, B + 6, GRADE - 2, D_WALL + 6, PALETTE.mossStone, 'stone');
  g.box(A - 4, GRADE - 1, C - 4, B + 4, GRADE, D_WALL + 4, PALETTE.stoneLight, 'ashlar');

  // Monumental front & rear stepped stone approaches (grounded to gy = 0)
  for (let s = 0; s < 4; s++) {
    const sy = GRADE - 1 - s * 2;
    const w = 24 + s * 2;
    const zF = D_WALL + 5 + s * 3;
    const zR = C - 5 - s * 3;
    g.box(MID_X - w, 0, zF, MID_X + w, sy, zF + 2, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.stoneMid, 'ashlar');
    g.box(MID_X - w, 0, zR - 2, MID_X + w, sy, zR, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.stoneMid, 'ashlar');
  }

  // 2. Main 1-Story Corridor Ashlar Walls (FLOOR1_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 5, PALETTE.stoneMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, D_WALL - 5, B, PLATE, D_WALL, PALETTE.stoneMid, 'ashlar');
  g.box(A, FLOOR1_Y + 1, C, A + 5, PLATE, D_WALL, PALETTE.stoneMid, 'ashlar');
  g.box(B - 5, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.stoneMid, 'ashlar');

  // Polished ceremonial mosaic floor with bronze inlay runners
  g.box(A + 5, FLOOR1_Y - 1, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, PALETTE.stoneDark, 'ashlar');
  g.box(MID_X - 14, FLOOR1_Y, C + 6, MID_X + 14, FLOOR1_Y, D_WALL - 6, PALETTE.stoneCream, 'ashlar');
  g.box(MID_X - 10, FLOOR1_Y, C + 6, MID_X + 10, FLOOR1_Y, D_WALL - 6, PALETTE.crimsonStone, 'ashlar');
  for (let mz = C + 14; mz <= D_WALL - 14; mz += 16) {
    g.box(MID_X - 14, FLOOR1_Y, mz, MID_X + 14, FLOOR1_Y, mz + 1, PALETTE.bronzeMid, 'metal');
  }

  // Projecting horizontal rusticated belt courses & grand entablature cornice on all 4 facades
  for (const [by, col, proj] of [
    [FLOOR1_Y + 8, PALETTE.stoneLight, 3],
    [MID_Y - 2, PALETTE.stoneCream, 4],
    [PLATE - 4, PALETTE.stoneCream, 5],
  ]) {
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, col, 'ashlar');
    g.box(A - proj, by, D_WALL - 1, B + proj, by + 2, D_WALL + proj, col, 'ashlar');
    g.box(A - proj, by, C - proj, A + 1, by + 2, D_WALL + proj, col, 'ashlar');
    g.box(B - 1, by, C - proj, B + proj, by + 2, D_WALL + proj, col, 'ashlar');
  }

  // 3. Full-Height Stepped Exterior Buttresses & Monumental Portal Pylons (grounded to gy = 0)
  const bayPierZs = [C + 4, 58, 90, 126, 158, D_WALL - 4];
  const bayCenterZs = [42, 74, 108, 142, 174];

  for (const pz of bayPierZs) {
    steppedPier(ashlarStamp(leftStamp), {
      center: pz,
      base: 0,
      spring: PLATE - 3,
      half: 3,
      stone: PALETTE.stoneDark,
      trim: PALETTE.stoneCream,
    });
    steppedPier(ashlarStamp(rightStamp), {
      center: pz,
      base: 0,
      spring: PLATE - 3,
      half: 3,
      stone: PALETTE.stoneDark,
      trim: PALETTE.stoneCream,
    });
    // Heavy projecting outer flying-buttress spurs grounded to gy = 0
    g.box(A - 10, 0, pz - 3, A - 3, FLOOR1_Y + 26, pz + 3, PALETTE.stoneDark, 'ashlar');
    g.box(A - 8, FLOOR1_Y + 27, pz - 2, A - 2, MID_Y + 8, pz + 2, PALETTE.stoneMid, 'ashlar');
    g.box(A - 6, MID_Y + 9, pz - 2, A - 1, PLATE - 2, pz + 2, PALETTE.stoneCream, 'ashlar');

    g.box(B + 3, 0, pz - 3, B + 10, FLOOR1_Y + 26, pz + 3, PALETTE.stoneDark, 'ashlar');
    g.box(B + 2, FLOOR1_Y + 27, pz - 2, B + 8, MID_Y + 8, pz + 2, PALETTE.stoneMid, 'ashlar');
    g.box(B + 1, MID_Y + 9, pz - 2, B + 6, PLATE - 2, pz + 2, PALETTE.stoneCream, 'ashlar');
  }

  // Front & Rear monumental stepped flanking pylons
  for (const px of [A + 4, MID_X - 24, MID_X + 24, B - 4]) {
    steppedPier(ashlarStamp(frontStamp), {
      center: px,
      base: 0,
      spring: PLATE - 3,
      half: 3,
      stone: PALETTE.stoneDark,
      trim: PALETTE.stoneCream,
    });
    steppedPier(ashlarStamp(rearStamp), {
      center: px,
      base: 0,
      spring: PLATE - 3,
      half: 3,
      stone: PALETTE.stoneDark,
      trim: PALETTE.stoneCream,
    });
  }

  // 4. Grand Front & Rear Open Walkable Stepped Stone Arch Portals
  for (let dx = -15; dx <= 15; dx++) {
    const archH = 30 + Math.floor(Math.sqrt(Math.max(0, 225 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 7, MID_X + dx, FLOOR1_Y + archH, D_WALL + 6);
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 6, MID_X + dx, FLOOR1_Y + archH, C + 7);
  }
  for (const stamp of [frontStamp, rearStamp]) {
    archRing(portalArchStamp(stamp), {
      center: MID_X,
      spring: FLOOR1_Y + 30,
      radius: 15,
      thickness: 4,
      depth: 4,
      stone: PALETTE.stoneCream,
      joint: PALETTE.stoneJoint,
      key: PALETTE.bronzeBright,
    });
    archRing(portalArchStamp(stamp), {
      center: MID_X,
      spring: FLOOR1_Y + 30,
      radius: 19,
      thickness: 3,
      depth: 2,
      stone: PALETTE.stoneLight,
      joint: PALETTE.stoneJoint,
      key: PALETTE.bronzeMid,
    });
  }

  // 5. Left & Right Ancient Historical Relief Tablet Niches (5 per side)
  for (const cz of bayCenterZs) {
    buildReliefTabletNiche(g, { stamp: leftStamp, plane: A, outDir: -1, centerZ: cz });
    buildReliefTabletNiche(g, { stamp: rightStamp, plane: B, outDir: 1, centerZ: cz });
  }

  // 6. Ribbed Stone Barrel Vault Roof + Gable Tympana + Bronze Ridge Crest & Skylight Lantern Band
  const halfSpan = Math.floor((B - A) * 0.5) + 4; // 58
  const vaultSteps = VAULT_TOP - PLATE; // 44
  for (let dy = 0; dy <= vaultSteps; dy++) {
    const y = PLATE + dy;
    const t = dy / vaultSteps;
    // Pointed ribbed imperial vault curve
    const inset = Math.round(Math.pow(t, 1.35) * (halfSpan - 8));
    const xL = A - 4 + inset;
    const xR = B + 4 - inset;
    if (xL >= xR) break;

    const roofMat = dy % 3 === 0 ? PALETTE.slateDark : dy % 3 === 1 ? PALETTE.slateMid : PALETTE.stoneDark;
    const roofMatKey = dy % 3 === 2 ? 'stone' : 'tile';
    // Outer stone vault ribs/shells (4 cells thick) leaving vaulted interior ceiling open
    g.box(xL, y, C - 4, xL + 4, y, D_WALL + 4, roofMat, roofMatKey);
    g.box(xR - 4, y, C - 4, xR, y, D_WALL + 4, roofMat, roofMatKey);

    // Front & Rear solid stone gable tympana
    if (xL + 4 <= xR - 4) {
      g.box(xL + 4, y, D_WALL - 4, xR - 4, y, D_WALL, PALETTE.stoneMid, 'ashlar');
      g.box(xL + 4, y, C, xR - 4, y, C + 4, PALETTE.stoneMid, 'ashlar');
      if (dy % 10 === 0) {
        g.box(xL + 2, y, D_WALL, xR - 2, y + 1, D_WALL + 2, PALETTE.stoneCream, 'ashlar');
        g.box(xL + 2, y, C - 2, xR - 2, y + 1, C, PALETTE.stoneCream, 'ashlar');
      }
    }

    // Transverse stone vault ribs both exterior & interior at every pier station
    for (const rz of bayPierZs) {
      g.box(xL - 1, y, rz - 2, xL + 6, y, rz + 2, PALETTE.stoneCream, 'ashlar');
      g.box(xR - 6, y, rz - 2, xR + 1, y, rz + 2, PALETTE.stoneCream, 'ashlar');
    }
  }

  // Raised central skylight lantern monitor along the vault ridge (y = VAULT_TOP - 2 .. VAULT_TOP + 12)
  g.box(MID_X - 11, VAULT_TOP - 2, C - 2, MID_X + 11, VAULT_TOP, D_WALL + 2, PALETTE.stoneCream, 'ashlar');
  g.box(MID_X - 10, VAULT_TOP + 1, C, MID_X - 8, VAULT_TOP + 11, D_WALL, PALETTE.stoneDark, 'ashlar');
  g.box(MID_X + 8, VAULT_TOP + 1, C, MID_X + 10, VAULT_TOP + 11, D_WALL, PALETTE.stoneDark, 'ashlar');
  g.box(MID_X - 10, VAULT_TOP + 1, C, MID_X + 10, VAULT_TOP + 11, C + 3, PALETTE.stoneDark, 'ashlar');
  g.box(MID_X - 10, VAULT_TOP + 1, D_WALL - 3, MID_X + 10, VAULT_TOP + 11, D_WALL, PALETTE.stoneDark, 'ashlar');
  // Bronze skylight lantern cap & ornate imperial ridge crest finials
  g.box(MID_X - 12, VAULT_TOP + 12, C - 3, MID_X + 12, VAULT_TOP + 14, D_WALL + 3, PALETTE.verdigris, 'metal');
  g.box(MID_X - 2, VAULT_TOP + 15, C - 2, MID_X + 2, VAULT_TOP + 17, D_WALL + 2, PALETTE.bronzeMid, 'metal');
  for (const fz of bayPierZs) {
    g.box(MID_X - 1, VAULT_TOP + 18, fz - 1, MID_X + 1, VAULT_TOP + 24, fz + 1, PALETTE.bronzeBright, 'metal');
  }

  // 7. Arched High Clerestory & Skylight Pass-Through Real Glass Windows (24 panes >= 18)
  // Left & Right upper clerestory arched windows (5 per side = 10)
  for (const cz of bayCenterZs) {
    buildArchedClerestoryWindow(g, { face: 'left', plane: A, centerU: cz, y0: MID_Y + 6, halfW: 7, height: 22, paneRecords });
    buildArchedClerestoryWindow(g, { face: 'right', plane: B, centerU: cz, y0: MID_Y + 6, halfW: 7, height: 22, paneRecords });
  }

  // Front & Rear flanking lower & upper windows + gable lunette windows (3 + 3 = 6)
  for (const [face, plane] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    buildArchedClerestoryWindow(g, { face, plane, centerU: A + 16, y0: MID_Y + 6, halfW: 6, height: 20, paneRecords });
    buildArchedClerestoryWindow(g, { face, plane, centerU: B - 16, y0: MID_Y + 6, halfW: 6, height: 20, paneRecords });
    buildArchedClerestoryWindow(g, { face, plane, centerU: MID_X, y0: PLATE + 10, halfW: 10, height: 18, paneRecords });
  }

  // Roof skylight lantern glass windows along both monitor flanks (4 per side = 8)
  for (const sz of [46, 86, 130, 170]) {
    buildArchedClerestoryWindow(g, { face: 'left', plane: MID_X - 9, centerU: sz, y0: VAULT_TOP + 2, halfW: 8, height: 8, paneRecords });
    buildArchedClerestoryWindow(g, { face: 'right', plane: MID_X + 9, centerU: sz, y0: VAULT_TOP + 2, halfW: 8, height: 8, paneRecords });
  }

  // 8. Hanging Ancient Imperial Long Tapestries & Colonnade Banners (16 clothParts >= 12, pin: 'top')
  for (const [cx, cy, cz, cw, ch, tint] of [
    // 4 Monumental exterior tapestries flanking front & rear arch portals
    [MID_X - 24, PLATE - 20, D_WALL + 4, 10, 34, 0x8f2d27],
    [MID_X + 24, PLATE - 20, D_WALL + 4, 10, 34, 0x8f2d27],
    [MID_X - 24, PLATE - 20, C - 4, 10, 34, 0x8f2d27],
    [MID_X + 24, PLATE - 20, C - 4, 10, 34, 0x8f2d27],
    // 6 Exterior bay heraldic banners along Left & Right eaves
    [A - 6, PLATE - 18, 58, 9, 28, 0xb89652],
    [A - 6, PLATE - 18, 108, 9, 28, 0x3b695e],
    [A - 6, PLATE - 18, 158, 9, 28, 0xb89652],
    [B + 6, PLATE - 18, 58, 9, 28, 0xb89652],
    [B + 6, PLATE - 18, 108, 9, 28, 0x3b695e],
    [B + 6, PLATE - 18, 158, 9, 28, 0xb89652],
    // 6 Tall interior imperial hall tapestries suspended between the interior vault piers
    [A + 10, PLATE - 18, 74, 11, 36, 0x8f2d27],
    [A + 10, PLATE - 18, 108, 11, 36, 0x3b695e],
    [A + 10, PLATE - 18, 142, 11, 36, 0x8f2d27],
    [B - 10, PLATE - 18, 74, 11, 36, 0x8f2d27],
    [B - 10, PLATE - 18, 108, 11, 36, 0x3b695e],
    [B - 10, PLATE - 18, 142, 11, 36, 0x8f2d27],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(cw * VS).toFixed(4),
      h: +(ch * VS).toFixed(4),
      tint,
    });
  }

  // 9. Spacious Walkable Interior: Sculpted Relief Colonnade, Stone Display Plinths & Bronze Pillar Lamps
  for (const pz of bayPierZs) {
    // Paired interior stone relief columns supporting the overhead vault ribs
    g.box(A + 6, FLOOR1_Y + 1, pz - 3, A + 13, FLOOR1_Y + 6, pz + 3, PALETTE.stoneLight, 'ashlar');
    g.box(A + 7, FLOOR1_Y + 7, pz - 2, A + 12, PLATE - 4, pz + 2, PALETTE.stoneCream, 'ashlar');
    g.box(A + 6, PLATE - 3, pz - 3, A + 14, PLATE, pz + 3, PALETTE.bronzeMid, 'metal');

    g.box(B - 13, FLOOR1_Y + 1, pz - 3, B - 6, FLOOR1_Y + 6, pz + 3, PALETTE.stoneLight, 'ashlar');
    g.box(B - 12, FLOOR1_Y + 7, pz - 2, B - 7, PLATE - 4, pz + 2, PALETTE.stoneCream, 'ashlar');
    g.box(B - 14, PLATE - 3, pz - 3, B - 6, PLATE, pz + 3, PALETTE.bronzeMid, 'metal');
  }

  // Stone exhibition display pedestals & carved relic stelae along interior side bays
  for (const cz of [42, 108, 174]) {
    // Left display plinth + relief stele
    g.box(A + 7, FLOOR1_Y + 1, cz - 7, A + 17, FLOOR1_Y + 11, cz + 7, PALETTE.stoneMid, 'ashlar');
    g.box(A + 6, FLOOR1_Y + 12, cz - 8, A + 18, FLOOR1_Y + 13, cz + 8, PALETTE.stoneCream, 'ashlar');
    g.box(A + 9, FLOOR1_Y + 14, cz - 4, A + 14, FLOOR1_Y + 26, cz + 4, PALETTE.bronzeMid, 'metal');
    // Right display plinth + relief stele
    g.box(B - 17, FLOOR1_Y + 1, cz - 7, B - 7, FLOOR1_Y + 11, cz + 7, PALETTE.stoneMid, 'ashlar');
    g.box(B - 18, FLOOR1_Y + 12, cz - 8, B - 6, FLOOR1_Y + 13, cz + 8, PALETTE.stoneCream, 'ashlar');
    g.box(B - 14, FLOOR1_Y + 14, cz - 4, B - 9, FLOOR1_Y + 26, cz + 4, PALETTE.bronzeMid, 'metal');
  }

  // Bronze standing pillar lamps lining both interior corridor flanks & exterior portals
  for (const lz of [58, 90, 126, 158]) {
    buildBronzePillarLamp(g, A + 19, FLOOR1_Y + 1, lz, 22);
    buildBronzePillarLamp(g, B - 19, FLOOR1_Y + 1, lz, 22);
  }
  buildBronzePillarLamp(g, MID_X - 20, FLOOR1_Y + 1, D_WALL + 4, 24);
  buildBronzePillarLamp(g, MID_X + 20, FLOOR1_Y + 1, D_WALL + 4, 24);
  buildBronzePillarLamp(g, MID_X - 20, FLOOR1_Y + 1, C - 4, 24);
  buildBronzePillarLamp(g, MID_X + 20, FLOOR1_Y + 1, C - 4, 24);

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [p.w, p.h],
        rotation: [0, p.rotY || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.048,
        phase: idx * 0.49,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'imperial_ashlar_corridor_plinth_and_buttress_footings',
  });

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = kineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;

  return shiftHandleY(handle, MIN_Y);
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_relief_vault_entry',
    role: 'enter_relief_vault_corridor',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.875 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.4 }) }),
  }),
  Object.freeze({
    id: 'sock_relief_vault_clue',
    role: 'inspect_imperial_relief',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.6, y: 0, z: 0.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -2.6, y: 1.25, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2, y: 0, z: 0.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([6.75, 10.5]),
  heightM: 5.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'relief_vault_south_door',
      kind: 'door',
      socket: 'sock_relief_vault_entry',
      at: Object.freeze([0, 0, 4.875]),
    }),
    Object.freeze({
      id: 'relief_vault_wall_clue',
      kind: 'clue',
      socket: 'sock_relief_vault_clue',
      at: Object.freeze([-2.6, 1.25, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[7,5.5,10.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,4.875],"yaw":0,"sizeM":[2,2.8,0.5],"options":["vault_arch"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"imperial_relief_vault_hall","floorId":0,"kind":"corridor","x":0,"z":0,"hx":3,"hz":4.875,"floorY":0,"ceiling":4.5}],"connectors":[],"targets":[{"id":"vault_hall_target","kind":"room","at":[0,0,0]}],"parts":[{"id":"entry_door","roomId":"imperial_relief_vault_hall"},{"id":"finish_trim","roomId":"imperial_relief_vault_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"imperial_relief_vault_hall","floorId":0,"kind":"corridor","x":0,"z":0,"hx":2.875,"hz":4.875,"floorY":0,"ceiling":4.5}],"connectors":[],"targets":[{"id":"vault_hall_target","kind":"room","at":[0.25,0,0]}],"parts":[{"id":"entry_door","roomId":"imperial_relief_vault_hall"},{"id":"finish_trim","roomId":"imperial_relief_vault_hall"}]},{"id":"vault_arch","kind":"door","frame":"stone_arch","sizeM":[2,2.8,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
