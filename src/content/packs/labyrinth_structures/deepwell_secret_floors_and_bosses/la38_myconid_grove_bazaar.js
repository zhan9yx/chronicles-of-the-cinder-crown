// Myconid Grove Underground Bazaar Pavilion (c9_dws_enc_myconid_grove_bazaar)
// 1-story semi-open subterranean fungal market hall: mossy dressed-stone plinth & 4-way steps,
// stone-and-fungal-timber walls with exterior cantilevered market stalls & wicker mushroom racks,
// 4 corner glowing mini-mushroom cluster pillars, giant multi-tiered spotted mushroom-cap dome
// with radial cream gill ribs & clerestory ring, 16 woven mycelium awnings/curtains, 24 arched
// glass windows, cyan-violet spore lanterns, and interior curved counter, balance-scale table & stools.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_myconid_grove_bazaar';

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 188;
const DIM_Y = 178;
const DIM_Z = 188;

const A = 28;
const B = 160;
const C = 28;
const D_WALL = 160;
const MID_X = Math.floor((A + B) * 0.5); // 94
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 94

const FLOOR1_Y = GRADE; // 14 (0.0m)
const MID_Y = 50; // +2.25m market belt & window sill
const PLATE = 88; // +4.625m underside of giant mushroom-cap gill canopy
const CAP_DRUM_Y = 104; // +5.625m clerestory cap-drum base
const CAP_CROWN_Y = 122; // +6.75m upper mushroom crown dome base
const CAP_TOP = 158; // +9.0m main mushroom cap peak

const qPaint = (kind, hex, step = 2) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x - (x % step), y - (y % step), z - (z % step));
};

const PALETTE = Object.freeze({
  stoneDark: qPaint('ashlar', 0x3b4240, 10),
  stoneMid: qPaint('ashlar', 0x565f5c, 10),
  stoneLight: qPaint('ashlar', 0x77807c, 10),
  stoneJoint: qPaint('ashlar', 0x2e3533, 8),
  mossStone: qPaint('scale', 0x436149, 8),
  mossBright: qPaint('scale', 0x587d59, 8),
  fungalWoodDark: qPaint('timber', 0x4a3630, 8),
  fungalWoodMid: qPaint('timber', 0x6b4f45, 8),
  fungalStalk: qPaint('plaster', 0xc2b69b, 8),
  gillCream: qPaint('plaster', 0xd9cfa8, 10),
  capPlum: qPaint('glaze', 0x5c3663, 10),
  capTeal: qPaint('glaze', 0x34696e, 10),
  capSpot: qPaint('glaze', 0x8ad4cf, 4),
  basketWicker: qPaint('thatch', 0xa68353, 4),
  driedCapRed: paint('scale', 0xa64b3c),
  driedCapGold: paint('scale', 0xc99642),
  brassScale: paint('metal', 0xc49c48),
  ironDark: qPaint('metal', 0x2c3238, 4),
  sporeGlow: 0x99e0ff,
  violetGlow: 0xc49eff,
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
  shortName: 'myconid_grove_bazaar',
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
    widthMeters: +(26 * VS).toFixed(3),
    heightMeters: +(38 * VS).toFixed(3),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'myconid_bazaar_hall',
      name: 'Myconid Grove Underground Bazaar Hall',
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

function buildSporeLantern(g, x, y, z, hangLen = 5, isViolet = false) {
  g.box(x, y + 3, z, x, y + 3 + hangLen, z, PALETTE.fungalWoodDark);
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, PALETTE.capTeal);
  g.box(x - 1, y - 2, z - 1, x + 1, y + 1, z + 1, isViolet ? PALETTE.violetGlow : PALETTE.sporeGlow, 'emissive_lamp');
  g.box(x - 2, y - 3, z - 2, x + 2, y - 3, z + 2, PALETTE.fungalWoodMid);
}

function buildCornerMushroomCluster(g, cx, cz) {
  // Grounded mossy stone socket (gy = 0)
  g.box(cx - 5, 0, cz - 5, cx + 5, GRADE + 3, cz + 5, PALETTE.mossStone);
  // Tall primary fungal stalk + glowing teal-plum cap
  g.box(cx - 2, GRADE + 4, cz - 2, cx + 2, GRADE + 28, cz + 2, PALETTE.fungalStalk);
  g.box(cx - 6, GRADE + 28, cz - 6, cx + 6, GRADE + 30, cz + 6, PALETTE.sporeGlow, 'emissive_lamp');
  g.box(cx - 7, GRADE + 31, cz - 7, cx + 7, GRADE + 34, cz + 7, PALETTE.capPlum);
  g.box(cx - 5, GRADE + 35, cz - 5, cx + 5, GRADE + 37, cz + 5, PALETTE.capTeal);
  // Secondary small companion mushroom
  g.box(cx + 3, GRADE + 4, cz + 2, cx + 5, GRADE + 16, cz + 4, PALETTE.fungalStalk);
  g.box(cx + 1, GRADE + 16, cz, cx + 7, GRADE + 17, cz + 6, PALETTE.violetGlow, 'emissive_lamp');
  g.box(cx, GRADE + 18, cz - 1, cx + 8, GRADE + 20, cz + 7, PALETTE.capTeal);
}

function buildFungalArchWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords, tint = 0xcbe8ee }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), PALETTE.fungalStalk);
    g.box(centerU - halfW - 3, y1 + 1, plane - 2, centerU + halfW + 3, y1 + 3, plane + outDir * (proj + 1), PALETTE.fungalWoodDark);
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, PALETTE.fungalWoodMid);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, PALETTE.fungalWoodMid);
    g.box(centerU, y0, plane, centerU, y1, plane + outDir * (proj - 1), PALETTE.gillCream);
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir * (proj - 1), PALETTE.gillCream);
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj - 1),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, PALETTE.fungalStalk);
    g.box(plane - 2, y1 + 1, centerU - halfW - 3, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 3, PALETTE.fungalWoodDark);
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, PALETTE.fungalWoodMid);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, PALETTE.fungalWoodMid);
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1, centerU, PALETTE.gillCream);
    g.box(plane, midY, centerU - halfW, plane + outDir * (proj - 1), midY, centerU + halfW, PALETTE.gillCream);
    paneRecords.push({
      x: plane + outDir * (proj - 1),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint,
    });
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const _fnMat = new Map([
    [PALETTE.stoneDark, 'ashlar'], [PALETTE.stoneMid, 'ashlar'],
    [PALETTE.stoneLight, 'ashlar'], [PALETTE.stoneJoint, 'ashlar'],
    [PALETTE.mossStone, 'foliage'], [PALETTE.mossBright, 'foliage'],
    [PALETTE.fungalWoodDark, 'timber'], [PALETTE.fungalWoodMid, 'timber'],
    [PALETTE.fungalStalk, 'plaster'], [PALETTE.gillCream, 'plaster'],
    [PALETTE.capPlum, 'glaze'], [PALETTE.capTeal, 'glaze'],
    [PALETTE.capSpot, 'glaze'], [PALETTE.basketWicker, 'thatch'],
    [PALETTE.driedCapRed, 'scale'], [PALETTE.driedCapGold, 'scale'],
    [PALETTE.brassScale, 'brass'], [PALETTE.ironDark, 'iron'],
  ]);
  const _hexMat = new Map([
    [PALETTE.sporeGlow, 'emissive_rune'], [PALETTE.violetGlow, 'emissive_rune'],
  ]);
  const _resMat = (c, m) => (m !== undefined && m !== null && m !== 1) ? m : (_fnMat.get(c) || _hexMat.get(c) || 'ashlar');
  const _origBox = g.box.bind(g), _origSet = g.set.bind(g), _origEll = g.ellipsoid.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => _origBox(x0, y0, z0, x1, y1, z1, c, _resMat(c, m));
  g.set = (x, y, z, c, m) => _origSet(x, y, z, c, _resMat(c, m));
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, c, m) => _origEll(cx, cy, cz, rx, ry, rz, c, _resMat(c, m));
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Mossy Dressed-Stone Bazaar Plinth & 4-Directional Steps (100% grounded to gy = 0)
  g.box(A - 10, 0, C - 10, B + 10, 6, D_WALL + 10, PALETTE.stoneDark);
  g.box(A - 8, 7, C - 8, B + 8, GRADE - 2, D_WALL + 8, PALETTE.mossStone);
  g.box(A - 6, GRADE - 1, C - 6, B + 6, GRADE, D_WALL + 6, PALETTE.stoneLight);

  // 4-directional stone bazaar steps grounded to gy = 0
  for (let s = 0; s < 3; s++) {
    const sy = GRADE - 1 - s * 3;
    const hw = 18 + s * 2;
    const d0 = 7 + s * 3;
    const d1 = d0 + 2;
    g.box(MID_X - hw, 0, D_WALL + d0, MID_X + hw, sy, D_WALL + d1, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.mossStone);
    g.box(MID_X - hw, 0, C - d1, MID_X + hw, sy, C - d0, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.mossStone);
    g.box(A - d1, 0, MID_Z - hw, A - d0, sy, MID_Z + hw, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.mossStone);
    g.box(B + d0, 0, MID_Z - hw, B + d1, sy, MID_Z + hw, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.mossStone);
  }

  // 4 Corner Companion Glowing Small-Mushroom Cluster Pillars (gy = 0)
  for (const [cx, cz] of [
    [A - 6, D_WALL + 6],
    [B + 6, D_WALL + 6],
    [A - 6, C - 6],
    [B + 6, C - 6],
  ]) {
    buildCornerMushroomCluster(g, cx, cz);
  }

  // 2. Main 1-Story Mossy-Stone & Fungal-Wood Bazaar Walls (FLOOR1_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, C, B, MID_Y, C + 5, PALETTE.stoneMid);
  g.box(A, FLOOR1_Y + 1, D_WALL - 5, B, MID_Y, D_WALL, PALETTE.stoneMid);
  g.box(A, FLOOR1_Y + 1, C, A + 5, MID_Y, D_WALL, PALETTE.stoneMid);
  g.box(B - 5, FLOOR1_Y + 1, C, B, MID_Y, D_WALL, PALETTE.stoneMid);

  g.box(A, MID_Y + 1, C, B, PLATE, C + 4, PALETTE.fungalStalk);
  g.box(A, MID_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.fungalStalk);
  g.box(A, MID_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.fungalStalk);
  g.box(B - 4, MID_Y + 1, C, B, PLATE, D_WALL, PALETTE.fungalStalk);

  // Interior mossy-stone flagstone & woven fungal-plank floor
  g.box(A + 5, FLOOR1_Y - 1, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, PALETTE.stoneDark);
  g.box(A + 12, FLOOR1_Y, C + 12, B - 12, FLOOR1_Y, D_WALL - 12, PALETTE.fungalWoodMid);

  // Projecting horizontal stone & fungal-timber belt courses on all 4 facades
  for (const [by, col, proj] of [
    [FLOOR1_Y + 6, PALETTE.mossBright, 3],
    [MID_Y - 2, PALETTE.fungalWoodDark, 4],
    [PLATE - 4, PALETTE.gillCream, 5],
  ]) {
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, col);
    g.box(A - proj, by, D_WALL - 1, B + proj, by + 2, D_WALL + proj, col);
    g.box(A - proj, by, C - proj, A + 1, by + 2, D_WALL + proj, col);
    g.box(B - 1, by, C - proj, B + proj, by + 2, D_WALL + proj, col);
  }

  // Full-height stepped fungal-wood & stone piers + radial gill eave brackets on all 4 facades (gy = 0)
  for (const px of [A + 4, A + 34, MID_X - 18, MID_X + 18, B - 34, B - 4]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.fungalWoodDark, trim: PALETTE.gillCream });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.fungalWoodDark, trim: PALETTE.gillCream });
    // Flared radial gill wood ribs under giant mushroom cap eaves
    g.box(px - 1, PLATE - 10, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 10, PALETTE.gillCream);
    g.box(px - 1, PLATE - 10, C - 10, px + 1, PLATE - 2, C - 1, PALETTE.gillCream);
  }
  for (const pz of [C + 4, C + 34, MID_Z - 18, MID_Z + 18, D_WALL - 34, D_WALL - 4]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.fungalWoodDark, trim: PALETTE.gillCream });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.fungalWoodDark, trim: PALETTE.gillCream });
    g.box(A - 10, PLATE - 10, pz - 1, A - 1, PLATE - 2, pz + 1, PALETTE.gillCream);
    g.box(B + 1, PLATE - 10, pz - 1, B + 10, PLATE - 2, pz + 1, PALETTE.gillCream);
  }

  // Exterior cantilevered market stalls & wicker dried-mushroom basket racks on Left & Right flanks (gy = 0)
  for (const [sx0, sx1] of [
    [A - 10, A - 1],
    [B + 1, B + 10],
  ]) {
    g.box(sx0, 0, MID_Z - 16, sx1, FLOOR1_Y + 9, MID_Z + 16, PALETTE.fungalWoodDark);
    g.box(sx0 - 1, FLOOR1_Y + 10, MID_Z - 17, sx1 + 1, FLOOR1_Y + 11, MID_Z + 17, PALETTE.fungalWoodMid);
    // Wicker display baskets heaped with red & gold dried mushrooms
    for (const [bz, capCol] of [
      [MID_Z - 10, PALETTE.driedCapRed],
      [MID_Z, PALETTE.driedCapGold],
      [MID_Z + 10, PALETTE.capPlum],
    ]) {
      g.box(sx0 + 1, FLOOR1_Y + 12, bz - 4, sx1 - 1, FLOOR1_Y + 16, bz + 4, PALETTE.basketWicker);
      g.box(sx0 + 2, FLOOR1_Y + 17, bz - 3, sx1 - 2, FLOOR1_Y + 19, bz + 3, capCol);
    }
  }

  // Open walkable Front & Rear arched bazaar entrances + Left & Right arched market alcoves
  for (let dx = -12; dx <= 12; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 6, MID_X + dx, FLOOR1_Y + archH, D_WALL + 5);
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 5, MID_X + dx, FLOOR1_Y + archH, C + 6);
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
      stone: PALETTE.gillCream,
      joint: PALETTE.fungalWoodDark,
      key: PALETTE.capTeal,
    });
  }

  // 3. Giant Multi-Tiered Mushroom-Cap Dome with Radial Gill Ribs & Clerestory Ring (PLATE .. CAP_TOP)
  // Lower wide overhanging flared mushroom-cap brim (PLATE .. CAP_DRUM_Y)
  const brimSteps = CAP_DRUM_Y - PLATE; // 16
  for (let dy = 0; dy <= brimSteps; dy++) {
    const y = PLATE + dy;
    const t = dy / brimSteps;
    const half = Math.round(78 - t * 32); // 78 -> 46
    const octCut = Math.round(half * 0.28);
    const mat = dy <= 2 ? PALETTE.gillCream : dy % 3 === 0 ? PALETTE.capPlum : PALETTE.capTeal;

    g.box(MID_X - half + octCut, y, MID_Z - half, MID_X + half - octCut, y, MID_Z - half + 5, mat);
    g.box(MID_X - half + octCut, y, MID_Z + half - 5, MID_X + half - octCut, y, MID_Z + half, mat);
    g.box(MID_X - half, y, MID_Z - half + octCut, MID_X - half + 5, y, MID_Z + half - octCut, mat);
    g.box(MID_X + half - 5, y, MID_Z - half + octCut, MID_X + half, y, MID_Z + half - octCut, mat);
    for (let k = 0; k <= octCut; k++) {
      g.box(MID_X - half + k, y, MID_Z - half + octCut - k, MID_X - half + k + 4, y, MID_Z - half + octCut - k + 4, mat);
      g.box(MID_X + half - k - 4, y, MID_Z - half + octCut - k, MID_X + half - k, y, MID_Z - half + octCut - k + 4, mat);
      g.box(MID_X - half + k, y, MID_Z + half - octCut + k - 4, MID_X - half + k + 4, y, MID_Z + half - octCut + k, mat);
      g.box(MID_X + half - k - 4, y, MID_Z + half - octCut + k - 4, MID_X + half - k, y, MID_Z + half - octCut + k, mat);
    }
    // Luminous cap spots along the outer flared rim
    if (dy === 6 || dy === 12) {
      g.box(MID_X - 4, y, MID_Z + half - 1, MID_X + 4, y + 2, MID_Z + half + 1, PALETTE.capSpot);
      g.box(MID_X - 4, y, MID_Z - half - 1, MID_X + 4, y + 2, MID_Z - half + 1, PALETTE.capSpot);
      g.box(MID_X - half - 1, y, MID_Z - 4, MID_X - half + 1, y + 2, MID_Z + 4, PALETTE.capSpot);
      g.box(MID_X + half - 1, y, MID_Z - 4, MID_X + half + 1, y + 2, MID_Z + 4, PALETTE.capSpot);
    }
  }

  // Clerestory fungal-stalk ring drum (CAP_DRUM_Y .. CAP_CROWN_Y)
  const drumW = 34;
  g.box(MID_X - drumW, CAP_DRUM_Y, MID_Z - drumW, MID_X + drumW, CAP_CROWN_Y, MID_Z - drumW + 4, PALETTE.fungalStalk);
  g.box(MID_X - drumW, CAP_DRUM_Y, MID_Z + drumW - 4, MID_X + drumW, CAP_CROWN_Y, MID_Z + drumW, PALETTE.fungalStalk);
  g.box(MID_X - drumW, CAP_DRUM_Y, MID_Z - drumW, MID_X - drumW + 4, CAP_CROWN_Y, MID_Z + drumW, PALETTE.fungalStalk);
  g.box(MID_X + drumW - 4, CAP_DRUM_Y, MID_Z - drumW, MID_X + drumW, CAP_CROWN_Y, MID_Z + drumW, PALETTE.fungalStalk);

  // Upper domed spotted mushroom crown (CAP_CROWN_Y .. CAP_TOP) + twin crest mini-cap
  const crownSteps = CAP_TOP - CAP_CROWN_Y; // 36
  for (let dy = 0; dy <= crownSteps; dy++) {
    const y = CAP_CROWN_Y + dy;
    const t = dy / crownSteps;
    const half = Math.max(4, Math.round(44 * Math.cos(t * Math.PI * 0.48)));
    const mat = dy <= 2 ? PALETTE.gillCream : dy % 2 === 0 ? PALETTE.capPlum : PALETTE.capTeal;
    g.box(MID_X - half, y, MID_Z - half, MID_X + half, y, MID_Z - half + 4, mat);
    g.box(MID_X - half, y, MID_Z + half - 4, MID_X + half, y, MID_Z + half, mat);
    g.box(MID_X - half, y, MID_Z - half, MID_X - half + 4, y, MID_Z + half, mat);
    g.box(MID_X + half - 4, y, MID_Z - half, MID_X + half, y, MID_Z + half, mat);
    if (dy === 10 || dy === 22) {
      g.box(MID_X - 3, y, MID_Z + half - 1, MID_X + 3, y + 2, MID_Z + half + 1, PALETTE.sporeGlow, 'emissive_lamp');
      g.box(MID_X - 3, y, MID_Z - half - 1, MID_X + 3, y + 2, MID_Z - half + 1, PALETTE.sporeGlow, 'emissive_lamp');
      g.box(MID_X - half - 1, y, MID_Z - 3, MID_X - half + 1, y + 2, MID_Z + 3, PALETTE.violetGlow, 'emissive_lamp');
      g.box(MID_X + half - 1, y, MID_Z - 3, MID_X + half + 1, y + 2, MID_Z + 3, PALETTE.violetGlow, 'emissive_lamp');
    }
  }
  g.box(MID_X - 6, CAP_TOP, MID_Z - 6, MID_X + 6, CAP_TOP + 3, MID_Z + 6, PALETTE.capPlum);
  g.box(MID_X - 3, CAP_TOP + 4, MID_Z - 3, MID_X + 3, CAP_TOP + 7, MID_Z + 3, PALETTE.capSpot);

  // 4. Arched Timber-Mullioned Pass-Through Real Glass Windows (24 panes >= 18)
  for (const [face, plane] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    for (const wx of [A + 18, B - 18]) {
      buildFungalArchWindow(g, { face, plane, centerU: wx, y0: FLOOR1_Y + 14, halfW: 6, height: 18, paneRecords });
      buildFungalArchWindow(g, { face, plane, centerU: wx, y0: MID_Y + 6, halfW: 7, height: 22, paneRecords, tint: 0xd8ccf0 });
    }
  }
  for (const [face, plane] of [
    ['left', A],
    ['right', B],
  ]) {
    for (const wz of [C + 18, D_WALL - 18]) {
      buildFungalArchWindow(g, { face, plane, centerU: wz, y0: FLOOR1_Y + 14, halfW: 6, height: 18, paneRecords });
      buildFungalArchWindow(g, { face, plane, centerU: wz, y0: MID_Y + 6, halfW: 7, height: 22, paneRecords, tint: 0xd8ccf0 });
    }
  }
  // 8 Upper Mushroom-Cap Clerestory Drum Windows (2 per face)
  for (const [face, plane] of [
    ['front', MID_Z + drumW],
    ['rear', MID_Z - drumW],
  ]) {
    for (const dx of [MID_X - 12, MID_X + 12]) {
      buildFungalArchWindow(g, { face, plane, centerU: dx, y0: CAP_DRUM_Y + 3, halfW: 6, height: 11, paneRecords, tint: 0xc8eef2 });
    }
  }
  for (const [face, plane] of [
    ['left', MID_X - drumW],
    ['right', MID_X + drumW],
  ]) {
    for (const dz of [MID_Z - 12, MID_Z + 12]) {
      buildFungalArchWindow(g, { face, plane, centerU: dz, y0: CAP_DRUM_Y + 3, halfW: 6, height: 11, paneRecords, tint: 0xc8eef2 });
    }
  }

  // 5. Hanging Woven Mycelium Tapestries & Bazaar Stall Awnings (16 clothParts >= 14, pin: 'top')
  for (const [cx, cy, cz, clothW, clothH, tint] of [
    // 8 Exterior bazaar awnings hanging under the flared mushroom-cap gill rim
    [A + 20, PLATE - 12, D_WALL + 10, 16, 18, 0x3f7a7e],
    [B - 20, PLATE - 12, D_WALL + 10, 16, 18, 0x734982],
    [A + 20, PLATE - 12, C - 10, 16, 18, 0x734982],
    [B - 20, PLATE - 12, C - 10, 16, 18, 0x3f7a7e],
    [A - 10, PLATE - 12, C + 20, 16, 18, 0xc99642],
    [A - 10, PLATE - 12, D_WALL - 20, 16, 18, 0x3f7a7e],
    [B + 10, PLATE - 12, C + 20, 16, 18, 0xc99642],
    [B + 10, PLATE - 12, D_WALL - 20, 16, 18, 0x3f7a7e],
    // 4 Exterior woven mycelium stall drapes over Left/Right/Front/Rear bays
    [MID_X - 18, PLATE - 16, D_WALL + 5, 10, 26, 0xc99642],
    [MID_X + 18, PLATE - 16, D_WALL + 5, 10, 26, 0xc99642],
    [A - 11, MID_Y - 6, MID_Z, 18, 14, 0x734982],
    [B + 11, MID_Y - 6, MID_Z, 18, 14, 0x734982],
    // 4 Interior woven mycelium curtains framing the central trading counter
    [MID_X - 28, PLATE - 14, MID_Z - 14, 12, 28, 0x3f7a7e],
    [MID_X + 28, PLATE - 14, MID_Z - 14, 12, 28, 0x3f7a7e],
    [MID_X - 28, PLATE - 14, MID_Z + 18, 12, 28, 0x734982],
    [MID_X + 28, PLATE - 14, MID_Z + 18, 12, 28, 0x734982],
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

  // 6. Walkable 1-Story Bazaar Interior: Curved Trading Counter, Weighing-Scale Table, Dried-Mushroom Baskets & Stools
  // Curved U-shaped timber & mossy-stone trading counter in North-Center hall
  g.box(MID_X - 24, FLOOR1_Y + 1, MID_Z - 26, MID_X + 24, FLOOR1_Y + 11, MID_Z - 18, PALETTE.fungalWoodDark);
  g.box(MID_X - 24, FLOOR1_Y + 1, MID_Z - 18, MID_X - 16, FLOOR1_Y + 11, MID_Z - 6, PALETTE.fungalWoodDark);
  g.box(MID_X + 16, FLOOR1_Y + 1, MID_Z - 18, MID_X + 24, FLOOR1_Y + 11, MID_Z - 6, PALETTE.fungalWoodDark);
  g.box(MID_X - 25, FLOOR1_Y + 12, MID_Z - 27, MID_X + 25, FLOOR1_Y + 13, MID_Z - 17, PALETTE.gillCream);
  g.box(MID_X - 25, FLOOR1_Y + 12, MID_Z - 17, MID_X - 15, FLOOR1_Y + 13, MID_Z - 5, PALETTE.gillCream);
  g.box(MID_X + 15, FLOOR1_Y + 12, MID_Z - 17, MID_X + 25, FLOOR1_Y + 13, MID_Z - 5, PALETTE.gillCream);

  // Brass weighing-scale table in South-Center market floor
  g.box(MID_X - 10, FLOOR1_Y + 1, MID_Z + 10, MID_X + 10, FLOOR1_Y + 9, MID_Z + 20, PALETTE.fungalWoodMid);
  g.box(MID_X - 11, FLOOR1_Y + 10, MID_Z + 9, MID_X + 11, FLOOR1_Y + 11, MID_Z + 21, PALETTE.gillCream);
  // Sculpted brass balance beam scale on table top
  g.box(MID_X - 1, FLOOR1_Y + 12, MID_Z + 14, MID_X + 1, FLOOR1_Y + 20, MID_Z + 16, PALETTE.brassScale, 'metal');
  g.box(MID_X - 7, FLOOR1_Y + 19, MID_Z + 15, MID_X + 7, FLOOR1_Y + 20, MID_Z + 15, PALETTE.brassScale, 'metal');
  g.box(MID_X - 8, FLOOR1_Y + 15, MID_Z + 13, MID_X - 5, FLOOR1_Y + 16, MID_Z + 17, PALETTE.brassScale, 'metal');
  g.box(MID_X + 5, FLOOR1_Y + 15, MID_Z + 13, MID_X + 8, FLOOR1_Y + 16, MID_Z + 17, PALETTE.brassScale, 'metal');

  // Stacked wicker baskets of dried mushrooms & low mushroom-wood stools
  for (const [bx, bz, col] of [
    [A + 14, MID_Z - 16, PALETTE.driedCapRed],
    [A + 14, MID_Z + 14, PALETTE.driedCapGold],
    [B - 14, MID_Z - 16, PALETTE.capPlum],
    [B - 14, MID_Z + 14, PALETTE.driedCapGold],
  ]) {
    g.box(bx - 5, FLOOR1_Y + 1, bz - 5, bx + 5, FLOOR1_Y + 8, bz + 5, PALETTE.basketWicker);
    g.box(bx - 4, FLOOR1_Y + 9, bz - 4, bx + 4, FLOOR1_Y + 11, bz + 4, col);
  }
  for (const [sx, sz] of [
    [MID_X - 16, MID_Z + 4],
    [MID_X + 16, MID_Z + 4],
    [MID_X - 20, MID_Z + 20],
    [MID_X + 20, MID_Z + 20],
  ]) {
    g.box(sx - 2, FLOOR1_Y + 1, sz - 2, sx + 2, FLOOR1_Y + 5, sz + 2, PALETTE.fungalStalk);
    g.box(sx - 3, FLOOR1_Y + 6, sz - 3, sx + 3, FLOOR1_Y + 7, sz + 3, PALETTE.fungalWoodMid);
  }

  // 7. Cyan-Violet Spore Lanterns (Exterior Market Eaves & Interior Bazaar Hall)
  buildSporeLantern(g, MID_X - 18, PLATE - 18, D_WALL + 8, 5, false);
  buildSporeLantern(g, MID_X + 18, PLATE - 18, D_WALL + 8, 5, true);
  buildSporeLantern(g, MID_X, PLATE - 18, C - 8, 5, false);
  buildSporeLantern(g, A - 8, PLATE - 18, MID_Z, 5, true);
  buildSporeLantern(g, B + 8, PLATE - 18, MID_Z, 5, false);
  buildSporeLantern(g, MID_X - 20, PLATE - 16, MID_Z - 16, 6, false);
  buildSporeLantern(g, MID_X + 20, PLATE - 16, MID_Z - 16, 6, true);
  buildSporeLantern(g, MID_X, PLATE - 16, MID_Z + 14, 6, false);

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
        amplitude: 0.052,
        phase: idx * 0.51,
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
    skirtStyle: 'mossy_dressed_stone_bazaar_plinth_and_fungal_column_footings',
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
  handle.roomKit = roomKit;
  return shiftHandleY(handle, MIN_Y);
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_myconid_bazaar_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
  Object.freeze({
    id: 'sock_myconid_bazaar_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'market_counter',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'myconid_grove_bazaar_station',
      kind: 'station',
      domain: 'fungal_bazaar',
      socket: 'sock_myconid_bazaar_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,9.5,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"myconid_bazaar_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":3.6,"floorY":0,"ceiling":4.625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"myconid_bazaar_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"myconid_bazaar_hall","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":3.6,"floorY":0,"ceiling":4.625},{"roomId":"myconid_bazaar_hall_alcove","floorId":0,"floorY":0,"ceiling":4.625,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":3.6}],"connectors":[{"id":"door_alt_myconid_bazaar_hall_alcove","kind":"doorway","from":"myconid_bazaar_hall","to":"myconid_bazaar_hall_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"myconid_bazaar_hall_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"myconid_bazaar_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
