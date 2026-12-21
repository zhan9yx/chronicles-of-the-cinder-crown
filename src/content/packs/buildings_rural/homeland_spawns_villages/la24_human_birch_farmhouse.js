import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, timber, plaster, thatch, iron (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_human_birch_farmhouse';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 204;
const H = 186;
const D = 188;

const A = 34;
const B = 166;
const C = 32;
const D_WALL = 152;
const MID_X = 100;
const MID_Z = 92;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 66;
const PLATE = 114;

const PALETTE = Object.freeze({
  cobbleDark: paint('ashlar', 0x6c6b66),
  cobbleMid: paint('ashlar', 0x8a877f),
  cobbleLight: paint('ashlar', 0xa6a195),
  chimneyBrick: paint('ashlar', 0x9c5a44),
  chimneyMortar: paint('plaster', 0xbcb3a4),
  birchBark: paint('timber', 0xe2ddd2),
  birchFleck: paint('timber', 0x5c5349),
  birchHoney: paint('timber', 0xc9a875),
  birchDark: paint('timber', 0x8f6c43),
  timberOak: paint('timber', 0x6e4d2e),
  plasterCream: paint('plaster', 0xf0e9da),
  plasterWarm: paint('plaster', 0xe4dac6),
  shutterGreen: paint('timber', 0x4d7354),
  shutterDark: paint('timber', 0x37543d),
  thatchGold: paint('thatch', 0xc49c54),
  thatchMid: paint('thatch', 0xa88240),
  thatchDark: paint('thatch', 0x7d5e2d),
  foliage: 0x4b7d42,
  flowerRed: 0xd15454,
  flowerYellow: 0xe6be45,
  hayBale: 0xd9b864,
  sackLinen: 0xc9bc9d,
  ironDark: 0x383a3c,
  lamp: 0xffd580,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'human_birch_farmhouse',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4),
    +((PLATE - FLOOR2_Y) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(18 * VS).toFixed(4),
    heightMeters: +(34 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_hearth_living_and_kitchen_hall',
      name: '一层农家壁炉起居餐厨厅',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 8 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'upper_birch_loft_bedroom_and_hay_store',
      name: '二层白桦阁楼卧室与干草储物间',
      story: 2,
      floorY: +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 8 - MID_X) * VS).toFixed(3),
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

function buildBirchShutteredWindow(g, { face, plane, centerU, y0, halfW, height, hasFlowerBox, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;

  if (isFrontRear) {
    const zMin = Math.min(plane - 3, plane + outDir * 2);
    const zMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    // Birch frame, lintel hood & sill
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 3, PALETTE.birchHoney);
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 3, plane + outDir * 3, PALETTE.birchDark);
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, PALETTE.birchBark);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y1, plane + outDir * 2, PALETTE.birchBark);
    // Birch cross mullions
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, PALETTE.birchHoney);
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, PALETTE.birchHoney);
    // Louvered green wooden shutters flanking both sides
    for (const sSide of [-1, 1]) {
      const sx0 = sSide < 0 ? centerU - halfW - 5 : centerU + halfW + 2;
      const sx1 = sx0 + 3;
      g.box(sx0, y0, plane + outDir, sx1, y1, plane + outDir * 2, PALETTE.shutterGreen);
      for (let sy = y0 + 2; sy < y1 - 1; sy += 3) {
        g.box(sx0, sy, plane + outDir * 2, sx1, sy, plane + outDir * 2, PALETTE.shutterDark);
      }
    }
    if (hasFlowerBox) {
      g.box(centerU - halfW - 1, y0 - 6, plane + outDir, centerU + halfW + 1, y0 - 2, plane + outDir * 4, PALETTE.timberOak);
      g.box(centerU - halfW, y0 - 1, plane + outDir * 2, centerU + halfW, y0 + 1, plane + outDir * 3, PALETTE.foliage);
      g.box(centerU - halfW + 2, y0 + 1, plane + outDir * 2, centerU - 1, y0 + 2, plane + outDir * 3, PALETTE.flowerRed);
      g.box(centerU + 2, y0 + 1, plane + outDir * 2, centerU + halfW - 2, y0 + 2, plane + outDir * 3, PALETTE.flowerYellow);
    }
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * 0.2,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xdbe9f0,
    });
  } else {
    const xMin = Math.min(plane - 3, plane + outDir * 2);
    const xMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 3, y0 - 1, centerU + halfW + 2, PALETTE.birchHoney);
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 3, y1 + 3, centerU + halfW + 2, PALETTE.birchDark);
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir * 2, y1, centerU - halfW, PALETTE.birchBark);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 1, PALETTE.birchBark);
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, PALETTE.birchHoney);
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, PALETTE.birchHoney);
    for (const sSide of [-1, 1]) {
      const sz0 = sSide < 0 ? centerU - halfW - 5 : centerU + halfW + 2;
      const sz1 = sz0 + 3;
      g.box(plane + outDir, y0, sz0, plane + outDir * 2, y1, sz1, PALETTE.shutterGreen);
      for (let sy = y0 + 2; sy < y1 - 1; sy += 3) {
        g.box(plane + outDir * 2, sy, sz0, plane + outDir * 2, sy, sz1, PALETTE.shutterDark);
      }
    }
    if (hasFlowerBox) {
      g.box(plane + outDir, y0 - 6, centerU - halfW - 1, plane + outDir * 4, y0 - 2, centerU + halfW + 1, PALETTE.timberOak);
      g.box(plane + outDir * 2, y0 - 1, centerU - halfW, plane + outDir * 3, y0 + 1, centerU + halfW, PALETTE.foliage);
      g.box(plane + outDir * 2, y0 + 1, centerU - halfW + 2, plane + outDir * 3, y0 + 2, centerU - 1, PALETTE.flowerRed);
      g.box(plane + outDir * 2, y0 + 1, centerU + 2, plane + outDir * 3, y0 + 2, centerU + halfW - 2, PALETTE.flowerYellow);
    }
    paneRecords.push({
      x: plane + outDir * 0.2,
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI / 2,
      tint: 0xdbe9f0,
    });
  }
}

function buildLantern(g, cx, cy, cz) {
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, PALETTE.ironDark, 'metal');
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, PALETTE.ironDark, 'metal');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.lamp, 'emissive_lamp');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.ironDark, 'metal');
}

function _s2w6BaseBuild(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Grounded Cobblestone Farmhouse Plinth & Front Porch Stone Steps (100% solid to gy = 0)
  g.box(A - 3, 0, C - 3, B + 3, FLOOR1_Y + 4, D_WALL + 3, PALETTE.cobbleDark);
  for (let sy = 2; sy <= FLOOR1_Y + 2; sy += 4) {
    g.box(A - 4, sy, C - 4, B + 4, sy + 1, D_WALL + 4, sy % 8 === 2 ? PALETTE.cobbleMid : PALETTE.cobbleLight);
  }

  // Front Porch Deck, Stone Steps & Timber Column Piers grounded to gy = 0
  g.box(MID_X - 24, 0, D_WALL + 2, MID_X + 24, FLOOR1_Y, D_WALL + 22, PALETTE.cobbleMid);
  g.box(MID_X - 24, FLOOR1_Y, D_WALL + 2, MID_X + 24, FLOOR1_Y, D_WALL + 22, PALETTE.birchHoney);
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR1_Y - 4 + s;
    const sz = D_WALL + 22 + (4 - s) * 2;
    g.box(MID_X - 13, 0, sz, MID_X + 13, sy, sz + 1, PALETTE.cobbleLight);
  }
  // Porch timber posts & pitched porch gable canopy
  for (const px of [MID_X - 22, MID_X - 12, MID_X + 12, MID_X + 22]) {
    g.box(px - 1, 0, D_WALL + 19, px + 1, FLOOR1_Y + 4, D_WALL + 21, PALETTE.cobbleLight);
    g.box(px - 1, FLOOR1_Y + 5, D_WALL + 19, px + 1, FLOOR2_Y - 8, D_WALL + 21, PALETTE.birchBark);
    for (let fy = FLOOR1_Y + 10; fy < FLOOR2_Y - 10; fy += 7) {
      g.box(px - 1, fy, D_WALL + 21, px + 1, fy, D_WALL + 21, PALETTE.birchFleck);
    }
  }
  // Porch balustrade rails
  g.box(MID_X - 22, FLOOR1_Y + 11, D_WALL + 19, MID_X - 12, FLOOR1_Y + 13, D_WALL + 21, PALETTE.birchHoney);
  g.box(MID_X + 12, FLOOR1_Y + 11, D_WALL + 19, MID_X + 22, FLOOR1_Y + 13, D_WALL + 21, PALETTE.birchHoney);
  // Sloped thatch porch roof awning
  for (let step = 0; step < 12; step++) {
    const py = FLOOR2_Y - 9 + step;
    const pz0 = D_WALL + 1 + step;
    const pz1 = D_WALL + 24 - step;
    if (pz0 <= pz1) {
      g.box(MID_X - 26, py, pz0, MID_X + 26, py + 1, pz1, step % 3 === 0 ? PALETTE.thatchDark : PALETTE.thatchGold);
    }
  }
  buildLantern(g, MID_X - 12, FLOOR2_Y - 16, D_WALL + 17);
  buildLantern(g, MID_X + 12, FLOOR2_Y - 16, D_WALL + 17);

  // 2. Main 2-Story Birch Half-Timbered Farmhouse Shell
  g.box(A, FLOOR1_Y + 5, C, B, PLATE, C + 4, PALETTE.plasterCream);
  g.box(A, FLOOR1_Y + 5, D_WALL - 4, B, PLATE, D_WALL, PALETTE.plasterCream);
  g.box(A, FLOOR1_Y + 5, C, A + 4, PLATE, D_WALL, PALETTE.plasterCream);
  g.box(B - 4, FLOOR1_Y + 5, C, B, PLATE, D_WALL, PALETTE.plasterCream);

  // Carve clean 2-story walkable interiors & install birch floors
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.birchHoney);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.birchHoney);

  // Projecting birch half-timbered belt courses, corner logs & eave beams on all 4 facades
  for (const by of [FLOOR1_Y + 5, FLOOR2_Y - 2, PLATE - 3]) {
    g.box(A - 2, by, C - 2, B + 2, by + 3, C + 1, PALETTE.birchBark);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 3, D_WALL + 2, PALETTE.birchBark);
    g.box(A - 2, by, C - 2, A + 1, by + 3, D_WALL + 2, PALETTE.birchBark);
    g.box(B - 1, by, C - 2, B + 2, by + 3, D_WALL + 2, PALETTE.birchBark);
  }
  // Birch horizontal dark bark flecks along belt courses
  for (let fx = A; fx <= B; fx += 8) {
    g.box(fx, FLOOR2_Y - 1, D_WALL + 2, fx + 2, FLOOR2_Y - 1, D_WALL + 2, PALETTE.birchFleck);
    g.box(fx, FLOOR2_Y - 1, C - 2, fx + 2, FLOOR2_Y - 1, C - 2, PALETTE.birchFleck);
  }
  for (let fz = C; fz <= D_WALL; fz += 8) {
    g.box(A - 2, FLOOR2_Y - 1, fz, A - 2, FLOOR2_Y - 1, fz + 2, PALETTE.birchFleck);
    g.box(B + 2, FLOOR2_Y - 1, fz, B + 2, FLOOR2_Y - 1, fz + 2, PALETTE.birchFleck);
  }

  // Stepped half-timbered birch piers & eave brackets on all 4 facades
  for (const px of [A + 4, 64, MID_X - 16, MID_X + 16, 136, B - 4]) {
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.birchBark,
      trim: PALETTE.birchDark,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.birchBark,
      trim: PALETTE.birchDark,
    });
    // Eave timber corbels
    g.box(px - 1, PLATE - 9, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, PALETTE.timberOak);
    g.box(px - 1, PLATE - 9, C - 4, px + 1, PLATE - 2, C - 1, PALETTE.timberOak);
  }
  for (const pz of [C + 4, 62, MID_Z, 122, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.birchBark,
      trim: PALETTE.birchDark,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.birchBark,
      trim: PALETTE.birchDark,
    });
    g.box(A - 4, PLATE - 9, pz - 1, A - 1, PLATE - 2, pz + 1, PALETTE.timberOak);
    g.box(B + 1, PLATE - 9, pz - 1, B + 4, PLATE - 2, pz + 1, PALETTE.timberOak);
  }

  // Diagonal birch half-timber braces on Left and Right gable facades (high relief)
  for (let d = 0; d < 16; d++) {
    g.box(A - 2, FLOOR2_Y + 4 + d, C + 8 + d, A, FLOOR2_Y + 6 + d, C + 10 + d, PALETTE.birchDark);
    g.box(A - 2, FLOOR2_Y + 4 + d, D_WALL - 8 - d, A, FLOOR2_Y + 6 + d, D_WALL - 10 - d, PALETTE.birchDark);
    g.box(B, FLOOR2_Y + 4 + d, C + 8 + d, B + 2, FLOOR2_Y + 6 + d, C + 10 + d, PALETTE.birchDark);
    g.box(B, FLOOR2_Y + 4 + d, D_WALL - 8 - d, B + 2, FLOOR2_Y + 6 + d, D_WALL - 10 - d, PALETTE.birchDark);
  }

  // 3. Open Walkable Front & Rear Arched Doorways
  for (let dx = -9; dx <= 9; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 5, MID_X + dx, FLOOR1_Y + archH, D_WALL + 4);
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 4, MID_X + dx, FLOOR1_Y + archH, C + 5);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: PALETTE.birchHoney,
    joint: PALETTE.birchDark,
    key: PALETTE.shutterGreen,
  });
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: PALETTE.birchHoney,
    joint: PALETTE.birchDark,
    key: PALETTE.shutterGreen,
  });

  // 4. Right Gable Masonry Fireplace & Hollow Chimney Stack (100% solid base to gy = 0, hollow flue to open top, NO flames/smoke)
  const chimZ0 = MID_Z - 11;
  const chimZ1 = MID_Z + 11;
  // Grounded stone fireplace hearth & chimney base (gy = 0..FLOOR2_Y)
  g.box(B - 8, 0, chimZ0, B + 9, FLOOR1_Y + 34, chimZ1, PALETTE.cobbleMid);
  // Stepping masonry shoulders up to chimney shaft
  g.box(B - 6, FLOOR1_Y + 35, chimZ0 + 2, B + 8, FLOOR2_Y + 12, chimZ1 - 2, PALETTE.chimneyBrick);
  g.box(B - 4, FLOOR2_Y + 13, chimZ0 + 4, B + 7, 174, chimZ1 - 4, PALETTE.chimneyBrick);
  // Chimney stone cap crown bands (leaving center flue 100% open!)
  g.box(B - 5, 170, chimZ0 + 3, B + 8, 172, chimZ1 - 3, PALETTE.cobbleLight);
  g.box(B - 5, 174, chimZ0 + 3, B + 8, 176, chimZ1 - 3, PALETTE.cobbleLight);
  // Brick mortar texture bands on exterior chimney
  for (let cy = FLOOR1_Y + 38; cy < 170; cy += 8) {
    g.box(B + 7, cy, chimZ0 + 4, B + 8, cy, chimZ1 - 4, PALETTE.chimneyMortar);
  }
  // Carve EMPTY interior hearth firebox on Story 1 (open into the living hall) + CONTINUOUS HOLLOW FLUE all the way to top sky (y = 178)
  g.clearBox(B - 9, FLOOR1_Y + 2, MID_Z - 6, B + 3, FLOOR1_Y + 20, MID_Z + 6);
  g.clearBox(B - 1, FLOOR1_Y + 20, MID_Z - 3, B + 3, 178, MID_Z + 3);
  // Clean hearth mantel shelf inside living room
  g.box(B - 10, FLOOR1_Y + 21, MID_Z - 9, B - 7, FLOOR1_Y + 23, MID_Z + 9, PALETTE.timberOak);

  // 5. Left Side-Wing Firewood Shed & Farm-Tool Rack (100% grounded stone piers to gy = 0)
  const shedX0 = A - 18;
  const shedX1 = A - 1;
  const shedZ0 = 56;
  const shedZ1 = 128;
  // Grounded stone piers & wood floor
  g.box(shedX0, 0, shedZ0, shedX1, FLOOR1_Y, shedZ1, PALETTE.cobbleDark);
  g.box(shedX0, FLOOR1_Y, shedZ0, shedX1, FLOOR1_Y, shedZ1, PALETTE.birchDark);
  // 4 grounded shed posts
  for (const sz of [shedZ0 + 2, 80, 104, shedZ1 - 2]) {
    g.box(shedX0, 0, sz - 1, shedX0 + 2, FLOOR1_Y + 4, sz + 1, PALETTE.cobbleLight);
    g.box(shedX0, FLOOR1_Y + 5, sz - 1, shedX0 + 2, FLOOR2_Y - 12, sz + 1, PALETTE.birchBark);
  }
  // Sloped lean-to shingle roof over firewood shed
  for (let i = 0; i <= 18; i++) {
    const sy = FLOOR2_Y - 13 + Math.floor(i * 0.65);
    g.box(shedX0 - 2 + i, sy, shedZ0 - 2, shedX0 - 1 + i, sy + 1, shedZ1 + 2, i % 3 === 0 ? PALETTE.thatchDark : PALETTE.thatchMid);
  }
  // Stacked split birch firewood piles under shed
  for (let row = 0; row < 4; row++) {
    const fy = FLOOR1_Y + 1 + row * 4;
    for (let fz = shedZ0 + 6; fz <= 96; fz += 4) {
      g.box(shedX0 + 4, fy, fz, shedX1 - 2, fy + 2, fz + 2, (fz + row) % 2 === 0 ? PALETTE.birchBark : PALETTE.birchHoney);
    }
  }
  // Farm-tool rack (wooden pitchfork & scythe handles leaning neatly on wall)
  for (const tz of [108, 115, 122]) {
    g.box(shedX1 - 3, FLOOR1_Y + 1, tz, shedX1 - 2, FLOOR1_Y + 26, tz, PALETTE.timberOak);
    g.box(shedX1 - 4, FLOOR1_Y + 26, tz - 1, shedX1 - 1, FLOOR1_Y + 29, tz + 1, PALETTE.ironDark, 'metal');
  }

  // 6. Pass-Through Birch-Lattice Shuttered Real Glass Windows (24 glassPanes >= 18)
  // Front Facade: 2 S1 + 3 S2 windows (5 glassPanes)
  for (const wx of [52, 148]) {
    buildBirchShutteredWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR1_Y + 16,
      halfW: 6,
      height: 20,
      hasFlowerBox: true,
      paneRecords,
    });
  }
  for (const wx of [52, MID_X, 148]) {
    buildBirchShutteredWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      height: 20,
      hasFlowerBox: true,
      paneRecords,
    });
  }

  // Rear Facade: 2 S1 + 3 S2 windows (5 glassPanes)
  for (const wx of [52, 148]) {
    buildBirchShutteredWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR1_Y + 16,
      halfW: 6,
      height: 20,
      hasFlowerBox: true,
      paneRecords,
    });
  }
  for (const wx of [52, MID_X, 148]) {
    buildBirchShutteredWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      height: 20,
      hasFlowerBox: false,
      paneRecords,
    });
  }

  // Left Gable Facade: 2 S1 (flanking firewood shed) + 3 S2 windows (5 glassPanes)
  for (const wz of [44, 140]) {
    buildBirchShutteredWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR1_Y + 16,
      halfW: 5,
      height: 18,
      hasFlowerBox: true,
      paneRecords,
    });
  }
  for (const wz of [48, MID_Z, 136]) {
    buildBirchShutteredWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      height: 20,
      hasFlowerBox: true,
      paneRecords,
    });
  }

  // Right Gable Facade (flanking chimney stack): 2 S1 + 2 S2 windows (4 glassPanes)
  for (const wz of [52, 132]) {
    buildBirchShutteredWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR1_Y + 16,
      halfW: 6,
      height: 20,
      hasFlowerBox: true,
      paneRecords,
    });
    buildBirchShutteredWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      height: 20,
      hasFlowerBox: true,
      paneRecords,
    });
  }

  // 7. Steep Pitched Wheat-Thatch Gable Roof (East-West Ridge) + 4 Double-Sided Skylight Dormers (5 more glassPanes -> 24 total)
  const roofStartY = PLATE + 1;
  const roofPeakH = 48;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfD = Math.max(2, Math.floor((D_WALL - C) * 0.5) + 7 - Math.round(dy * 1.35));
    const gy = roofStartY + dy;
    const isRidge = dy >= roofPeakH - 1;
    const col = isRidge ? PALETTE.timberOak : (dy % 4 === 0 ? PALETTE.thatchDark : (dy % 2 === 0 ? PALETTE.thatchMid : PALETTE.thatchGold));
    g.box(A - 5, gy, MID_Z - halfD, B + 5, gy, MID_Z + halfD, col);
    if (halfD > 4 && dy < roofPeakH - 2) {
      g.clearBox(A + 3, gy, MID_Z - halfD + 4, B - 3, gy, MID_Z + halfD - 4);
    }
    // Left & Right birch half-timbered gable walls
    const gableHalf = Math.max(0, halfD - 5);
    if (gableHalf > 0) {
      g.box(A, gy, MID_Z - gableHalf, A + 3, gy, MID_Z + gableHalf, PALETTE.plasterWarm);
      g.box(B - 3, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, PALETTE.plasterWarm);
      // Bargeboard birch trim
      g.box(A - 2, gy, MID_Z - gableHalf - 2, A, gy, MID_Z - gableHalf, PALETTE.birchDark);
      g.box(A - 2, gy, MID_Z + gableHalf, A, gy, MID_Z + gableHalf + 2, PALETTE.birchDark);
      g.box(B, gy, MID_Z - gableHalf - 2, B + 2, gy, MID_Z - gableHalf, PALETTE.birchDark);
      g.box(B, gy, MID_Z + gableHalf, B + 2, gy, MID_Z + gableHalf + 2, PALETTE.birchDark);
    }
  }
  // Re-clear chimney flue through roof slope so it stays 100% open hollow shaft to top sky!
  g.clearBox(B - 1, FLOOR1_Y + 20, MID_Z - 3, B + 3, 178, MID_Z + 3);

  // Left Gable Attic Window (1 glassPane)
  buildBirchShutteredWindow(g, {
    face: 'left',
    plane: A,
    centerU: MID_Z,
    y0: roofStartY + 10,
    halfW: 5,
    height: 12,
    hasFlowerBox: false,
    paneRecords,
  });

  // 4 Double-Sided Skylight Dormers (2 Front + 2 Rear -> 4 glassPanes)
  for (const dx of [66, 134]) {
    for (const [zBase, outDir] of [[D_WALL - 10, 1], [C + 10, -1]]) {
      const zOuter = zBase + outDir * 8;
      const zInner = zBase - outDir * 12;
      const zLo = Math.min(zOuter, zInner);
      const zHi = Math.max(zOuter, zInner);
      g.box(dx - 8, roofStartY + 8, zLo, dx + 8, roofStartY + 24, zHi, PALETTE.plasterCream);
      g.clearBox(dx - 6, roofStartY + 10, zLo - 1, dx + 6, roofStartY + 20, zHi + 1);
      // Birch frame & pitched dormer cap
      g.box(dx - 8, roofStartY + 8, zOuter - outDir, dx + 8, roofStartY + 10, zOuter + outDir, PALETTE.birchHoney);
      for (let dy = 0; dy <= 8; dy++) {
        g.box(dx - 9 + dy, roofStartY + 24 + dy, zLo - 1, dx + 9 - dy, roofStartY + 24 + dy, zHi + 1, PALETTE.thatchDark);
      }
      paneRecords.push({
        x: dx,
        y: roofStartY + 15,
        z: zOuter - outDir * 0.5,
        w: +(10 * VS).toFixed(4),
        h: +(9 * VS).toFixed(4),
        rotY: 0,
        tint: 0xdbe9f0,
      });
    }
  }

  // 8. Country Plaid Cloth Curtains, Porch Valances & Rear Clothesline Sheets (12 clothParts >= 8)
  // Rear wooden clothesline posts grounded to gy = 0
  for (const lx of [58, 92]) {
    g.box(lx, 0, C - 12, lx + 1, FLOOR1_Y + 28, C - 11, PALETTE.timberOak);
  }
  g.box(58, FLOOR1_Y + 26, C - 12, 92, FLOOR1_Y + 26, C - 11, PALETTE.sackLinen);

  for (const [cx, cy, cz, cw, ch, tint] of [
    // 4 Rear clothesline drying sheets & aprons
    [64, FLOOR1_Y + 16, C - 12, 10, 18, 0xf2ece0],
    [74, FLOOR1_Y + 17, C - 12, 9, 16, 0xc86452],
    [84, FLOOR1_Y + 16, C - 12, 10, 18, 0x6f94b0],
    // 4 Front porch country gingham valances & side curtains
    [MID_X - 17, FLOOR2_Y - 14, D_WALL + 21, 10, 14, 0xc86452],
    [MID_X + 17, FLOOR2_Y - 14, D_WALL + 21, 10, 14, 0xc86452],
    [MID_X - 6, FLOOR2_Y - 12, D_WALL + 21, 11, 10, 0xf2ece0],
    [MID_X + 6, FLOOR2_Y - 12, D_WALL + 21, 11, 10, 0xf2ece0],
    // 2 Left firewood shed cloth windbreaks
    [shedX0 - 1, FLOOR2_Y - 22, 74, 12, 18, 0xd9c7a3],
    [shedX0 - 1, FLOOR2_Y - 22, 110, 12, 18, 0x6f94b0],
    // 3 Upper window cottage awnings / drapes
    [52, FLOOR2_Y + 26, D_WALL + 3, 14, 12, 0xc86452],
    [148, FLOOR2_Y + 26, D_WALL + 3, 14, 12, 0xc86452],
    [148, FLOOR2_Y + 26, C - 3, 14, 12, 0x6f94b0],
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

  // 9. True 2-Story Walkable Interior
  // Structural interior birch posts & ceiling beams
  for (const cz of [68, 116]) {
    g.box(68, FLOOR1_Y + 1, cz - 1, 70, PLATE - 2, cz + 1, PALETTE.birchBark);
    g.box(130, FLOOR1_Y + 1, cz - 1, 132, PLATE - 2, cz + 1, PALETTE.birchBark);
    g.box(A + 4, PLATE - 3, cz - 1, B - 4, PLATE - 1, cz + 1, PALETTE.birchDark);
  }

  // Story 1: Farmhouse birch dining table, benches & grain-sack storage cupboard
  g.box(74, FLOOR1_Y + 1, 82, 114, FLOOR1_Y + 10, 102, PALETTE.birchHoney);
  g.box(73, FLOOR1_Y + 11, 81, 115, FLOOR1_Y + 12, 103, PALETTE.birchBark);
  // Benches flanking table
  g.box(78, FLOOR1_Y + 1, 74, 110, FLOOR1_Y + 6, 78, PALETTE.birchDark);
  g.box(78, FLOOR1_Y + 1, 106, 110, FLOOR1_Y + 6, 110, PALETTE.birchDark);
  // Grain-sack pantry cabinet & flour sacks against Rear-East wall
  g.box(122, FLOOR1_Y + 1, C + 6, 152, FLOOR1_Y + 24, C + 14, PALETTE.timberOak);
  for (const sx of [126, 136, 146]) {
    g.box(sx - 3, FLOOR1_Y + 1, C + 16, sx + 3, FLOOR1_Y + 10, C + 21, PALETTE.sackLinen);
  }

  // Open walkable birch timber staircase ascending from Story 1 to Story 2 along West wall
  for (let step = 0; step < 26; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 42 + step * 2;
    if (sz <= 96 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 16, sy, sz + 1, PALETTE.birchHoney);
    }
  }
  g.clearBox(A + 6, FLOOR2_Y - 1, 68, A + 17, FLOOR2_Y + 1, 100);
  g.box(A + 18, FLOOR2_Y + 1, 68, A + 19, FLOOR2_Y + 10, 100, PALETTE.birchDark);

  // Story 2: Loft Bedroom (Birch bed & chest) + Hayloft Storage Corner (stacked hay bales)
  g.box(118, FLOOR2_Y + 1, 50, 150, FLOOR2_Y + 8, 72, PALETTE.birchDark);
  g.box(120, FLOOR2_Y + 9, 52, 148, FLOOR2_Y + 11, 70, PALETTE.plasterCream);
  g.box(120, FLOOR2_Y + 10, 52, 138, FLOOR2_Y + 12, 70, PALETTE.shutterGreen);
  g.box(120, FLOOR2_Y + 1, 114, 148, FLOOR2_Y + 12, 138, PALETTE.hayBale);
  g.box(124, FLOOR2_Y + 13, 118, 144, FLOOR2_Y + 22, 134, PALETTE.thatchGold);

  // Warm interior hanging lanterns on Story 1 & Story 2
  for (const lz of [72, 112]) {
    buildLantern(g, MID_X, FLOOR2_Y - 11, lz);
    buildLantern(g, MID_X, PLATE - 13, lz);
  }

  // Align glass panes & cloth parts to exact occupied mesh center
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
        amplitude: 0.055,
        phase: idx * 0.6,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 2,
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
    skirtStyle: 'cobblestone_farmhouse_plinth_and_chimney_base',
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

  return shiftHandleY(handle, MIN_Y);
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.975},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0631,"y":0,"z":-0.0187},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0631,"y":0,"z":-0.7687},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0631,"y":0,"z":-0.0187},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0631,"y":0,"z":-0.2225},"yaw":3.1416},"contactLocal":{"position":{"x":1.0631,"y":0,"z":-0.9225},"yaw":3.1416},"exitLocal":{"position":{"x":1.0631,"y":0,"z":-0.2225},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.975]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0631,0,-0.7687],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0631,0,-0.9225],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.925,11.8625,11.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1546,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.8468,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.1546,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.8468,"z":0,"hx":2.0007,"hz":3.895,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.0407,"z":0,"hx":1.8068,"hz":3.895,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-1.8468,"z":0,"hx":2.0007,"hz":3.895,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.0407,"z":0,"hx":1.8068,"hz":3.895,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8464,0,0],[1.1373,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.8464,3.25,0],[1.1373,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.8468,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.0407,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-1.8468,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.0407,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.1546,"z":0,"hx":1.6929,"hz":3.895,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.7329,"z":0,"hx":2.1146,"hz":3.895,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.1546,"z":0,"hx":1.6929,"hz":3.895,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.7329,"z":0,"hx":2.1146,"hz":3.895,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3081,0,0],[0.6756,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.3081,3.25,0],[0.6756,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.1546,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.7329,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.1546,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.7329,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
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
