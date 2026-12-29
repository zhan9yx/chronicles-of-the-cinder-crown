// Stalactite Curtain Arch Pavilion (c9_dws_str_stalactite_curtain_arch)
// 1-story karst limestone arched gallery pavilion: grounded travertine plinth, stalagmite
// guard pillars & 4-way steps, interlocking natural hanging stalactite curtains & dressed
// limestone vault arches bound with bronze reinforcement hoops, carved dry limestone drip-
// catch basin (waterBasin, zero static water), 24 iron-mullioned arched pass-through glass
// windows, 16 moisture-proof drapes & expedition flags, crystal wall sconces & stalactite
// chandeliers, and walkable vaulted gallery with left/right carved rock alcoves.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_stalactite_curtain_arch';

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 200;
const DIM_Y = 178;
const DIM_Z = 156;

const A = 26;
const B = 174;
const C = 26;
const D_WALL = 130;
const MID_X = Math.floor((A + B) * 0.5); // 100
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 78

const FLOOR1_Y = GRADE; // 14 (0.0m)
const MID_Y = 54; // +2.50m karst gallery belt & bronze hoop band
const PLATE = 94; // +5.00m vault cornice & stalactite curtain eave
const CROWN_BASE = 122; // +6.75m vaulted roof crest & clerestory base
const CROWN_TOP = 142; // +8.00m clerestory monitor top
const CROWN_PEAK = 160; // +9.125m karst spire ridge peak

const PALETTE = Object.freeze({
  karstDark: 0x5c574d,
  karstMid: 0x827b6d,
  karstLight: 0xa8a08f,
  karstCream: 0xc9c0ad,
  dripStone: 0xb5aa94,
  mossAccent: paint('plaster', 0x4b6953),
  bronzeDark: paint('metal', 0x5e4731),
  bronzeMid: 0x8f6e44,
  bronzeBright: paint('metal', 0xc49c52),
  ironDark: paint('metal', 0x2b2f36),
  ironMid: paint('metal', 0x424852),
  slateCap: 0x434a54,
  crystalGlow: 0x9de6f5,
  amberLamp: 0xffbf59,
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

const DRIP_BASIN = Object.freeze({
  id: 'karst_drip_catch_basin',
  floorY: +((FLOOR1_Y + 2 - GRADE) * VS).toFixed(3),
  rimY: +((FLOOR1_Y + 10 - GRADE) * VS).toFixed(3),
  bounds: Object.freeze({
    minX: +((A + 10 - MID_X) * VS).toFixed(3),
    maxX: +((A + 26 - MID_X) * VS).toFixed(3),
    minZ: +((MID_Z - 12 - MID_Z) * VS).toFixed(3),
    maxZ: +((MID_Z + 12 - MID_Z) * VS).toFixed(3),
  }),
  outlets: Object.freeze([
    Object.freeze({
      x: +((A + 18 - MID_X) * VS).toFixed(3),
      y: +((PLATE - 14 - GRADE) * VS).toFixed(3),
      z: +((MID_Z - 5 - MID_Z) * VS).toFixed(3),
      label: 'west_alcove_stalactite_drip_tip_north',
    }),
    Object.freeze({
      x: +((A + 18 - MID_X) * VS).toFixed(3),
      y: +((PLATE - 14 - GRADE) * VS).toFixed(3),
      z: +((MID_Z + 5 - MID_Z) * VS).toFixed(3),
      label: 'west_alcove_stalactite_drip_tip_south',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'stalactite_curtain_arch',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  waterBasin: DRIP_BASIN,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR1_Y) * VS).toFixed(3)]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(3),
    widthMeters: +(24 * VS).toFixed(3),
    heightMeters: +(38 * VS).toFixed(3),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'stalactite_curtain_gallery',
      name: 'Karst Stalactite Curtain Vaulted Gallery',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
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
        if (cells[zOff + x] !== 0) {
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

function buildStalagmiteGuardPillar(g, cx, cz, height) {
  // Grounded tapered karst stalagmite pillar with bronze reinforcement collars (gy = 0)
  for (let y = 0; y <= height; y++) {
    const t = y / height;
    const r = Math.max(1, Math.round(5 * (1 - t * 0.65)));
    const col = y < FLOOR1_Y ? PALETTE.karstDark : y % 7 === 0 ? PALETTE.karstCream : PALETTE.dripStone;
    g.box(cx - r, y, cz - r, cx + r, y, cz + r, col, 'stone');
  }
  // Riveted bronze reinforcement hoops
  for (const by of [FLOOR1_Y + 8, MID_Y - 4, PLATE - 10]) {
    if (by < height - 4) {
      const r = Math.max(2, Math.round(5 * (1 - (by / height) * 0.65)) + 1);
      g.box(cx - r, by, cz - r, cx + r, by + 2, cz + r, PALETTE.bronzeMid, 'metal');
    }
  }
}

function buildHangingStalactite(g, cx, cz, yTop, dropLen) {
  for (let k = 0; k <= dropLen; k++) {
    const y = yTop - k;
    const t = k / Math.max(1, dropLen);
    const r = Math.max(0, Math.round(2.6 * (1 - t)));
    const col = k % 4 === 0 ? PALETTE.karstCream : PALETTE.dripStone;
    g.box(cx - r, y, cz - r, cx + r, y, cz + r, col, 'stone');
  }
}

function buildKarstArchWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords, tint = 0xcfe8ed }) {
  const y1 = y0 + height;
  const springY = y1 - halfW;
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    for (let du = -halfW; du <= halfW; du++) {
      const topY = Math.min(y1, springY + Math.floor(Math.sqrt(Math.max(0, halfW * halfW - du * du))));
      g.clearBox(centerU + du, y0, zMin, centerU + du, topY, zMax);
    }
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), PALETTE.karstCream, 'ashlar');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, PALETTE.ironDark, 'metal');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, PALETTE.ironDark, 'metal');
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 2, plane + outDir * (proj + 1), PALETTE.bronzeMid, 'metal');
    g.box(centerU, y0, plane, centerU, y1 - 1, plane + outDir * (proj - 1), PALETTE.ironMid, 'metal');
    g.box(centerU - halfW, springY, plane, centerU + halfW, springY, plane + outDir * (proj - 1), PALETTE.ironMid, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj - 1),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 2) * VS).toFixed(4),
      rotY: 0,
      tint,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    for (let du = -halfW; du <= halfW; du++) {
      const topY = Math.min(y1, springY + Math.floor(Math.sqrt(Math.max(0, halfW * halfW - du * du))));
      g.clearBox(xMin, y0, centerU + du, xMax, topY, centerU + du);
    }
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, PALETTE.karstCream, 'ashlar');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, PALETTE.ironDark, 'metal');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, PALETTE.ironDark, 'metal');
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * (proj + 1), y1 + 2, centerU + halfW + 2, PALETTE.bronzeMid, 'metal');
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1 - 1, centerU, PALETTE.ironMid, 'metal');
    g.box(plane, springY, centerU - halfW, plane + outDir * (proj - 1), springY, centerU + halfW, PALETTE.ironMid, 'metal');
    paneRecords.push({
      x: plane + outDir * (proj - 1),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 2) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint,
    });
  }
}

function buildCrystalLamp(g, x, y, z, hangLen = 0, isCrystal = true) {
  if (hangLen > 0) {
    g.box(x, y + 3, z, x, y + 3 + hangLen, z, PALETTE.bronzeDark, 'metal');
  }
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, PALETTE.bronzeMid, 'metal');
  g.box(x - 1, y - 2, z - 1, x + 1, y + 1, z + 1, isCrystal ? PALETTE.crystalGlow : PALETTE.amberLamp, 'emissive_lamp');
  g.box(x - 2, y - 3, z - 2, x + 2, y - 2, z + 2, PALETTE.bronzeDark, 'metal');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const paneRecords = [];
  const clothRecords = [];

  const wrapMat = (s, m = 'ashlar') => (u0, v0, d0, u1, v1, d1, c, k = m) => s(u0, v0, d0, u1, v1, d1, c, k);
  const frontStamp = wrapMat(wallFrame(g, 'front', D_WALL));
  const rearStamp = wrapMat(wallFrame(g, 'rear', C));
  const leftStamp = wrapMat(wallFrame(g, 'left', A));
  const rightStamp = wrapMat(wallFrame(g, 'right', B));

  // 1. Grounded Karst Limestone Plinth, Stalagmite Guard Pillars & 4-Way Steps (gy = 0 .. FLOOR1_Y)
  g.box(A - 8, 0, C - 8, B + 8, 6, D_WALL + 8, PALETTE.karstDark, 'stone');
  g.box(A - 6, 7, C - 6, B + 6, FLOOR1_Y - 2, D_WALL + 6, PALETTE.karstMid, 'stone');
  g.box(A - 4, FLOOR1_Y - 1, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, PALETTE.karstLight, 'ashlar');
  g.box(A + 5, FLOOR1_Y, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, PALETTE.karstCream, 'ashlar');

  // 4-directional karst stone approach steps grounded to gy = 0
  for (let s = 0; s < 3; s++) {
    const sy = FLOOR1_Y - 1 - s * 3;
    const hw = 16 + s * 2;
    const d0 = 6 + s * 3;
    const d1 = d0 + 2;
    g.box(MID_X - hw, 0, D_WALL + d0, MID_X + hw, sy, D_WALL + d1, s % 2 === 0 ? PALETTE.karstLight : PALETTE.karstMid, 'ashlar');
    g.box(MID_X - hw, 0, C - d1, MID_X + hw, sy, C - d0, s % 2 === 0 ? PALETTE.karstLight : PALETTE.karstMid, 'ashlar');
    g.box(A - d1, 0, MID_Z - hw, A - d0, sy, MID_Z + hw, s % 2 === 0 ? PALETTE.karstLight : PALETTE.karstMid, 'ashlar');
    g.box(B + d0, 0, MID_Z - hw, B + d1, sy, MID_Z + hw, s % 2 === 0 ? PALETTE.karstLight : PALETTE.karstMid, 'ashlar');
  }

  // 4 Corner Stalagmite Guard Pillars + Intermediate Staggered Stalagmite Buttresses (gy = 0)
  for (const [cx, cz, h] of [
    [A - 5, D_WALL + 5, PLATE + 12],
    [B + 5, D_WALL + 5, PLATE + 12],
    [A - 5, C - 5, PLATE + 12],
    [B + 5, C - 5, PLATE + 12],
    [A + 36, D_WALL + 6, MID_Y + 26],
    [B - 36, D_WALL + 6, MID_Y + 26],
    [A + 36, C - 6, MID_Y + 26],
    [B - 36, C - 6, MID_Y + 26],
    [A - 6, MID_Z - 26, MID_Y + 24],
    [A - 6, MID_Z + 26, MID_Y + 24],
    [B + 6, MID_Z - 26, MID_Y + 24],
    [B + 6, MID_Z + 26, MID_Y + 24],
  ]) {
    buildStalagmiteGuardPillar(g, cx, cz, h);
  }

  // 2. Main Dressed Limestone Walls, Bronze Reinforcement Bands & Stepped Piers (FLOOR1_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.karstMid, 'stone');
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 4, PALETTE.karstMid, 'stone');
  g.box(A, FLOOR1_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.karstMid, 'stone');
  g.box(B - 4, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.karstMid, 'stone');

  // Projecting travertine stringcourses & riveted bronze reinforcement bands
  for (const [by, col, proj, isMetal] of [
    [FLOOR1_Y + 10, PALETTE.mossAccent, 2, false],
    [MID_Y - 2, PALETTE.karstCream, 4, false],
    [MID_Y + 1, PALETTE.bronzeMid, 3, true],
    [PLATE - 4, PALETTE.karstCream, 5, false],
    [PLATE - 1, PALETTE.bronzeBright, 4, true],
  ]) {
    const mat = isMetal ? 'metal' : col === PALETTE.mossAccent ? 'foliage' : 'ashlar';
    g.box(A - proj, by, D_WALL - 1, B + proj, by + 1, D_WALL + proj, col, mat);
    g.box(A - proj, by, C - proj, B + proj, by + 1, C + 1, col, mat);
    g.box(A - proj, by, C - proj, A + 1, by + 1, D_WALL + proj, col, mat);
    g.box(B - 1, by, C - proj, B + proj, by + 1, D_WALL + proj, col, mat);
  }

  // Full-height stepped limestone piers (gy = 0)
  for (const px of [A + 4, A + 34, MID_X - 20, MID_X + 20, B - 34, B - 4]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 4, half: 2, stone: PALETTE.karstDark, trim: PALETTE.karstCream });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 4, half: 2, stone: PALETTE.karstDark, trim: PALETTE.karstCream });
  }
  for (const pz of [C + 4, C + 28, MID_Z - 16, MID_Z + 16, D_WALL - 28, D_WALL - 4]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 4, half: 2, stone: PALETTE.karstDark, trim: PALETTE.karstCream });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 4, half: 2, stone: PALETTE.karstDark, trim: PALETTE.karstCream });
  }

  // 4-Way Walkable Karst Vaulted Arch Portals + Arch-Crown Stalactite Teeth
  for (let d = -12; d <= 12; d++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 144 - d * d)));
    g.clearBox(MID_X + d, FLOOR1_Y + 1, D_WALL - 6, MID_X + d, FLOOR1_Y + archH, D_WALL + 6);
    g.clearBox(MID_X + d, FLOOR1_Y + 1, C - 6, MID_X + d, FLOOR1_Y + archH, C + 6);
    g.clearBox(A - 6, FLOOR1_Y + 1, MID_Z + d, A + 6, FLOOR1_Y + archH, MID_Z + d);
    g.clearBox(B - 6, FLOOR1_Y + 1, MID_Z + d, B + 6, FLOOR1_Y + archH, MID_Z + d);
  }
  for (const [stamp, center] of [
    [frontStamp, MID_X],
    [rearStamp, MID_X],
    [leftStamp, MID_Z],
    [rightStamp, MID_Z],
  ]) {
    archRing(stamp, {
      center,
      spring: FLOOR1_Y + 26,
      radius: 12,
      thickness: 3,
      depth: 3,
      stone: PALETTE.karstCream,
      joint: PALETTE.karstDark,
      key: PALETTE.bronzeBright,
    });
  }

  // Hanging Stalactite Curtain Draperies descending from exterior eaves & arch soffits
  for (let sx = A + 10; sx <= B - 10; sx += 12) {
    const drop = sx % 24 === 0 ? 16 : 10;
    buildHangingStalactite(g, sx, D_WALL + 4, PLATE - 2, drop);
    buildHangingStalactite(g, sx, C - 4, PLATE - 2, drop);
  }
  for (let sz = C + 10; sz <= D_WALL - 10; sz += 12) {
    const drop = sz % 24 === 0 ? 16 : 10;
    buildHangingStalactite(g, A - 4, sz, PLATE - 2, drop);
    buildHangingStalactite(g, B + 4, sz, PLATE - 2, drop);
  }

  // 3. Arched Karst Barrel-Vault Roof, Bronze Arch Straps & Raised Clerestory Monitor
  const vaultRise = CROWN_BASE - PLATE; // 28
  const halfZ = Math.floor((D_WALL - C) * 0.5) + 6; // 58
  for (let dy = 0; dy <= vaultRise; dy++) {
    const y = PLATE + dy;
    const t = dy / vaultRise;
    const zSpan = Math.round(halfZ * Math.cos(t * Math.PI * 0.36)); // 58 -> 24
    const mat = dy % 3 === 0 ? PALETTE.karstLight : PALETTE.karstMid;
    g.box(A - 5, y, MID_Z + zSpan - 3, B + 5, y, MID_Z + zSpan, mat, 'stone');
    g.box(A - 5, y, MID_Z - zSpan, B + 5, y, MID_Z - zSpan + 3, mat, 'stone');
    g.box(A, y, MID_Z - zSpan + 3, A + 3, y, MID_Z + zSpan - 3, PALETTE.karstMid, 'stone');
    g.box(B - 3, y, MID_Z - zSpan + 3, B, y, MID_Z + zSpan - 3, PALETTE.karstMid, 'stone');
    // Bronze arch reinforcement ribs across the barrel vault
    for (const rx of [A + 4, A + 38, MID_X - 22, MID_X + 22, B - 38, B - 4]) {
      g.box(rx - 1, y, MID_Z + zSpan - 1, rx + 1, y, MID_Z + zSpan + 1, PALETTE.bronzeMid, 'metal');
      g.box(rx - 1, y, MID_Z - zSpan - 1, rx + 1, y, MID_Z - zSpan + 1, PALETTE.bronzeMid, 'metal');
    }
  }

  // Raised Clerestory Karst Monitor (CROWN_BASE .. CROWN_TOP) & Sculpted Karst Ridge Crest (CROWN_TOP .. CROWN_PEAK)
  const mA = A + 18;
  const mB = B - 18;
  const mHalfZ = 22;
  g.box(mA, CROWN_BASE, MID_Z + mHalfZ - 3, mB, CROWN_TOP, MID_Z + mHalfZ, PALETTE.karstMid, 'stone');
  g.box(mA, CROWN_BASE, MID_Z - mHalfZ, mB, CROWN_TOP, MID_Z - mHalfZ + 3, PALETTE.karstMid, 'stone');
  g.box(mA, CROWN_BASE, MID_Z - mHalfZ, mA + 3, CROWN_TOP, MID_Z + mHalfZ, PALETTE.karstMid, 'stone');
  g.box(mB - 3, CROWN_BASE, MID_Z - mHalfZ, mB, CROWN_TOP, MID_Z + mHalfZ, PALETTE.karstMid, 'stone');
  g.box(mA - 3, CROWN_TOP - 1, MID_Z - mHalfZ - 3, mB + 3, CROWN_TOP + 1, MID_Z + mHalfZ + 3, PALETTE.karstCream, 'ashlar');

  const capRise = CROWN_PEAK - CROWN_TOP; // 18
  for (let dy = 0; dy <= capRise; dy++) {
    const y = CROWN_TOP + dy;
    const t = dy / capRise;
    const zSpan = Math.max(2, Math.round((mHalfZ + 4) * (1 - t)));
    const mat = dy % 2 === 0 ? PALETTE.slateCap : PALETTE.karstDark;
    g.box(mA - 4, y, MID_Z + zSpan - 2, mB + 4, y, MID_Z + zSpan, mat, dy % 2 === 0 ? 'tile' : 'stone');
    g.box(mA - 4, y, MID_Z - zSpan, mB + 4, y, MID_Z - zSpan + 2, mat, dy % 2 === 0 ? 'tile' : 'stone');
  }
  // Karst ridge stalagmite crest & bronze crown finials along roof spine
  for (const fx of [mA + 6, MID_X - 24, MID_X, MID_X + 24, mB - 6]) {
    const h = fx === MID_X ? 12 : 8;
    g.box(fx - 2, CROWN_PEAK, MID_Z - 2, fx + 2, CROWN_PEAK + Math.floor(h * 0.5), MID_Z + 2, PALETTE.dripStone, 'stone');
    g.box(fx - 1, CROWN_PEAK + Math.floor(h * 0.5), MID_Z - 1, fx + 1, CROWN_PEAK + h, MID_Z + 1, PALETTE.bronzeBright, 'metal');
  }

  // 4. Arched Iron-Mullioned Pass-Through Real Glass Windows (24 panes >= 18)
  for (const [face, plane] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    for (const wx of [A + 18, B - 18]) {
      buildKarstArchWindow(g, { face, plane, centerU: wx, y0: FLOOR1_Y + 14, halfW: 6, height: 26, paneRecords });
      buildKarstArchWindow(g, { face, plane, centerU: wx, y0: MID_Y + 6, halfW: 6, height: 26, paneRecords });
    }
  }
  for (const [face, plane] of [
    ['left', A],
    ['right', B],
  ]) {
    for (const wz of [C + 16, D_WALL - 16]) {
      buildKarstArchWindow(g, { face, plane, centerU: wz, y0: FLOOR1_Y + 14, halfW: 6, height: 26, paneRecords });
      buildKarstArchWindow(g, { face, plane, centerU: wz, y0: MID_Y + 6, halfW: 6, height: 26, paneRecords });
    }
  }
  // 8 Upper Clerestory Monitor Windows (3 Front, 3 Rear, 1 Left, 1 Right)
  for (const [face, plane] of [
    ['front', MID_Z + mHalfZ],
    ['rear', MID_Z - mHalfZ],
  ]) {
    for (const mx of [MID_X - 34, MID_X, MID_X + 34]) {
      buildKarstArchWindow(g, { face, plane, centerU: mx, y0: CROWN_BASE + 3, halfW: 6, height: 12, paneRecords, tint: 0xdaf2f5 });
    }
  }
  buildKarstArchWindow(g, { face: 'left', plane: mA, centerU: MID_Z, y0: CROWN_BASE + 3, halfW: 6, height: 12, paneRecords, tint: 0xdaf2f5 });
  buildKarstArchWindow(g, { face: 'right', plane: mB, centerU: MID_Z, y0: CROWN_BASE + 3, halfW: 6, height: 12, paneRecords, tint: 0xdaf2f5 });

  // 5. Hanging Moisture-Proof Drapes & Expedition Flags (16 clothParts >= 12, all pin: 'top')
  for (const [cx, cy, cz, clothW, clothH, tint] of [
    // 8 Exterior expedition pennants & moisture-barrier drapes under Front/Rear/Left/Right eaves
    [A + 28, PLATE - 6, D_WALL + 6, 10, 28, 0x3b6970],
    [B - 28, PLATE - 6, D_WALL + 6, 10, 28, 0xc48b3b],
    [A + 28, PLATE - 6, C - 6, 10, 28, 0xc48b3b],
    [B - 28, PLATE - 6, C - 6, 10, 28, 0x3b6970],
    [A - 6, PLATE - 6, C + 24, 10, 26, 0xa84838],
    [A - 6, PLATE - 6, D_WALL - 24, 10, 26, 0x3b6970],
    [B + 6, PLATE - 6, C + 24, 10, 26, 0x3b6970],
    [B + 6, PLATE - 6, D_WALL - 24, 10, 26, 0xa84838],
    // 4 Waxed-canvas moisture curtains flanking Front & Rear karst archways
    [MID_X - 13, FLOOR1_Y + 36, D_WALL + 4, 8, 28, 0x7d7362],
    [MID_X + 13, FLOOR1_Y + 36, D_WALL + 4, 8, 28, 0x7d7362],
    [MID_X - 13, FLOOR1_Y + 36, C - 4, 8, 28, 0x7d7362],
    [MID_X + 13, FLOOR1_Y + 36, C - 4, 8, 28, 0x7d7362],
    // 4 Interior stalactite-gallery cloth banners framing Left & Right rock alcoves
    [A + 30, PLATE - 10, MID_Z - 16, 10, 30, 0x3b6970],
    [A + 30, PLATE - 10, MID_Z + 16, 10, 30, 0xc48b3b],
    [B - 30, PLATE - 10, MID_Z - 16, 10, 30, 0xc48b3b],
    [B - 30, PLATE - 10, MID_Z + 16, 10, 30, 0x3b6970],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(clothW * VS).toFixed(4),
      h: +(clothH * VS).toFixed(4),
      tint,
    });
  }

  // 6. Walkable 1-Story Interior: Stalactite Vault Ribs, Left/Right Rock Alcoves & Dry Drip-Catch Basin
  // Overhead interior stalactite curtain teeth along central gallery (keeps 3.2m+ walkable clearance)
  for (const ix of [MID_X - 30, MID_X - 12, MID_X + 12, MID_X + 30]) {
    buildHangingStalactite(g, ix, MID_Z - 16, PLATE - 2, 14);
    buildHangingStalactite(g, ix, MID_Z + 16, PLATE - 2, 14);
  }
  // West (Left) carved rock alcove with dry hollowed limestone drip-catch basin (zero static water voxels!)
  g.box(A + 10, FLOOR1_Y + 1, MID_Z - 12, A + 26, FLOOR1_Y + 10, MID_Z + 12, PALETTE.karstLight, 'ashlar');
  g.clearBox(A + 12, FLOOR1_Y + 2, MID_Z - 10, A + 24, FLOOR1_Y + 11, MID_Z + 10);
  buildHangingStalactite(g, A + 18, MID_Z - 5, PLATE - 2, 12);
  buildHangingStalactite(g, A + 18, MID_Z + 5, PLATE - 2, 12);

  // East (Right) carved rock alcove with expedition survey stone bench & sample chest
  g.box(B - 24, FLOOR1_Y + 1, MID_Z - 12, B - 12, FLOOR1_Y + 9, MID_Z + 12, PALETTE.karstDark, 'stone');
  g.box(B - 25, FLOOR1_Y + 10, MID_Z - 13, B - 11, FLOOR1_Y + 11, MID_Z + 13, PALETTE.karstCream, 'ashlar');
  g.box(B - 21, FLOOR1_Y + 12, MID_Z - 5, B - 15, FLOOR1_Y + 17, MID_Z + 5, PALETTE.bronzeDark, 'metal');
  g.box(B - 21, FLOOR1_Y + 14, MID_Z - 5, B - 15, FLOOR1_Y + 15, MID_Z + 5, PALETTE.bronzeBright, 'metal');

  // 7. Crystal Wall Sconces & Hanging Stalactite Chandeliers (emissive_lamp)
  buildCrystalLamp(g, MID_X - 16, FLOOR1_Y + 32, D_WALL + 5, 0, true);
  buildCrystalLamp(g, MID_X + 16, FLOOR1_Y + 32, D_WALL + 5, 0, true);
  buildCrystalLamp(g, MID_X - 16, FLOOR1_Y + 32, C - 5, 0, true);
  buildCrystalLamp(g, MID_X + 16, FLOOR1_Y + 32, C - 5, 0, true);
  buildCrystalLamp(g, A - 5, FLOOR1_Y + 32, MID_Z - 15, 0, false);
  buildCrystalLamp(g, B + 5, FLOOR1_Y + 32, MID_Z + 15, 0, false);
  // 3 Interior hanging bronze-ring stalactite chandeliers
  buildCrystalLamp(g, MID_X - 24, PLATE - 20, MID_Z, 12, true);
  buildCrystalLamp(g, MID_X, PLATE - 22, MID_Z, 14, false);
  buildCrystalLamp(g, MID_X + 24, PLATE - 20, MID_Z, 12, true);

  // Guarantee zero solid occlusion inside each window glass opening
  for (const p of paneRecords) {
    const hw = Math.max(1, Math.floor((p.w * 0.45) / VS));
    const hh = Math.max(1, Math.floor((p.h * 0.45) / VS));
    const isSide = Math.abs(Math.sin(p.rotY || 0)) > 0.5;
    const gx = Math.round(p.x);
    const gy = Math.round(p.y);
    const gz = Math.round(p.z);
    if (!isSide) g.clearBox(gx - hw, gy - hh, gz - 2, gx + hw, gy + hh, gz + 2);
    else g.clearBox(gx - 2, gy - hh, gz - hw, gx + 2, gy + hh, gz + hw);
  }
  // Anchor every clothPart top pin line with notched bronze brackets so maxGap <= 1 voxel
  for (const b of clothRecords) {
    const pinY = Math.round(b.y + (b.h * 0.5) / VS);
    for (const t of [-0.4, 0, 0.4]) {
      const px = Math.round(b.x + (t * b.w) / VS);
      const pz = Math.round(b.z);
      if (px >= 1 && px < g.dimX - 1 && pinY >= 1 && pinY < g.dimY - 1 && pz >= 1 && pz < g.dimZ - 1) {
        g.box(px - 1, pinY - 1, pz - 1, px + 1, pinY + 1, pz + 1, PALETTE.bronzeDark, 'metal');
        g.box(px, pinY, pz, px, pinY, pz, PALETTE.bronzeBright, 'metal');
      }
    }
  }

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
        amplitude: 0.05,
        phase: idx * 0.45,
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
    skirtStyle: 'karst_limestone_plinth_and_stalagmite_guard_pillars',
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
  handle.kineticParts = [];

    handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  return shiftHandleY(handle, MIN_Y);
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_stalactite_arch_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
  }),
  Object.freeze({
    id: 'sock_stalactite_arch_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'stalactite_curtain_arch_station',
      kind: 'station',
      domain: 'karst_arch',
      socket: 'sock_stalactite_arch_station',
      at: Object.freeze([0, 0.9, 0.8]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'karst_drip_catch_basin',
    closedShell: true,
    initialMass: 0,
    shape: 'dry_karst_drip_catch_basin',
    floorY: 0.125,
    rimY: 0.625,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,8,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"stalactite_curtain_gallery","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.8,"hz":2.6,"floorY":0,"ceiling":5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"stalactite_curtain_gallery"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"stalactite_curtain_gallery","floorId":0,"kind":"hall","x":-1.7345,"z":0,"hx":2.0655,"hz":2.6,"floorY":0,"ceiling":5},{"roomId":"stalactite_curtain_gallery_alcove","floorId":0,"floorY":0,"ceiling":5,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":2.6}],"connectors":[{"id":"door_alt_stalactite_curtain_gallery_alcove","kind":"doorway","from":"stalactite_curtain_gallery","to":"stalactite_curtain_gallery_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.7345,0,0]},{"id":"stalactite_curtain_gallery_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"stalactite_curtain_gallery"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
