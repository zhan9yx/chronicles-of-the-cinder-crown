import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_tiered_bard_theater';

const VS = 1 / 16; // 0.0625 m
const REF_VS = 5 / 64; // 0.078125 m original design grid unit
const SCALE = REF_VS / VS; // 1.25 exact proportional scale
const sc = (v) => Math.round(v * SCALE);
const GRADE = 14;
const GRADE_S = sc(GRADE); // 18 cells -> -1.125 m
const MIN_Y = -(GRADE_S * VS);

const W = 208;
const H = 204;
const D = 224;

const A = 20;
const B = 188;
const C = 24;
const D_WALL = 200;
const MID_X = 104;
const MID_Z = 112;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 68;
const PLATE = 118;
const STAGE_Y = 20;
const STAGE_Z_END = 76;

// Semantic materials: ashlar, timber, fabric, forged_metal, tile, brass, emissive_lamp
const PALETTE = Object.freeze({
  foundation: 0x595753,
  stone: paint('ashlar', 0xc5bca9),
  stoneAlt: paint('ashlar', 0xb4aa97),
  trim: 0xe2d9c6,
  darkStone: 0x736c63,
  joint: 0x8a8275,
  woodOak: 0x865934,
  woodDark: 0x52351e,
  crimson: paint('silk', 0x8b2630),
  iron: 0x2d3136,
  copper: paint('tile', 0x3f8480),
  copperDark: 0x2c605e,
  gold: paint('metal', 0xd4a640),
  lamp: 0xffd27a,
});

export const facadePlan = Object.freeze({
  a: sc(A),
  b: sc(B),
  c: sc(C),
  d: sc(D_WALL),
  mid: sc(FLOOR2_Y),
  grade: GRADE_S,
  plate: sc(PLATE),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'tiered_bard_theater',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE_S,
  plate: sc(PLATE),
  plan: Object.freeze([sc(A), sc(B), sc(C), sc(D_WALL)]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * REF_VS).toFixed(4),
    +((PLATE - FLOOR2_Y) * REF_VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * REF_VS).toFixed(4),
    widthMeters: +(26 * REF_VS).toFixed(4),
    heightMeters: +(40 * REF_VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ticket_foyer_and_tiered_auditorium',
      name: '一层售票前厅与半露天阶梯观众席',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((STAGE_Z_END + 2 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'acoustic_main_stage_and_backstage',
      name: '一层声学主舞台与后台演员化妆间',
      story: 1,
      floorY: +((STAGE_Y - FLOOR1_Y) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((STAGE_Z_END - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'upper_horseshoe_box_gallery_and_musician_loft',
      name: '二层马蹄形观演包厢环廊与后台乐师控制阁',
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

function buildTheaterArchedWindow(g, opts) {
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

  // Projecting stone sill + twin corbels
  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, PALETTE.trim);
  stamp(centerU - halfW - 1, y0 - 3, 0, centerU - halfW + 1, y0 - 2, 2, PALETTE.darkStone);
  stamp(centerU + halfW - 1, y0 - 3, 0, centerU + halfW + 1, y0 - 2, 2, PALETTE.darkStone);

  // Molded jambs
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, PALETTE.trim);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, PALETTE.trim);

  // Projecting arch hood & gilded keystone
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

  // Recessed timber muntins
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
      tint: tint || 0xb4d9eb,
    });
  }
}

export function build(id, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel >= 1) || false;
  const rawG = grid(Math.ceil(W * SCALE) + 2, Math.ceil(H * SCALE) + 2, Math.ceil(D * SCALE) + 2, VS);
  const g = {
    dimX: W,
    dimY: H,
    dimZ: D,
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
      const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
      const za = Math.min(z0, z1), zb = Math.max(z0, z1);
      rawG.box(
        sc(xa), sc(ya), sc(za),
        Math.max(sc(xa), sc(xb + 1) - 1),
        Math.max(sc(ya), sc(yb + 1) - 1),
        Math.max(sc(za), sc(zb + 1) - 1),
        col,
        mat,
      );
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
      const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
      const za = Math.min(z0, z1), zb = Math.max(z0, z1);
      rawG.clearBox(
        sc(xa), sc(ya), sc(za),
        Math.max(sc(xa), sc(xb + 1) - 1),
        Math.max(sc(ya), sc(yb + 1) - 1),
        Math.max(sc(za), sc(zb + 1) - 1),
      );
    },
  };
  const paneRecords = [];
  const bannerRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Solid Grounded Masonry Foundation, Stage Dais & Colonnade Entry Steps (gy = 0..14)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, PALETTE.foundation);
  g.box(A - 3, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 5, D_WALL + 3, PALETTE.darkStone);

  // Grand Front Colonnade Stone Steps (grounded solidly to gy = 0)
  for (let s = 0; s < 6; s++) {
    const sy = FLOOR1_Y - 5 + s;
    const z0 = D_WALL + 4 + (5 - s) * 2;
    g.box(A + 12, 0, z0, B - 12, sy, z0 + 1, PALETTE.trim);
  }
  // Flanking Welcome Lantern Pedestals on Front Plaza (grounded to gy = 0)
  for (const lx of [30, 74, 134, 178]) {
    g.box(lx - 3, 0, D_WALL + 6, lx + 3, FLOOR1_Y + 6, D_WALL + 12, PALETTE.foundation);
    g.box(lx - 2, FLOOR1_Y + 7, D_WALL + 7, lx + 2, FLOOR1_Y + 16, D_WALL + 11, PALETTE.trim);
    g.box(lx - 1, FLOOR1_Y + 17, D_WALL + 8, lx + 1, FLOOR1_Y + 23, D_WALL + 10, PALETTE.iron, 'metal');
    g.box(lx - 2, FLOOR1_Y + 24, D_WALL + 7, lx + 2, FLOOR1_Y + 28, D_WALL + 11, PALETTE.lamp, 'emissive_lamp');
    g.box(lx - 3, FLOOR1_Y + 29, D_WALL + 6, lx + 3, FLOOR1_Y + 30, D_WALL + 12, PALETTE.gold, 'metal');
  }

  // 2. Perimeter 2-Story Classical Theater Enclosure Walls
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 4, PALETTE.stone);
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.stone);
  g.box(A, FLOOR1_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.stone);
  g.box(B - 4, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.stone);

  // Carve interior completely open first (semi-open central auditorium!)
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  // Orchestra & foyer dressed stone floor
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim);

  // 3. Projecting Belt Courses, Upper Cornices & Corbels on All 4 Facades
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, C - 2, A + 1, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);
  g.box(B - 1, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);

  g.box(A - 3, PLATE - 2, C - 3, B + 3, PLATE + 2, C + 2, PALETTE.trim);
  g.box(A - 3, PLATE - 2, D_WALL - 2, B + 3, PLATE + 2, D_WALL + 3, PALETTE.trim);
  g.box(A - 3, PLATE - 2, C - 3, A + 2, PLATE + 2, D_WALL + 3, PALETTE.trim);
  g.box(B - 2, PLATE - 2, C - 3, B + 3, PLATE + 2, D_WALL + 3, PALETTE.trim);

  // Dentil corbel rhythm under cornices
  for (let gx = A; gx <= B; gx += 6) {
    g.box(gx, PLATE - 5, D_WALL + 1, gx + 2, PLATE - 2, D_WALL + 2, PALETTE.darkStone);
    g.box(gx, PLATE - 5, C - 2, gx + 2, PLATE - 2, C - 1, PALETTE.darkStone);
  }
  for (let gz = C; gz <= D_WALL; gz += 6) {
    g.box(A - 2, PLATE - 5, gz, A - 1, PLATE - 2, gz + 2, PALETTE.darkStone);
    g.box(B + 1, PLATE - 5, gz, B + 2, PLATE - 2, gz + 2, PALETTE.darkStone);
    g.box(A - 2, FLOOR2_Y - 5, gz, A - 1, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone);
    g.box(B + 1, FLOOR2_Y - 5, gz, B + 2, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone);
  }

  // 4. Stepped Piers & Buttresses on All 4 Facades (solid grounded down to gy = 0)
  for (const px of [28, 76, 132, 180]) {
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
      stone: PALETTE.stoneAlt,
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
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
  }

  for (const bz of [28, 62, 96, 130, 164, 196]) {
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
      stone: PALETTE.stoneAlt,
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
      stone: PALETTE.stoneAlt,
      trim: PALETTE.trim,
    });
  }

  // 5. Front Facade: Grand 2-Story Arched Portico, Gilded Lyre Pediment & Troupe Banners
  // Story 1 triple arched theater entrance portals
  for (const ax of [52, 104, 156]) {
    const r = ax === 104 ? 16 : 11;
    const springY = ax === 104 ? 42 : 40;
    for (let dx = -r; dx <= r; dx++) {
      const archH = springY - FLOOR1_Y + Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)));
      g.clearBox(ax + dx, FLOOR1_Y + 1, D_WALL - 5, ax + dx, FLOOR1_Y + archH, D_WALL + 2);
    }
    archRing(frontStamp, {
      center: ax,
      spring: springY,
      radius: r,
      thickness: 3,
      depth: 2,
      stone: PALETTE.trim,
      joint: PALETTE.joint,
      key: PALETTE.gold,
    });
  }

  // Story 2 Front Triple Arched Gallery Windows (3 panes) + spandrel panels
  for (const wx of [52, 104, 156]) {
    frontStamp(wx - 9, FLOOR2_Y + 2, 1, wx + 9, FLOOR2_Y + 6, 2, PALETTE.trim);
    frontStamp(wx - 7, FLOOR2_Y + 3, 2, wx + 7, FLOOR2_Y + 5, 2, PALETTE.crimson);
    buildTheaterArchedWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 9,
      halfW: wx === 104 ? 9 : 7,
      straightH: 20,
      archR: wx === 104 ? 9 : 7,
      paneRecords,
      tint: 0xb6daec,
    });
  }

  // Grand Front Triangular Pediment with 3D Gilded Bardic Lyre Relief (竖琴浮雕山花)
  const pedBaseY = PLATE + 2;
  const pedW = 54;
  const pedH = 34;
  for (let dy = 0; dy <= pedH; dy++) {
    const span = Math.max(0, Math.floor(pedW * (1 - dy / pedH)));
    const gy = pedBaseY + dy;
    g.box(MID_X - span, gy, D_WALL - 4, MID_X + span, gy, D_WALL, PALETTE.stone);
    g.box(MID_X - span - 2, gy, D_WALL - 1, MID_X - span, gy, D_WALL + 3, PALETTE.trim);
    g.box(MID_X + span, gy, D_WALL - 1, MID_X + span + 2, gy, D_WALL + 3, PALETTE.trim);
    if (span > 6 && dy > 2 && dy < pedH - 5) {
      g.box(MID_X - span + 4, gy, D_WALL + 1, MID_X + span - 4, gy, D_WALL + 1, PALETTE.crimson);
    }
  }
  // 3D Gilded Lyre / Harp Emblem in Front Pediment Tympanum
  // Base soundbox + twin curved lyre horns + top crossbar + vertical strings
  g.box(MID_X - 7, pedBaseY + 4, D_WALL + 2, MID_X + 7, pedBaseY + 8, D_WALL + 3, PALETTE.gold, 'metal');
  g.box(MID_X - 11, pedBaseY + 21, D_WALL + 2, MID_X + 11, pedBaseY + 23, D_WALL + 3, PALETTE.gold, 'metal');
  for (let dy = 0; dy <= 14; dy++) {
    const curve = Math.round(Math.sin((dy / 14) * Math.PI) * 3);
    g.box(MID_X - 7 - curve, pedBaseY + 8 + dy, D_WALL + 2, MID_X - 6 - curve, pedBaseY + 8 + dy, D_WALL + 3, PALETTE.gold, 'metal');
    g.box(MID_X + 6 + curve, pedBaseY + 8 + dy, D_WALL + 2, MID_X + 7 + curve, pedBaseY + 8 + dy, D_WALL + 3, PALETTE.gold, 'metal');
  }
  for (const sx of [-4, -2, 0, 2, 4]) {
    g.box(MID_X + sx, pedBaseY + 9, D_WALL + 2, MID_X + sx, pedBaseY + 20, D_WALL + 2, PALETTE.trim);
  }
  // Pediment apex gilded lyre crown finial
  g.box(MID_X - 1, pedBaseY + pedH + 1, D_WALL, MID_X + 1, pedBaseY + pedH + 9, D_WALL + 2, PALETTE.gold, 'metal');
  g.box(MID_X - 4, pedBaseY + pedH + 4, D_WALL + 1, MID_X + 4, pedBaseY + pedH + 5, D_WALL + 1, PALETTE.gold, 'metal');

  // Front Troupe Performance Banners (6 banners on front portico & cornice)
  for (const [bx, by, tint] of [
    [28, PLATE - 14, 0x992632],
    [76, PLATE - 14, 0xd4a640],
    [132, PLATE - 14, 0xd4a640],
    [180, PLATE - 14, 0x992632],
    [40, FLOOR2_Y - 12, 0x26587a],
    [168, FLOOR2_Y - 12, 0x26587a],
  ]) {
    const bz = D_WALL + 5;
    g.box(bx, by + 12, D_WALL, bx, by + 13, bz, PALETTE.iron, 'metal');
    g.box(bx, by + 13, bz + 1, bx, by + 13, bz + 1, PALETTE.gold, 'metal');
    bannerRecords.push({
      x: bx,
      y: by,
      z: bz,
      w: +(10 * VS).toFixed(4),
      h: +(24 * VS).toFixed(4),
      tint,
    });
  }

  // 6. Left & Right Facades: Double-Tier Classical Arcades (20 glassPanes total!)
  for (const wz of [45, 79, 113, 147, 181]) {
    // Molded crimson & stone spandrel panels between Story 1 and Story 2
    leftStamp(wz - 8, FLOOR2_Y + 2, 1, wz + 8, FLOOR2_Y + 6, 2, PALETTE.trim);
    leftStamp(wz - 6, FLOOR2_Y + 3, 2, wz + 6, FLOOR2_Y + 5, 2, PALETTE.crimson);
    rightStamp(wz - 8, FLOOR2_Y + 2, 1, wz + 8, FLOOR2_Y + 6, 2, PALETTE.trim);
    rightStamp(wz - 6, FLOOR2_Y + 3, 2, wz + 6, FLOOR2_Y + 5, 2, PALETTE.crimson);

    // Story 1 recessed arched windows
    buildTheaterArchedWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR1_Y + 10,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
      tint: 0xb2d8ec,
    });
    buildTheaterArchedWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR1_Y + 10,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
      tint: 0xb2d8ec,
    });

    // Story 2 recessed arched gallery box windows
    buildTheaterArchedWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR2_Y + 9,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
      tint: 0xb2d8ec,
    });
    buildTheaterArchedWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR2_Y + 9,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
      tint: 0xb2d8ec,
    });
  }

  // Side wall warm theater sconce lamps & 4 side banners (total 10 clothParts)
  for (const lz of [62, 130]) {
    for (const [xFace, dir] of [[A, -1], [B, 1]]) {
      const lx = xFace + dir * 3;
      g.box(Math.min(xFace, lx), FLOOR2_Y - 12, lz - 1, Math.max(xFace, lx), FLOOR2_Y - 11, lz + 1, PALETTE.iron, 'metal');
      g.box(lx - 1, FLOOR2_Y - 16, lz - 1, lx + 1, FLOOR2_Y - 13, lz + 1, PALETTE.lamp, 'emissive_lamp');
      g.box(xFace, PLATE - 2, lz, xFace + dir * 5, PLATE - 1, lz, PALETTE.iron, 'metal');
      bannerRecords.push({
        x: xFace + dir * 5,
        y: PLATE - 14,
        z: lz,
        w: +(9 * VS).toFixed(4),
        h: +(22 * VS).toFixed(4),
        tint: 0x992632,
      });
    }
  }

  // 7. Rear Facade & Towering Acoustic Stage House + Double-Eaved Blue-Copper Stage Canopy
  // Rear Story 1 backstage actor entry arch + 2 dressing room windows (2 panes)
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
  for (const wx of [52, 156]) {
    buildTheaterArchedWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR1_Y + 10,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
      tint: 0xb2d8ec,
    });
  }
  // Rear Story 2 musician loft & dressing room arched windows (3 panes)
  for (const wx of [52, 104, 156]) {
    rearStamp(wx - 8, FLOOR2_Y + 2, 1, wx + 8, FLOOR2_Y + 6, 2, PALETTE.trim);
    rearStamp(wx - 6, FLOOR2_Y + 3, 2, wx + 6, FLOOR2_Y + 5, 2, PALETTE.copperDark);
    buildTheaterArchedWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR2_Y + 9,
      halfW: 7,
      straightH: 20,
      archR: 7,
      paneRecords,
      tint: 0xb2d8ec,
    });
  }

  // Upper Stage House Tower (gz = C..66, gy = PLATE..150) with acoustic clerestory windows (3 panes)
  const stageTopY = 148;
  g.box(A + 2, PLATE + 2, C, B - 2, stageTopY, C + 4, PALETTE.stone);
  g.box(A + 2, PLATE + 2, 62, B - 2, stageTopY, 66, PALETTE.stone);
  g.box(A + 2, PLATE + 2, C, A + 6, stageTopY, 66, PALETTE.stone);
  g.box(B - 6, PLATE + 2, C, B - 2, stageTopY, 66, PALETTE.stone);
  g.clearBox(A + 7, PLATE + 2, C + 5, B - 7, stageTopY - 1, 61);

  for (const wx of [52, 104, 156]) {
    buildTheaterArchedWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: PLATE + 8,
      halfW: 6,
      straightH: 10,
      archR: 6,
      paneRecords,
      tint: 0xb8dcf0,
    });
  }

  // Lower Eave Skirt of Double-Eaved Blue-Copper Stage Canopy (at PLATE+2..PLATE+12)
  for (let dy = 0; dy <= 10; dy++) {
    const inset = Math.round(dy * 0.7);
    const col = dy % 4 === 0 ? PALETTE.copperDark : PALETTE.copper;
    g.box(A - 6 + inset, PLATE + 2 + dy, C - 6 + inset, B + 6 - inset, PLATE + 2 + dy, 74 - inset, col, 'metal');
    if (dy > 1) {
      g.clearBox(A + 3, PLATE + 2 + dy, C + 1, B - 3, PLATE + 2 + dy, 65);
    }
  }
  // Upper Hipped Blue-Copper Stage Crown Roof (gy = stageTopY..192)
  const crownH = 38;
  for (let dy = 0; dy <= crownH; dy++) {
    const t = dy / crownH;
    const rx = Math.max(12, Math.round(88 * (1 - t * 0.75)));
    const rz = Math.max(2, Math.round(28 * (1 - t * 0.92)));
    const gy = stageTopY + dy;
    const col = dy >= crownH - 1 ? PALETTE.gold : (dy % 5 === 0 ? PALETTE.copperDark : PALETTE.copper);
    g.box(MID_X - rx, gy, 45 - rz, MID_X + rx, gy, 45 + rz, col, 'metal');
    if (rx > 16 && rz > 4 && dy < crownH - 2) {
      g.clearBox(MID_X - rx + 3, gy, 45 - rz + 3, MID_X + rx - 3, gy, 45 + rz - 3);
    }
  }
  // Gilded ridge finials along stage roof crest
  for (const fx of [MID_X - 24, MID_X, MID_X + 24]) {
    g.box(fx - 1, stageTopY + crownH + 1, 45, fx + 1, stageTopY + crownH + 8, 45, PALETTE.gold, 'metal');
  }

  // 8. Semi-Open Perimeter Copper Gallery Canopy Roof (wrapping Left, Front, Right boxes, leaving bowl open!)
  const galW = 22;
  for (let dy = 0; dy <= 14; dy++) {
    const gy = PLATE + 2 + dy;
    const col = dy % 4 === 0 ? PALETTE.copperDark : PALETTE.copper;
    // Left gallery roof strip sloping inward
    g.box(A - 4 + dy, gy, 68, A + galW, gy, D_WALL + 2, col, 'metal');
    // Right gallery roof strip sloping inward
    g.box(B - galW, gy, 68, B + 4 - dy, gy, D_WALL + 2, col, 'metal');
    // Front gallery roof strip behind pediment
    g.box(A + galW, gy, D_WALL - galW, B - galW, gy, D_WALL - 2 - Math.floor(dy * 0.5), col, 'metal');
  }
  // Clear open-air sky bowl above the amphitheater center
  g.clearBox(A + galW + 2, PLATE + 2, 74, B - galW - 2, PLATE + 24, D_WALL - galW - 2);

  // 9. True 2-Story Walkable Semi-Open Interior: Stage, Tiered Horseshoe Seating & 2F Box Gallery
  // Story 1 Elevated Acoustic Main Stage (solid grounded down to gy = 0)
  g.box(A + 4, 0, C + 4, B - 4, STAGE_Y - 1, STAGE_Z_END, PALETTE.foundation);
  g.box(A + 4, STAGE_Y, C + 4, B - 4, STAGE_Y, STAGE_Z_END, PALETTE.woodOak);
  // Curved stage apron steps descending to orchestra floor
  g.box(MID_X - 22, FLOOR1_Y + 1, STAGE_Z_END + 1, MID_X + 22, FLOOR1_Y + 4, STAGE_Z_END + 3, PALETTE.trim);
  g.box(MID_X - 26, FLOOR1_Y + 1, STAGE_Z_END + 4, MID_X + 26, FLOOR1_Y + 2, STAGE_Z_END + 6, PALETTE.trim);
  // Warm stage footlights (emissive_lamp)
  for (const fx of [56, 80, 104, 128, 152]) {
    g.box(fx - 1, STAGE_Y + 1, STAGE_Z_END - 1, fx + 1, STAGE_Y + 2, STAGE_Z_END, PALETTE.lamp, 'emissive_lamp');
  }

  // Acoustic Timber-and-Stone Scaenae Frons Backdrop Wall (gz = 56..60, separating stage & backstage)
  g.box(A + 4, STAGE_Y + 1, 56, B - 4, FLOOR2_Y - 1, 60, PALETTE.woodDark);
  // Acoustic vertical oak sounding ribs & central arched performer entrance
  for (let rx = A + 10; rx <= B - 10; rx += 8) {
    if (Math.abs(rx - MID_X) > 12) {
      g.box(rx, STAGE_Y + 2, 61, rx + 2, FLOOR2_Y - 2, 62, PALETTE.woodOak);
    }
  }
  for (let dx = -10; dx <= 10; dx++) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, STAGE_Y + 1, 54, MID_X + dx, STAGE_Y + archH, 63);
  }
  g.box(MID_X - 11, STAGE_Y + 1, 61, MID_X - 10, STAGE_Y + 24, 62, PALETTE.gold, 'metal');
  g.box(MID_X + 10, STAGE_Y + 1, 61, MID_X + 11, STAGE_Y + 24, 62, PALETTE.gold, 'metal');

  // Story 1 Semi-Circular Tiered Horseshoe Stone-and-Oak Auditorium Seating (grounded to gy = 0!)
  const bowlCx = MID_X;
  const bowlCz = 92;
  for (let gx = A + 6; gx <= B - 6; gx++) {
    for (let gz = STAGE_Z_END + 10; gz <= D_WALL - 24; gz++) {
      // Keep central radial aisle open for easy player movement
      if (Math.abs(gx - MID_X) <= 7) continue;
      const dx = gx - bowlCx;
      const dz = gz - bowlCz;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist >= 28 && dist <= 72) {
        const tier = Math.floor((dist - 28) / 9); // 5 stepped tiers (0..4)
        const seatY = FLOOR1_Y + 2 + tier * 4;
        g.box(gx, 0, gz, gx, seatY - 1, gz, PALETTE.foundation);
        const isBenchTop = ((Math.floor(dist) - 28) % 9) < 4;
        g.box(gx, seatY, gz, gx, seatY, gz, isBenchTop ? PALETTE.woodOak : PALETTE.trim);
      }
    }
  }

  // Story 1 Front Ticket Foyer counters (side alcoves, keeping center entry wide open)
  g.box(34, FLOOR1_Y + 1, D_WALL - 18, 56, FLOOR1_Y + 8, D_WALL - 12, PALETTE.woodOak);
  g.box(152, FLOOR1_Y + 1, D_WALL - 18, 174, FLOOR1_Y + 8, D_WALL - 12, PALETTE.woodOak);

  // Story 2 Horseshoe Viewing Box Gallery & Backstage Musician Control Loft
  // Left, Right & Front continuous walkable 2F gallery decks
  g.box(A + 3, FLOOR2_Y - 1, 60, A + galW, FLOOR2_Y, D_WALL - 3, PALETTE.woodOak);
  g.box(B - galW, FLOOR2_Y - 1, 60, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.woodOak);
  g.box(A + 3, FLOOR2_Y - 1, D_WALL - galW, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.woodOak);
  // Backstage 2F Musician & Lighting Control Loft deck
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, 60, PALETTE.woodOak);

  // Carved oak balustrades & crimson velvet rails overlooking the open amphitheater bowl
  g.box(A + galW - 1, FLOOR2_Y + 1, 70, A + galW, FLOOR2_Y + 9, D_WALL - galW, PALETTE.woodDark);
  g.box(A + galW - 1, FLOOR2_Y + 10, 70, A + galW, FLOOR2_Y + 10, D_WALL - galW, PALETTE.crimson);
  g.box(B - galW, FLOOR2_Y + 1, 70, B - galW + 1, FLOOR2_Y + 9, D_WALL - galW, PALETTE.woodDark);
  g.box(B - galW, FLOOR2_Y + 10, 70, B - galW + 1, FLOOR2_Y + 10, D_WALL - galW, PALETTE.crimson);
  g.box(A + galW, FLOOR2_Y + 1, D_WALL - galW, B - galW, FLOOR2_Y + 9, D_WALL - galW + 1, PALETTE.woodDark);
  g.box(A + galW, FLOOR2_Y + 10, D_WALL - galW, B - galW, FLOOR2_Y + 10, D_WALL - galW + 1, PALETTE.crimson);

  // Classical gallery columns supporting the 2F box ring & canopy
  for (const cz of [76, 108, 140, 174]) {
    g.box(A + galW - 2, FLOOR1_Y + 1, cz - 1, A + galW, PLATE - 2, cz + 1, PALETTE.trim);
    g.box(B - galW, FLOOR1_Y + 1, cz - 1, B - galW + 2, PLATE - 2, cz + 1, PALETTE.trim);
  }
  for (const cx of [68, 104, 140]) {
    g.box(cx - 1, FLOOR1_Y + 1, D_WALL - galW, cx + 1, PLATE - 2, D_WALL - galW + 2, PALETTE.trim);
  }

  // Twin Interior Stone Staircases connecting Story 1 Foyer to Story 2 Horseshoe Box Gallery
  for (let step = 0; step < 27; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = D_WALL - 14 - step * 2;
    if (sz >= 132 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 14, sy, sz + 1, PALETTE.trim);
      g.box(B - 14, FLOOR1_Y + 1, sz, B - 6, sy, sz + 1, PALETTE.trim);
    }
  }
  // Open stairwell access cutouts through 2F deck
  g.clearBox(A + 6, FLOOR2_Y - 1, 130, A + 15, FLOOR2_Y + 1, 158);
  g.clearBox(B - 15, FLOOR2_Y - 1, 130, B - 6, FLOOR2_Y + 1, 158);

  // Interior warm sconces along 2F horseshoe box promenade & backstage loft
  for (const cz of [88, 128, 168]) {
    g.box(A + 6, FLOOR2_Y + 26, cz - 1, A + 8, FLOOR2_Y + 29, cz + 1, PALETTE.lamp, 'emissive_lamp');
    g.box(B - 8, FLOOR2_Y + 26, cz - 1, B - 6, FLOOR2_Y + 29, cz + 1, PALETTE.lamp, 'emissive_lamp');
  }
  g.box(MID_X - 2, FLOOR2_Y + 28, 42, MID_X + 2, FLOOR2_Y + 31, 46, PALETTE.lamp, 'emissive_lamp');

  // Align glass panes & banners to exact occupied mesh center
  const { cx: occX, cz: occZ } = measureOccupiedCenter(rawG);
  const toLocal = (gx, gy, gz) => [
    +((gx * SCALE - occX) * VS).toFixed(4),
    +((gy * SCALE - GRADE_S) * VS).toFixed(4),
    +((gz * SCALE - occZ) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [+(p.w * SCALE).toFixed(4), +(p.h * SCALE).toFixed(4)],
        rotation: [0, p.rotY || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : bannerRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [+(b.w * SCALE).toFixed(4), +(b.h * SCALE).toFixed(4)],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.06,
        phase: idx * 0.55,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE_S,
    plate: sc(PLATE),
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE_S,
    gradeMeters: +(GRADE_S * VS).toFixed(5),
    skirtStyle: 'amphitheater_outer_plinth_and_stage_dais',
    semiOpenAuditorium: true,
  });

  const handle = finish(id, rawG, ctx, {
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
