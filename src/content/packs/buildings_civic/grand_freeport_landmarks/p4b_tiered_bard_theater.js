/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4b_tiered_bard_theater.js
 * Phase 4 Wave P4A13 - c9_fpt_tiered_bard_theater (阶梯吟游剧场, 真实两层半露天剧场精修重制).
 *
 * Independent V3 Mastercraft Classical Freeport Tiered Bard Theater at 1/16m lattice (`groundOffsetY === 0`):
 * - Grounded classical masonry plinth (`y = 0..12`) with 6 even-aligned front colonnade steps
 *   (`rise=2, run=4`), flanking plaza welcome lantern pedestals, stepped facade piers, belt courses,
 *   dentil cornices, triple-arched entrance portico, grand triangular pediment with 3D gilded
 *   bardic lyre relief, and 10 troupe performance banners (`clothParts`).
 * - Walkable 3-level interior connected by continuous even-aligned staircases (`rise=2, run=4`,
 *   26.6 deg slope, guaranteed connected at both LOD0 and LOD1):
 *   1) 1F Ticket Foyer & Semi-Circular Tiered Auditorium (`FLOOR1_Y = 12`) <-> Elevated Acoustic
 *      Main Stage & Backstage (`STAGE_Y = 18`) via 3 broad curved stage apron steps (`w = 48`).
 *   2) 1F Ticket Foyer (`FLOOR1_Y = 12`) <-> 2F Horseshoe Viewing Box Gallery & Backstage Musician
 *      Control Loft (`FLOOR2_Y = 60`) via twin grand straight stone-and-oak staircases (`24` steps,
 *      `w = 14`, `>= 50` voxels clear headroom).
 * - Towering rear acoustic stage house with clerestory windows, double-eaved blue-copper stage
 *   crown roof with gilded finials, semi-open perimeter copper gallery roof framing the open-air
 *   amphitheater bowl, crimson velvet box railings, and 31 recessed arched windows (`glassPanes`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_fpt_tiered_bard_theater';
export const entryId = id;

const VS = 1 / 16; // 0.0625m
const W = 208;
const H = 204;
const D = 228;

const A = 20;
const B = 188;
const C = 24;
const D_WALL = 200;
const MID_X = 104;
const MID_Z = 112;

// Even-aligned vertical levels (groundOffsetY === 0, minY === 0)
const GRADE = 12;
const FLOOR1_Y = 12;
const STAGE_Y = 18;   // +6 voxels = 3 even-aligned steps (rise=2, run=4)
const FLOOR2_Y = 60;  // +48 voxels = 24 even-aligned steps (rise=2, run=4)
const PLATE = 116;    // 56 voxels 2F clear wall height
const STAGE_Z_END = 72;

const MAT_METAL = 'metallic_forged';
const MAT_LAMP = 'emissive_lamp';

// Semantic material mapping: docs/architecture_research/semantic_material_table.json
// stone_ashlar_freeport -> foundation/stone/stoneAlt/trim/darkStone/joint,
// timber_stage_oak -> woodOak/woodDark, textile_velvet_crimson -> crimson,
// metal_forged_iron -> iron, metal_patinated_copper -> copper/copperDark,
// metal_gilded_lyre -> gold
const PALETTE = Object.freeze({
  foundation: 0x595753,
  stone: 0xc5bca9,
  stoneAlt: 0xb4aa97,
  trim: 0xe2d9c6,
  darkStone: 0x736c63,
  joint: 0x8a8275,
  woodOak: 0x865934,
  woodDark: 0x52351e,
  crimson: 0x8b2630,
  iron: 0x2d3136,
  copper: 0x3f8480,
  copperDark: 0x2c605e,
  gold: 0xd4a640,
  lamp: 0xffd27a,
  bannerRed: 0x992632,
  bannerBlue: 0x26587a,
});

function attachPaintShaders(g, isLod0) {
  if (!isLod0) return g;
  const paintMap = new Map([
    [PALETTE.foundation, paint('ashlar', PALETTE.foundation)], // stone_ashlar_foundation
    [PALETTE.stone, paint('ashlar', PALETTE.stone)], // stone_ashlar_freeport
    [PALETTE.stoneAlt, paint('ashlar', PALETTE.stoneAlt)], // stone_ashlar_alt
    [PALETTE.trim, paint('plaster', PALETTE.trim)], // stone_trim_classical
    [PALETTE.darkStone, paint('ashlar', PALETTE.darkStone)], // stone_ashlar_dark
    [PALETTE.joint, paint('ashlar', PALETTE.joint)], // stone_mortar_joint
    [PALETTE.woodOak, paint('timber', PALETTE.woodOak)], // timber_stage_oak
    [PALETTE.woodDark, paint('endgrain', PALETTE.woodDark)], // timber_dark_beam
    [PALETTE.crimson, paint('silk', PALETTE.crimson)], // textile_velvet_crimson
    [PALETTE.iron, paint('metal', PALETTE.iron)], // metal_forged_iron
    [PALETTE.copper, paint('tile', PALETTE.copper)], // roof_patinated_copper
    [PALETTE.copperDark, paint('tile', PALETTE.copperDark)], // roof_patinated_copper_shade
    [PALETTE.gold, paint('metal', PALETTE.gold)], // metal_gilded_lyre
  ]);
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat) => {
    const resolved = typeof col === 'number' && paintMap.has(col) ? paintMap.get(col) : col;
    return origBox(x0, y0, z0, x1, y1, z1, resolved, mat);
  };
  g.set = (x, y, z, col, mat) => {
    const resolved = typeof col === 'number' && paintMap.has(col) ? paintMap.get(col)(x, y, z) : col;
    return origSet(x, y, z, resolved, mat);
  };
  return g;
}

const r3 = (v) => Number(v.toFixed(3));
const r4 = (v) => Number(v.toFixed(4));

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - FLOOR1_Y) * VS),
    r3((PLATE - FLOOR2_Y) * VS),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'front_center_portico_arch',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(32 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: MID_X - 16, x1: MID_X + 16, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 36, z0: D_WALL - 5, z1: D_WALL + 2 }),
    }),
    Object.freeze({
      id: 'rear_backstage_actor_arch',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(20 * VS),
      clearHeightMeters: r3(30 * VS),
      boundsVoxels: Object.freeze({ x0: MID_X - 10, x1: MID_X + 10, y0: STAGE_Y + 1, y1: STAGE_Y + 30, z0: C - 2, z1: C + 5 }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ticket_foyer_and_tiered_auditorium',
      name: '一层售票前厅与半露天阶梯观众席',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      ceilingYMeters: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: A + 5, x1: B - 5, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 2, z0: STAGE_Z_END + 2, z1: D_WALL - 5 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'acoustic_main_stage_and_backstage',
      name: '一层声学主舞台与后台演员化妆间',
      floor: 1,
      floorYMeters: r3(STAGE_Y * VS),
      ceilingYMeters: r3((FLOOR2_Y - 2) * VS),
      boundsVoxels: Object.freeze({ x0: A + 5, x1: B - 5, y0: STAGE_Y + 1, y1: FLOOR2_Y - 2, z0: C + 5, z1: STAGE_Z_END }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_horseshoe_box_gallery_and_musician_loft',
      name: '二层马蹄形观演包厢环廊与后台乐师控制阁',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      ceilingYMeters: r3(PLATE * VS),
      boundsVoxels: Object.freeze({ x0: A + 5, x1: B - 5, y0: FLOOR2_Y + 1, y1: PLATE - 2, z0: C + 5, z1: D_WALL - 5 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stage_apron_steps',
      fromFloor: 1,
      toFloor: 1,
      riseVoxels: 2,
      runVoxels: 4,
      widthVoxels: 48,
      boundsVoxels: Object.freeze({ x0: MID_X - 24, x1: MID_X + 24, y0: FLOOR1_Y, y1: STAGE_Y, z0: STAGE_Z_END + 1, z1: STAGE_Z_END + 12 }),
    }),
    Object.freeze({
      id: 'twin_foyer_gallery_stairs',
      fromFloor: 1,
      toFloor: 2,
      riseVoxels: 2,
      runVoxels: 4,
      widthVoxels: 14,
      boundsVoxels: Object.freeze({ x0: A + 6, x1: A + 19, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 81, z1: 176 }),
    }),
  ]),
});

function computeOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  const strideY = X * Z;
  let minX = X, maxX = -1, minY = Y, maxY = -1, minZ = Z, maxZ = -1;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (maxX < 0) return { minX: 0, maxX: 0, minY: 0, maxY: 0, minZ: 0, maxZ: 0, cx: 0, cz: 0 };
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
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

  for (let dy = 0; dy <= totalH; dy += 1) {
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

  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, PALETTE.trim);
  stamp(centerU - halfW - 1, y0 - 3, 0, centerU - halfW + 1, y0 - 2, 2, PALETTE.darkStone);
  stamp(centerU + halfW - 1, y0 - 3, 0, centerU + halfW + 1, y0 - 2, 2, PALETTE.darkStone);
  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, PALETTE.trim);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, PALETTE.trim);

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

  const midY = y0 + Math.floor(straightH * 0.55);
  stamp(centerU, y0, -1, centerU, y0 + straightH + archR - 2, -1, PALETTE.woodDark);
  stamp(centerU - halfW + 1, midY, -1, centerU + halfW - 1, midY, -1, PALETTE.woodDark);

  if (paneRecords) {
    const paneY = y0 + (straightH + archR * 0.5) * 0.5;
    const paneP = plane - outDir * 1.5;
    const yaw = isSide ? Math.PI * 0.5 : 0;
    paneRecords.push({
      gx: isSide ? paneP : centerU,
      gy: paneY,
      gz: isSide ? centerU : paneP,
      w: r4((halfW * 2 - 1) * VS),
      h: r4((straightH + archR * 0.65) * VS),
      rot: [0, yaw, 0],
      tint: tint || 0xb4d9eb,
    });
  }
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };

  const g = attachPaintShaders(grid(W, H, D, VS), (ctx.lodLevel ?? lod) === 0);
  const paneRecords = [];
  const bannerRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Solid Grounded Masonry Foundation & 6 Even-Aligned Front Colonnade Steps (y = 0..12)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, PALETTE.foundation);
  g.box(A - 3, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 4, D_WALL + 3, PALETTE.darkStone);

  // 6 even-aligned broad front steps (rise=2, run=4, z = D_WALL+1 .. D_WALL+24)
  for (let s = 0; s < 6; s += 1) {
    const syTop = (s + 1) * 2;
    const z1 = D_WALL + 24 - s * 4;
    const z0 = z1 - 3;
    g.box(A + 16, 0, z0, B - 16, syTop - 1, z1, PALETTE.foundation);
    g.box(A + 16, syTop, z0, B - 16, syTop, z1, PALETTE.trim);
  }
  // Flanking Welcome Lantern Pedestals on Front Plaza (grounded to y = 0)
  for (const lx of [30, 74, 134, 178]) {
    g.box(lx - 3, 0, D_WALL + 6, lx + 3, FLOOR1_Y + 6, D_WALL + 12, PALETTE.foundation);
    g.box(lx - 2, FLOOR1_Y + 7, D_WALL + 7, lx + 2, FLOOR1_Y + 16, D_WALL + 11, PALETTE.trim);
    g.box(lx - 1, FLOOR1_Y + 17, D_WALL + 8, lx + 1, FLOOR1_Y + 23, D_WALL + 10, PALETTE.iron, MAT_METAL);
    g.box(lx - 2, FLOOR1_Y + 24, D_WALL + 7, lx + 2, FLOOR1_Y + 28, D_WALL + 11, PALETTE.lamp, MAT_LAMP);
    g.box(lx - 3, FLOOR1_Y + 29, D_WALL + 6, lx + 3, FLOOR1_Y + 30, D_WALL + 12, PALETTE.gold, MAT_METAL);
  }

  // 2. Perimeter 2-Story Classical Theater Enclosure Walls
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 4, PALETTE.stone);
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.stone);
  g.box(A, FLOOR1_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.stone);
  g.box(B - 4, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.stone);

  // Carve interior completely open & lay dressed stone 1F orchestra/foyer floor
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim);

  // 3. Projecting Belt Courses, Upper Cornices & Dentil Corbels on All 4 Facades
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);
  g.box(A - 2, FLOOR2_Y - 2, C - 2, A + 1, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);
  g.box(B - 1, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim);

  g.box(A - 3, PLATE - 2, C - 3, B + 3, PLATE + 2, C + 2, PALETTE.trim);
  g.box(A - 3, PLATE - 2, D_WALL - 2, B + 3, PLATE + 2, D_WALL + 3, PALETTE.trim);
  g.box(A - 3, PLATE - 2, C - 3, A + 2, PLATE + 2, D_WALL + 3, PALETTE.trim);
  g.box(B - 2, PLATE - 2, C - 3, B + 3, PLATE + 2, D_WALL + 3, PALETTE.trim);

  for (let gx = A; gx <= B; gx += 8) {
    g.box(gx, PLATE - 5, D_WALL + 1, gx + 2, PLATE - 2, D_WALL + 2, PALETTE.darkStone);
    g.box(gx, PLATE - 5, C - 2, gx + 2, PLATE - 2, C - 1, PALETTE.darkStone);
  }
  for (let gz = C; gz <= D_WALL; gz += 8) {
    g.box(A - 2, PLATE - 5, gz, A - 1, PLATE - 2, gz + 2, PALETTE.darkStone);
    g.box(B + 1, PLATE - 5, gz, B + 2, PLATE - 2, gz + 2, PALETTE.darkStone);
  }

  // 4. Stepped Piers & Buttresses on All 4 Facades
  for (const px of [28, 76, 132, 180]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(frontStamp, { center: px, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(rearStamp, { center: px, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(rearStamp, { center: px, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
  }
  for (const bz of [28, 62, 96, 130, 164, 196]) {
    steppedPier(leftStamp, { center: bz, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(leftStamp, { center: bz, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(rightStamp, { center: bz, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(rightStamp, { center: bz, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
  }

  // 5. Front Facade: Triple-Arched Entrance Portico, Gilded Lyre Pediment & Troupe Banners
  for (const ax of [52, 104, 156]) {
    const r = ax === 104 ? 16 : 11;
    const springY = ax === 104 ? 38 : 36;
    for (let dx = -r; dx <= r; dx += 1) {
      const archH = springY - FLOOR1_Y + Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)));
      g.clearBox(ax + dx, FLOOR1_Y + 1, D_WALL - 5, ax + dx, FLOOR1_Y + archH, D_WALL + 2);
    }
    archRing(frontStamp, {
      center: ax, spring: springY, radius: r, thickness: 3, depth: 2,
      stone: PALETTE.trim, joint: PALETTE.joint, key: PALETTE.gold,
    });
  }

  for (const wx of [52, 104, 156]) {
    frontStamp(wx - 9, FLOOR2_Y + 2, 1, wx + 9, FLOOR2_Y + 6, 2, PALETTE.trim);
    frontStamp(wx - 7, FLOOR2_Y + 3, 2, wx + 7, FLOOR2_Y + 5, 2, PALETTE.crimson);
    buildTheaterArchedWindow(g, {
      face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR2_Y + 9,
      halfW: wx === 104 ? 9 : 7, straightH: 20, archR: wx === 104 ? 9 : 7,
      paneRecords, tint: 0xb6daec,
    });
  }

  // Grand Front Triangular Pediment with 3D Gilded Bardic Lyre Relief
  const pedBaseY = PLATE + 2;
  const pedW = 54;
  const pedH = 34;
  for (let dy = 0; dy <= pedH; dy += 1) {
    const span = Math.max(0, Math.floor(pedW * (1 - dy / pedH)));
    const gy = pedBaseY + dy;
    g.box(MID_X - span, gy, D_WALL - 4, MID_X + span, gy, D_WALL, PALETTE.stone);
    g.box(MID_X - span - 2, gy, D_WALL - 1, MID_X - span, gy, D_WALL + 3, PALETTE.trim);
    g.box(MID_X + span, gy, D_WALL - 1, MID_X + span + 2, gy, D_WALL + 3, PALETTE.trim);
    if (span > 6 && dy > 2 && dy < pedH - 5) {
      g.box(MID_X - span + 4, gy, D_WALL + 1, MID_X + span - 4, gy, D_WALL + 1, PALETTE.crimson);
    }
  }
  g.box(MID_X - 7, pedBaseY + 4, D_WALL + 2, MID_X + 7, pedBaseY + 8, D_WALL + 3, PALETTE.gold, MAT_METAL);
  g.box(MID_X - 11, pedBaseY + 21, D_WALL + 2, MID_X + 11, pedBaseY + 23, D_WALL + 3, PALETTE.gold, MAT_METAL);
  for (let dy = 0; dy <= 14; dy += 1) {
    const curve = Math.round(Math.sin((dy / 14) * Math.PI) * 3);
    g.box(MID_X - 7 - curve, pedBaseY + 8 + dy, D_WALL + 2, MID_X - 6 - curve, pedBaseY + 8 + dy, D_WALL + 3, PALETTE.gold, MAT_METAL);
    g.box(MID_X + 6 + curve, pedBaseY + 8 + dy, D_WALL + 2, MID_X + 7 + curve, pedBaseY + 8 + dy, D_WALL + 3, PALETTE.gold, MAT_METAL);
  }
  for (const sx of [-4, -2, 0, 2, 4]) {
    g.box(MID_X + sx, pedBaseY + 9, D_WALL + 2, MID_X + sx, pedBaseY + 20, D_WALL + 2, PALETTE.trim);
  }
  g.box(MID_X - 1, pedBaseY + pedH + 1, D_WALL, MID_X + 1, pedBaseY + pedH + 9, D_WALL + 2, PALETTE.gold, MAT_METAL);
  g.box(MID_X - 4, pedBaseY + pedH + 4, D_WALL + 1, MID_X + 4, pedBaseY + pedH + 5, D_WALL + 1, PALETTE.gold, MAT_METAL);

  for (const [bx, by, tint] of [
    [28, PLATE - 14, PALETTE.bannerRed],
    [76, PLATE - 14, PALETTE.gold],
    [132, PLATE - 14, PALETTE.gold],
    [180, PLATE - 14, PALETTE.bannerRed],
    [40, FLOOR2_Y - 12, PALETTE.bannerBlue],
    [168, FLOOR2_Y - 12, PALETTE.bannerBlue],
  ]) {
    const bz = D_WALL + 5;
    g.box(bx, by + 12, D_WALL, bx, by + 13, bz, PALETTE.iron, MAT_METAL);
    g.box(bx, by + 13, bz + 1, bx, by + 13, bz + 1, PALETTE.gold, MAT_METAL);
    bannerRecords.push({
      gx: bx, gy: by, gz: bz,
      w: r4(10 * VS), h: r4(24 * VS), rot: [0, 0, 0], tint,
    });
  }

  // 6. Left & Right Facades: Double-Tier Classical Arcades (20 glassPanes)
  for (const wz of [45, 79, 113, 147, 181]) {
    leftStamp(wz - 8, FLOOR2_Y + 2, 1, wz + 8, FLOOR2_Y + 6, 2, PALETTE.trim);
    leftStamp(wz - 6, FLOOR2_Y + 3, 2, wz + 6, FLOOR2_Y + 5, 2, PALETTE.crimson);
    rightStamp(wz - 8, FLOOR2_Y + 2, 1, wz + 8, FLOOR2_Y + 6, 2, PALETTE.trim);
    rightStamp(wz - 6, FLOOR2_Y + 3, 2, wz + 6, FLOOR2_Y + 5, 2, PALETTE.crimson);

    buildTheaterArchedWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR1_Y + 10, halfW: 7, straightH: 18, archR: 7, paneRecords, tint: 0xb2d8ec });
    buildTheaterArchedWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR1_Y + 10, halfW: 7, straightH: 18, archR: 7, paneRecords, tint: 0xb2d8ec });
    buildTheaterArchedWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR2_Y + 9, halfW: 7, straightH: 20, archR: 7, paneRecords, tint: 0xb2d8ec });
    buildTheaterArchedWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR2_Y + 9, halfW: 7, straightH: 20, archR: 7, paneRecords, tint: 0xb2d8ec });
  }

  for (const lz of [62, 130]) {
    for (const [xFace, dir] of [[A, -1], [B, 1]]) {
      const lx = xFace + dir * 3;
      g.box(Math.min(xFace, lx), FLOOR2_Y - 12, lz - 1, Math.max(xFace, lx), FLOOR2_Y - 11, lz + 1, PALETTE.iron, MAT_METAL);
      g.box(lx - 1, FLOOR2_Y - 16, lz - 1, lx + 1, FLOOR2_Y - 13, lz + 1, PALETTE.lamp, MAT_LAMP);
      g.box(xFace, PLATE - 2, lz, xFace + dir * 5, PLATE - 1, lz, PALETTE.iron, MAT_METAL);
      bannerRecords.push({
        gx: xFace + dir * 5, gy: PLATE - 14, gz: lz,
        w: r4(9 * VS), h: r4(22 * VS), rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0], tint: PALETTE.bannerRed,
      });
    }
  }

  // 7. Rear Facade & Towering Acoustic Stage House + Double-Eaved Blue-Copper Stage Canopy
  for (let dx = -10; dx <= 10; dx += 1) {
    const archH = 22 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, STAGE_Y + 1, C - 2, MID_X + dx, STAGE_Y + archH, C + 5);
  }
  archRing(rearStamp, {
    center: MID_X, spring: STAGE_Y + 22, radius: 10, thickness: 3, depth: 2,
    stone: PALETTE.trim, joint: PALETTE.joint, key: PALETTE.gold,
  });
  for (const wx of [52, 156]) {
    buildTheaterArchedWindow(g, { face: 'rear', plane: C, centerU: wx, y0: STAGE_Y + 6, halfW: 7, straightH: 16, archR: 7, paneRecords, tint: 0xb2d8ec });
  }
  for (const wx of [52, 104, 156]) {
    rearStamp(wx - 8, FLOOR2_Y + 2, 1, wx + 8, FLOOR2_Y + 6, 2, PALETTE.trim);
    rearStamp(wx - 6, FLOOR2_Y + 3, 2, wx + 6, FLOOR2_Y + 5, 2, PALETTE.copperDark);
    buildTheaterArchedWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR2_Y + 9, halfW: 7, straightH: 20, archR: 7, paneRecords, tint: 0xb2d8ec });
  }

  // Upper Stage House Tower (z = C..66, y = PLATE..146)
  const stageTopY = 146;
  g.box(A + 2, PLATE + 2, C, B - 2, stageTopY, C + 4, PALETTE.stone);
  g.box(A + 2, PLATE + 2, 62, B - 2, stageTopY, 66, PALETTE.stone);
  g.box(A + 2, PLATE + 2, C, A + 6, stageTopY, 66, PALETTE.stone);
  g.box(B - 6, PLATE + 2, C, B - 2, stageTopY, 66, PALETTE.stone);
  g.clearBox(A + 7, PLATE + 2, C + 5, B - 7, stageTopY - 1, 61);
  for (const wx of [52, 104, 156]) {
    buildTheaterArchedWindow(g, { face: 'rear', plane: C, centerU: wx, y0: PLATE + 8, halfW: 6, straightH: 10, archR: 6, paneRecords, tint: 0xb8dcf0 });
  }

  for (let dy = 0; dy <= 10; dy += 1) {
    const inset = Math.round(dy * 0.7);
    const col = dy % 4 === 0 ? PALETTE.copperDark : PALETTE.copper;
    g.box(A - 6 + inset, PLATE + 2 + dy, C - 6 + inset, B + 6 - inset, PLATE + 2 + dy, 74 - inset, col, MAT_METAL);
    if (dy > 1) g.clearBox(A + 3, PLATE + 2 + dy, C + 1, B - 3, PLATE + 2 + dy, 65);
  }
  const crownH = 38;
  for (let dy = 0; dy <= crownH; dy += 1) {
    const t = dy / crownH;
    const rx = Math.max(12, Math.round(88 * (1 - t * 0.75)));
    const rz = Math.max(2, Math.round(28 * (1 - t * 0.92)));
    const gy = stageTopY + dy;
    const col = dy >= crownH - 1 ? PALETTE.gold : (dy % 5 === 0 ? PALETTE.copperDark : PALETTE.copper);
    g.box(MID_X - rx, gy, 45 - rz, MID_X + rx, gy, 45 + rz, col, MAT_METAL);
    if (rx > 16 && rz > 4 && dy < crownH - 2) {
      g.clearBox(MID_X - rx + 3, gy, 45 - rz + 3, MID_X + rx - 3, gy, 45 + rz - 3);
    }
  }
  for (const fx of [MID_X - 24, MID_X, MID_X + 24]) {
    g.box(fx - 1, stageTopY + crownH + 1, 45, fx + 1, stageTopY + crownH + 8, 45, PALETTE.gold, MAT_METAL);
  }

  // 8. Semi-Open Perimeter Copper Gallery Canopy Roof
  const galW = 32;
  for (let dy = 0; dy <= 14; dy += 1) {
    const gy = PLATE + 2 + dy;
    const col = dy % 4 === 0 ? PALETTE.copperDark : PALETTE.copper;
    g.box(A - 4 + dy, gy, 68, A + galW, gy, D_WALL + 2, col, MAT_METAL);
    g.box(B - galW, gy, 68, B + 4 - dy, gy, D_WALL + 2, col, MAT_METAL);
    g.box(A + galW, gy, D_WALL - galW, B - galW, gy, D_WALL - 2 - Math.floor(dy * 0.5), col, MAT_METAL);
  }
  g.clearBox(A + galW + 2, PLATE + 2, 74, B - galW - 2, PLATE + 24, D_WALL - galW - 2);

  // 9. Walkable Semi-Open Interior: Stage, Apron Steps, Tiered Horseshoe Seating & 2F Box Gallery
  g.box(A + 4, 0, C + 4, B - 4, STAGE_Y - 1, STAGE_Z_END, PALETTE.foundation);
  g.box(A + 4, STAGE_Y, C + 4, B - 4, STAGE_Y, STAGE_Z_END, PALETTE.woodOak);

  // 3 even-aligned wide stage apron steps (rise=2, run=4, w=48, z = STAGE_Z_END+1 .. STAGE_Z_END+12)
  for (let s = 0; s < 3; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2; // 14, 16, 18
    const z1 = STAGE_Z_END + 12 - s * 4;
    const z0 = z1 - 3;
    g.box(MID_X - 24, FLOOR1_Y, z0, MID_X + 24, syTop - 1, z1, PALETTE.foundation);
    g.box(MID_X - 24, syTop, z0, MID_X + 24, syTop, z1, PALETTE.trim);
  }
  for (const fx of [56, 80, 104, 128, 152]) {
    g.box(fx - 1, STAGE_Y + 1, STAGE_Z_END - 1, fx + 1, STAGE_Y + 2, STAGE_Z_END, PALETTE.lamp, MAT_LAMP);
  }

  // Acoustic Timber Scaenae Frons Backdrop Wall (z = 54..58) with wide performer arch
  g.box(A + 4, STAGE_Y + 1, 54, B - 4, FLOOR2_Y - 1, 58, PALETTE.woodDark);
  for (let rx = A + 10; rx <= B - 10; rx += 10) {
    if (Math.abs(rx - MID_X) > 14) g.box(rx, STAGE_Y + 2, 59, rx + 2, FLOOR2_Y - 2, 60, PALETTE.woodOak);
  }
  for (let dx = -12; dx <= 12; dx += 1) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(MID_X + dx, STAGE_Y + 1, 52, MID_X + dx, STAGE_Y + archH, 61);
  }
  g.box(MID_X - 13, STAGE_Y + 1, 59, MID_X - 12, STAGE_Y + 24, 60, PALETTE.gold, MAT_METAL);
  g.box(MID_X + 12, STAGE_Y + 1, 59, MID_X + 13, STAGE_Y + 24, 60, PALETTE.gold, MAT_METAL);

  // Semi-Circular Tiered Horseshoe Auditorium Seating (clear of side stairwells & center aisle!)
  const bowlCx = MID_X;
  const bowlCz = 94;
  for (let gx = A + galW + 2; gx <= B - galW - 2; gx += 1) {
    for (let gz = STAGE_Z_END + 16; gz <= D_WALL - galW - 2; gz += 1) {
      if (Math.abs(gx - MID_X) <= 8) continue;
      const dx = gx - bowlCx;
      const dz = gz - bowlCz;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist >= 24 && dist <= 58) {
        const tier = Math.floor((dist - 24) / 8);
        const seatY = FLOOR1_Y + 2 + tier * 4;
        g.box(gx, 0, gz, gx, seatY - 1, gz, PALETTE.foundation);
        const isBenchTop = ((Math.floor(dist) - 24) % 8) < 4;
        g.box(gx, seatY, gz, gx, seatY, gz, isBenchTop ? PALETTE.woodOak : PALETTE.trim);
      }
    }
  }

  // 2F Horseshoe Viewing Box Gallery & Backstage Musician Control Loft Decks
  g.box(A + 4, FLOOR2_Y - 2, 58, A + galW, FLOOR2_Y, D_WALL - 4, PALETTE.woodOak);
  g.box(B - galW, FLOOR2_Y - 2, 58, B - 4, FLOOR2_Y, D_WALL - 4, PALETTE.woodOak);
  g.box(A + 4, FLOOR2_Y - 2, D_WALL - galW, B - 4, FLOOR2_Y, D_WALL - 4, PALETTE.woodOak);
  g.box(A + 4, FLOOR2_Y - 2, C + 4, B - 4, FLOOR2_Y, 58, PALETTE.woodOak);

  // Carved oak balustrades & crimson velvet rails overlooking open amphitheater bowl
  g.box(A + galW - 1, FLOOR2_Y + 1, 70, A + galW, FLOOR2_Y + 9, D_WALL - galW, PALETTE.woodDark);
  g.box(A + galW - 1, FLOOR2_Y + 10, 70, A + galW, FLOOR2_Y + 10, D_WALL - galW, PALETTE.crimson);
  g.box(B - galW, FLOOR2_Y + 1, 70, B - galW + 1, FLOOR2_Y + 9, D_WALL - galW, PALETTE.woodDark);
  g.box(B - galW, FLOOR2_Y + 10, 70, B - galW + 1, FLOOR2_Y + 10, D_WALL - galW, PALETTE.crimson);
  g.box(A + galW, FLOOR2_Y + 1, D_WALL - galW, B - galW, FLOOR2_Y + 9, D_WALL - galW + 1, PALETTE.woodDark);
  g.box(A + galW, FLOOR2_Y + 10, D_WALL - galW, B - galW, FLOOR2_Y + 10, D_WALL - galW + 1, PALETTE.crimson);

  // Classical gallery columns supporting 2F box ring & canopy
  for (const cz of [76, 108, 140, 168]) {
    g.box(A + galW - 2, FLOOR1_Y + 1, cz - 1, A + galW, PLATE - 2, cz + 1, PALETTE.trim);
    g.box(B - galW, FLOOR1_Y + 1, cz - 1, B - galW + 2, PLATE - 2, cz + 1, PALETTE.trim);
  }
  for (const cx of [68, 104, 140]) {
    g.box(cx - 1, FLOOR1_Y + 1, D_WALL - galW, cx + 1, PLATE - 2, D_WALL - galW + 2, PALETTE.trim);
  }

  // 10. TWIN GRAND STRAIGHT STONE-AND-OAK STAIRCASES (1F Foyer -> 2F Box Gallery & Loft)
  //     24 even-aligned steps (rise=2, run=4, w=14, 26.6 deg): z = 176 -> 81, y = 14 -> 60
  //     Left stair: x = A+6..A+19 (26..39), Right stair: x = B-19..B-6 (169..182)
  g.clearBox(A + 6, FLOOR2_Y - 3, 81, A + 19, PLATE - 2, 176);
  g.clearBox(B - 19, FLOOR2_Y - 3, 81, B - 6, PLATE - 2, 176);

  for (let s = 0; s < 24; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2; // 14..60
    const z1 = 176 - s * 4;
    const z0 = z1 - 3;
    // Left grand stair (solid grounded stone carriage + oak tread)
    g.box(A + 6, FLOOR1_Y, z0, A + 19, syTop - 1, z1, PALETTE.darkStone);
    g.box(A + 6, syTop, z0, A + 19, syTop, z1, PALETTE.trim);
    g.clearBox(A + 6, syTop + 1, z0, A + 19, PLATE - 2, z1);
    // Right grand stair
    g.box(B - 19, FLOOR1_Y, z0, B - 6, syTop - 1, z1, PALETTE.darkStone);
    g.box(B - 19, syTop, z0, B - 6, syTop, z1, PALETTE.trim);
    g.clearBox(B - 19, syTop + 1, z0, B - 6, PLATE - 2, z1);
  }

  // Ensure spacious unobstructed 1F foyer bottom approach (z = 177..194) & 2F top landings (z = 60..80)
  g.clearBox(A + 6, FLOOR1_Y + 1, 177, A + 30, FLOOR2_Y - 3, D_WALL - 5);
  g.clearBox(B - 30, FLOOR1_Y + 1, 177, B - 6, FLOOR2_Y - 3, D_WALL - 5);
  g.clearBox(A + 6, FLOOR2_Y + 1, 60, A + galW - 2, PLATE - 2, 80);
  g.clearBox(B - galW + 2, FLOOR2_Y + 1, 60, B - 6, PLATE - 2, 80);

  // Protective timber stairwell balustrades on 2F (strictly OUTSIDE stairwells at x = A+20 and B-20)
  g.box(A + 20, FLOOR2_Y + 1, 82, A + 21, FLOOR2_Y + 11, 176, PALETTE.woodDark);
  g.box(A + 20, FLOOR2_Y + 12, 82, A + 21, FLOOR2_Y + 12, 176, PALETTE.crimson);
  g.box(B - 21, FLOOR2_Y + 1, 82, B - 20, FLOOR2_Y + 11, 176, PALETTE.woodDark);
  g.box(B - 21, FLOOR2_Y + 12, 82, B - 20, FLOOR2_Y + 12, 176, PALETTE.crimson);

  // Anchored interior wall sconces on 2F horseshoe box walls & backstage loft
  for (const cz of [88, 128, 168]) {
    g.box(A + 5, FLOOR2_Y + 26, cz - 1, A + 7, FLOOR2_Y + 29, cz + 1, PALETTE.lamp, MAT_LAMP);
    g.box(B - 7, FLOOR2_Y + 26, cz - 1, B - 5, FLOOR2_Y + 29, cz + 1, PALETTE.lamp, MAT_LAMP);
  }
  g.box(MID_X - 2, FLOOR2_Y + 26, C + 5, MID_X + 2, FLOOR2_Y + 29, C + 7, PALETTE.lamp, MAT_LAMP);

  // Final central portal clearance, ground prune & exact bounds alignment
  g.clearBox(MID_X - 16, FLOOR1_Y + 1, D_WALL - 5, MID_X + 16, FLOOR1_Y + 36, D_WALL + 2);
  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBounds(g);

  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx - occ.cx) * VS),
      r4((gy - occ.minY) * VS),
      r4((gz - occ.cz) * VS),
    ]);

  const glassPanes = Object.freeze(
    paneRecords.map((p) =>
      Object.freeze({
        position: toLocal(p.gx, p.gy, p.gz),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([p.w, p.h]),
        tint: p.tint,
      }),
    ),
  );

  const clothParts = Object.freeze(
    bannerRecords.map((b, idx) =>
      Object.freeze({
        position: toLocal(b.gx, b.gy, b.gz),
        rotation: Object.freeze([...b.rot]),
        size: Object.freeze([b.w, b.h]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.06,
        phase: r3(idx * 0.55),
      }),
    ),
  );

  return finish(entryId, g, finishOpts, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });
}

export default Object.freeze({
  id,
  entryId,
  facadePlan,
  interiorMeta,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,10.125,13],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,-3.034],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[0,0,-2.602],"yaw":0,"sizeM":[3.27,4.25,0.99],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-3.034],"yaw":0,"sizeM":[3.27,4.25,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.05,0]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.602,"hx":4.5875,"hz":2.798,"floorY":0,"ceiling":3.87},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.1203,"z":2.818,"hx":2.4673,"hz":2.582,"floorY":0,"ceiling":3.87},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.4873,"z":2.818,"hx":2.1003,"hz":2.582,"floorY":0,"ceiling":3.87},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.602,"hx":4.5875,"hz":2.798,"floorY":4.05,"ceiling":3.87},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.818,"hx":4.5875,"hz":2.582,"floorY":4.05,"ceiling":3.87}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.1203,0,-0.9232],[-2.1203,0,1.2688]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-0.6399,0,2.818],[1.2271,0,2.818]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.05,-0.9232],[0,4.05,1.2688]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.602]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.1203,0,2.818]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.4873,0,2.818]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.05,-2.602]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.05,2.818]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.05,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-3.034,"hx":4.5875,"hz":2.366,"floorY":0,"ceiling":3.87},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.4873,"z":2.386,"hx":2.1003,"hz":3.014,"floorY":0,"ceiling":3.87},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.1203,"z":2.386,"hx":2.4673,"hz":3.014,"floorY":0,"ceiling":3.87},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-3.034,"hx":4.5875,"hz":2.366,"floorY":4.05,"ceiling":3.87},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.386,"hx":4.5875,"hz":3.014,"floorY":4.05,"ceiling":3.87}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.4873,0,-1.6144],[-2.4873,0,0.5776]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.2271,0,2.386],[0.6399,0,2.386]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.05,-1.6144],[0,4.05,0.5776]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-3.034]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.4873,0,2.386]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.1203,0,2.386]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.05,-3.034]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.05,2.386]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":7.2188},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":6.3188},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":7.2188},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.0181,"y":0.9,"z":-0.0763},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0181,"y":0.9,"z":-0.7763},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0181,"y":0.9,"z":-0.0763},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1878,"y":0,"z":-0.4644},"yaw":3.1416},"contactLocal":{"position":{"x":1.1878,"y":0,"z":-1.1644},"yaw":3.1416},"exitLocal":{"position":{"x":1.1878,"y":0,"z":-0.4644},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,6.3188]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.0181,0.9,-0.7763]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1878,0,-1.1644],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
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
