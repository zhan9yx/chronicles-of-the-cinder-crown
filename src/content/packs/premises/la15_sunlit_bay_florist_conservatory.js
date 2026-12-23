import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_prem_sunlit_bay_florist_conservatory';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 208;
const H = 188;
const D = 192;

const A = 28;
const B = 160;
const C = 32;
const D_WALL = 160;
const MID_X = 94;
const MID_Z = 96;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 68;
const PLATE = 120;

const PALETTE = Object.freeze({
  foundation: 0x7a766e,
  warmStone: 0xe3dccb,
  stoneAlt: 0xd3cab7,
  trim: 0xf2ece0,
  darkStone: 0x9c9485,
  joint: 0xb5ac9b,
  castIron: 0x2c4240,
  ironDark: 0x223030,
  woodOak: paint('timber', 0x8d633d),
  woodDark: 0x5c3e24,
  celadonRoof: 0x5a948c,
  celadonDark: 0x3e6e68,
  foliage: 0x467c44,
  foliageLight: 0x6ba154,
  roseBloom: paint('silk', 0xd95f76),
  goldBloom: paint('silk', 0xe8b941),
  lavender: paint('silk', 0x9673c4),
  terracotta: paint('plaster', 0xb55d3e),
  gold: paint('metal', 0xd4a846),
  lamp: 0xffd584,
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
  shortName: 'sunlit_bay_florist_conservatory',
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
    widthMeters: +(20 * VS).toFixed(4),
    heightMeters: +(36 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_cut_flower_sales_and_wrapping_hall',
      name: '一层四季鲜花切花售卖厅与插花包扎台',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'upper_sunlit_conservatory_seedling_gallery',
      name: '二层阳光温室培育苗床与盆栽花架厅',
      story: 2,
      floorY: +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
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
  if (!dy) return h;
  for (const buf of h.object3D.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) pos[i] += dy;
  }
  h.bounds.min.y = +(h.bounds.min.y + dy).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y + dy).toFixed(5);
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
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildConservatoryArchWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, straightH, archR, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = wallFrame(g, face, plane);
  const totalH = straightH + archR;

  for (let dy = 0; dy <= totalH; dy++) {
    const gy = y0 + dy;
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    if (isSide) {
      g.clearBox(plane - outDir * 5, gy, centerU - span, plane + outDir, gy, centerU + span);
    } else {
      g.clearBox(centerU - span, gy, plane - outDir * 5, centerU + span, gy, plane + outDir);
    }
  }

  // Warm stone sill + cast-iron corbels
  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, PALETTE.trim);
  stamp(centerU - halfW - 1, y0 - 3, 0, centerU - halfW + 1, y0 - 2, 2, PALETTE.castIron, 'metal');
  stamp(centerU + halfW - 1, y0 - 3, 0, centerU + halfW + 1, y0 - 2, 2, PALETTE.castIron, 'metal');

  // Delicate French cast-iron jamb ribs
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, PALETTE.castIron, 'metal');
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, PALETTE.castIron, 'metal');

  // Arched stone-and-iron hood
  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: Math.max(5, archR),
    thickness: 2,
    depth: 2,
    stone: PALETTE.trim,
    joint: PALETTE.joint,
    key: PALETTE.gold,
  });

  // Fine cast-iron conservatory glazing ribs
  const midY1 = y0 + Math.floor(straightH * 0.45);
  const midY2 = y0 + Math.floor(straightH * 0.85);
  stamp(centerU, y0, -1, centerU, y0 + straightH + archR - 2, -1, PALETTE.castIron, 'metal');
  stamp(centerU - halfW + 1, midY1, -1, centerU + halfW - 1, midY1, -1, PALETTE.castIron, 'metal');
  stamp(centerU - halfW + 1, midY2, -1, centerU + halfW - 1, midY2, -1, PALETTE.castIron, 'metal');

  if (paneRecords) {
    const paneY = y0 + (straightH + archR * 0.5) * 0.5;
    const paneP = plane - outDir * 1.5;
    paneRecords.push({
      x: isSide ? paneP : centerU,
      y: paneY,
      z: isSide ? centerU : paneP,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((straightH + archR * 0.65) * VS).toFixed(4),
      rotY: isSide ? Math.PI / 2 : 0,
      tint: tint || 0xc2e6ec,
    });
  }
}

function buildFloralBayWindow(g, cx, zWall, paneRecords) {
  // Spacious multi-faceted projecting glass flower bay window with tiered seasonal flower stands inside!
  const bayHalfW = 13;
  const bayProj = 9;
  const ySill = FLOOR1_Y + 11;
  const yTop = FLOOR1_Y + 42;

  // Solid grounded warm-stone bay plinth + stepped courtyard flowerbed down to gy = 0
  g.box(cx - bayHalfW, 0, zWall, cx + bayHalfW, ySill - 1, zWall + bayProj, PALETTE.foundation);
  g.box(cx - bayHalfW - 1, ySill - 2, zWall, cx + bayHalfW + 1, ySill, zWall + bayProj + 1, PALETTE.trim);
  // Courtyard stepped flowerbed terrace directly in front of the bay window (grounded to gy = 0)
  g.box(cx - bayHalfW, 0, zWall + bayProj + 1, cx + bayHalfW, FLOOR1_Y + 5, zWall + bayProj + 9, PALETTE.foundation);
  g.box(cx - bayHalfW - 1, FLOOR1_Y + 6, zWall + bayProj + 1, cx + bayHalfW + 1, FLOOR1_Y + 7, zWall + bayProj + 10, PALETTE.trim);
  for (let bx = cx - 10; bx <= cx + 10; bx += 4) {
    const bloomCol = bx % 12 === 0 ? PALETTE.roseBloom : (bx % 8 === 0 ? PALETTE.goldBloom : PALETTE.lavender);
    g.box(bx - 1, FLOOR1_Y + 8, zWall + bayProj + 3, bx + 1, FLOOR1_Y + 11, zWall + bayProj + 7, PALETTE.foliage);
    g.box(bx, FLOOR1_Y + 11, zWall + bayProj + 4, bx + 1, FLOOR1_Y + 13, zWall + bayProj + 6, bloomCol);
  }

  // Hollow bay interior open to florist shop
  g.clearBox(cx - bayHalfW + 2, ySill + 1, zWall - 4, cx + bayHalfW - 2, yTop - 1, zWall + bayProj - 1);

  // French cast-iron vertical ribs & sloped celadon-iron conservatory bay hood
  for (const mx of [cx - bayHalfW, cx - 5, cx + 5, cx + bayHalfW]) {
    g.box(mx, ySill + 1, zWall + bayProj - 1, mx, yTop, zWall + bayProj, PALETTE.castIron, 'metal');
  }
  g.box(cx - bayHalfW, ySill + 1, zWall + 1, cx - bayHalfW + 1, yTop, zWall + 2, PALETTE.castIron, 'metal');
  g.box(cx + bayHalfW - 1, ySill + 1, zWall + 1, cx + bayHalfW, yTop, zWall + 2, PALETTE.castIron, 'metal');
  for (let i = 0; i <= bayProj + 1; i++) {
    const gy = yTop + 6 - Math.floor(i * 0.6);
    g.box(cx - bayHalfW - 2, gy, zWall + i, cx + bayHalfW + 2, gy + 1, zWall + i + 1, i % 3 === 0 ? PALETTE.celadonDark : PALETTE.celadonRoof, 'metal');
  }

  // Multi-tiered seasonal flower display stand visible through the front bay glass!
  g.box(cx - bayHalfW + 3, ySill + 1, zWall + 1, cx + bayHalfW - 3, ySill + 4, zWall + 4, PALETTE.woodOak);
  g.box(cx - bayHalfW + 3, ySill + 1, zWall + 5, cx + bayHalfW - 3, ySill + 2, zWall + bayProj - 2, PALETTE.woodOak);
  for (let bx = cx - 9; bx <= cx + 9; bx += 4) {
    const bCol = bx % 12 === 0 ? PALETTE.roseBloom : (bx % 8 === 0 ? PALETTE.goldBloom : PALETTE.lavender);
    g.box(bx - 1, ySill + 5, zWall + 2, bx + 1, ySill + 9, zWall + 4, PALETTE.foliageLight);
    g.box(bx, ySill + 9, zWall + 2, bx + 1, ySill + 11, zWall + 3, bCol);
    g.box(bx - 1, ySill + 3, zWall + 6, bx + 1, ySill + 6, zWall + 7, bCol);
  }

  // 3 multi-faceted true transparent glass panes
  const paneH = +((yTop - ySill - 2) * VS).toFixed(4);
  const paneY = (ySill + yTop) * 0.5;
  paneRecords.push({
    x: cx,
    y: paneY,
    z: zWall + bayProj - 0.5,
    w: +((bayHalfW * 2 - 2) * VS).toFixed(4),
    h: paneH,
    rotY: 0,
    tint: 0xc2e6ec,
  });
  paneRecords.push({
    x: cx - bayHalfW + 0.5,
    y: paneY,
    z: zWall + bayProj * 0.5,
    w: +((bayProj - 1) * VS).toFixed(4),
    h: paneH,
    rotY: Math.PI / 2,
    tint: 0xc2e6ec,
  });
  paneRecords.push({
    x: cx + bayHalfW - 0.5,
    y: paneY,
    z: zWall + bayProj * 0.5,
    w: +((bayProj - 1) * VS).toFixed(4),
    h: paneH,
    rotY: Math.PI / 2,
    tint: 0xc2e6ec,
  });
}

function _buildRoomKitBase(id, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel >= 1) || false;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Solid Grounded Warm-Stone Florist Base & Front Porch Steps (gy = 0..14)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, PALETTE.foundation);
  g.box(A - 3, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 5, D_WALL + 3, PALETTE.stoneAlt);

  // Front stone entry steps grounded solidly to gy = 0
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR1_Y - 4 + s;
    const z0 = D_WALL + 4 + (4 - s) * 2;
    g.box(MID_X - 14, 0, z0, MID_X + 14, sy, z0 + 1, PALETTE.trim);
  }

  // 2. Main 2-Story Warm-Stone & Cast-Iron Conservatory Shell
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 4, PALETTE.warmStone);
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.warmStone);
  g.box(A, FLOOR1_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.warmStone);
  g.box(B - 4, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.warmStone);

  // Carve Story 1 & Story 2 walkable interiors cleanly
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.woodOak);

  // Projecting stone-and-cast-iron belt courses & eaves cornices on all 4 facades
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, C - 2, A + 1, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);
  g.box(B - 1, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);

  g.box(A - 4, PLATE - 2, C - 4, B + 4, PLATE + 2, C + 2, PALETTE.castIron, 'metal');
  g.box(A - 4, PLATE - 2, D_WALL - 2, B + 4, PLATE + 2, D_WALL + 4, PALETTE.castIron, 'metal');
  g.box(A - 4, PLATE - 2, C - 4, A + 2, PLATE + 2, D_WALL + 4, PALETTE.castIron, 'metal');
  g.box(B - 2, PLATE - 2, C - 4, B + 4, PLATE + 2, D_WALL + 4, PALETTE.castIron, 'metal');

  for (let gx = A; gx <= B; gx += 8) {
    g.box(gx, PLATE - 5, D_WALL + 1, gx + 2, PLATE - 2, D_WALL + 3, PALETTE.trim);
    g.box(gx, PLATE - 5, C - 3, gx + 2, PLATE - 2, C - 1, PALETTE.trim);
  }
  for (let gz = C; gz <= D_WALL; gz += 8) {
    g.box(A - 3, PLATE - 5, gz, A - 1, PLATE - 2, gz + 2, PALETTE.trim);
    g.box(B + 1, PLATE - 5, gz, B + 3, PLATE - 2, gz + 2, PALETTE.trim);
  }

  // 3. Graduated Stepped Piers & Cast-Iron Conservatory Pilasters on All 4 Facades (grounded to gy = 0)
  for (const px of [32, 74, 114, 156]) {
    steppedPier(frontStamp, {
      center: px,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(frontStamp, {
      center: px,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.castIron,
      trim: PALETTE.trim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rearStamp, {
      center: px,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.castIron,
      trim: PALETTE.trim,
    });
  }
  for (const bz of [36, 76, 116, 156]) {
    steppedPier(leftStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(leftStamp, {
      center: bz,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.castIron,
      trim: PALETTE.trim,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: 0,
      spring: FLOOR2_Y - 3,
      half: 3,
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
    steppedPier(rightStamp, {
      center: bz,
      base: FLOOR2_Y + 1,
      spring: PLATE - 3,
      half: 2,
      stone: PALETTE.castIron,
      trim: PALETTE.trim,
    });
  }

  // 4. Front Facade: Vine-Draped Trellis Arch Portal, Twin Multi-Faceted Flower Bays & Celadon-White Awnings
  for (let dx = -10; dx <= 10; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 5, MID_X + dx, FLOOR1_Y + archH, D_WALL + 2);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 10,
    thickness: 3,
    depth: 2,
    stone: PALETTE.trim,
    joint: PALETTE.joint,
    key: PALETTE.gold,
  });
  // Projecting Vine-Draped Cast-Iron Flower Trellis Archway framing the Front Entrance (grounded to gy = 0)
  const trZ = D_WALL + 8;
  for (const s of [-1, 1]) {
    const tx = MID_X + s * 13;
    g.box(tx - 2, 0, trZ - 2, tx + 2, FLOOR1_Y + 6, trZ + 2, PALETTE.foundation);
    g.box(tx - 1, FLOOR1_Y + 7, trZ - 1, tx + 1, FLOOR1_Y + 34, trZ + 1, PALETTE.castIron, 'metal');
    // Climbing green vine leaves & rose blossoms along trellis columns
    for (let gy = FLOOR1_Y + 10; gy <= FLOOR1_Y + 36; gy += 6) {
      g.box(tx - 2, gy, trZ - 2, tx + 2, gy + 2, trZ + 2, PALETTE.foliage);
      g.box(tx + s, gy + 1, trZ + 2, tx + s, gy + 2, trZ + 2, gy % 12 === 0 ? PALETTE.roseBloom : PALETTE.goldBloom);
    }
  }
  // Curved trellis arch overhead with hanging warm brass conservatory lantern (emissive_lamp)
  g.box(MID_X - 13, FLOOR1_Y + 35, trZ - 1, MID_X + 13, FLOOR1_Y + 37, trZ + 1, PALETTE.castIron, 'metal');
  g.box(MID_X - 11, FLOOR1_Y + 37, trZ - 2, MID_X + 11, FLOOR1_Y + 39, trZ + 2, PALETTE.foliageLight);
  g.box(MID_X - 6, FLOOR1_Y + 39, trZ + 2, MID_X + 6, FLOOR1_Y + 40, trZ + 2, PALETTE.roseBloom);
  g.box(MID_X, FLOOR1_Y + 30, trZ, MID_X, FLOOR1_Y + 34, trZ, PALETTE.castIron, 'metal');
  g.box(MID_X - 2, FLOOR1_Y + 26, trZ - 2, MID_X + 2, FLOOR1_Y + 29, trZ + 2, PALETTE.lamp, 'emissive_lamp');

  // Twin Spacious Multi-Faceted Projecting Glass Flower Bay Windows (6 glassPanes)
  buildFloralBayWindow(g, 53, D_WALL, paneRecords);
  buildFloralBayWindow(g, 135, D_WALL, paneRecords);

  // Front Story 2 Cast-Iron Ribbed Conservatory Windows (3 glassPanes)
  for (const wx of [53, 94, 135]) {
    buildConservatoryArchWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 10,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
    });
  }

  // Pale Celadon & White Striped Awnings + Floral Banners (6 on front + 4 on sides = 10 clothParts >= 8)
  for (const [cx, cy, cz, tint] of [
    [45, FLOOR1_Y + 42, D_WALL + 11, 0x7cb8b0],
    [61, FLOOR1_Y + 42, D_WALL + 11, 0xf2f0ea],
    [127, FLOOR1_Y + 42, D_WALL + 11, 0xf2f0ea],
    [143, FLOOR1_Y + 42, D_WALL + 11, 0x7cb8b0],
    [74, PLATE - 15, D_WALL + 5, 0x7cb8b0],
    [114, PLATE - 15, D_WALL + 5, 0xf2f0ea],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(8 * VS).toFixed(4),
      h: +(16 * VS).toFixed(4),
      tint,
    });
  }

  // 5. Right Side-Wing French Cast-Iron Glass Conservatory (侧翼铸铁肋条玻璃花房, grounded to gy = 0!)
  const wingX1 = 186;
  const wingZ0 = 52;
  const wingZ1 = 140;
  const wingDwarfY = FLOOR1_Y + 10;
  const wingEaveY = FLOOR1_Y + 44;
  // Grounded dwarf warm-stone wall & cast-iron column piers down to gy = 0
  g.box(B + 1, 0, wingZ0, wingX1, wingDwarfY, wingZ1, PALETTE.foundation);
  g.box(B + 1, wingDwarfY - 1, wingZ0 - 1, wingX1 + 1, wingDwarfY, wingZ1 + 1, PALETTE.trim);
  g.clearBox(B + 3, FLOOR1_Y + 1, wingZ0 + 3, wingX1 - 3, wingEaveY, wingZ1 - 3);
  g.box(B + 2, FLOOR1_Y, wingZ0 + 2, wingX1 - 2, FLOOR1_Y, wingZ1 - 2, PALETTE.trim);
  // Cast-iron structural ribs & glass roof framing of side-wing conservatory
  for (const rz of [wingZ0, 74, 96, 118, wingZ1]) {
    g.box(wingX1 - 1, wingDwarfY + 1, rz - 1, wingX1, wingEaveY, rz + 1, PALETTE.castIron, 'metal');
    // Sloped cast-iron conservatory rafters rising back to main building Story 2 sill
    for (let i = 0; i <= wingX1 - B; i++) {
      const gy = wingEaveY + Math.floor((wingX1 - B - i) * 0.45);
      g.box(B + i, gy, rz - 1, B + i, gy + 1, rz + 1, PALETTE.castIron, 'metal');
    }
  }
  g.box(wingX1 - 1, wingEaveY - 1, wingZ0, wingX1 + 1, wingEaveY + 1, wingZ1, PALETTE.castIron, 'metal');
  // Blooming greenhouse planting beds inside side-wing conservatory
  g.box(B + 6, FLOOR1_Y + 1, wingZ0 + 8, wingX1 - 6, FLOOR1_Y + 8, wingZ1 - 8, PALETTE.woodOak);
  for (let gz = wingZ0 + 12; gz <= wingZ1 - 12; gz += 8) {
    const fCol = gz % 24 === 0 ? PALETTE.roseBloom : (gz % 16 === 0 ? PALETTE.goldBloom : PALETTE.lavender);
    g.box(B + 8, FLOOR1_Y + 9, gz - 2, wingX1 - 8, FLOOR1_Y + 13, gz + 2, PALETTE.foliageLight);
    g.box(B + 10, FLOOR1_Y + 13, gz - 1, wingX1 - 10, FLOOR1_Y + 15, gz + 1, fCol);
  }
  // 6 true transparent glass panes enclosing the side-wing French conservatory (4 outer bays + 2 end cheeks)
  for (const wz of [63, 85, 107, 129]) {
    paneRecords.push({
      x: wingX1 - 0.5,
      y: (wingDwarfY + wingEaveY) * 0.5,
      z: wz,
      w: +(19 * VS).toFixed(4),
      h: +((wingEaveY - wingDwarfY - 2) * VS).toFixed(4),
      rotY: Math.PI / 2,
      tint: 0xc2e6ec,
    });
  }
  for (const ez of [wingZ0 + 0.5, wingZ1 - 0.5]) {
    paneRecords.push({
      x: (B + wingX1) * 0.5,
      y: (wingDwarfY + wingEaveY) * 0.5,
      z: ez,
      w: +((wingX1 - B - 4) * VS).toFixed(4),
      h: +((wingEaveY - wingDwarfY - 2) * VS).toFixed(4),
      rotY: 0,
      tint: 0xc2e6ec,
    });
  }

  // 6. Left & Right Main Wall Conservatory Arched Windows (12 glassPanes) + Left Grounded Flowerbeds
  for (const wz of [56, 96, 136]) {
    // Grounded flowerbed stone planters along Left wall (gy = 0..20)
    g.box(A - 10, 0, wz - 12, A - 1, FLOOR1_Y + 6, wz + 12, PALETTE.foundation);
    g.box(A - 11, FLOOR1_Y + 7, wz - 13, A - 1, FLOOR1_Y + 8, wz + 13, PALETTE.trim);
    for (let gz = wz - 8; gz <= wz + 8; gz += 4) {
      g.box(A - 9, FLOOR1_Y + 9, gz - 1, A - 3, FLOOR1_Y + 12, gz + 1, PALETTE.foliage);
      g.box(A - 8, FLOOR1_Y + 12, gz, A - 4, FLOOR1_Y + 14, gz + 1, gz % 8 === 0 ? PALETTE.roseBloom : PALETTE.goldBloom);
    }

    buildConservatoryArchWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR1_Y + 15,
      halfW: 7,
      straightH: 18,
      archR: 7,
      paneRecords,
    });
    buildConservatoryArchWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR2_Y + 10,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
    });
    buildConservatoryArchWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR1_Y + 15,
      halfW: 7,
      straightH: 18,
      archR: 7,
      paneRecords,
    });
    buildConservatoryArchWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR2_Y + 10,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
    });
  }

  // Side striped celadon-and-white awnings/banners (4 more clothParts -> 10 total!)
  for (const [xFace, dir, cz, tint] of [
    [A, -1, 76, 0x7cb8b0],
    [A, -1, 116, 0xf2f0ea],
    [B, 1, 76, 0xf2f0ea],
    [B, 1, 116, 0x7cb8b0],
  ]) {
    g.box(xFace, PLATE - 5, cz, xFace + dir * 5, PLATE - 4, cz, PALETTE.castIron, 'metal');
    clothRecords.push({
      x: xFace + dir * 5,
      y: PLATE - 16,
      z: cz,
      w: +(9 * VS).toFixed(4),
      h: +(18 * VS).toFixed(4),
      tint,
    });
  }

  // 7. Rear Facade: Garden Delivery Arch Portal & 5 Cast-Iron Arched Windows (5 glassPanes)
  for (let dx = -10; dx <= 10; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 2, MID_X + dx, FLOOR1_Y + archH, C + 5);
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 10,
    thickness: 3,
    depth: 2,
    stone: PALETTE.trim,
    joint: PALETTE.joint,
    key: PALETTE.gold,
  });
  for (const wx of [53, 135]) {
    buildConservatoryArchWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR1_Y + 14,
      halfW: 7,
      straightH: 18,
      archR: 7,
      paneRecords,
    });
  }
  for (const wx of [53, 94, 135]) {
    buildConservatoryArchWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR2_Y + 10,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
    });
  }

  // 8. Pitched Celadon-and-Iron Conservatory Roof, Central Glazed Cupola & 4 Skylight Dormers
  // Total glassPanes = 6(bays) + 3(front S2) + 6(side-wing) + 12(L/R) + 5(rear) + 2(gables) + 4(dormers) = 38 (>= 28)!
  const roofStartY = PLATE + 2;
  const roofPeakH = 44;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfW = Math.max(2, Math.floor((B - A) * 0.5) + 6 - Math.round(dy * 1.48));
    const gy = roofStartY + dy;
    const isRidge = dy >= roofPeakH - 1;
    const col = isRidge ? PALETTE.gold : (dy % 4 === 0 ? PALETTE.celadonDark : PALETTE.celadonRoof);
    g.box(MID_X - halfW, gy, C - 4, MID_X + halfW, gy, D_WALL + 4, col, 'metal');
    if (halfW > 4 && dy < roofPeakH - 2) {
      g.clearBox(MID_X - halfW + 3, gy, C + 3, MID_X + halfW - 3, gy, D_WALL - 3);
    }
    const gableW = Math.max(0, halfW - 5);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, D_WALL - 3, MID_X + gableW, gy, D_WALL, PALETTE.warmStone);
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gy, C + 3, PALETTE.warmStone);
      g.box(MID_X - gableW - 2, gy, D_WALL, MID_X - gableW, gy, D_WALL + 2, PALETTE.castIron, 'metal');
      g.box(MID_X + gableW, gy, D_WALL, MID_X + gableW + 2, gy, D_WALL + 2, PALETTE.castIron, 'metal');
      g.box(MID_X - gableW - 2, gy, C - 2, MID_X - gableW, gy, C, PALETTE.castIron, 'metal');
      g.box(MID_X + gableW, gy, C - 2, MID_X + gableW + 2, gy, C, PALETTE.castIron, 'metal');
    }
  }
  // Ornate gilded iron roof cresting along conservatory ridge
  for (let gz = C + 10; gz <= D_WALL - 10; gz += 18) {
    g.box(MID_X, roofStartY + roofPeakH + 1, gz, MID_X, roofStartY + roofPeakH + 7, gz, PALETTE.gold, 'metal');
  }

  // Front & Rear Gable Arched Conservatory Skylight Windows (2 glassPanes)
  buildConservatoryArchWindow(g, {
    face: 'front',
    plane: D_WALL,
    centerU: MID_X,
    y0: roofStartY + 8,
    halfW: 5,
    straightH: 8,
    archR: 5,
    paneRecords,
  });
  buildConservatoryArchWindow(g, {
    face: 'rear',
    plane: C,
    centerU: MID_X,
    y0: roofStartY + 8,
    halfW: 5,
    straightH: 8,
    archR: 5,
    paneRecords,
  });

  // 4 Glazed Cast-Iron Conservatory Roof Dormers (2 Left + 2 Right -> 4 glassPanes)
  for (const dz of [66, 126]) {
    for (const [xBase, outDir] of [[A + 10, -1], [B - 10, 1]]) {
      const xOuter = xBase + outDir * 6;
      const xInner = xBase - outDir * 12;
      const xLo = Math.min(xOuter, xInner);
      const xHi = Math.max(xOuter, xInner);
      g.box(xLo, roofStartY + 6, dz - 7, xHi, roofStartY + 22, dz + 7, PALETTE.castIron, 'metal');
      g.clearBox(xLo - 1, roofStartY + 8, dz - 5, xHi + 1, roofStartY + 18, dz + 5);
      for (let dy = 0; dy <= 7; dy++) {
        g.box(xLo - 1, roofStartY + 22 + dy, dz - 8 + dy, xHi + 1, roofStartY + 22 + dy, dz + 8 - dy, PALETTE.celadonDark, 'metal');
      }
      paneRecords.push({
        x: xOuter - outDir * 1,
        y: roofStartY + 13,
        z: dz,
        w: +(9 * VS).toFixed(4),
        h: +(9 * VS).toFixed(4),
        rotY: Math.PI / 2,
        tint: 0xc2e6ec,
      });
    }
  }

  // 9. True 2-Story Walkable Interior (1F Cut-Flower Hall & Wrapping Counter; 2F Sunlit Seedling Beds & Potted Racks)
  for (const cz of [68, 124]) {
    g.box(62, FLOOR1_Y + 1, cz - 1, 64, PLATE - 2, cz + 1, PALETTE.castIron, 'metal');
    g.box(124, FLOOR1_Y + 1, cz - 1, 126, PLATE - 2, cz + 1, PALETTE.castIron, 'metal');
    g.box(A + 4, PLATE - 3, cz - 1, B - 4, PLATE - 1, cz + 1, PALETTE.castIron, 'metal');
  }

  // Story 1 Floral Wrapping Counter & Cut-Flower Display Buckets (keeping central entry clear!)
  g.box(108, FLOOR1_Y + 1, 88, 144, FLOOR1_Y + 11, 100, PALETTE.woodOak);
  g.box(107, FLOOR1_Y + 12, 87, 145, FLOOR1_Y + 13, 101, PALETTE.trim);
  g.box(116, FLOOR1_Y + 14, 92, 122, FLOOR1_Y + 18, 96, PALETTE.roseBloom);
  g.box(130, FLOOR1_Y + 14, 92, 136, FLOOR1_Y + 18, 96, PALETTE.goldBloom);
  // East wall cut-flower bucket terrace
  for (const [fz, fCol] of [[56, PALETTE.roseBloom], [128, PALETTE.lavender]]) {
    g.box(B - 14, FLOOR1_Y + 1, fz - 10, B - 6, FLOOR1_Y + 8, fz + 10, PALETTE.terracotta);
    g.box(B - 13, FLOOR1_Y + 9, fz - 8, B - 7, FLOOR1_Y + 14, fz + 8, PALETTE.foliageLight);
    g.box(B - 12, FLOOR1_Y + 14, fz - 6, B - 8, FLOOR1_Y + 16, fz + 6, fCol);
  }

  // Open walkable interior timber staircase climbing from Story 1 to Story 2 along West rear wall
  for (let step = 0; step < 27; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 40 + step * 2;
    if (sz <= 96 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 16, sy, sz + 1, PALETTE.woodOak);
    }
  }
  g.clearBox(A + 6, FLOOR2_Y - 1, 70, A + 17, FLOOR2_Y + 1, 100);
  g.box(A + 18, FLOOR2_Y + 1, 70, A + 19, FLOOR2_Y + 10, 100, PALETTE.castIron, 'metal');

  // Story 2 Sunlit Greenhouse Seedling Tables & Potted-Plant Racks
  for (const sz of [66, 122]) {
    g.box(76, FLOOR2_Y + 1, sz - 10, 114, FLOOR2_Y + 9, sz + 10, PALETTE.woodOak);
    g.box(78, FLOOR2_Y + 10, sz - 8, 112, FLOOR2_Y + 13, sz + 8, PALETTE.foliage);
    g.box(84, FLOOR2_Y + 13, sz - 4, 92, FLOOR2_Y + 15, sz + 4, PALETTE.roseBloom);
    g.box(98, FLOOR2_Y + 13, sz - 4, 106, FLOOR2_Y + 15, sz + 4, PALETTE.goldBloom);
  }
  // East wall terracotta potted-plant stand
  g.box(B - 14, FLOOR2_Y + 1, 66, B - 6, FLOOR2_Y + 18, 126, PALETTE.woodOak);
  for (let pz = 72; pz <= 120; pz += 12) {
    g.box(B - 13, FLOOR2_Y + 19, pz - 3, B - 8, FLOOR2_Y + 23, pz + 3, PALETTE.terracotta);
    g.box(B - 13, FLOOR2_Y + 24, pz - 3, B - 8, FLOOR2_Y + 28, pz + 3, PALETTE.foliageLight);
  }

  // Warm conservatory pendant lamps on both stories (emissive_lamp)
  for (const lz of [72, 120]) {
    g.box(MID_X, FLOOR2_Y - 10, lz, MID_X, FLOOR2_Y - 2, lz, PALETTE.castIron, 'metal');
    g.box(MID_X - 2, FLOOR2_Y - 12, lz - 2, MID_X + 2, FLOOR2_Y - 10, lz + 2, PALETTE.lamp, 'emissive_lamp');
    g.box(MID_X, PLATE - 12, lz, MID_X, PLATE - 2, lz, PALETTE.castIron, 'metal');
    g.box(MID_X - 2, PLATE - 14, lz - 2, MID_X + 2, PLATE - 12, lz + 2, PALETTE.lamp, 'emissive_lamp');
  }

  // Align glass panes & striped awnings to exact occupied mesh center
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
    skirtStyle: 'warm_stone_florist_plinth_and_conservatory_wing',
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
    id: 'sock_florist_entry',
    role: 'enter_florist_conservatory',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.688 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4 }) }),
  }),
  Object.freeze({
    id: 'sock_florist_wrapping_counter',
    role: 'arrange_flower_bouquet',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.4 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([8.25, 8.0]),
  heightM: 7.5,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'florist_main_door',
      kind: 'door',
      socket: 'sock_florist_entry',
      at: Object.freeze([0, 0, 3.688]),
    }),
    Object.freeze({
      id: 'florist_wrapping_station',
      kind: 'station',
      domain: 'gathering',
      socket: 'sock_florist_wrapping_counter',
      at: Object.freeze([0, 0.85, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.5,7.5,8.2],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.688],"yaw":0,"sizeM":[1.6,2.3,0.5],"options":["conservatory_door"]},{"id":"sales_to_gallery_stairs","kind":"stair","at":[-2,0,0],"yaw":0,"sizeM":[1.6,4,4.8],"options":["conservatory_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_cut_flower_sales_and_wrapping_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.813,"hz":3.688,"floorY":0,"ceiling":3.25},{"roomId":"upper_sunlit_conservatory_seedling_gallery","floorId":1,"kind":"gallery","x":0,"z":0,"hx":3.813,"hz":3.688,"floorY":3.375,"ceiling":3.125}],"connectors":[{"id":"sales_to_gallery_stairs","kind":"stair","from":"ground_cut_flower_sales_and_wrapping_hall","to":"upper_sunlit_conservatory_seedling_gallery"}],"targets":[{"id":"sales_hall_target","kind":"room","at":[0,0,0]},{"id":"seedling_gallery_target","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"entry_door","roomId":"ground_cut_flower_sales_and_wrapping_hall"},{"id":"finish_trim","roomId":"ground_cut_flower_sales_and_wrapping_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_cut_flower_sales_and_wrapping_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.688,"hz":3.688,"floorY":0,"ceiling":3.25},{"roomId":"upper_sunlit_conservatory_seedling_gallery","floorId":1,"kind":"gallery","x":0,"z":0,"hx":3.813,"hz":3.688,"floorY":3.375,"ceiling":3.125}],"connectors":[{"id":"sales_to_gallery_stairs","kind":"stair","from":"ground_cut_flower_sales_and_wrapping_hall","to":"upper_sunlit_conservatory_seedling_gallery"}],"targets":[{"id":"sales_hall_target","kind":"room","at":[0.25,0,0]},{"id":"seedling_gallery_target","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"entry_door","roomId":"ground_cut_flower_sales_and_wrapping_hall"},{"id":"finish_trim","roomId":"ground_cut_flower_sales_and_wrapping_hall"}]},{"id":"conservatory_door","kind":"door","frame":"timber_arch","sizeM":[1.6,2.3,0.5]},{"id":"conservatory_stair","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,3.375,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
function __arch46OrigBuild(...args) {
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


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
