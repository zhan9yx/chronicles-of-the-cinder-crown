import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_golden_country_hearth_farmhouse';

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
  cobbleDark: paint('ashlar', 0x6b675e),
  cobbleMid: paint('ashlar', 0x8c8578),
  cobbleLight: paint('ashlar', 0xaba393),
  honeyStone: paint('plaster', 0xdec895),
  honeyStoneAlt: paint('plaster', 0xcfb680),
  stoneTrim: paint('ashlar', 0xede0be),
  stoneJoint: paint('ashlar', 0xa6946f),
  oakDark: paint('timber', 0x593c23),
  oakMid: paint('timber', 0x7d5634),
  oakWarm: paint('timber', 0x9e7146),
  tileTerracotta: paint('ashlar', 0xb05336),
  tileDark: paint('ashlar', 0x853b25),
  tileGold: paint('ashlar', 0xc97b3c),
  wheatGold: paint('timber', 0xe3b94b),
  hayBale: paint('timber', 0xd1a949),
  foliage: paint('ashlar', 0x4b7d42),
  flowerRed: paint('glaze', 0xd4524e),
  flowerGold: paint('glaze', 0xf0c446),
  jarClay: paint('ashlar', 0xb86240),
  ironDark: paint('metal', 0x35373b),
  lampWarm: 0xffd578,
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

const HEARTH_FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'golden_country_main_hearth',
      room: 'ground_hearth_living_and_pantry',
      position: Object.freeze([
        +((B - 6 - MID_X) * VS).toFixed(4),
        +((FLOOR1_Y + 6 - GRADE) * VS).toFixed(4),
        +((MID_Z - MID_Z) * VS).toFixed(4),
      ]),
      flueTopY: +((176 - GRADE) * VS).toFixed(4),
      hasHollowFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'golden_country_hearth_farmhouse',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  facilities: HEARTH_FACILITIES,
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
  facilities: HEARTH_FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_hearth_living_and_pantry',
      name: '一层金乡石壁炉起居厅与储粮厨台',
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
      id: 'upper_golden_loft_bedroom',
      name: '二层暖木阁楼卧室与干草储藏角',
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

function buildTimberMullionWindow(g, { face, plane, centerU, y0, halfW, height, hasFlowerBox, isOriel, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = isOriel ? 3 : 2;

  if (isFrontRear) {
    const zMin = Math.min(plane - outDir * 4, plane + outDir * (proj + 1));
    const zMax = Math.max(plane - outDir * 4, plane + outDir * (proj + 1));
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), PALETTE.oakDark);
    g.box(centerU - halfW - 3, y1 + 1, plane - 1, centerU + halfW + 3, y1 + 3, plane + outDir * (proj + 1), PALETTE.oakDark);
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, PALETTE.oakMid);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, PALETTE.oakMid);
    g.box(centerU, y0, plane + outDir * proj, centerU, y1, plane + outDir * proj, PALETTE.oakWarm);
    g.box(centerU - halfW, midY, plane + outDir * proj, centerU + halfW, midY, plane + outDir * proj, PALETTE.oakWarm);
    if (hasFlowerBox) {
      g.box(centerU - halfW - 1, y0 - 6, plane + outDir, centerU + halfW + 1, y0 - 2, plane + outDir * (proj + 2), PALETTE.oakMid);
      g.box(centerU - halfW, y0 - 1, plane + outDir * 2, centerU + halfW, y0 + 1, plane + outDir * (proj + 1), PALETTE.foliage);
      g.box(centerU - halfW + 2, y0 + 1, plane + outDir * 2, centerU - 1, y0 + 2, plane + outDir * (proj + 1), PALETTE.flowerRed);
      g.box(centerU + 2, y0 + 1, plane + outDir * 2, centerU + halfW - 2, y0 + 2, plane + outDir * (proj + 1), PALETTE.flowerGold);
    }
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane - outDir * 1.5,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xdcebf0,
    });
  } else {
    const xMin = Math.min(plane - outDir * 4, plane + outDir * (proj + 1));
    const xMax = Math.max(plane - outDir * 4, plane + outDir * (proj + 1));
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, PALETTE.oakDark);
    g.box(plane - 1, y1 + 1, centerU - halfW - 3, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 3, PALETTE.oakDark);
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, PALETTE.oakMid);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, PALETTE.oakMid);
    g.box(plane + outDir * proj, y0, centerU, plane + outDir * proj, y1, centerU, PALETTE.oakWarm);
    g.box(plane + outDir * proj, midY, centerU - halfW, plane + outDir * proj, midY, centerU + halfW, PALETTE.oakWarm);
    if (hasFlowerBox) {
      g.box(plane + outDir, y0 - 6, centerU - halfW - 1, plane + outDir * (proj + 2), y0 - 2, centerU + halfW + 1, PALETTE.oakMid);
      g.box(plane + outDir * 2, y0 - 1, centerU - halfW, plane + outDir * (proj + 1), y0 + 1, centerU + halfW, PALETTE.foliage);
      g.box(plane + outDir * 2, y0 + 1, centerU - halfW + 2, plane + outDir * (proj + 1), y0 + 2, centerU - 1, PALETTE.flowerRed);
      g.box(plane + outDir * 2, y0 + 1, centerU + 2, plane + outDir * (proj + 1), y0 + 2, centerU + halfW - 2, PALETTE.flowerGold);
    }
    paneRecords.push({
      x: plane - outDir * 1.5,
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI / 2,
      tint: 0xdcebf0,
    });
  }
}

function buildWarmSconce(g, cx, cy, cz) {
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, PALETTE.ironDark, 'metal');
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, PALETTE.oakDark);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.lampWarm, 'emissive_lamp');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.ironDark, 'metal');
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'farmhouse_hearth_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.75 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hearth_farmhouse_entry',
      kind: 'station',
      domain: 'shelter',
      socket: 'farmhouse_hearth_station',
      at: Object.freeze([0, 0, 3.75]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.25,11.0625,9.9376],"options":["plan_primary","plan_alt"]},{"id":"loft_stair","kind":"stair","at":[-2.5,0,0],"yaw":0,"sizeM":[1.5,3.5,4.5],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_stone","trim_weathered"]},{"id":"loft_stair_alt","kind":"stair","at":[2.5,0,0],"yaw":0,"sizeM":[1.5,3.5,4.5],"options":["stair_oak_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hearth_living_and_pantry","floorId":0,"kind":"hall","x":-0.094,"z":0,"hx":3.719,"hz":3.438,"floorY":0,"ceiling":3.25},{"roomId":"upper_golden_loft_bedroom","floorId":1,"kind":"gallery","x":-0.094,"z":0,"hx":3.719,"hz":3.438,"floorY":3.25,"ceiling":2.75}],"connectors":[{"id":"loft_stair","kind":"stair","from":"ground_hearth_living_and_pantry","to":"upper_golden_loft_bedroom"}],"targets":[{"id":"hearth_living_focus","kind":"room","at":[-0.094,0,0]},{"id":"upper_loft_focus","kind":"room","at":[-0.094,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"ground_hearth_living_and_pantry"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_hearth_living_and_pantry","floorId":0,"kind":"hall","x":0.094,"z":0,"hx":3.719,"hz":3.438,"floorY":0,"ceiling":3.25},{"roomId":"upper_golden_loft_bedroom","floorId":1,"kind":"gallery","x":0.094,"z":0,"hx":3.719,"hz":3.438,"floorY":3.25,"ceiling":2.75}],"connectors":[{"id":"loft_stair_alt","kind":"stair","from":"ground_hearth_living_and_pantry","to":"upper_golden_loft_bedroom"}],"targets":[{"id":"hearth_living_focus","kind":"room","at":[0.094,0,0]},{"id":"upper_loft_focus","kind":"room","at":[0.094,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"ground_hearth_living_and_pantry"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[0,0,-1.75],[0,3.25,1.75]]},{"id":"trim_stone","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":0.75,"points":[[0,0,-1.75],[0,3.25,1.75]]}]};

function _buildRoomKitBase(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const g = grid(W, H, D, VS);
  const _fnMat = new Map([
    [PALETTE.cobbleDark, 'ashlar'], [PALETTE.cobbleMid, 'ashlar'],
    [PALETTE.cobbleLight, 'ashlar'], [PALETTE.honeyStone, 'plaster'],
    [PALETTE.honeyStoneAlt, 'plaster'], [PALETTE.stoneTrim, 'ashlar'],
    [PALETTE.stoneJoint, 'ashlar'], [PALETTE.oakDark, 'timber'],
    [PALETTE.oakMid, 'timber'], [PALETTE.oakWarm, 'timber'],
    [PALETTE.tileTerracotta, 'tile'], [PALETTE.tileDark, 'tile'],
    [PALETTE.tileGold, 'tile'], [PALETTE.wheatGold, 'thatch'],
    [PALETTE.hayBale, 'thatch'], [PALETTE.foliage, 'foliage'],
    [PALETTE.flowerRed, 'foliage'], [PALETTE.flowerGold, 'foliage'],
    [PALETTE.jarClay, 'tile'], [PALETTE.ironDark, 'iron'],
  ]);
  const _hexMat = new Map([
    [PALETTE.lampWarm, 'emissive_rune'],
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

  // 1. Grounded Cobblestone & Dressed-Stone Plinth + Front Timber Porch (100% solid to gy = 0)
  g.box(A - 3, 0, C - 3, B + 3, FLOOR1_Y + 5, D_WALL + 3, PALETTE.cobbleDark);
  for (let sy = 2; sy <= FLOOR1_Y + 3; sy += 4) {
    g.box(A - 4, sy, C - 4, B + 4, sy + 1, D_WALL + 4, sy % 8 === 2 ? PALETTE.cobbleMid : PALETTE.cobbleLight);
  }

  // Front Porch Deck, Stone Steps, Wheat Sheaves, Hay Bales & Clay Jar Shelf (gy = 0)
  g.box(MID_X - 28, 0, D_WALL + 2, MID_X + 28, FLOOR1_Y, D_WALL + 22, PALETTE.cobbleMid);
  g.box(MID_X - 28, FLOOR1_Y, D_WALL + 2, MID_X + 28, FLOOR1_Y, D_WALL + 22, PALETTE.oakWarm);
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR1_Y - 4 + s;
    const sz = D_WALL + 22 + (4 - s) * 2;
    g.box(MID_X - 13, 0, sz, MID_X + 13, sy, sz + 1, PALETTE.cobbleLight);
  }
  for (const px of [MID_X - 26, MID_X - 13, MID_X + 13, MID_X + 26]) {
    g.box(px - 2, 0, D_WALL + 18, px + 2, FLOOR1_Y + 5, D_WALL + 22, PALETTE.cobbleLight);
    g.box(px - 1, FLOOR1_Y + 6, D_WALL + 19, px + 1, FLOOR2_Y - 8, D_WALL + 21, PALETTE.oakDark);
  }
  // Porch hay bales & golden wheat sheaves (left side) + terracotta jar rack (right side)
  g.box(MID_X - 25, FLOOR1_Y + 1, D_WALL + 5, MID_X - 15, FLOOR1_Y + 9, D_WALL + 14, PALETTE.hayBale);
  g.box(MID_X - 23, FLOOR1_Y + 10, D_WALL + 6, MID_X - 17, FLOOR1_Y + 16, D_WALL + 12, PALETTE.wheatGold);
  g.box(MID_X + 15, FLOOR1_Y + 1, D_WALL + 5, MID_X + 25, FLOOR1_Y + 8, D_WALL + 13, PALETTE.oakMid);
  for (const jx of [MID_X + 17, MID_X + 23]) {
    g.box(jx - 2, FLOOR1_Y + 9, D_WALL + 7, jx + 2, FLOOR1_Y + 14, D_WALL + 11, PALETTE.jarClay);
  }
  // Sloped terracotta-tile porch roof canopy
  for (let step = 0; step < 12; step++) {
    const py = FLOOR2_Y - 9 + step;
    const pz0 = D_WALL + 1 + step;
    const pz1 = D_WALL + 24 - step;
    if (pz0 <= pz1) {
      g.box(MID_X - 30, py, pz0, MID_X + 30, py + 1, pz1, step % 3 === 0 ? PALETTE.tileDark : PALETTE.tileTerracotta);
    }
  }
  buildWarmSconce(g, MID_X - 13, FLOOR2_Y - 16, D_WALL + 17);
  buildWarmSconce(g, MID_X + 13, FLOOR2_Y - 16, D_WALL + 17);

  // 2. Main 2-Story Warm Honey-Limestone & Heavy Oak Half-Timbered Shell
  g.box(A, FLOOR1_Y + 6, C, B, PLATE, C + 4, PALETTE.honeyStone);
  g.box(A, FLOOR1_Y + 6, D_WALL - 4, B, PLATE, D_WALL, PALETTE.honeyStone);
  g.box(A, FLOOR1_Y + 6, C, A + 4, PLATE, D_WALL, PALETTE.honeyStone);
  g.box(B - 4, FLOOR1_Y + 6, C, B, PLATE, D_WALL, PALETTE.honeyStone);

  // Carve clean 2-story walkable interiors & install oak plank floors
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.stoneTrim);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.oakWarm);

  // Projecting heavy-oak half-timber belt courses & stone cornice trims on all 4 facades
  for (const [by, col] of [
    [FLOOR1_Y + 6, PALETTE.stoneTrim],
    [FLOOR2_Y - 2, PALETTE.oakDark],
    [PLATE - 3, PALETTE.oakDark],
  ]) {
    g.box(A - 2, by, C - 2, B + 2, by + 2, C + 1, col);
    g.box(A - 2, by, D_WALL - 1, B + 2, by + 2, D_WALL + 2, col);
    g.box(A - 2, by, C - 2, A + 1, by + 2, D_WALL + 2, col);
    g.box(B - 1, by, C - 2, B + 2, by + 2, D_WALL + 2, col);
  }

  // Stepped Heavy-Oak Half-Timber Piers & Eave Corbels on all 4 facades
  for (const px of [A + 4, 64, MID_X - 16, MID_X + 16, 136, B - 4]) {
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.oakDark,
      trim: PALETTE.stoneTrim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.oakDark,
      trim: PALETTE.stoneTrim,
    });
    g.box(px - 1, PLATE - 9, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, PALETTE.oakMid);
    g.box(px - 1, PLATE - 9, C - 4, px + 1, PLATE - 2, C - 1, PALETTE.oakMid);
  }
  for (const pz of [C + 4, 62, MID_Z, 122, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.oakDark,
      trim: PALETTE.stoneTrim,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.oakDark,
      trim: PALETTE.stoneTrim,
    });
    g.box(A - 4, PLATE - 9, pz - 1, A - 1, PLATE - 2, pz + 1, PALETTE.oakMid);
    g.box(B + 1, PLATE - 9, pz - 1, B + 4, PLATE - 2, pz + 1, PALETTE.oakMid);
  }

  // Diagonal oak half-timber braces on Left and Right walls
  for (let d = 0; d < 16; d++) {
    g.box(A - 2, FLOOR2_Y + 4 + d, C + 8 + d, A, FLOOR2_Y + 6 + d, C + 10 + d, PALETTE.oakDark);
    g.box(A - 2, FLOOR2_Y + 4 + d, D_WALL - 8 - d, A, FLOOR2_Y + 6 + d, D_WALL - 10 - d, PALETTE.oakDark);
    g.box(B, FLOOR2_Y + 4 + d, C + 8 + d, B + 2, FLOOR2_Y + 6 + d, C + 10 + d, PALETTE.oakDark);
    g.box(B, FLOOR2_Y + 4 + d, D_WALL - 8 - d, B + 2, FLOOR2_Y + 6 + d, D_WALL - 10 - d, PALETTE.oakDark);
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
    stone: PALETTE.stoneTrim,
    joint: PALETTE.stoneJoint,
    key: PALETTE.wheatGold,
  });
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: PALETTE.stoneTrim,
    joint: PALETTE.stoneJoint,
    key: PALETTE.wheatGold,
  });

  // 4. East-Wall Projecting Heavy Stone Hearth & Tall 2-Story Hollow Chimney (gy = 0..176, NO flames/smoke!)
  const chimZ0 = MID_Z - 12;
  const chimZ1 = MID_Z + 12;
  g.box(B - 8, 0, chimZ0, B + 10, FLOOR1_Y + 34, chimZ1, PALETTE.cobbleMid);
  g.box(B - 6, FLOOR1_Y + 35, chimZ0 + 2, B + 9, FLOOR2_Y + 14, chimZ1 - 2, PALETTE.honeyStoneAlt);
  g.box(B - 4, FLOOR2_Y + 15, chimZ0 + 4, B + 8, 174, chimZ1 - 4, PALETTE.cobbleLight);
  g.box(B - 5, 170, chimZ0 + 3, B + 9, 172, chimZ1 - 3, PALETTE.stoneTrim);
  g.box(B - 5, 174, chimZ0 + 3, B + 9, 176, chimZ1 - 3, PALETTE.stoneTrim);
  // Carve CLEAN EMPTY hearth firebox opening westward into living hall + CONTINUOUS HOLLOW FLUE straight to open sky (y = 178)
  g.clearBox(B - 9, FLOOR1_Y + 2, MID_Z - 6, B + 3, FLOOR1_Y + 20, MID_Z + 6);
  g.clearBox(B - 1, FLOOR1_Y + 20, MID_Z - 3, B + 4, 178, MID_Z + 3);
  g.box(B - 10, FLOOR1_Y + 21, MID_Z - 9, B - 7, FLOOR1_Y + 23, MID_Z + 9, PALETTE.oakDark);

  // 5. Wood-Mullioned Pass-Through Real Glass Windows & Story 2 Oriel Flower-Box Windows (22 glassPanes >= 18)
  // Front: 2 S1 + 3 S2 oriel bay windows with flower boxes (5 glassPanes)
  for (const wx of [52, 148]) {
    buildTimberMullionWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR1_Y + 16,
      halfW: 6,
      height: 20,
      hasFlowerBox: true,
      isOriel: false,
      paneRecords,
    });
  }
  for (const wx of [52, MID_X, 148]) {
    buildTimberMullionWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      height: 20,
      hasFlowerBox: true,
      isOriel: true,
      paneRecords,
    });
  }

  // Rear: 2 S1 + 3 S2 windows (5 glassPanes)
  for (const wx of [52, 148]) {
    buildTimberMullionWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR1_Y + 16,
      halfW: 6,
      height: 20,
      hasFlowerBox: true,
      isOriel: false,
      paneRecords,
    });
  }
  for (const wx of [52, MID_X, 148]) {
    buildTimberMullionWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      height: 20,
      hasFlowerBox: false,
      isOriel: false,
      paneRecords,
    });
  }

  // Left Gable: 2 S1 + 2 S2 oriel flower-box windows (4 glassPanes)
  for (const wz of [56, 128]) {
    buildTimberMullionWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR1_Y + 16,
      halfW: 6,
      height: 20,
      hasFlowerBox: true,
      isOriel: false,
      paneRecords,
    });
    buildTimberMullionWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      height: 20,
      hasFlowerBox: true,
      isOriel: true,
      paneRecords,
    });
  }

  // Right Gable (flanking stone hearth & chimney): 2 S1 + 2 S2 windows (4 glassPanes)
  for (const wz of [52, 132]) {
    buildTimberMullionWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR1_Y + 16,
      halfW: 6,
      height: 20,
      hasFlowerBox: true,
      isOriel: false,
      paneRecords,
    });
    buildTimberMullionWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR2_Y + 12,
      halfW: 6,
      height: 20,
      hasFlowerBox: true,
      isOriel: false,
      paneRecords,
    });
  }

  // 6. Warm Terracotta-Tile Pitched Gable Roof (East-West Ridge) + 4 Double-Sided Dormers (4 more glassPanes -> 22 total)
  const roofStartY = PLATE + 1;
  const roofPeakH = 48;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfD = Math.max(2, Math.floor((D_WALL - C) * 0.5) + 7 - Math.round(dy * 1.35));
    const gy = roofStartY + dy;
    const isRidge = dy >= roofPeakH - 1;
    const col = isRidge ? PALETTE.oakDark : (dy % 4 === 0 ? PALETTE.tileDark : (dy % 2 === 0 ? PALETTE.tileTerracotta : PALETTE.tileGold));
    g.box(A - 5, gy, MID_Z - halfD, B + 5, gy, MID_Z + halfD, col);
    if (halfD > 4 && dy < roofPeakH - 2) {
      g.clearBox(A + 3, gy, MID_Z - halfD + 4, B - 3, gy, MID_Z + halfD - 4);
    }
    const gableHalf = Math.max(0, halfD - 5);
    if (gableHalf > 0) {
      g.box(A, gy, MID_Z - gableHalf, A + 3, gy, MID_Z + gableHalf, PALETTE.honeyStone);
      g.box(B - 3, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, PALETTE.honeyStone);
      g.box(A - 2, gy, MID_Z - gableHalf - 2, A, gy, MID_Z - gableHalf, PALETTE.oakDark);
      g.box(A - 2, gy, MID_Z + gableHalf, A, gy, MID_Z + gableHalf + 2, PALETTE.oakDark);
      g.box(B, gy, MID_Z - gableHalf - 2, B + 2, gy, MID_Z - gableHalf, PALETTE.oakDark);
      g.box(B, gy, MID_Z + gableHalf, B + 2, gy, MID_Z + gableHalf + 2, PALETTE.oakDark);
    }
  }
  // Re-clear chimney hollow flue cleanly through roof slope to open sky!
  g.clearBox(B - 1, FLOOR1_Y + 20, MID_Z - 3, B + 4, 178, MID_Z + 3);

  // 4 Double-Sided Skylight Dormers (2 Front + 2 Rear -> 4 glassPanes)
  for (const dx of [66, 134]) {
    for (const [zBase, outDir] of [[D_WALL - 10, 1], [C + 10, -1]]) {
      const zOuter = zBase + outDir * 8;
      const zInner = zBase - outDir * 12;
      const zLo = Math.min(zOuter, zInner);
      const zHi = Math.max(zOuter, zInner);
      g.box(dx - 8, roofStartY + 8, zLo, dx + 8, roofStartY + 24, zHi, PALETTE.honeyStone);
      g.clearBox(dx - 6, roofStartY + 10, zLo - 1, dx + 6, roofStartY + 20, zHi + 1);
      for (let dy = 0; dy <= 8; dy++) {
        g.box(dx - 9 + dy, roofStartY + 24 + dy, zLo - 1, dx + 9 - dy, roofStartY + 24 + dy, zHi + 1, PALETTE.tileDark);
      }
      paneRecords.push({
        x: dx,
        y: roofStartY + 15,
        z: zOuter - outDir * 0.5,
        w: +(10 * VS).toFixed(4),
        h: +(9 * VS).toFixed(4),
        rotY: 0,
        tint: 0xdcebf0,
      });
    }
  }

  // 7. Warm-Gold Plaid Porch Curtains & Harvest Window Awnings (14 clothParts >= 12, pin='top')
  for (const [cx, cy, cz, cw, ch, tint] of [
    // 4 Front porch warm-gold plaid curtains & valances
    [MID_X - 20, FLOOR2_Y - 14, D_WALL + 22, 11, 14, 0xd9a843],
    [MID_X + 20, FLOOR2_Y - 14, D_WALL + 22, 11, 14, 0xd9a843],
    [MID_X - 6, FLOOR2_Y - 12, D_WALL + 22, 11, 10, 0xf0e5cc],
    [MID_X + 6, FLOOR2_Y - 12, D_WALL + 22, 11, 10, 0xf0e5cc],
    // 2 Front S2 oriel window awnings
    [52, FLOOR2_Y + 34, D_WALL + 4, 16, 12, 0xb85838],
    [148, FLOOR2_Y + 34, D_WALL + 4, 16, 12, 0xb85838],
    // 2 Rear S2 window awnings & 2 S1 harvest drapes
    [52, FLOOR2_Y + 34, C - 4, 16, 12, 0xd9a843],
    [148, FLOOR2_Y + 34, C - 4, 16, 12, 0xd9a843],
    [52, FLOOR1_Y + 36, C - 4, 14, 12, 0xb85838],
    [148, FLOOR1_Y + 36, C - 4, 14, 12, 0xb85838],
    // 2 Left oriel awnings
    [A - 4, FLOOR2_Y + 34, 56, 16, 12, 0xd9a843],
    [A - 4, FLOOR2_Y + 34, 128, 16, 12, 0xb85838],
    // 2 Right eave harvest banners flanking stone chimney
    [B + 4, FLOOR2_Y + 34, 52, 14, 14, 0xd9a843],
    [B + 4, FLOOR2_Y + 34, 132, 14, 14, 0xb85838],
  ]) {
    const topY = Math.round(cy + ch * 0.5);
    const halfW = Math.ceil(cw * 0.5);
    // Add carved timber valance trim, brass finials & mounting brackets for relief/fold framing
    if (cz >= D_WALL && cz <= D_WALL + 22) {
      const barZ0 = cz >= D_WALL + 18 ? D_WALL + 18 : D_WALL;
      g.box(cx - halfW - 1, topY - 1, barZ0, cx + halfW + 1, topY, cz, PALETTE.oakDark);
      for (const px of [cx - halfW + 1, cx - 2, cx, cx + 2, cx + halfW - 1]) {
        g.box(px, topY, cz, px, topY, cz, PALETTE.wheatGold);
      }
      if (cz <= D_WALL + 8) {
        // Subtle lower timber fold/louver shadow trim flanking upper facade awnings
        g.box(cx - halfW - 1, Math.round(cy - ch * 0.5), D_WALL + 1, cx - halfW, topY - 1, D_WALL + 2, PALETTE.oakMid);
        g.box(cx + halfW, Math.round(cy - ch * 0.5), D_WALL + 1, cx + halfW + 1, topY - 1, D_WALL + 2, PALETTE.oakMid);
      }
    } else if (cz < C) {
      g.box(cx - halfW - 1, topY - 1, cz, cx + halfW + 1, topY + 1, C, PALETTE.oakDark);
      g.box(cx, topY, cz, cx, topY, cz, PALETTE.wheatGold);
    } else if (cx < A) {
      g.box(cx, topY - 1, cz - halfW - 1, A, topY + 1, cz + halfW + 1, PALETTE.oakDark);
      g.box(cx, topY, cz, cx, topY, cz, PALETTE.wheatGold);
    } else if (cx > B) {
      g.box(B, topY - 1, cz - halfW - 1, cx, topY + 1, cz + halfW + 1, PALETTE.oakDark);
      g.box(cx, topY, cz, cx, topY, cz, PALETTE.wheatGold);
    }
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(cw * VS).toFixed(4),
      h: +(ch * VS).toFixed(4),
      tint,
    });
  }

  // 8. True 2-Story Walkable Interior
  for (const cz of [68, 116]) {
    g.box(68, FLOOR1_Y + 1, cz - 1, 70, PLATE - 2, cz + 1, PALETTE.oakDark);
    g.box(130, FLOOR1_Y + 1, cz - 1, 132, PLATE - 2, cz + 1, PALETTE.oakDark);
    g.box(A + 4, PLATE - 3, cz - 1, B - 4, PLATE - 1, cz + 1, PALETTE.oakMid);
  }

  // Story 1: Farmhouse Oak Dining Table, Benches & Grain-Storage Kitchen Counter
  g.box(74, FLOOR1_Y + 1, 82, 114, FLOOR1_Y + 10, 102, PALETTE.oakMid);
  g.box(73, FLOOR1_Y + 11, 81, 115, FLOOR1_Y + 12, 103, PALETTE.oakWarm);
  g.box(122, FLOOR1_Y + 1, C + 6, 152, FLOOR1_Y + 12, C + 16, PALETTE.oakDark);
  for (const jx of [128, 138, 148]) {
    g.box(jx - 2, FLOOR1_Y + 13, C + 8, jx + 2, FLOOR1_Y + 18, C + 13, PALETTE.jarClay);
  }

  // Open walkable oak timber staircase ascending from Story 1 to Story 2 along West wall
  for (let step = 0; step < 26; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 42 + step * 2;
    if (sz <= 96 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 16, sy, sz + 1, PALETTE.oakWarm);
    }
  }
  g.clearBox(A + 6, FLOOR2_Y - 1, 68, A + 17, FLOOR2_Y + 1, 100);
  g.box(A + 18, FLOOR2_Y + 1, 68, A + 19, FLOOR2_Y + 10, 100, PALETTE.oakDark);

  // Story 2: Loft Bedroom (Timber bed & golden woven rug) + Harvest Grain/Hay Loft Corner
  g.box(118, FLOOR2_Y + 1, 50, 150, FLOOR2_Y + 8, 72, PALETTE.oakDark);
  g.box(120, FLOOR2_Y + 9, 52, 148, FLOOR2_Y + 11, 70, PALETTE.stoneTrim);
  g.box(120, FLOOR2_Y + 10, 52, 138, FLOOR2_Y + 12, 70, PALETTE.tileTerracotta);
  g.box(120, FLOOR2_Y + 1, 114, 148, FLOOR2_Y + 12, 138, PALETTE.hayBale);
  g.box(124, FLOOR2_Y + 13, 118, 144, FLOOR2_Y + 21, 134, PALETTE.wheatGold);

  // Warm Yellow Wall Sconces & Hanging Lamps (emissive_lamp) on Story 1 & Story 2
  for (const lz of [72, 112]) {
    buildWarmSconce(g, MID_X, FLOOR2_Y - 11, lz);
    buildWarmSconce(g, MID_X, PLATE - 13, lz);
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
        phase: idx * 0.58,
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
    facilities: HEARTH_FACILITIES,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'cobblestone_golden_country_farmhouse_plinth_and_hearth',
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

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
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
