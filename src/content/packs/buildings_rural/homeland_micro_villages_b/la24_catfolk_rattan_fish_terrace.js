import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, timber, plaster, thatch, tile, brass (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_catfolk_rattan_fish_terrace';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 192;
const H = 148;
const D = 184;

const A = 28;
const B = 164;
const C = 30;
const D_WALL = 154;
const MID_X = 96;
const MID_Z = 92;

const FLOOR_Y = 24;
const MID_Y = 56;
const PLATE = 88;

const PALETTE = Object.freeze({
  riverStone: paint('ashlar', 0x6f7572),
  stoneMid: paint('ashlar', 0x8a8f88),
  stoneLight: paint('ashlar', 0xaba99e),
  stoneJoint: paint('ashlar', 0x5c615e),
  timberDark: paint('timber', 0x5c3c24),
  timberMid: paint('timber', 0x855a36),
  timberWarm: paint('timber', 0xa67749),
  rattanLight: paint('thatch', 0xd6b47c),
  rattanMid: paint('thatch', 0xbe9559),
  rattanDark: paint('thatch', 0x946d3a),
  bambooPale: paint('timber', 0xc9b879),
  bambooGreen: paint('timber', 0x768a52),
  plasterCream: paint('plaster', 0xe6dcc8),
  thatchLight: paint('thatch', 0xc29e63),
  thatchDark: paint('thatch', 0x8c6b39),
  fishSilver: 0xaec4d1,
  fishBlue: 0x668ba3,
  fishGold: 0xdba553,
  terracotta: 0xb85e3c,
  tealTrim: 0x3b7a78,
  bronze: 0x7a5c32,
  lamp: 0xffd27a,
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
  shortName: 'catfolk_rattan_fish_terrace',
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
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR_Y) * VS).toFixed(4)]),
  door: Object.freeze({
    x: 0,
    y: +((FLOOR_Y - GRADE) * VS).toFixed(4),
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(20 * VS).toFixed(4),
    heightMeters: +(38 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_rattan_fish_drying_terrace',
      name: '西侧半开放藤编晾鱼操作台与观景挑台',
      story: 1,
      floorY: +((FLOOR_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 4 - MID_X) * VS).toFixed(3),
        maxX: +((MID_X - 2 - MID_X) * VS).toFixed(3),
        minZ: +((C + 4 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 4 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'east_fish_curing_and_gear_pavilion',
      name: '东侧半封闭渔具腌制与鱼干储藏亭室',
      story: 1,
      floorY: +((FLOOR_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((MID_X + 2 - MID_X) * VS).toFixed(3),
        maxX: +((B - 4 - MID_X) * VS).toFixed(3),
        minZ: +((C + 4 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 4 - MID_Z) * VS).toFixed(3),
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

function buildRattanLatticeWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;

  if (isFrontRear) {
    const zMin = Math.min(plane - 2, plane + outDir * 2);
    const zMax = Math.max(plane - 2, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    // Projecting bamboo sill and lintel hood
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 3, PALETTE.timberDark);
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 3, plane + outDir * 3, PALETTE.timberWarm);
    // Side rattan jambs
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, PALETTE.rattanMid);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y1, plane + outDir * 2, PALETTE.rattanMid);
    // Rattan cross lattice mullions
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, PALETTE.rattanLight);
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, PALETTE.rattanLight);
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * 0.2,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xd9efe8,
    });
  } else {
    const xMin = Math.min(plane - 2, plane + outDir * 2);
    const xMax = Math.max(plane - 2, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 3, y0 - 1, centerU + halfW + 2, PALETTE.timberDark);
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 3, y1 + 3, centerU + halfW + 2, PALETTE.timberWarm);
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir * 2, y1, centerU - halfW, PALETTE.rattanMid);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 1, PALETTE.rattanMid);
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, PALETTE.rattanLight);
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, PALETTE.rattanLight);
    paneRecords.push({
      x: plane + outDir * 0.2,
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI / 2,
      tint: 0xd9efe8,
    });
  }
}

function buildDryingRack(g, { face, plane, centerU, yBase, halfW, tiers }) {
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;

  for (let t = 0; t < tiers; t++) {
    const ry = yBase + t * 14;
    if (isFrontRear) {
      const zOut = plane + outDir * 3;
      const zLo = Math.min(plane, zOut);
      const zHi = Math.max(plane, zOut);
      // Bamboo bracket arms & drying pole
      g.box(centerU - halfW, ry, zLo, centerU - halfW + 1, ry + 1, zHi, PALETTE.timberDark);
      g.box(centerU + halfW - 1, ry, zLo, centerU + halfW, ry + 1, zHi, PALETTE.timberDark);
      g.box(centerU - halfW, ry + 1, zOut, centerU + halfW, ry + 2, zOut, PALETTE.bambooPale);
      // Hanging dried-fish strings along the bamboo pole
      for (let fx = centerU - halfW + 3; fx <= centerU + halfW - 3; fx += 5) {
        const fCol = ((fx + t) % 3 === 0) ? PALETTE.fishGold : ((fx % 2 === 0) ? PALETTE.fishSilver : PALETTE.fishBlue);
        g.box(fx, ry - 5, zOut, fx, ry, zOut, PALETTE.rattanDark);
        g.box(fx - 1, ry - 8, zOut, fx + 1, ry - 3, zOut, fCol);
        g.box(fx, ry - 9, zOut, fx, ry - 9, zOut, PALETTE.timberWarm);
      }
    } else {
      const xOut = plane + outDir * 3;
      const xLo = Math.min(plane, xOut);
      const xHi = Math.max(plane, xOut);
      g.box(xLo, ry, centerU - halfW, xHi, ry + 1, centerU - halfW + 1, PALETTE.timberDark);
      g.box(xLo, ry, centerU + halfW - 1, xHi, ry + 1, centerU + halfW, PALETTE.timberDark);
      g.box(xOut, ry + 1, centerU - halfW, xOut, ry + 2, centerU + halfW, PALETTE.bambooPale);
      for (let fz = centerU - halfW + 3; fz <= centerU + halfW - 3; fz += 5) {
        const fCol = ((fz + t) % 3 === 0) ? PALETTE.fishGold : ((fz % 2 === 0) ? PALETTE.fishSilver : PALETTE.fishBlue);
        g.box(xOut, ry - 5, fz, xOut, ry, fz, PALETTE.rattanDark);
        g.box(xOut, ry - 8, fz - 1, xOut, ry - 3, fz + 1, fCol);
        g.box(xOut, ry - 9, fz, xOut, ry - 9, fz, PALETTE.timberWarm);
      }
    }
  }
}

function buildLantern(g, cx, cy, cz) {
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, PALETTE.bronze, 'metal');
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, PALETTE.timberDark);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.lamp, 'emissive_lamp');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.rattanMid);
}

const PALETTE_MAT_KEY = new Map([
  [PALETTE.riverStone, 'ashlar'],
  [PALETTE.stoneMid, 'ashlar'],
  [PALETTE.stoneLight, 'ashlar'],
  [PALETTE.stoneJoint, 'ashlar'],
  [PALETTE.timberDark, 'timber'],
  [PALETTE.timberMid, 'timber'],
  [PALETTE.timberWarm, 'timber'],
  [PALETTE.rattanLight, 'thatch'],
  [PALETTE.rattanMid, 'thatch'],
  [PALETTE.rattanDark, 'thatch'],
  [PALETTE.bambooPale, 'timber'],
  [PALETTE.bambooGreen, 'timber'],
  [PALETTE.plasterCream, 'plaster'],
  [PALETTE.thatchLight, 'thatch'],
  [PALETTE.thatchDark, 'thatch'],
  [PALETTE.fishSilver, 'scale'],
  [PALETTE.fishBlue, 'scale'],
  [PALETTE.fishGold, 'scale'],
  [PALETTE.terracotta, 'tile'],
  [PALETTE.tealTrim, 'timber'],
  [PALETTE.bronze, 'brass'],
  [PALETTE.lamp, 'emissive_rune'],
  [0x4b878c, 'glaze'],
  [0x8b3a2e, 'tile'],
  [0x8ea4a8, 'glass'],
  [0xd47b52, 'tile'],
  [0xd9efe8, 'glass'],
  [0xe8b954, 'brass'],
  [0xeadbc0, 'plaster'],
]);

function _s2w6BaseBuild(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const g = grid(W, H, D, VS);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, color, mat) => {
    const resolved =
      mat === 'emissive_lamp'
        ? 'emissive_rune'
        : mat
          ? mat
          : PALETTE_MAT_KEY.get(color) || 'ashlar';
    return _origBox(x0, y0, z0, x1, y1, z1, color, resolved);
  };
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Grounded Riverbank Stone Terrace Plinth & Cantilevered Support Piers (100% solid to gy = 0)
  g.box(A - 2, 0, C - 2, B + 2, FLOOR_Y - 2, D_WALL + 2, PALETTE.riverStone);
  // Ashlar stone water-break courses and relief bands along all 4 sides
  for (let sy = 4; sy < FLOOR_Y - 2; sy += 5) {
    const col = sy % 10 === 4 ? PALETTE.stoneMid : PALETTE.stoneLight;
    g.box(A - 3, sy, C - 3, B + 3, sy + 2, D_WALL + 3, col);
  }
  // Corner stone piers & mid-span stone buttresses grounded to gy = 0
  for (const px of [A - 3, 60, MID_X, 132, B + 3]) {
    g.box(px - 3, 0, C - 4, px + 3, FLOOR_Y, C + 1, PALETTE.stoneLight);
    g.box(px - 3, 0, D_WALL - 1, px + 3, FLOOR_Y, D_WALL + 4, PALETTE.stoneLight);
  }
  for (const pz of [C - 3, 62, MID_Z, 122, D_WALL + 3]) {
    g.box(A - 4, 0, pz - 3, A + 1, FLOOR_Y, pz + 3, PALETTE.stoneLight);
    g.box(B - 1, 0, pz - 3, B + 4, FLOOR_Y, pz + 3, PALETTE.stoneLight);
  }

  // Woven rattan-timber terrace deck at FLOOR_Y - 1..FLOOR_Y
  g.box(A - 2, FLOOR_Y - 1, C - 2, B + 2, FLOOR_Y, D_WALL + 2, PALETTE.timberMid);
  for (let x = A; x <= B; x += 6) {
    g.box(x, FLOOR_Y, C, x + 2, FLOOR_Y, D_WALL, PALETTE.rattanMid);
  }
  for (let z = C; z <= D_WALL; z += 8) {
    g.box(A, FLOOR_Y, z, B, FLOOR_Y, z + 1, PALETTE.timberWarm);
  }

  // Front grounded timber access stair & rattan-wrapped newel posts (gy = 0..FLOOR_Y)
  for (let s = 0; s < 7; s++) {
    const stepTop = GRADE + 1 + Math.floor((s * (FLOOR_Y - GRADE)) / 6);
    const sz0 = D_WALL + 14 - s * 2;
    const sz1 = sz0 + 2;
    g.box(MID_X - 12, 0, sz0, MID_X + 12, stepTop, sz1, s % 2 === 0 ? PALETTE.timberMid : PALETTE.timberWarm);
  }
  for (const sx of [MID_X - 14, MID_X + 12]) {
    g.box(sx, 0, D_WALL + 2, sx + 2, FLOOR_Y + 14, D_WALL + 16, PALETTE.timberDark);
    g.box(sx, FLOOR_Y + 14, D_WALL + 14, sx + 2, FLOOR_Y + 18, D_WALL + 16, PALETTE.rattanLight);
    buildLantern(g, sx + 1, FLOOR_Y + 20, D_WALL + 15);
  }

  // Grounded timber cantilevered drying-rack support legs around West terrace (gy = 0..PLATE)
  for (const lx of [A - 5, 62]) {
    g.box(lx - 1, 0, D_WALL + 4, lx + 1, PLATE - 4, D_WALL + 6, PALETTE.timberDark);
    g.box(lx - 1, 0, C - 6, lx + 1, PLATE - 4, C - 4, PALETTE.timberDark);
  }
  for (const lz of [62, MID_Z, 122]) {
    g.box(A - 6, 0, lz - 1, A - 4, PLATE - 4, lz + 1, PALETTE.timberDark);
  }

  // 2. East Wing: Semi-Enclosed Fish-Curing & Gear Storage Pavilion Room (x = MID_X..B)
  // Walls on Right (x = B), Front-East (z = D_WALL, x = MID_X..B), Rear-East (z = C, x = MID_X..B)
  g.box(B - 3, FLOOR_Y + 1, C, B, PLATE, D_WALL, PALETTE.plasterCream);
  g.box(MID_X + 10, FLOOR_Y + 1, D_WALL - 3, B, PLATE, D_WALL, PALETTE.plasterCream);
  g.box(MID_X, FLOOR_Y + 1, C, B, PLATE, C + 3, PALETTE.plasterCream);
  // Interior partition wall between East Pavilion & West Terrace with wide open walk-through arch
  g.box(MID_X - 1, FLOOR_Y + 1, C + 3, MID_X + 1, PLATE - 2, D_WALL - 3, PALETTE.rattanMid);
  g.clearBox(MID_X - 2, FLOOR_Y + 1, 68, MID_X + 2, FLOOR_Y + 40, 116);
  // Rattan wainscot & horizontal bamboo stringcourses on East Pavilion walls
  g.box(B - 3, FLOOR_Y + 1, C, B + 1, FLOOR_Y + 16, D_WALL, PALETTE.rattanDark);
  g.box(MID_X + 10, FLOOR_Y + 1, D_WALL - 3, B, FLOOR_Y + 16, D_WALL + 1, PALETTE.rattanDark);
  g.box(MID_X, FLOOR_Y + 1, C - 1, B, FLOOR_Y + 16, C + 3, PALETTE.rattanDark);
  for (let wy = FLOOR_Y + 4; wy <= FLOOR_Y + 14; wy += 4) {
    g.box(B, wy, C, B + 2, wy + 1, D_WALL, PALETTE.rattanLight);
    g.box(MID_X + 10, wy, D_WALL, B, wy + 1, D_WALL + 2, PALETTE.rattanLight);
    g.box(MID_X, wy, C - 2, B, wy + 1, C, PALETTE.rattanLight);
  }
  // Mid-height teal & bamboo frieze band
  g.box(A - 2, MID_Y, C - 2, B + 2, MID_Y + 3, D_WALL + 2, PALETTE.tealTrim);
  g.clearBox(A + 2, MID_Y, C + 2, B - 2, MID_Y + 3, D_WALL - 2);
  // Upper eave timber beam ring at PLATE
  g.box(A - 2, PLATE - 4, C - 2, B + 2, PLATE, D_WALL + 2, PALETTE.timberDark);
  g.clearBox(A + 2, PLATE - 4, C + 2, B - 2, PLATE, D_WALL - 2);

  // 3. West Wing: Semi-Open Rattan-Woven Fish-Drying & Viewing Platform (x = A..MID_X)
  // Woven rattan perimeter balustrade (FLOOR_Y + 1..FLOOR_Y + 20) + upper lattice beam apron (PLATE - 22..PLATE)
  // Left perimeter (x = A)
  g.box(A, FLOOR_Y + 1, C, A + 3, FLOOR_Y + 19, D_WALL, PALETTE.rattanMid);
  for (let lz = C + 4; lz <= D_WALL - 4; lz += 6) {
    g.box(A - 1, FLOOR_Y + 3, lz, A + 2, FLOOR_Y + 17, lz + 2, PALETTE.rattanLight);
    g.box(A - 2, FLOOR_Y + 18, lz - 2, A + 3, FLOOR_Y + 20, lz + 4, PALETTE.timberWarm);
  }
  // Upper rattan windbreak frieze on Left (y = MID_Y + 4..PLATE - 4) with framed glazing bays
  g.box(A, MID_Y + 4, C, A + 3, PLATE - 4, D_WALL, PALETTE.rattanDark);
  for (let lz = C + 6; lz <= D_WALL - 6; lz += 8) {
    g.box(A - 1, MID_Y + 6, lz, A, PLATE - 6, lz + 2, PALETTE.bambooPale);
  }

  // Front-West perimeter (z = D_WALL, x = A..MID_X - 10)
  g.box(A, FLOOR_Y + 1, D_WALL - 3, MID_X - 10, FLOOR_Y + 19, D_WALL, PALETTE.rattanMid);
  for (let lx = A + 4; lx <= MID_X - 14; lx += 6) {
    g.box(lx, FLOOR_Y + 3, D_WALL - 1, lx + 2, FLOOR_Y + 17, D_WALL + 1, PALETTE.rattanLight);
  }
  g.box(A, FLOOR_Y + 18, D_WALL - 3, MID_X - 10, FLOOR_Y + 20, D_WALL + 2, PALETTE.timberWarm);
  // Upper rattan transom apron on Front-West
  g.box(A, MID_Y + 4, D_WALL - 3, MID_X - 10, PLATE - 4, D_WALL, PALETTE.rattanDark);

  // Rear-West perimeter (z = C, x = A..MID_X)
  g.box(A, FLOOR_Y + 1, C, MID_X, FLOOR_Y + 19, C + 3, PALETTE.rattanMid);
  for (let lx = A + 4; lx <= MID_X - 4; lx += 6) {
    g.box(lx, FLOOR_Y + 3, C - 1, lx + 2, FLOOR_Y + 17, C + 1, PALETTE.rattanLight);
  }
  g.box(A, FLOOR_Y + 18, C - 2, MID_X, FLOOR_Y + 20, C + 3, PALETTE.timberWarm);
  g.box(A, MID_Y + 4, C, MID_X, PLATE - 4, C + 3, PALETTE.rattanDark);

  // 4. Stepped Structural Timber & Rattan Columns on All 4 Facades (high relief)
  for (const px of [A + 4, 60, MID_X - 12, MID_X + 12, 132, B - 4]) {
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 6,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.rattanLight,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 6,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.rattanLight,
    });
  }
  for (const pz of [C + 4, 62, MID_Z, 122, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 6,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.rattanLight,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 6,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.rattanLight,
    });
  }

  // Front Central Catfolk Arched Entry Portal (open walkable entrance)
  for (let dx = -10; dx <= 10; dx++) {
    const archH = 30 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, D_WALL - 4, MID_X + dx, FLOOR_Y + archH, D_WALL + 4);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR_Y + 30,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: PALETTE.timberWarm,
    joint: PALETTE.rattanLight,
    key: PALETTE.tealTrim,
  });
  // Decorative carved wooden fish emblem above entry arch
  g.box(MID_X - 7, FLOOR_Y + 46, D_WALL + 1, MID_X + 7, FLOOR_Y + 51, D_WALL + 3, PALETTE.fishGold);
  g.box(MID_X + 8, FLOOR_Y + 47, D_WALL + 1, MID_X + 11, FLOOR_Y + 50, D_WALL + 3, PALETTE.tealTrim);

  // Rear Quay Service Archway (open to rear riverside walkway)
  for (let dx = -8; dx <= 8; dx++) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 64 - dx * dx)));
    g.clearBox(76 + dx, FLOOR_Y + 1, C - 4, 76 + dx, FLOOR_Y + archH, C + 4);
  }
  archRing(rearStamp, {
    center: 76,
    spring: FLOOR_Y + 24,
    radius: 8,
    thickness: 2,
    depth: 3,
    stone: PALETTE.timberWarm,
    joint: PALETTE.rattanLight,
    key: PALETTE.terracotta,
  });

  // 5. Pass-Through Rattan-Lattice Real Glass Windows (18 glassPanes >= 14)
  // Front Facade: 2 East Pavilion windows + 2 West Upper Clerestory windows (4 glassPanes)
  buildRattanLatticeWindow(g, {
    face: 'front',
    plane: D_WALL,
    centerU: 118,
    y0: FLOOR_Y + 18,
    halfW: 6,
    height: 22,
    paneRecords,
  });
  buildRattanLatticeWindow(g, {
    face: 'front',
    plane: D_WALL,
    centerU: 146,
    y0: FLOOR_Y + 18,
    halfW: 6,
    height: 22,
    paneRecords,
  });
  buildRattanLatticeWindow(g, {
    face: 'front',
    plane: D_WALL,
    centerU: 44,
    y0: MID_Y + 8,
    halfW: 6,
    height: 16,
    paneRecords,
  });
  buildRattanLatticeWindow(g, {
    face: 'front',
    plane: D_WALL,
    centerU: 74,
    y0: MID_Y + 8,
    halfW: 6,
    height: 16,
    paneRecords,
  });

  // Right Facade (East Pavilion Wall): 3 lower + 3 upper rattan-lattice windows (6 glassPanes)
  for (const wz of [48, MID_Z, 136]) {
    buildRattanLatticeWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR_Y + 18,
      halfW: 7,
      height: 20,
      paneRecords,
    });
    buildRattanLatticeWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: MID_Y + 8,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }

  // Rear Facade: 2 East Pavilion windows + 2 West Upper Clerestory windows (4 glassPanes)
  for (const wx of [118, 146]) {
    buildRattanLatticeWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR_Y + 18,
      halfW: 6,
      height: 22,
      paneRecords,
    });
  }
  for (const wx of [44, 118]) {
    buildRattanLatticeWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: MID_Y + 8,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }

  // Left Facade (West Drying Platform Windbreak Clerestory): 4 rattan-lattice windows (4 glassPanes)
  for (const wz of [48, 78, 106, 136]) {
    buildRattanLatticeWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: MID_Y + 8,
      halfW: 6,
      height: 16,
      paneRecords,
    });
  }

  // 6. Exterior Multi-Tier Bamboo-Rattan Fish-Drying Mesh Racks, Pilasters & Eave Brackets
  buildDryingRack(g, { face: "front", plane: D_WALL, centerU: 46, yBase: FLOOR_Y + 16, halfW: 12, tiers: 2 });
  buildDryingRack(g, { face: "front", plane: D_WALL, centerU: 74, yBase: FLOOR_Y + 16, halfW: 10, tiers: 2 });
  buildDryingRack(g, { face: "left", plane: A, centerU: 50, yBase: FLOOR_Y + 14, halfW: 12, tiers: 2 });
  buildDryingRack(g, { face: "left", plane: A, centerU: MID_Z, yBase: FLOOR_Y + 14, halfW: 12, tiers: 2 });
  buildDryingRack(g, { face: "left", plane: A, centerU: 134, yBase: FLOOR_Y + 14, halfW: 12, tiers: 2 });
  buildDryingRack(g, { face: "rear", plane: C, centerU: 46, yBase: FLOOR_Y + 14, halfW: 12, tiers: 2 });
  buildDryingRack(g, { face: "rear", plane: C, centerU: 118, yBase: FLOOR_Y + 14, halfW: 11, tiers: 2 });
  buildDryingRack(g, { face: "rear", plane: C, centerU: 146, yBase: FLOOR_Y + 14, halfW: 11, tiers: 2 });
  buildDryingRack(g, { face: "right", plane: B, centerU: 48, yBase: FLOOR_Y + 14, halfW: 11, tiers: 2 });
  buildDryingRack(g, { face: "right", plane: B, centerU: MID_Z, yBase: FLOOR_Y + 14, halfW: 11, tiers: 2 });
  buildDryingRack(g, { face: "right", plane: B, centerU: 136, yBase: FLOOR_Y + 14, halfW: 11, tiers: 2 });

  // Vertical bamboo battens, recessed woven bays & stepped timber eave brackets on Rear and Right facades
  for (let rx = A + 10; rx <= B - 10; rx += 10) {
    g.box(rx - 1, FLOOR_Y + 2, C - 2, rx, PLATE - 2, C, PALETTE.timberDark);
    g.box(rx - 1, PLATE - 9, C - 4, rx + 1, PLATE - 2, C - 1, PALETTE.timberWarm);
  }
  for (let rz = C + 10; rz <= D_WALL - 10; rz += 10) {
    g.box(B, FLOOR_Y + 2, rz - 1, B + 2, PLATE - 2, rz, PALETTE.timberDark);
    g.box(B + 1, PLATE - 9, rz - 1, B + 4, PLATE - 2, rz + 1, PALETTE.timberWarm);
    g.box(A - 4, PLATE - 9, rz - 1, A - 1, PLATE - 2, rz + 1, PALETTE.timberWarm);
  }
  // Projecting horizontal bamboo drying-tray ledges on Rear & Right at FLOOR_Y + 14 and MID_Y - 2
  for (const ly of [FLOOR_Y + 14, MID_Y - 2]) {
    g.box(A - 2, ly, C - 3, B + 2, ly + 2, C, PALETTE.rattanLight);
    g.box(B, ly, C - 2, B + 3, ly + 2, D_WALL + 2, PALETTE.rattanLight);
    g.box(A - 3, ly, C - 2, A, ly + 2, D_WALL + 2, PALETTE.rattanLight);
  }
  // Decorative rattan-arched blind niches & salt-herb crates on Rear East and Right lower bays
  for (const [nx, nz, isRight] of [[104, C, false], [132, C, false], [B, 70, true], [B, 114, true]]) {
    if (!isRight) {
      g.box(nx - 4, FLOOR_Y + 2, nz - 3, nx + 4, FLOOR_Y + 12, nz - 1, PALETTE.rattanMid);
      g.box(nx - 3, FLOOR_Y + 13, nz - 3, nx + 3, FLOOR_Y + 15, nz - 1, PALETTE.fishGold);
    } else {
      g.box(nx + 1, FLOOR_Y + 2, nz - 4, nx + 3, FLOOR_Y + 12, nz + 4, PALETTE.rattanMid);
      g.box(nx + 1, FLOOR_Y + 13, nz - 3, nx + 3, FLOOR_Y + 15, nz + 3, PALETTE.fishGold);
    }
  }

  // 7. Upturned-Eaves Light Timber & Woven Thatch Pavilion Roof + Ventilated Ridge Lantern
  const roofBaseY = PLATE + 1;
  const roofPeakH = 38;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const gy = roofBaseY + dy;
    const shrinkX = Math.round(dy * 1.35);
    const shrinkZ = Math.round(dy * 1.25);
    const x0 = Math.min(MID_X - 8, A - 8 + shrinkX);
    const x1 = Math.max(MID_X + 8, B + 8 - shrinkX);
    const z0 = Math.min(MID_Z - 6, C - 8 + shrinkZ);
    const z1 = Math.max(MID_Z + 6, D_WALL + 8 - shrinkZ);
    const isBand = dy % 4 === 0;
    const col = dy >= roofPeakH - 2 ? PALETTE.tealTrim : (isBand ? PALETTE.thatchDark : PALETTE.thatchLight);
    g.box(x0, gy, z0, x1, gy, z1, col);
    if (x1 - x0 > 10 && z1 - z0 > 10 && dy < roofPeakH - 3) {
      g.clearBox(x0 + 4, gy, z0 + 4, x1 - 4, gy, z1 - 4);
    }
  }

  // Upturned Catfolk Eave Wing Tips at all 4 roof corners + corner wind-chime fishing lanterns
  for (const [cx, dxSign] of [[A - 9, -1], [B + 9, 1]]) {
    for (const [cz, dzSign] of [[C - 9, -1], [D_WALL + 9, 1]]) {
      for (let step = 0; step < 6; step++) {
        const ex = cx + dxSign * step;
        const ez = cz + dzSign * step;
        const ey = roofBaseY + 1 + Math.floor((step * step) / 4);
        g.box(ex - 2, ey, ez - 2, ex + 2, ey + 2, ez + 2, step >= 4 ? PALETTE.tealTrim : PALETTE.timberDark);
      }
      buildLantern(g, cx + dxSign * 4, roofBaseY - 4, cz + dzSign * 4);
    }
  }

  // Carved ridge beam & twin fish-tail ridge finials
  const ridgeY = roofBaseY + roofPeakH + 1;
  g.box(MID_X - 24, ridgeY, MID_Z - 2, MID_X + 24, ridgeY + 3, MID_Z + 2, PALETTE.timberDark);
  for (const fx of [MID_X - 26, MID_X + 24]) {
    g.box(fx, ridgeY + 1, MID_Z - 1, fx + 2, ridgeY + 9, MID_Z + 1, PALETTE.fishGold);
    g.box(fx - 1, ridgeY + 7, MID_Z - 1, fx + 3, ridgeY + 11, MID_Z + 1, PALETTE.tealTrim);
  }

  // 8. Sunshade Cloth Canopies, Coastal Banners & Wind-Chime Ribbons (14 clothParts >= 10)
  // 4 Front & Left sunshade awnings over drying racks
  for (const [bx, by, bz, bw, bh, tint] of [
    [46, PLATE - 10, D_WALL + 5, 22, 16, 0xeadbc0],
    [74, PLATE - 10, D_WALL + 5, 18, 16, 0xd47b52],
    [118, PLATE - 10, D_WALL + 5, 18, 16, 0x4b878c],
    [146, PLATE - 10, D_WALL + 5, 18, 16, 0xeadbc0],
    // 3 Left drying-terrace sunshade cloths
    [A - 5, PLATE - 10, 52, 18, 16, 0x4b878c],
    [A - 5, PLATE - 10, MID_Z, 18, 16, 0xeadbc0],
    [A - 5, PLATE - 10, 132, 18, 16, 0xd47b52],
    // 2 Right pavilion window canopies
    [B + 5, PLATE - 10, 68, 18, 16, 0xeadbc0],
    [B + 5, PLATE - 10, 116, 18, 16, 0x4b878c],
    // 2 Rear riverside pennants
    [48, PLATE - 12, C - 5, 12, 20, 0xd47b52],
    [138, PLATE - 12, C - 5, 12, 20, 0x4b878c],
    // 3 Front & corner catfolk wind-chime ribbons
    [MID_X - 14, PLATE - 12, D_WALL + 6, 8, 22, 0xe8b954],
    [MID_X + 14, PLATE - 12, D_WALL + 6, 8, 22, 0xe8b954],
    [A - 6, PLATE - 14, D_WALL + 6, 8, 22, 0xd47b52],
  ]) {
    clothRecords.push({
      x: bx,
      y: by,
      z: bz,
      w: +(bw * VS).toFixed(4),
      h: +(bh * VS).toFixed(4),
      tint,
    });
  }

  // 9. Walkable Interior Furnishings (West Fish-Drying Work Deck + East Curing & Storage Pavilion)
  // West Terrace: Two low horizontal woven-rattan fish-drying mesh tables (keeping main path open)
  for (const tz of [58, 124]) {
    g.box(44, FLOOR_Y + 1, tz - 10, 46, FLOOR_Y + 9, tz - 8, PALETTE.timberDark);
    g.box(74, FLOOR_Y + 1, tz - 10, 76, FLOOR_Y + 9, tz - 8, PALETTE.timberDark);
    g.box(44, FLOOR_Y + 1, tz + 8, 46, FLOOR_Y + 9, tz + 10, PALETTE.timberDark);
    g.box(74, FLOOR_Y + 1, tz + 8, 76, FLOOR_Y + 9, tz + 10, PALETTE.timberDark);
    g.box(43, FLOOR_Y + 10, tz - 11, 77, FLOOR_Y + 11, tz + 11, PALETTE.rattanLight);
    for (let fx = 48; fx <= 72; fx += 6) {
      g.box(fx, FLOOR_Y + 12, tz - 6, fx + 2, FLOOR_Y + 13, tz + 6, fx % 12 === 0 ? PALETTE.fishSilver : PALETTE.fishGold);
    }
  }

  // East Pavilion Room: Heavy timber fish-filleting & salting workbench + curing barrels + woven baskets
  g.box(122, FLOOR_Y + 1, 74, 152, FLOOR_Y + 11, 88, PALETTE.timberMid);
  g.box(121, FLOOR_Y + 12, 73, 153, FLOOR_Y + 13, 89, PALETTE.bambooPale);
  g.box(130, FLOOR_Y + 14, 78, 144, FLOOR_Y + 15, 84, PALETTE.fishSilver);
  // Salt-curing wooden barrels along East rear wall
  for (const bx of [112, 128, 144]) {
    g.box(bx - 4, FLOOR_Y + 1, C + 8, bx + 4, FLOOR_Y + 14, C + 16, PALETTE.timberDark);
    g.box(bx - 5, FLOOR_Y + 5, C + 8, bx + 5, FLOOR_Y + 6, C + 16, PALETTE.bronze, 'metal');
    g.box(bx - 5, FLOOR_Y + 11, C + 8, bx + 5, FLOOR_Y + 12, C + 16, PALETTE.bronze, 'metal');
  }
  // Stacked woven rattan catch baskets near East front wall
  for (const bx of [120, 140]) {
    g.box(bx - 4, FLOOR_Y + 1, D_WALL - 18, bx + 4, FLOOR_Y + 9, D_WALL - 10, PALETTE.rattanMid);
    g.box(bx - 3, FLOOR_Y + 10, D_WALL - 17, bx + 3, FLOOR_Y + 11, D_WALL - 11, PALETTE.fishBlue);
  }

  // Interior overhead beams & warm fishing lanterns
  for (const lz of [64, 120]) {
    g.box(A + 4, PLATE - 5, lz - 1, B - 4, PLATE - 3, lz + 1, PALETTE.timberDark);
    buildLantern(g, 62, PLATE - 14, lz);
    buildLantern(g, 130, PLATE - 14, lz);
  }

  // Align glass panes & cloth awnings to exact occupied mesh center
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
        amplitude: 0.06,
        phase: idx * 0.55,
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
    skirtStyle: 'riverbank_stone_terrace_and_rattan_stilts',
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.625,"z":5.6875},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.625,"z":4.7875},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.625,"z":5.6875},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1091,"y":0.625,"z":0.0094},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1091,"y":0.625,"z":-0.7406},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1091,"y":0.625,"z":0.0094},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1091,"y":0.625,"z":-0.1887},"yaw":3.1416},"contactLocal":{"position":{"x":1.1091,"y":0.625,"z":-0.8887},"yaw":3.1416},"exitLocal":{"position":{"x":1.1091,"y":0.625,"z":-0.1887},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.025,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.025,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.025,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.625,4.7875]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1091,0.625,-0.7406],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1091,0.625,-0.8887],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.025,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.3626,9.55,10.675],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2477,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9266,"z":0,"hx":2.0872,"hz":3.7525,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.1272,"z":0,"hx":1.8866,"hz":3.7525,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.883,0,0],[1.1839,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9266,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.1272,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.2477,"z":0,"hx":1.7661,"hz":3.7525,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.8061,"z":0,"hx":2.2078,"hz":3.7525,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3647,0,0],[0.7022,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.2477,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.8061,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
