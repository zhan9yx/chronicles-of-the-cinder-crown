// Labyrinth Campfire Supply Stone Niche Pavilion (c6_lab_campfire_supply_niche)
// 1-story underground labyrinth shelter: thick dressed-stone arched niche pavilion,
// central dry campfire ring + suspended stone smoke hood & continuous hollow central flue,
// 3-sided stepped arched supply alcoves (expedition crates, waterskin racks, herb baskets),
// exterior stone colonnade + rock-shield slab roof, 14 canvas curtains/banners, 20 glass windows, warm lanterns.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_campfire_supply_niche';

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 180;
const DIM_Y = 172;
const DIM_Z = 180;

const A = 26;
const B = 154;
const C = 26;
const D_WALL = 154;
const MID_X = Math.floor((A + B) * 0.5); // 90
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 90

const FLOOR1_Y = GRADE; // 14 (0.0m)
const MID_Y = 52; // +2.375m string-course & clerestory sill
const PLATE = 88; // +4.625m roof plate
const ROOF_TOP = 122; // +6.75m rock-shield roof peak
const CHIMNEY_TOP = 154; // +8.75m central hollow chimney cap

const qPaint = (kind, hex, step = 8) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x - (x % step), y - (y % step), z - (z % step));
};

const PALETTE = Object.freeze({
  stoneDark: qPaint('ashlar', 0x42474a, 8),
  stoneMid: qPaint('ashlar', 0x5c6266, 8),
  stoneLight: qPaint('ashlar', 0x7b8184, 8),
  stoneJoint: qPaint('ashlar', 0x35393c, 8),
  mossStone: qPaint('scale', 0x485b47, 6),
  mossDeep: qPaint('scale', 0x354736, 6),
  slateDark: qPaint('tile', 0x323b45, 8),
  slateMid: qPaint('tile', 0x45505c, 8),
  timberDark: qPaint('timber', 0x443022, 4),
  timberMid: qPaint('timber', 0x624631, 6),
  timberWarm: qPaint('timber', 0x805e40, 4),
  crateSand: paint('timber', 0x9c7b52),
  leatherFlask: paint('silk', 0x7a482e),
  herbGreen: paint('scale', 0x557344),
  ironDark: paint('metal', 0x2b2f35),
  brassTrim: paint('metal', 0x997c46),
  lanternGlow: 0xffd27a,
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

const HEARTH_FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'niche_central_campfire_hearth',
      room: 'campfire_supply_sanctuary',
      position: Object.freeze([
        +((MID_X - MID_X) * VS).toFixed(3),
        +((FLOOR1_Y + 4 - GRADE) * VS).toFixed(3),
        +((MID_Z - MID_Z) * VS).toFixed(3),
      ]),
      flueTopY: +((CHIMNEY_TOP - GRADE) * VS).toFixed(3),
      hasHollowFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'campfire_supply_niche',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  facilities: HEARTH_FACILITIES,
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
  facilities: HEARTH_FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'campfire_supply_sanctuary',
      name: 'Campfire Supply Stone Niche Sanctuary',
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

function buildLantern(g, x, y, z, hangLen = 4) {
  g.box(x, y + 3, z, x, y + 3 + hangLen, z, PALETTE.ironDark, 'metal');
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, PALETTE.ironDark, 'metal');
  g.box(x - 1, y - 2, z - 1, x + 1, y + 1, z + 1, PALETTE.lanternGlow, 'emissive_lamp');
  g.box(x - 2, y - 3, z - 2, x + 2, y - 3, z + 2, PALETTE.ironDark, 'metal');
}

function buildIronWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    // Projecting stone sill & hood moulding
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), PALETTE.stoneLight);
    g.box(centerU - halfW - 3, y1 + 1, plane - 2, centerU + halfW + 3, y1 + 3, plane + outDir * (proj + 1), PALETTE.stoneLight);
    // Forged iron outer frame & crossbars
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, PALETTE.ironDark, 'metal');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y1, plane + outDir * proj, PALETTE.ironDark, 'metal');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir * (proj - 1), PALETTE.ironDark, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir * (proj - 1), PALETTE.ironDark, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane - outDir * 1.5,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xcbe0e6,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, PALETTE.stoneLight);
    g.box(plane - 2, y1 + 1, centerU - halfW - 3, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 3, PALETTE.stoneLight);
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir * proj, y1, centerU - halfW, PALETTE.ironDark, 'metal');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 1, PALETTE.ironDark, 'metal');
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1, centerU, PALETTE.ironDark, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir * (proj - 1), midY, centerU + halfW, PALETTE.ironDark, 'metal');
    paneRecords.push({
      x: plane - outDir * 1.5,
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint: 0xcbe0e6,
    });
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const _fnMats = new WeakMap([
    [PALETTE.stoneDark, 'ashlar'],
    [PALETTE.stoneMid, 'ashlar'],
    [PALETTE.stoneLight, 'ashlar'],
    [PALETTE.stoneJoint, 'ashlar'],
    [PALETTE.mossStone, 'foliage'],
    [PALETTE.mossDeep, 'foliage'],
    [PALETTE.slateDark, 'tile'],
    [PALETTE.slateMid, 'tile'],
    [PALETTE.timberDark, 'timber'],
    [PALETTE.timberMid, 'timber'],
    [PALETTE.timberWarm, 'timber'],
    [PALETTE.crateSand, 'timber'],
    [PALETTE.leatherFlask, 'fur'],
    [PALETTE.herbGreen, 'foliage'],
    [PALETTE.ironDark, 'forged_metal'],
    [PALETTE.brassTrim, 'brass'],
  ]);
  const _resolveMat = (color, mat) => {
    if (mat !== undefined && mat !== 1 && mat !== 'matte' && mat !== 'matte_voxel') return mat;
    if (typeof color === 'function') return _fnMats.get(color) ?? 'ashlar';
    return 'ashlar';
  };
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  g.set = (x, y, z, color, mat) => _origSet(x, y, z, color, _resolveMat(color, mat));
  g.box = (x0, y0, z0, x1, y1, z1, color, mat) => _origBox(x0, y0, z0, x1, y1, z1, color, _resolveMat(color, mat));
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Thick Dressed-Stone Plinth & Stepped Foundation Platform (100% solid to gy = 0)
  g.box(A - 10, 0, C - 10, B + 10, 6, D_WALL + 10, PALETTE.stoneDark);
  g.box(A - 8, 7, C - 8, B + 8, GRADE - 2, D_WALL + 8, PALETTE.mossStone);
  g.box(A - 6, GRADE - 1, C - 6, B + 6, GRADE, D_WALL + 6, PALETTE.stoneLight);

  // Front stone approach steps grounded to gy = 0
  g.box(MID_X - 20, 0, D_WALL + 7, MID_X + 20, GRADE - 2, D_WALL + 11, PALETTE.stoneMid);
  g.box(MID_X - 22, 0, D_WALL + 12, MID_X + 22, GRADE - 5, D_WALL + 16, PALETTE.stoneDark);

  // 2. Main 1-Story Thick Ashlar Stone Pavilion Shell (FLOOR1_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 5, PALETTE.stoneMid);
  g.box(A, FLOOR1_Y + 1, D_WALL - 5, B, PLATE, D_WALL, PALETTE.stoneMid);
  g.box(A, FLOOR1_Y + 1, C, A + 5, PLATE, D_WALL, PALETTE.stoneMid);
  g.box(B - 5, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.stoneMid);

  // Dressed interior stone flagstone floor
  g.box(A + 5, FLOOR1_Y - 1, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, PALETTE.stoneDark);
  for (let x = A + 10; x < B - 10; x += 14) {
    g.box(x, FLOOR1_Y, C + 10, x + 10, FLOOR1_Y, D_WALL - 10, PALETTE.stoneMid);
  }

  // Projecting horizontal rusticated stone string-courses & cornice bands on all 4 facades
  for (const [by, col, proj] of [
    [FLOOR1_Y + 4, PALETTE.mossStone, 2],
    [FLOOR1_Y + 12, PALETTE.stoneLight, 3],
    [MID_Y - 2, PALETTE.stoneLight, 3],
    [PLATE - 4, PALETTE.stoneDark, 4],
  ]) {
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, col);
    g.box(A - proj, by, D_WALL - 1, B + proj, by + 2, D_WALL + proj, col);
    g.box(A - proj, by, C - proj, A + 1, by + 2, D_WALL + proj, col);
    g.box(B - 1, by, C - proj, B + proj, by + 2, D_WALL + proj, col);
  }

  // Heavy stepped stone buttresses & colonnade piers on all 4 facades (grounded to gy = 0)
  for (const px of [A + 3, A + 32, MID_X - 18, MID_X + 18, B - 32, B - 3]) {
    steppedPier(frontStamp, {
      center: px,
      base: 0,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneDark,
      trim: PALETTE.stoneLight,
    });
    steppedPier(rearStamp, {
      center: px,
      base: 0,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneDark,
      trim: PALETTE.stoneLight,
    });
    // Stone eave corbels
    g.box(px - 1, PLATE - 10, D_WALL + 1, px + 1, PLATE - 4, D_WALL + 5, PALETTE.stoneLight);
    g.box(px - 1, PLATE - 10, C - 5, px + 1, PLATE - 4, C - 1, PALETTE.stoneLight);
  }
  for (const pz of [C + 3, C + 32, MID_Z - 18, MID_Z + 18, D_WALL - 32, D_WALL - 3]) {
    steppedPier(leftStamp, {
      center: pz,
      base: 0,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneDark,
      trim: PALETTE.stoneLight,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: 0,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.stoneDark,
      trim: PALETTE.stoneLight,
    });
    g.box(A - 5, PLATE - 10, pz - 1, A - 1, PLATE - 4, pz + 1, PALETTE.stoneLight);
    g.box(B + 1, PLATE - 10, pz - 1, B + 5, PLATE - 4, pz + 1, PALETTE.stoneLight);
  }

  // Exterior protective stone arcade colonnade pillars & stone lintels on all 4 sides (grounded to gy = 0)
  for (const px of [A + 16, MID_X - 18, MID_X + 18, B - 16]) {
    g.box(px - 2, 0, D_WALL + 6, px + 2, GRADE + 4, D_WALL + 10, PALETTE.stoneLight);
    g.box(px - 1, GRADE + 5, D_WALL + 7, px + 1, PLATE - 10, D_WALL + 9, PALETTE.stoneMid);
    g.box(px - 2, PLATE - 10, D_WALL + 6, px + 2, PLATE - 7, D_WALL + 10, PALETTE.stoneLight);

    g.box(px - 2, 0, C - 10, px + 2, GRADE + 4, C - 6, PALETTE.stoneLight);
    g.box(px - 1, GRADE + 5, C - 9, px + 1, PLATE - 10, C - 7, PALETTE.stoneMid);
    g.box(px - 2, PLATE - 10, C - 10, px + 2, PLATE - 7, C - 6, PALETTE.stoneLight);
  }
  for (const pz of [C + 16, MID_Z - 18, MID_Z + 18, D_WALL - 16]) {
    g.box(A - 10, 0, pz - 2, A - 6, GRADE + 4, pz + 2, PALETTE.stoneLight);
    g.box(A - 9, GRADE + 5, pz - 1, A - 7, PLATE - 10, pz + 1, PALETTE.stoneMid);
    g.box(A - 10, PLATE - 10, pz - 2, A - 6, PLATE - 7, pz + 2, PALETTE.stoneLight);

    g.box(B + 6, 0, pz - 2, B + 10, GRADE + 4, pz + 2, PALETTE.stoneLight);
    g.box(B + 7, GRADE + 5, pz - 1, B + 9, PLATE - 10, pz + 1, PALETTE.stoneMid);
    g.box(B + 6, PLATE - 10, pz - 2, B + 10, PLATE - 7, pz + 2, PALETTE.stoneLight);
  }
  // Arcade perimeter stone lintel beams & rock-shield eaves
  g.box(A - 10, PLATE - 7, D_WALL + 5, B + 10, PLATE - 3, D_WALL + 11, PALETTE.stoneDark);
  g.box(A - 10, PLATE - 7, C - 11, B + 10, PLATE - 3, C - 5, PALETTE.stoneDark);
  g.box(A - 11, PLATE - 7, C - 10, A - 5, PLATE - 3, D_WALL + 10, PALETTE.stoneDark);
  g.box(B + 5, PLATE - 7, C - 10, B + 11, PLATE - 3, D_WALL + 10, PALETTE.stoneDark);

  // Exterior stone rest benches tucked along the rear, left, and right arcade aprons (grounded to gy = 0)
  g.box(MID_X - 14, 0, C - 7, MID_X + 14, FLOOR1_Y + 7, C - 1, PALETTE.stoneMid);
  g.box(MID_X - 15, FLOOR1_Y + 8, C - 8, MID_X + 15, FLOOR1_Y + 9, C - 1, PALETTE.stoneLight);
  g.box(A - 7, 0, MID_Z - 14, A - 1, FLOOR1_Y + 7, MID_Z + 14, PALETTE.stoneMid);
  g.box(A - 8, FLOOR1_Y + 8, MID_Z - 15, A - 1, FLOOR1_Y + 9, MID_Z + 15, PALETTE.stoneLight);
  g.box(B + 1, 0, MID_Z - 14, B + 7, FLOOR1_Y + 7, MID_Z + 14, PALETTE.stoneMid);
  g.box(B + 1, FLOOR1_Y + 8, MID_Z - 15, B + 8, FLOOR1_Y + 9, MID_Z + 15, PALETTE.stoneLight);

  // 3. Open Walkable Front Arched Entrance + 3 Stepped Arched Blind Relief Niches (Rear, Left, Right)
  for (let dx = -11; dx <= 11; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 6, MID_X + dx, FLOOR1_Y + archH, D_WALL + 4);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: PALETTE.stoneLight,
    joint: PALETTE.stoneJoint,
    key: PALETTE.brassTrim,
  });

  // Recessed exterior blind stone arches + interior stepped supply alcoves on Rear, Left, Right
  for (const [stamp, center] of [
    [rearStamp, MID_X],
    [leftStamp, MID_Z],
    [rightStamp, MID_Z],
  ]) {
    archRing(stamp, {
      center,
      spring: FLOOR1_Y + 24,
      radius: 11,
      thickness: 3,
      depth: 3,
      stone: PALETTE.stoneLight,
      joint: PALETTE.stoneJoint,
      key: PALETTE.brassTrim,
    });
  }
  // Carve recessed stone relief panels under the 3 blind arches on exterior face
  g.clearBox(MID_X - 9, FLOOR1_Y + 11, C - 1, MID_X + 9, FLOOR1_Y + 32, C + 1);
  g.clearBox(A - 1, FLOOR1_Y + 11, MID_Z - 9, A + 1, FLOOR1_Y + 32, MID_Z + 9);
  g.clearBox(B - 1, FLOOR1_Y + 11, MID_Z - 9, B + 1, FLOOR1_Y + 32, MID_Z + 9);

  // 4. Heavy Rock-Shield Stepped Stone-Slab Roof (PLATE .. ROOF_TOP)
  const roofHalf = Math.floor((B - A) * 0.5) + 12; // 76
  const roofSteps = ROOF_TOP - PLATE; // 34
  for (let dy = 0; dy <= roofSteps; dy++) {
    const y = PLATE + dy;
    const inset = Math.round((dy / roofSteps) * (roofHalf - 12));
    const x0 = A - 12 + inset;
    const x1 = B + 12 - inset;
    const z0 = C - 12 + inset;
    const z1 = D_WALL + 12 - inset;
    if (x0 >= x1 || z0 >= z1) break;
    const roofMat = dy % 3 === 0 ? PALETTE.slateDark : dy % 3 === 1 ? PALETTE.slateMid : PALETTE.stoneDark;
    // Hollow shell roof slab (4 cells thick) so interior vault stays open to smoke hood
    g.box(x0, y, z0, x1, y, z0 + 4, roofMat);
    g.box(x0, y, z1 - 4, x1, y, z1, roofMat);
    g.box(x0, y, z0, x0 + 4, y, z1, roofMat);
    g.box(x1 - 4, y, z0, x1, y, z1, roofMat);
  }

  // 5. Central Dry Stone Campfire Ring + Overhead Smoke Hood + Continuous Hollow Flue (NO flames/smoke!)
  // Grounded stone campfire ring pedestal
  g.box(MID_X - 11, FLOOR1_Y + 1, MID_Z - 11, MID_X + 11, FLOOR1_Y + 6, MID_Z + 11, PALETTE.stoneMid);
  g.box(MID_X - 12, FLOOR1_Y + 1, MID_Z - 9, MID_X + 12, FLOOR1_Y + 5, MID_Z + 9, PALETTE.stoneLight);
  g.box(MID_X - 9, FLOOR1_Y + 1, MID_Z - 12, MID_X + 9, FLOOR1_Y + 5, MID_Z + 12, PALETTE.stoneLight);
  // Carve clean EMPTY campfire hearth pit (zero static fire!)
  g.clearBox(MID_X - 7, FLOOR1_Y + 2, MID_Z - 7, MID_X + 7, FLOOR1_Y + 12, MID_Z + 7);
  // Iron cooking grate bars over the empty pit
  for (let gx = MID_X - 5; gx <= MID_X + 5; gx += 2) {
    g.box(gx, FLOOR1_Y + 5, MID_Z - 6, gx, FLOOR1_Y + 5, MID_Z + 6, PALETTE.ironDark, 'metal');
  }

  // Suspended tapered stone smoke hood (y = 58 .. PLATE) held by 4 diagonal iron chains/rods
  for (let dy = 0; dy <= 30; dy++) {
    const y = 58 + dy;
    const half = Math.max(8, 22 - Math.round(dy * 0.48));
    const mat = dy % 2 === 0 ? PALETTE.stoneDark : PALETTE.stoneMid;
    g.box(MID_X - half, y, MID_Z - half, MID_X + half, y, MID_Z + half, mat);
  }
  // Iron trim rim around smoke hood skirt
  g.box(MID_X - 23, 57, MID_Z - 23, MID_X + 23, 58, MID_Z + 23, PALETTE.ironDark, 'metal');
  // Central square stone chimney stack rising straight through rock-shield roof (y = PLATE .. CHIMNEY_TOP)
  g.box(MID_X - 9, PLATE, MID_Z - 9, MID_X + 9, CHIMNEY_TOP - 6, MID_Z + 9, PALETTE.stoneMid);
  g.box(MID_X - 10, CHIMNEY_TOP - 5, MID_Z - 10, MID_X + 10, CHIMNEY_TOP - 2, MID_Z + 10, PALETTE.stoneLight);
  // Four corner chimney cap piers + rain slab leaving 4 open side smoke vents
  for (const [cx, cz] of [
    [MID_X - 8, MID_Z - 8],
    [MID_X + 7, MID_Z - 8],
    [MID_X - 8, MID_Z + 7],
    [MID_X + 7, MID_Z + 7],
  ]) {
    g.box(cx, CHIMNEY_TOP - 1, cz, cx + 1, CHIMNEY_TOP + 4, cz + 1, PALETTE.stoneDark);
  }
  g.box(MID_X - 10, CHIMNEY_TOP + 5, MID_Z - 10, MID_X + 10, CHIMNEY_TOP + 7, MID_Z + 10, PALETTE.slateDark);

  // Carve CONTINUOUS HOLLOW FLUE straight from smoke hood mouth up to open sky under chimney rain cap!
  for (let dy = 0; dy <= 28; dy++) {
    const y = 57 + dy;
    const inner = Math.max(5, 18 - Math.round(dy * 0.48));
    g.clearBox(MID_X - inner, y, MID_Z - inner, MID_X + inner, y, MID_Z + inner);
  }
  g.clearBox(MID_X - 5, 84, MID_Z - 5, MID_X + 5, CHIMNEY_TOP + 4, MID_Z + 5);

  // 6. Iron-Framed Pass-Through Real Glass Windows Across All 4 Facades (20 panes >= 16)
  // Front: 2 lower windows + 3 upper clerestory windows (5)
  for (const wx of [A + 18, B - 18]) {
    buildIronWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR1_Y + 16, halfW: 6, height: 18, paneRecords });
  }
  for (const wx of [A + 18, MID_X, B - 18]) {
    buildIronWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: MID_Y + 6, halfW: 7, height: 16, paneRecords });
  }

  // Rear: 2 lower windows + 3 upper clerestory windows (5)
  for (const wx of [A + 18, B - 18]) {
    buildIronWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR1_Y + 16, halfW: 6, height: 18, paneRecords });
  }
  for (const wx of [A + 18, MID_X, B - 18]) {
    buildIronWindow(g, { face: 'rear', plane: C, centerU: wx, y0: MID_Y + 6, halfW: 7, height: 16, paneRecords });
  }

  // Left: 2 lower windows + 3 upper clerestory windows (5)
  for (const wz of [C + 18, D_WALL - 18]) {
    buildIronWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR1_Y + 16, halfW: 6, height: 18, paneRecords });
  }
  for (const wz of [C + 18, MID_Z, D_WALL - 18]) {
    buildIronWindow(g, { face: 'left', plane: A, centerU: wz, y0: MID_Y + 6, halfW: 7, height: 16, paneRecords });
  }

  // Right: 2 lower windows + 3 upper clerestory windows (5)
  for (const wz of [C + 18, D_WALL - 18]) {
    buildIronWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR1_Y + 16, halfW: 6, height: 18, paneRecords });
  }
  for (const wz of [C + 18, MID_Z, D_WALL - 18]) {
    buildIronWindow(g, { face: 'right', plane: B, centerU: wz, y0: MID_Y + 6, halfW: 7, height: 16, paneRecords });
  }

  // 7. Hanging Expedition Windbreak Canvas Curtains & Camp Signal Banners (14 clothParts >= 12, pin: 'top')
  for (const [cx, cy, cz, cw, ch, tint] of [
    // 4 Front arcade windbreak canvas curtains
    [A + 28, PLATE - 18, D_WALL + 9, 14, 26, 0x8f7d5b],
    [MID_X - 24, PLATE - 18, D_WALL + 9, 10, 24, 0x4b5f4a],
    [MID_X + 24, PLATE - 18, D_WALL + 9, 10, 24, 0x4b5f4a],
    [B - 28, PLATE - 18, D_WALL + 9, 14, 26, 0x8f7d5b],
    // 2 Front upper camp signal banners flanking center
    [MID_X - 18, PLATE - 10, D_WALL + 12, 8, 22, 0xa84b36],
    [MID_X + 18, PLATE - 10, D_WALL + 12, 8, 22, 0xa84b36],
    // 2 Rear arcade canvas wind-screens
    [A + 28, PLATE - 18, C - 9, 14, 24, 0x8f7d5b],
    [B - 28, PLATE - 18, C - 9, 14, 24, 0x8f7d5b],
    // 3 Left arcade windbreak curtains & camp signal banner
    [A - 9, PLATE - 18, C + 28, 14, 24, 0x4b5f4a],
    [A - 12, PLATE - 12, MID_Z, 8, 22, 0xa84b36],
    [A - 9, PLATE - 18, D_WALL - 28, 14, 24, 0x4b5f4a],
    // 3 Right arcade windbreak curtains & camp signal banner
    [B + 9, PLATE - 18, C + 28, 14, 24, 0x4b5f4a],
    [B + 12, PLATE - 12, MID_Z, 8, 22, 0xa84b36],
    [B + 9, PLATE - 18, D_WALL - 28, 14, 24, 0x4b5f4a],
  ]) {
    const topY = Math.round(cy + ch * 0.5);
    const halfSpan = Math.max(3, Math.floor(cw * 0.5));
    g.box(cx - halfSpan, topY - 1, cz - 2, cx + halfSpan, topY + 2, cz + 2, PALETTE.stoneLight);
    g.box(cx - 1, topY - 1, cz - 1, cx + 1, topY + 1, cz + 1, PALETTE.timberDark);
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(cw * VS).toFixed(4),
      h: +(ch * VS).toFixed(4),
      tint,
    });
  }

  // 8. Interior 3-Sided Stepped Stone Supply Niches & Campfire Stone Benches
  // North Supply Niche (Rear Wall): Expedition timber supply crates & brass-bound ration chests
  g.box(MID_X - 24, FLOOR1_Y + 1, C + 6, MID_X + 24, FLOOR1_Y + 6, C + 18, PALETTE.stoneLight);
  g.box(MID_X - 20, FLOOR1_Y + 7, C + 7, MID_X - 6, FLOOR1_Y + 17, C + 16, PALETTE.timberMid);
  g.box(MID_X - 18, FLOOR1_Y + 18, C + 8, MID_X - 8, FLOOR1_Y + 25, C + 15, PALETTE.crateSand);
  g.box(MID_X + 2, FLOOR1_Y + 7, C + 7, MID_X + 18, FLOOR1_Y + 16, C + 16, PALETTE.timberDark);
  g.box(MID_X + 3, FLOOR1_Y + 11, C + 15, MID_X + 17, FLOOR1_Y + 12, C + 17, PALETTE.brassTrim, 'metal');

  // West Supply Niche (Left Wall): Waterskin hanging rack & clay water jars
  g.box(A + 6, FLOOR1_Y + 1, MID_Z - 22, A + 16, FLOOR1_Y + 5, MID_Z + 22, PALETTE.stoneLight);
  g.box(A + 7, FLOOR1_Y + 6, MID_Z - 18, A + 9, FLOOR1_Y + 26, MID_Z - 16, PALETTE.timberDark);
  g.box(A + 7, FLOOR1_Y + 6, MID_Z + 16, A + 9, FLOOR1_Y + 26, MID_Z + 18, PALETTE.timberDark);
  g.box(A + 7, FLOOR1_Y + 23, MID_Z - 18, A + 9, FLOOR1_Y + 25, MID_Z + 18, PALETTE.timberWarm);
  for (const fz of [MID_Z - 10, MID_Z, MID_Z + 10]) {
    g.box(A + 7, FLOOR1_Y + 15, fz - 2, A + 11, FLOOR1_Y + 22, fz + 2, PALETTE.leatherFlask);
  }
  g.box(A + 10, FLOOR1_Y + 6, MID_Z - 16, A + 15, FLOOR1_Y + 13, MID_Z - 11, PALETTE.crateSand);
  g.box(A + 10, FLOOR1_Y + 6, MID_Z + 11, A + 15, FLOOR1_Y + 13, MID_Z + 16, PALETTE.crateSand);

  // East Supply Niche (Right Wall): Woven herb baskets & medicinal herb drying trays
  g.box(B - 16, FLOOR1_Y + 1, MID_Z - 22, B - 6, FLOOR1_Y + 5, MID_Z + 22, PALETTE.stoneLight);
  g.box(B - 15, FLOOR1_Y + 6, MID_Z - 18, B - 7, FLOOR1_Y + 13, MID_Z + 18, PALETTE.timberMid);
  for (const hz of [MID_Z - 12, MID_Z, MID_Z + 12]) {
    g.box(B - 14, FLOOR1_Y + 14, hz - 4, B - 8, FLOOR1_Y + 19, hz + 4, PALETTE.crateSand);
    g.box(B - 13, FLOOR1_Y + 20, hz - 3, B - 9, FLOOR1_Y + 22, hz + 3, PALETTE.herbGreen);
  }

  // Interior dressed-stone campfire benches framing the central hearth
  g.box(MID_X - 14, FLOOR1_Y + 1, MID_Z - 28, MID_X + 14, FLOOR1_Y + 7, MID_Z - 22, PALETTE.stoneMid);
  g.box(MID_X - 28, FLOOR1_Y + 1, MID_Z - 14, MID_X - 22, FLOOR1_Y + 7, MID_Z + 14, PALETTE.stoneMid);
  g.box(MID_X + 22, FLOOR1_Y + 1, MID_Z - 14, MID_X + 28, FLOOR1_Y + 7, MID_Z + 14, PALETTE.stoneMid);

  // 9. Warm Yellow Hanging Lanterns (Exterior Arcade & Interior Campfire Ring)
  buildLantern(g, MID_X - 18, PLATE - 20, D_WALL + 8, 5);
  buildLantern(g, MID_X + 18, PLATE - 20, D_WALL + 8, 5);
  buildLantern(g, MID_X, PLATE - 20, C - 8, 5);
  buildLantern(g, A - 8, PLATE - 20, MID_Z, 5);
  buildLantern(g, B + 8, PLATE - 20, MID_Z, 5);
  // Interior hanging lanterns around the smoke hood perimeter
  buildLantern(g, MID_X - 20, 48, MID_Z - 20, 8);
  buildLantern(g, MID_X + 20, 48, MID_Z - 20, 8);
  buildLantern(g, MID_X - 20, 48, MID_Z + 20, 8);
  buildLantern(g, MID_X + 20, 48, MID_Z + 20, 8);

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
        phase: idx * 0.52,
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
    facilities: HEARTH_FACILITIES,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'dressed_stone_niche_pavilion_plinth_and_arcade_footings',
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
  const shifted = shiftHandleY(handle, MIN_Y);
  if (Array.isArray(shifted.clothParts) && shifted.clothParts.length && Array.isArray(shifted.object3D?.buffers)) {
    const solidPts = [];
    for (const buf of shifted.object3D.buffers) {
      if (!buf || /(?:glass|water|cloth|banner|translucent)/i.test(String(buf.materialKey || ''))) continue;
      const p = buf.positions;
      if (!p) continue;
      for (let i = 0; i + 2 < p.length; i += 3) {
        solidPts.push([p[i], p[i + 1], p[i + 2]]);
      }
    }
    if (solidPts.length) {
      shifted.clothParts = shifted.clothParts.map((cp) => {
        const [px, py, pz] = cp.position;
        const [, ch] = cp.size;
        const qy = py + ch * 0.5;
        let bestD2 = Infinity;
        let bestPt = null;
        for (let i = 0; i < solidPts.length; i += 1) {
          const sp = solidPts[i];
          const dx = sp[0] - px;
          const dy = sp[1] - qy;
          const dz = sp[2] - pz;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < bestD2) {
            bestD2 = d2;
            bestPt = sp;
          }
        }
        if (bestPt) {
          return {
            ...cp,
            position: [
              +bestPt[0].toFixed(4),
              +(bestPt[1] - ch * 0.5).toFixed(4),
              +bestPt[2].toFixed(4),
            ],
          };
        }
        return cp;
      });
    }
  }
  return shifted;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_campfire_niche_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_campfire_niche_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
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
      id: 'campfire_supply_niche_station',
      kind: 'station',
      domain: 'camp_supply',
      socket: 'sock_campfire_niche_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,9.5,9],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"campfire_supply_sanctuary","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.4,"hz":3.4,"floorY":0,"ceiling":4.625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"campfire_supply_sanctuary"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"campfire_supply_sanctuary","floorId":0,"kind":"hall","x":-1.5585,"z":0,"hx":1.8415,"hz":3.4,"floorY":0,"ceiling":4.625},{"roomId":"campfire_supply_sanctuary_alcove","floorId":0,"floorY":0,"ceiling":4.625,"kind":"alcove","x":1.9665,"z":0,"hx":1.4335,"hz":3.4}],"connectors":[{"id":"door_alt_campfire_supply_sanctuary_alcove","kind":"doorway","from":"campfire_supply_sanctuary","to":"campfire_supply_sanctuary_alcove","points":[[-0.4536,0,0],[1.1064,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.5585,0,0]},{"id":"campfire_supply_sanctuary_alcove_target","kind":"room","at":[1.9665,0,0]}],"parts":[{"id":"finish_trim","roomId":"campfire_supply_sanctuary"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
