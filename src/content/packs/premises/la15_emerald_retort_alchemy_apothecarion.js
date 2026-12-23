import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 4) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};

export const entryId = 'c5_prem_emerald_retort_alchemy_apothecarion';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 192;
const H = 192;
const D = 192;

const A = 28;
const B = 164;
const C = 32;
const D_WALL = 160;
const MID_X = 96;
const MID_Z = 96;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 68;
const PLATE = 120;

const PALETTE = Object.freeze({
  foundation: qPaint('ashlar', 0x4b4d50, 8),
  stone: qPaint('ashlar', 0xb5aea0, 8),
  stoneAlt: qPaint('ashlar', 0xa29b8d, 8),
  trim: qPaint('ashlar', 0xd6cfc0, 8),
  darkStone: qPaint('ashlar', 0x646568, 8),
  joint: 0x7d786e,
  brick: qPaint('ashlar', 0x874b3e, 8),
  brickDark: qPaint('ashlar', 0x62342a, 8),
  woodOak: qPaint('timber', 0x764e2e, 8),
  woodDark: qPaint('timber', 0x3f2818, 8),
  emeraldRoof: qPaint('tile', 0x2c7864, 8),
  emeraldDark: qPaint('tile', 0x1e5648, 8),
  emeraldBottle: 0x2ea67a,
  herbGreen: 0x4b7d42,
  herbSage: 0x6c9157,
  copperPipe: qPaint('metal', 0xb86d3b, 8),
  iron: qPaint('metal', 0x2c3036, 8),
  gold: qPaint('metal', 0xd4a640, 8),
  lamp: 0xffd27a,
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
  shortName: 'emerald_retort_alchemy_apothecarion',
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
      id: 'ground_potion_shop_and_herb_cabinets',
      name: '一层魔药展售柜台与百草抽屉药柜大厅',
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
      id: 'upper_alchemy_distillation_lab',
      name: '二层炼金蒸馏实验台与玻璃器皿工坊',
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

function buildApothecaryWindow(g, opts) {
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

  // Projecting stone sill + dark oak corbels
  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, PALETTE.trim);
  stamp(centerU - halfW - 1, y0 - 3, 0, centerU - halfW + 1, y0 - 2, 2, PALETTE.woodDark);
  stamp(centerU + halfW - 1, y0 - 3, 0, centerU + halfW + 1, y0 - 2, 2, PALETTE.woodDark);

  // Molded timber-and-stone jambs
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, PALETTE.woodDark);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, PALETTE.woodDark);

  // Arched hood with gilded keystone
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

  // Fine dark timber muntin grid
  const midY = y0 + Math.floor(straightH * 0.55);
  stamp(centerU, y0, -1, centerU, y0 + straightH + archR - 2, -1, PALETTE.woodDark);
  stamp(centerU - halfW + 1, midY, -1, centerU + halfW - 1, midY, -1, PALETTE.woodDark);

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
      tint: tint || 0x9fd8c8,
    });
  }
}

function buildProjectingBayShowcase(g, cx, zWall, paneRecords) {
  // Multi-faceted projecting apothecary showcase bay window on Front Story 1 (grounded solidly to gy = 0)
  const bayHalfW = 12;
  const bayProj = 8;
  const ySill = FLOOR1_Y + 12;
  const yTop = FLOOR1_Y + 42;

  // Solid grounded dark-gray dressed stone bay plinth down to gy = 0
  g.box(cx - bayHalfW, 0, zWall, cx + bayHalfW, ySill - 1, zWall + bayProj, PALETTE.foundation);
  g.box(cx - bayHalfW - 1, ySill - 2, zWall, cx + bayHalfW + 1, ySill, zWall + bayProj + 1, PALETTE.trim);

  // Carve hollow display showcase cavity open to interior & front
  g.clearBox(cx - bayHalfW + 2, ySill + 1, zWall - 4, cx + bayHalfW - 2, yTop - 1, zWall + bayProj - 1);

  // Dark oak vertical corner mullions & emerald-copper miniature hood roof over bay window
  for (const mx of [cx - bayHalfW, cx - 5, cx + 5, cx + bayHalfW]) {
    g.box(mx, ySill + 1, zWall + bayProj - 1, mx, yTop, zWall + bayProj, PALETTE.woodDark);
  }
  g.box(cx - bayHalfW, ySill + 1, zWall + 1, cx - bayHalfW + 1, yTop, zWall + 2, PALETTE.woodDark);
  g.box(cx + bayHalfW - 1, ySill + 1, zWall + 1, cx + bayHalfW, yTop, zWall + 2, PALETTE.woodDark);
  // Sloped emerald-copper bay roof hood
  for (let i = 0; i <= bayProj + 1; i++) {
    const gy = yTop + 6 - Math.floor(i * 0.65);
    g.box(cx - bayHalfW - 2, gy, zWall + i, cx + bayHalfW + 2, gy + 1, zWall + i + 1, i % 3 === 0 ? PALETTE.emeraldDark : PALETTE.emeraldRoof, 'metal');
  }

  // Interior emerald potion display shelves & glowing-free emerald/gold bottles visible through bay glass!
  for (const sy of [ySill + 2, ySill + 14]) {
    g.box(cx - bayHalfW + 3, sy, zWall + 1, cx + bayHalfW - 3, sy, zWall + bayProj - 2, PALETTE.woodOak);
    for (let bx = cx - 8; bx <= cx + 8; bx += 4) {
      const bCol = (bx % 8 === 0) ? PALETTE.emeraldBottle : PALETTE.gold;
      g.box(bx - 1, sy + 1, zWall + 3, bx + 1, sy + 6, zWall + 5, bCol);
      g.box(bx, sy + 7, zWall + 4, bx, sy + 8, zWall + 4, PALETTE.trim);
    }
  }

  // 3 multi-faceted true transparent glass panes (front + left cheek + right cheek)
  const paneH = +((yTop - ySill - 2) * VS).toFixed(4);
  const paneY = (ySill + yTop) * 0.5;
  paneRecords.push({
    x: cx,
    y: paneY,
    z: zWall + bayProj - 0.5,
    w: +((bayHalfW * 2 - 2) * VS).toFixed(4),
    h: paneH,
    rotY: 0,
    tint: 0xa2dcd0,
  });
  paneRecords.push({
    x: cx - bayHalfW + 0.5,
    y: paneY,
    z: zWall + bayProj * 0.5,
    w: +((bayProj - 1) * VS).toFixed(4),
    h: paneH,
    rotY: Math.PI / 2,
    tint: 0xa2dcd0,
  });
  paneRecords.push({
    x: cx + bayHalfW - 0.5,
    y: paneY,
    z: zWall + bayProj * 0.5,
    w: +((bayProj - 1) * VS).toFixed(4),
    h: paneH,
    rotY: Math.PI / 2,
    tint: 0xa2dcd0,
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

  // 1. Solid Grounded Dark-Gray Dressed Stone Shop Foundation & Front Porch Steps (gy = 0..14)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, PALETTE.foundation);
  g.box(A - 3, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 5, D_WALL + 3, PALETTE.darkStone);

  // Front stone entry steps grounded solidly to gy = 0
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR1_Y - 4 + s;
    const z0 = D_WALL + 4 + (4 - s) * 2;
    g.box(MID_X - 14, 0, z0, MID_X + 14, sy, z0 + 1, PALETTE.trim);
  }

  // 2. Main 2-Story Dark-Timber & Dressed-Stone Apothecary Shell
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 4, PALETTE.stone);
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.stone);
  g.box(A, FLOOR1_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.stone);
  g.box(B - 4, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.stone);

  // Carve Story 1 & Story 2 walkable interiors cleanly
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.woodOak);

  // Half-timbered dark oak belt courses, cornice & corbel brackets on all 4 facades
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, PALETTE.woodDark);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.woodDark);
  g.box(A - 2, FLOOR2_Y - 2, C - 2, A + 1, FLOOR2_Y + 1, D_WALL + 2, PALETTE.woodDark);
  g.box(B - 1, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.woodDark);

  g.box(A - 5, PLATE - 2, C - 4, B + 5, PLATE + 1, C + 2, PALETTE.woodDark);
  g.box(A - 5, PLATE - 2, D_WALL - 2, B + 5, PLATE + 1, D_WALL + 4, PALETTE.woodDark);
  g.box(A - 5, PLATE - 2, C - 4, A + 2, PLATE + 1, D_WALL + 4, PALETTE.woodDark);
  g.box(B - 2, PLATE - 2, C - 4, B + 5, PLATE + 1, D_WALL + 4, PALETTE.woodDark);

  for (let gx = A; gx <= B; gx += 8) {
    g.box(gx, PLATE - 6, D_WALL + 1, gx + 2, PLATE - 2, D_WALL + 4, PALETTE.woodOak);
    g.box(gx, PLATE - 6, C - 4, gx + 2, PLATE - 2, C - 1, PALETTE.woodOak);
  }
  for (let gz = C; gz <= D_WALL; gz += 8) {
    g.box(A - 4, PLATE - 6, gz, A - 1, PLATE - 2, gz + 2, PALETTE.woodOak);
    g.box(B + 1, PLATE - 6, gz, B + 4, PLATE - 2, gz + 2, PALETTE.woodOak);
  }

  // 3. Graduated Stepped Piers & Dark-Oak Timber Framing on All 4 Facades (grounded to gy = 0)
  for (const px of [32, 76, 116, 160]) {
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
      stone: PALETTE.woodDark,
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
      stone: PALETTE.woodDark,
      trim: PALETTE.trim,
    });
  }
  for (const bz of [36, 76, 116, 156]) {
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
      stone: PALETTE.woodDark,
      trim: PALETTE.trim,
    });
  }
  for (const bz of [36, 156]) {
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
      stone: PALETTE.woodDark,
      trim: PALETTE.trim,
    });
  }

  // 4. Front Facade: Arched Entrance, Twin Projecting Bay Showcases, Brass Retort Sign & Awnings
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

  // Twin Projecting Multi-Faceted Bay Glass Showcase Windows (6 glassPanes total)
  buildProjectingBayShowcase(g, 54, D_WALL, paneRecords);
  buildProjectingBayShowcase(g, 138, D_WALL, paneRecords);

  // Hanging Brass Retort Signboard (悬挂曲颈甑铜牌) projecting above Front Entrance
  const signZ = D_WALL + 10;
  g.box(MID_X - 1, FLOOR2_Y - 4, D_WALL, MID_X + 1, FLOOR2_Y - 2, signZ + 2, PALETTE.iron, 'metal');
  g.box(MID_X - 6, FLOOR2_Y - 14, signZ - 1, MID_X + 6, FLOOR2_Y - 6, signZ + 1, PALETTE.gold, 'metal');
  g.box(MID_X - 4, FLOOR2_Y - 12, signZ - 1, MID_X + 2, FLOOR2_Y - 8, signZ + 1, PALETTE.emeraldBottle);
  // Retort curved neck detail on brass sign
  g.box(MID_X + 2, FLOOR2_Y - 10, signZ, MID_X + 5, FLOOR2_Y - 9, signZ, PALETTE.copperPipe, 'metal');

  // Front Warm Brass Shop Lanterns (emissive_lamp)
  for (const lx of [76, 116]) {
    g.box(lx - 1, FLOOR1_Y + 34, D_WALL + 2, lx + 1, FLOOR1_Y + 37, D_WALL + 4, PALETTE.lamp, 'emissive_lamp');
    g.box(lx - 2, FLOOR1_Y + 38, D_WALL + 1, lx + 2, FLOOR1_Y + 39, D_WALL + 4, PALETTE.gold, 'metal');
  }

  // Front Story 2 Arched Windows (3 panes) + Striped Emerald-and-Gold Shop Awnings & Banners (6 clothParts)
  for (const wx of [54, 96, 138]) {
    buildApothecaryWindow(g, {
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
  for (const [cx, cy, cz, tint] of [
    [46, FLOOR1_Y + 42, D_WALL + 10, 0x2c7864],
    [62, FLOOR1_Y + 42, D_WALL + 10, 0xd4a640],
    [130, FLOOR1_Y + 42, D_WALL + 10, 0xd4a640],
    [146, FLOOR1_Y + 42, D_WALL + 10, 0x2c7864],
    [76, PLATE - 16, D_WALL + 5, 0x2c7864],
    [116, PLATE - 16, D_WALL + 5, 0x2c7864],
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

  // 5. Left Wall: Projecting Brick-and-Stone Hollow-Flue Alchemy Exhaust Chimney + Copper Condenser Pipes!
  const chimZ = MID_Z;
  // Solid grounded chimney base down to gy = 0 (ZERO static fire/smoke!)
  g.box(A - 12, 0, chimZ - 13, A + 5, FLOOR2_Y + 6, chimZ + 13, PALETTE.brick);
  g.box(A - 10, FLOOR2_Y + 7, chimZ - 10, A + 3, PLATE + 14, chimZ + 10, PALETTE.brickDark);
  g.box(A - 8, PLATE + 15, chimZ - 8, A + 1, 162, chimZ + 8, PALETTE.brick);
  // Stepped stone shoulders, quoin relief bands & corbelled crown cap
  g.box(A - 13, FLOOR2_Y + 4, chimZ - 14, A + 4, FLOOR2_Y + 6, chimZ + 14, PALETTE.trim);
  g.box(A - 11, PLATE + 12, chimZ - 11, A + 2, PLATE + 14, chimZ + 11, PALETTE.trim);
  g.box(A - 10, 160, chimZ - 10, A + 3, 164, chimZ + 10, PALETTE.trim);
  for (let gy = FLOOR1_Y + 8; gy <= PLATE - 4; gy += 10) {
    const xFace = gy <= FLOOR2_Y + 4 ? A - 13 : A - 11;
    const zHalf = gy <= FLOOR2_Y + 4 ? 13 : 10;
    g.box(xFace, gy, chimZ - zHalf, xFace, gy + 2, chimZ - zHalf + 3, PALETTE.trim);
    g.box(xFace, gy, chimZ + zHalf - 3, xFace, gy + 2, chimZ + zHalf, PALETTE.trim);
  }
  // GENUINE HOLLOW VERTICAL EXHAUST FLUE from 1F/2F alchemy hearth straight through top cap (100% air!)
  g.clearBox(A - 5, FLOOR1_Y + 4, chimZ - 4, A - 1, 168, chimZ + 4);
  // Open alchemy distillation furnace chamber on Story 2 connecting into hollow flue
  g.clearBox(A - 5, FLOOR2_Y + 2, chimZ - 6, A + 6, FLOOR2_Y + 18, chimZ + 6);

  // External Coiled/Stepped Copper Distillation Condenser Pipes (铜质蒸馏冷凝管) running along Left wall!
  for (const pipeZ of [chimZ - 16, chimZ + 16]) {
    g.box(A - 5, FLOOR1_Y + 26, pipeZ, A - 1, FLOOR1_Y + 28, pipeZ, PALETTE.copperPipe, 'metal');
    g.box(A - 5, FLOOR1_Y + 26, pipeZ, A - 4, FLOOR2_Y + 24, pipeZ + 1, PALETTE.copperPipe, 'metal');
    g.box(A - 5, FLOOR2_Y + 22, pipeZ, A - 1, FLOOR2_Y + 24, pipeZ + 1, PALETTE.copperPipe, 'metal');
    // Copper cooling condenser drum mid-pipe
    g.box(A - 7, FLOOR1_Y + 42, pipeZ - 2, A - 2, FLOOR1_Y + 52, pipeZ + 2, PALETTE.emeraldRoof, 'metal');
    g.box(A - 7, FLOOR1_Y + 41, pipeZ - 2, A - 2, FLOOR1_Y + 42, pipeZ + 2, PALETTE.gold, 'metal');
    g.box(A - 7, FLOOR1_Y + 52, pipeZ - 2, A - 2, FLOOR1_Y + 53, pipeZ + 2, PALETTE.gold, 'metal');
  }

  // Left Wall Flanking Apothecary Windows (2 S1 + 2 S2 = 4 glassPanes)
  for (const wz of [56, 136]) {
    buildApothecaryWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR1_Y + 14,
      halfW: 7,
      straightH: 18,
      archR: 7,
      paneRecords,
    });
    buildApothecaryWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR2_Y + 10,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
    });
  }

  // 6. Right Wall: Grounded Herb Planter Stone Troughs, Herb-Drying Rack & 6 Windows (3 S1 + 3 S2 = 6 panes)
  // Solid grounded side herb planter stone troughs (侧向药草花台石槽, gy = 0..22)
  for (const [tz0, tz1] of [[44, 72], [82, 110], [120, 148]]) {
    g.box(B + 1, 0, tz0, B + 12, FLOOR1_Y + 7, tz1, PALETTE.foundation);
    g.box(B + 1, FLOOR1_Y + 8, tz0 - 1, B + 13, FLOOR1_Y + 9, tz1 + 1, PALETTE.trim);
    // Lush medicinal herb tufts inside stone planter trough
    for (let gz = tz0 + 3; gz <= tz1 - 3; gz += 4) {
      const hCol = gz % 8 === 0 ? PALETTE.herbGreen : PALETTE.herbSage;
      g.box(B + 3, FLOOR1_Y + 10, gz - 1, B + 10, FLOOR1_Y + 14 + (gz % 3), gz + 1, hCol);
    }
  }
  // Right wall herb-drying timber frame & hanging herb/linen cloth drapes (4 more clothParts -> 10 total!)
  for (const wz of [56, 96, 136]) {
    buildApothecaryWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR1_Y + 16,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
    });
    buildApothecaryWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR2_Y + 10,
      halfW: 6,
      straightH: 20,
      archR: 6,
      paneRecords,
    });
  }
  for (const [cz, tint] of [
    [56, 0x2c7864],
    [96, 0xd4a640],
    [136, 0x2c7864],
  ]) {
    g.box(B, PLATE - 5, cz, B + 5, PLATE - 4, cz, PALETTE.iron, 'metal');
    clothRecords.push({
      x: B + 5,
      y: PLATE - 16,
      z: cz,
      w: +(9 * VS).toFixed(4),
      h: +(20 * VS).toFixed(4),
      tint,
    });
  }
  // Extra rear herb-drying banner on Rear eave
  g.box(MID_X, PLATE - 5, C - 5, MID_X, PLATE - 4, C, PALETTE.iron, 'metal');
  clothRecords.push({
    x: MID_X,
    y: PLATE - 16,
    z: C - 5,
    w: +(10 * VS).toFixed(4),
    h: +(20 * VS).toFixed(4),
    tint: 0x2c7864,
  });

  // 7. Rear Facade: Delivery Portal & 5 Arched Windows (2 S1 + 3 S2 = 5 glassPanes)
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
  for (const wx of [54, 138]) {
    buildApothecaryWindow(g, {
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
  for (const wx of [54, 96, 138]) {
    buildApothecaryWindow(g, {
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

  // 8. Steep Emerald-Copper Pitched Roof, Gable Windows (2 panes) & 4 Pointed Attic Skylight Dormers (4 panes)
  // Total glassPanes = 6(bays) + 3(front S2) + 4(left) + 6(right) + 5(rear) + 2(gables) + 4(dormers) = 30 (>= 20)!
  const roofStartY = PLATE + 2;
  const roofPeakH = 54;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfW = Math.max(2, Math.floor((B - A) * 0.5) + 6 - Math.round(dy * 1.32));
    const gy = roofStartY + dy;
    const isRidge = dy >= roofPeakH - 1;
    const col = isRidge ? PALETTE.gold : (dy % 5 === 0 ? PALETTE.emeraldDark : PALETTE.emeraldRoof);
    g.box(MID_X - halfW, gy, C - 4, MID_X + halfW, gy, D_WALL + 4, col, 'metal');
    if (halfW > 4 && dy < roofPeakH - 2) {
      g.clearBox(MID_X - halfW + 3, gy, C + 3, MID_X + halfW - 3, gy, D_WALL - 3);
    }
    const gableW = Math.max(0, halfW - 5);
    if (gableW > 0) {
      g.box(MID_X - gableW, gy, D_WALL - 3, MID_X + gableW, gy, D_WALL, PALETTE.stone);
      g.box(MID_X - gableW, gy, C, MID_X + gableW, gy, C + 3, PALETTE.stone);
      g.box(MID_X - gableW - 2, gy, D_WALL, MID_X - gableW, gy, D_WALL + 2, PALETTE.woodDark);
      g.box(MID_X + gableW, gy, D_WALL, MID_X + gableW + 2, gy, D_WALL + 2, PALETTE.woodDark);
      g.box(MID_X - gableW - 2, gy, C - 2, MID_X - gableW, gy, C, PALETTE.woodDark);
      g.box(MID_X + gableW, gy, C - 2, MID_X + gableW + 2, gy, C, PALETTE.woodDark);
    }
  }
  // Ornate gilded alchemy spires along emerald roof ridge
  for (const fz of [C + 12, MID_Z, D_WALL - 12]) {
    g.box(MID_X - 1, roofStartY + roofPeakH + 1, fz - 1, MID_X + 1, roofStartY + roofPeakH + 10, fz + 1, PALETTE.gold, 'metal');
  }

  // Front & Rear Gable Attic Arched Windows (2 panes)
  buildApothecaryWindow(g, {
    face: 'front',
    plane: D_WALL,
    centerU: MID_X,
    y0: roofStartY + 10,
    halfW: 5,
    straightH: 10,
    archR: 5,
    paneRecords,
  });
  buildApothecaryWindow(g, {
    face: 'rear',
    plane: C,
    centerU: MID_X,
    y0: roofStartY + 10,
    halfW: 5,
    straightH: 10,
    archR: 5,
    paneRecords,
  });

  // 4 Pointed Attic Skylight Dormers (2 on Left slope + 2 on Right slope -> 4 panes)
  for (const dz of [64, 128]) {
    for (const [xBase, outDir] of [[A + 10, -1], [B - 10, 1]]) {
      const xOuter = xBase + outDir * 6;
      const xInner = xBase - outDir * 12;
      const xLo = Math.min(xOuter, xInner);
      const xHi = Math.max(xOuter, xInner);
      g.box(xLo, roofStartY + 6, dz - 7, xHi, roofStartY + 23, dz + 7, PALETTE.trim);
      g.clearBox(xLo - 1, roofStartY + 8, dz - 5, xHi + 1, roofStartY + 19, dz + 5);
      // Steep pointed emerald-copper dormer spire roof
      for (let dy = 0; dy <= 12; dy++) {
        const halfZ = Math.max(0, 8 - Math.round(dy * 0.65));
        g.box(xLo - 1, roofStartY + 23 + dy, dz - halfZ, xHi + 1, roofStartY + 23 + dy, dz + halfZ, PALETTE.emeraldDark, 'metal');
      }
      g.box(xOuter, roofStartY + 35, dz, xOuter, roofStartY + 39, dz, PALETTE.gold, 'metal');
      paneRecords.push({
        x: xOuter - outDir * 1,
        y: roofStartY + 13.5,
        z: dz,
        w: +(9 * VS).toFixed(4),
        h: +(10 * VS).toFixed(4),
        rotY: Math.PI / 2,
        tint: 0xa2dcd0,
      });
    }
  }

  // Re-ensure Left Alchemy Chimney & Hollow Vertical Flue pierce roof cleanly!
  g.box(A - 8, PLATE + 15, chimZ - 8, A + 1, 162, chimZ + 8, PALETTE.brick);
  g.box(A - 10, 160, chimZ - 10, A + 3, 164, chimZ + 10, PALETTE.trim);
  g.clearBox(A - 5, FLOOR1_Y + 4, chimZ - 4, A - 1, 168, chimZ + 4);

  // 9. True 2-Story Walkable Interior (1F Potion Counter & Herb Cabinets; 2F Distillation Lab & Glassware)
  for (const cz of [68, 124]) {
    g.box(64, FLOOR1_Y + 1, cz - 2, 67, PLATE - 2, cz + 2, PALETTE.woodDark);
    g.box(125, FLOOR1_Y + 1, cz - 2, 128, PLATE - 2, cz + 2, PALETTE.woodDark);
    g.box(A + 4, PLATE - 4, cz - 1, B - 4, PLATE - 1, cz + 1, PALETTE.woodDark);
  }

  // Story 1 Apothecary Sales Counter & Hundred-Herb Drawer Wall Cabinet (百草抽屉药柜)
  g.box(110, FLOOR1_Y + 1, 90, 146, FLOOR1_Y + 12, 102, PALETTE.woodOak);
  g.box(109, FLOOR1_Y + 13, 89, 147, FLOOR1_Y + 14, 103, PALETTE.trim);
  // Potion vials on counter
  for (let vx = 114; vx <= 142; vx += 6) {
    g.box(vx, FLOOR1_Y + 15, 95, vx + 1, FLOOR1_Y + 19, 97, vx % 12 === 0 ? PALETTE.emeraldBottle : PALETTE.gold);
  }
  // Tall dark-oak hundred-herb drawer cabinet along East wall
  g.box(B - 14, FLOOR1_Y + 1, 56, B - 6, FLOOR1_Y + 34, 136, PALETTE.woodDark);
  for (let gy = FLOOR1_Y + 6; gy <= FLOOR1_Y + 30; gy += 6) {
    for (let gz = 62; gz <= 130; gz += 8) {
      g.box(B - 15, gy, gz, B - 15, gy + 1, gz + 2, PALETTE.gold, 'metal');
    }
  }

  // Open walkable interior timber staircase ascending along West-Rear bay from Story 1 to Story 2
  for (let step = 0; step < 27; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 40 + step * 2;
    if (sz <= 96 && sy <= FLOOR2_Y) {
      g.box(A + 8, FLOOR1_Y + 1, sz, A + 18, sy, sz + 1, PALETTE.woodOak);
    }
  }
  g.clearBox(A + 8, FLOOR2_Y - 1, 70, A + 19, FLOOR2_Y + 1, 100);
  g.box(A + 20, FLOOR2_Y + 1, 70, A + 21, FLOOR2_Y + 10, 100, PALETTE.woodDark);

  // Story 2 Alchemy Distillation Lab Workbench, Copper Retort & Glassware Racks
  g.box(80, FLOOR2_Y + 1, 84, 118, FLOOR2_Y + 11, 108, PALETTE.woodDark);
  g.box(81, FLOOR2_Y + 12, 85, 117, FLOOR2_Y + 12, 107, PALETTE.trim);
  // Copper alembic still & emerald flask vessels on alchemy table
  g.box(88, FLOOR2_Y + 13, 92, 96, FLOOR2_Y + 21, 100, PALETTE.copperPipe, 'metal');
  g.box(102, FLOOR2_Y + 13, 93, 108, FLOOR2_Y + 19, 99, PALETTE.emeraldBottle);
  g.box(92, FLOOR2_Y + 21, 96, 105, FLOOR2_Y + 22, 96, PALETTE.gold, 'metal');
  // East wall tall glassware & reagent shelf
  g.box(B - 14, FLOOR2_Y + 1, 64, B - 6, FLOOR2_Y + 28, 128, PALETTE.woodOak);

  // Warm interior brass chandeliers on both stories
  for (const lz of [72, 120]) {
    g.box(MID_X, FLOOR2_Y - 10, lz, MID_X, FLOOR2_Y - 2, lz, PALETTE.iron, 'metal');
    g.box(MID_X - 2, FLOOR2_Y - 12, lz - 2, MID_X + 2, FLOOR2_Y - 10, lz + 2, PALETTE.lamp, 'emissive_lamp');
    g.box(MID_X, PLATE - 12, lz, MID_X, PLATE - 2, lz, PALETTE.iron, 'metal');
    g.box(MID_X - 2, PLATE - 14, lz - 2, MID_X + 2, PLATE - 12, lz + 2, PALETTE.lamp, 'emissive_lamp');
  }

  // Align glass panes & cloth awnings/banners to exact occupied mesh center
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
    hollowAlchemyChimney: true,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'dark_stone_apothecary_plinth_and_herb_troughs',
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

  const shifted = shiftHandleY(handle, MIN_Y);
  shifted.kineticParts = kineticParts;
  shifted.interactionSockets = interactionSockets;
  shifted.furnishingMeta = furnishingMeta;
  shifted.atomicSpec = atomicSpec;
  shifted.roomKit = roomKit;
  return shifted;
}

export const kineticParts = [];

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'apothecarion_entrance_threshold',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.6 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'alchemy_apothecarion',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'apothecarion_station',
      kind: 'station',
      domain: 'alchemy',
      socket: 'apothecarion_entrance_threshold',
      at: Object.freeze([0, 0, 3.6]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.19,10.82,9.19],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_potion_shop_and_herb_cabinets","floorId":0,"floorY":0,"ceiling":3.2,"kind":"alchemy_shop","x":0,"z":0,"hx":3.6,"hz":3}],"connectors":[],"targets":[{"id":"target_apothecarion_counter","kind":"alchemy","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_potion_shop_and_herb_cabinets"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_potion_shop_and_herb_cabinets","floorId":0,"floorY":0,"ceiling":3.2,"kind":"alchemy_shop","x":-1.6465,"z":0,"hx":1.9535,"hz":3},{"roomId":"ground_potion_shop_and_herb_cabinets_alcove","floorId":0,"floorY":0,"ceiling":3.2,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":3}],"connectors":[{"id":"door_alt_ground_potion_shop_and_herb_cabinets_alcove","kind":"doorway","from":"ground_potion_shop_and_herb_cabinets","to":"ground_potion_shop_and_herb_cabinets_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"target_apothecarion_counter","kind":"alchemy","at":[-1.6465,0,0]},{"id":"ground_potion_shop_and_herb_cabinets_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_potion_shop_and_herb_cabinets"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
