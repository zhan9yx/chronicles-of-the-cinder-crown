/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la23_homeb_gnome_brass_pipe_organ_house.js
 * Session 4 LA23 Seat 3 Dedicated Mastercraft Architecture Module:
 * `c7_homeb_gnome_brass_pipe_organ_house` (Gnome Brass Pipe-Organ House / 侏儒黄铜管风琴音乐屋)
 *
 * Two-story stone, half-timber, and verdigris-copper barrel-vaulted music house crowned by
 * staggered gilded brass pipe-organ arrays on the south facade, east acoustic resonance box,
 * rear resonance gallery, and roof crest cupola. Features a deep grounded stone plinth,
 * stepped stone buttress piers, copper-hooded arched stained-glass windows and south harmonic
 * rose window (`glassPanes`), burgundy-and-gold music banners and interior acoustic drapes
 * (`clothParts`), exposed west copper wind-ducts, a true hollow-flue hearth chimney, a walkable
 * first-floor organ console and bellows chamber, and a solid staircase ascending to the
 * second-floor tuning loft.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero baked water voxels, zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, plaster, timber, tile, brass, forged_metal via 1-voxel paint()
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_gnome_brass_pipe_organ_house';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded stone plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 26; // West outer wall plane
const PLAN_B = 166; // East outer wall plane (140 voxels = 8.75m)
const PLAN_C = 22; // North outer wall plane
const PLAN_D = 132; // South outer wall plane (110 voxels = 6.875m)
const CX = Math.floor((PLAN_A + PLAN_B) / 2); // 96
const CZ = Math.floor((PLAN_C + PLAN_D) / 2); // 77

const F1_FLOOR = GRADE; // 16 -> y = 0.0m
const F2_FLOOR = 64; // 64 -> y = 3.0m (story 1 height = 3.0m)
const PLATE = 110; // 110 -> y = 5.875m (story 2 height = 2.875m)
const RIDGE_Y = 148; // Curved copper barrel vault crest

const STORY1_M = +((F2_FLOOR - F1_FLOOR) * VS).toFixed(4); // 3.0m
const STORY2_M = +((PLATE - F2_FLOOR) * VS).toFixed(4); // 2.875m

const DOOR_HALF = 12; // 24 voxels = 1.5m clear entry width
const DOOR_H = 38; // 38 voxels = 2.375m clear entry height

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '侏儒黄铜管风琴音乐屋',
  nameEn: 'Gnome Brass Pipe-Organ House',
  buildingRole: 'gnome_music_atelier',
  tier: 2,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: 16,
  origin: Object.freeze([14, 12]),
  span: Object.freeze([170, 198, 138]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, 1]),
  rooms: Object.freeze([
    'organ_recital_hall',
    'bellows_pumping_chamber',
    'hearth_warmup_nook',
    'acoustic_tuning_loft',
    'harmonic_score_archive',
  ]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A) * VS).toFixed(4),
    +((PLAN_D - PLAN_C) * VS).toFixed(4),
  ]),
});

function ashlarBand(baseA, baseB, blockW = 10, courseH = 6) {
  return (x, y, z) => {
    const cy = Math.floor(y / courseH);
    const shift = (cy & 1) * Math.floor(blockW * 0.5);
    const cx = Math.floor((x + z + shift) / blockW);
    return ((cx + cy) & 1) === 0 ? baseA : baseB;
  };
}

function plasterBand(baseA, baseB, band = 12) {
  return (x, y, z) => (((Math.floor(x / band) + Math.floor(y / band) + Math.floor(z / band)) & 1) === 0 ? baseA : baseB);
}

function plankBand(baseA, baseB, w = 6) {
  return (x, y, z) => (((Math.floor(x / w) + (Math.floor(z / 16) & 1)) & 1) === 0 ? baseA : baseB);
}

function copperVaultBand(baseA, baseB, seamC, seamStep = 10) {
  return (x, y, z) => {
    if (((z - PLAN_C) % seamStep) === 0) return seamC;
    return (((Math.floor(x / 6) + Math.floor(z / seamStep)) & 1) === 0 ? baseA : baseB);
  };
}

function clearWall(g, face, plane, u0, v0, d0, u1, v1, d1) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
  const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
  g.clear(
    Math.min(p0[0], p1[0]),
    Math.min(p0[1], p1[1]),
    Math.min(p0[2], p1[2]),
    Math.max(p0[0], p1[0]),
    Math.max(p0[1], p1[1]),
    Math.max(p0[2], p1[2]),
  );
}

function buildBrassPipe(g, cx, cz, y0, y1, radius, brassHi, brassMid, brassDark, iron, coarse) {
  const r = Math.max(1, radius);
  const r2 = r * r;
  const footH = Math.min(6, Math.floor((y1 - y0) * 0.18));
  for (let dy = 0; dy < footH; dy++) {
    const fr = Math.max(1, Math.round(1 + (r - 1) * (dy / Math.max(1, footH - 1))));
    g.box(cx - fr, y0 + dy, cz - fr, cx + fr, y0 + dy, cz + fr, brassDark, MAT_METAL);
  }
  const mouthY = y0 + footH;
  g.box(cx - r, mouthY, cz - r, cx + r, mouthY + 1, cz + r, brassHi, MAT_METAL);
  if (!coarse && r >= 2) {
    g.box(cx - r + 1, mouthY + 2, cz + r, cx + r - 1, mouthY + 4, cz + r, iron, MAT_METAL);
  }
  const stepY = coarse ? 4 : 2;
  for (let y = mouthY + 2; y <= y1 - 2; y += stepY) {
    const yt = Math.min(y1 - 2, y + stepY - 1);
    const col = ((y >> 3) & 1) === 0 ? brassHi : brassMid;
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (dx * dx + dz * dz <= r2 + (r <= 2 ? 1 : 0)) {
          g.box(cx + dx, y, cz + dz, cx + dx, yt, cz + dz, col, MAT_METAL);
        }
      }
    }
  }
  g.box(cx - r - 1, y1 - 1, cz - r - 1, cx + r + 1, y1, cz + r + 1, brassHi, MAT_METAL);
  if (!coarse) {
    g.box(cx - r, y1, cz - r, cx + r, y1, cz + r, iron, MAT_METAL);
  }
}

function carveArchedWindow(g, face, plane, center, sillY, halfW, rectH, archR, frameC, sillC, shutterC, brassC, ironC, copperC, coarse) {
  const stamp = wallFrame(g, face, plane);
  // Carve deep opening through 4-voxel masonry wall
  clearWall(g, face, plane, center - halfW, sillY, -3, center + halfW, sillY + rectH, 2);
  for (let dy = 0; dy <= archR; dy++) {
    const span = Math.round(Math.sqrt(Math.max(0, archR * archR - dy * dy)));
    if (span >= 1) {
      clearWall(g, face, plane, center - span, sillY + rectH + dy, -3, center + span, sillY + rectH + dy, 2);
    }
  }
  // Projecting carved stone sill, acoustic planter box & twin corbels
  stamp(center - halfW - 3, sillY - 2, -1, center + halfW + 3, sillY - 1, 4, sillC);
  stamp(center - halfW - 2, sillY - 5, 0, center - halfW, sillY - 3, 3, sillC);
  stamp(center + halfW, sillY - 5, 0, center + halfW + 2, sillY - 3, 3, sillC);

  // Side jambs & arched hood mold
  stamp(center - halfW - 2, sillY, -1, center - halfW - 1, sillY + rectH, 3, frameC);
  stamp(center + halfW + 1, sillY, -1, center + halfW + 2, sillY + rectH, 3, frameC);
  archRing(stamp, {
    center,
    spring: sillY + rectH,
    radius: archR + 1,
    thickness: 2,
    depth: 3,
    stone: sillC,
    joint: frameC,
    key: brassC,
  });

  // Projecting copper-clad window weather hood above the arch
  const hoodY = sillY + rectH + archR + 3;
  stamp(center - halfW - 4, hoodY, 1, center + halfW + 4, hoodY + 1, 4, copperC);
  stamp(center - halfW - 3, hoodY + 2, 1, center + halfW + 3, hoodY + 2, 3, brassC, MAT_METAL);

  // Brass central mullion & transom bar
  stamp(center, sillY, -1, center, sillY + rectH + archR - 1, 0, brassC, MAT_METAL);
  stamp(center - halfW, sillY + Math.floor(rectH * 0.55), -1, center + halfW, sillY + Math.floor(rectH * 0.55), 0, brassC, MAT_METAL);

  // Articulated acoustic shutters flanking the window (protruding 2..3 voxels)
  if (!coarse) {
    const shW = Math.max(4, Math.floor(halfW * 0.72));
    stamp(center - halfW - 2 - shW, sillY, 1, center - halfW - 3, sillY + rectH - 1, 3, shutterC);
    stamp(center + halfW + 3, sillY, 1, center + halfW + 2 + shW, sillY + rectH - 1, 3, shutterC);
    stamp(center - halfW - 2 - shW, sillY + 4, 3, center - halfW - 3, sillY + 4, 3, ironC, MAT_METAL);
    stamp(center - halfW - 2 - shW, sillY + rectH - 5, 3, center - halfW - 3, sillY + rectH - 5, 3, ironC, MAT_METAL);
    stamp(center + halfW + 3, sillY + 4, 3, center + halfW + 2 + shW, sillY + 4, 3, ironC, MAT_METAL);
    stamp(center + halfW + 3, sillY + rectH - 5, 3, center + halfW + 2 + shW, sillY + rectH - 5, 3, ironC, MAT_METAL);
  }
}

const MAT_HEX_LA23 = new Map([
  [0x525561, 'ashlar'], // stoneFound
  [0x808594, 'ashlar'], // stoneQuoin
  [0x4e6152, 'foliage'], // mossPlinth
  [0xe8dfd0, 'plaster'], // plaster
  [0x593c28, 'timber'], // timber
  [0x422b1c, 'timber'], // timberDark
  [0xb59876, 'timber'], // floorWood
  [0x91764a, 'timber'], // threshold
  [0x5e3b47, 'timber'], // shutterC
  [0x78384a, 'fabric'], // burgundy
  [0xf2df9e, 'fabric'], // creamGold
  [0xf0c456, 'brass'], // brassHi
  [0xc99f4c, 'brass'], // brassMid
  [0xc28346, 'brass'], // brassDark
  [0x2e313b, 'forged_metal'], // iron
  [0x3b3530, 'metal'], // pin-ring stud
  [0x406961, 'tile'], // copperRoof
  [0x457369, 'tile'], // copperRoof base
  [0x405469, 'tile'], // copperSlate
  [0xffcf59, 'emissive_rune'], // lampGlow
  [0xf4efe1, 'glaze'], // ivoryKey
  [0x69422b, 'fabric'], // leatherBellows
  [0x67c7d4, 'glass'],
  [0x8ccad9, 'glass'],
  [0x8ea4a8, 'glass'],
  [0x9cd8e3, 'glass'],
  [0x8b3a2e, 'tile'],
]);

function resolveMatLa23(mat, color, matFnMap) {
  if (mat === 'emissive_lamp') return 'emissive_rune';
  if (mat) return mat;
  if (typeof color === 'function') return matFnMap.get(color) || 'ashlar';
  return MAT_HEX_LA23.get(color) || 'ashlar';
}

function buildPipeOrganHouse(g, ctx = {}) {
  const coarse = (ctx.lodLevel || 0) >= 1;
  const matFnMap = new WeakMap();
  const tagMat = (val, key) => {
    if (typeof val === 'function') matFnMap.set(val, key);
    return val;
  };
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, color, mat) =>
    _origBox(x0, y0, z0, x1, y1, z1, color, resolveMatLa23(mat, color, matFnMap));

  // Palette anchored directly to homelandVillagesBSpecs.js (c7_homeb_gnome_brass_pipe_organ_house)
  const stoneFound = coarse ? 0x525561 : tagMat(paint('ashlar', 0x525561), 'ashlar');
  const stoneQuoin = coarse ? 0x808594 : tagMat(paint('ashlar', 0x808594), 'ashlar');
  const mossPlinth = 0x4e6152;
  const plaster = coarse ? 0xe8dfd0 : tagMat(paint('plaster', 0xe8dfd0), 'plaster');
  const timber = 0x593c28;
  const timberDark = 0x422b1c;
  const floorWood = coarse ? 0xb59876 : tagMat(paint('timber', 0xb59876), 'timber');
  const threshold = 0x91764a;
  const shutterC = 0x5e3b47;
  const burgundy = 0x78384a;
  const creamGold = 0xf2df9e;
  const brassHi = 0xf0c456;
  const brassMid = 0xc99f4c;
  const brassDark = 0xc28346;
  const iron = 0x2e313b;
  const copperRoof = coarse ? 0x406961 : tagMat(paint('tile', 0x457369), 'tile');
  const copperSlate = 0x405469;
  const lampGlow = 0xffcf59;
  const ivoryKey = 0xf4efe1;
  const leatherBellows = 0x69422b;

  // =========================================================================
  // 1. DEEP GROUNDED STONE PLINTH & FRONT ENTRY STEPS (y = 0 .. F1_FLOOR)
  // =========================================================================
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, F1_FLOOR - 5, PLAN_D + 6, stoneFound);
  g.box(PLAN_A - 4, F1_FLOOR - 4, PLAN_C - 4, PLAN_B + 4, F1_FLOOR, PLAN_D + 4, stoneFound);
  g.box(PLAN_A - 5, F1_FLOOR - 1, PLAN_C - 5, PLAN_B + 5, F1_FLOOR, PLAN_D + 5, stoneQuoin);
  if (!coarse) {
    for (let x = PLAN_A - 4; x <= PLAN_B + 4; x += 14) {
      g.box(x, F1_FLOOR - 6, PLAN_D + 5, x + 5, F1_FLOOR - 4, PLAN_D + 6, mossPlinth);
      g.box(x + 4, F1_FLOOR - 6, PLAN_C - 6, x + 8, F1_FLOOR - 4, PLAN_C - 5, mossPlinth);
    }
  }

  // Front south stone entry landing and ceremonial porch stair
  g.box(CX - 22, 0, PLAN_D + 1, CX + 22, F1_FLOOR - 1, PLAN_D + 14, stoneFound);
  g.box(CX - 20, F1_FLOOR - 1, PLAN_D + 1, CX + 20, F1_FLOOR, PLAN_D + 10, threshold);
  g.box(CX - 18, F1_FLOOR - 4, PLAN_D + 11, CX + 18, F1_FLOOR - 3, PLAN_D + 14, stoneQuoin);
  g.box(CX - 18, F1_FLOOR - 7, PLAN_D + 15, CX + 18, F1_FLOOR - 6, PLAN_D + 18, stoneQuoin);
  g.box(CX - 18, 0, PLAN_D + 15, CX + 18, F1_FLOOR - 8, PLAN_D + 18, stoneFound);
  for (const sx of [CX - 21, CX + 19]) {
    g.box(sx, F1_FLOOR, PLAN_D + 4, sx + 2, F1_FLOOR + 12, PLAN_D + 14, stoneQuoin);
    g.box(sx, F1_FLOOR + 13, PLAN_D + 11, sx + 2, F1_FLOOR + 16, PLAN_D + 13, brassHi, MAT_METAL);
  }

  // =========================================================================
  // 2. TWO-STORY MASONRY + HALF-TIMBER SHELL & INTERIOR DECKS
  // =========================================================================
  g.box(PLAN_A, F1_FLOOR + 1, PLAN_C, PLAN_B, F1_FLOOR + 15, PLAN_D, stoneFound);
  // Projecting stone dado water-table cap all around at F1_FLOOR + 14..15
  g.box(PLAN_A - 2, F1_FLOOR + 14, PLAN_C - 2, PLAN_B + 2, F1_FLOOR + 15, PLAN_D + 2, stoneQuoin);
  g.box(PLAN_A, F1_FLOOR + 16, PLAN_C, PLAN_B, PLATE, PLAN_D, plaster);

  g.clear(PLAN_A + 4, F1_FLOOR + 1, PLAN_C + 4, PLAN_B - 4, F2_FLOOR - 3, PLAN_D - 4);
  g.box(PLAN_A + 4, F1_FLOOR, PLAN_C + 4, PLAN_B - 4, F1_FLOOR, PLAN_D - 4, floorWood);

  g.box(PLAN_A + 4, F2_FLOOR - 2, PLAN_C + 4, PLAN_B - 4, F2_FLOOR, PLAN_D - 4, floorWood);
  g.clear(PLAN_A + 4, F2_FLOOR + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Deeply projecting jetty timber belt, brass trim & corbel brackets between 1F and 2F
  g.box(PLAN_A - 3, F2_FLOOR - 3, PLAN_C - 3, PLAN_B + 3, F2_FLOOR, PLAN_D + 3, timber);
  g.box(PLAN_A - 4, F2_FLOOR - 1, PLAN_C - 4, PLAN_B + 4, F2_FLOOR, PLAN_D + 4, brassMid, MAT_METAL);
  // Deeply projecting eave cornice & acoustic fascia at PLATE
  g.box(PLAN_A - 4, PLATE - 3, PLAN_C - 4, PLAN_B + 4, PLATE + 1, PLAN_D + 4, timberDark);
  g.box(PLAN_A - 4, PLATE - 1, PLAN_C - 4, PLAN_B + 4, PLATE, PLAN_D + 4, brassMid, MAT_METAL);

  // Carved corbel brackets under jetty (F2_FLOOR) and eaves (PLATE) on all 4 facades
  for (let x = PLAN_A + 10; x <= PLAN_B - 10; x += 14) {
    g.box(x, F2_FLOOR - 7, PLAN_C - 3, x + 2, F2_FLOOR - 4, PLAN_C - 1, timberDark);
    g.box(x, F2_FLOOR - 7, PLAN_D + 1, x + 2, F2_FLOOR - 4, PLAN_D + 3, timberDark);
    g.box(x, PLATE - 7, PLAN_C - 3, x + 2, PLATE - 4, PLAN_C - 1, timberDark);
    g.box(x, PLATE - 7, PLAN_D + 1, x + 2, PLATE - 4, PLAN_D + 3, timberDark);
  }
  for (let z = PLAN_C + 10; z <= PLAN_D - 10; z += 14) {
    g.box(PLAN_A - 3, F2_FLOOR - 7, z, PLAN_A - 1, F2_FLOOR - 4, z + 2, timberDark);
    g.box(PLAN_B + 1, F2_FLOOR - 7, z, PLAN_B + 3, F2_FLOOR - 4, z + 2, timberDark);
    g.box(PLAN_A - 3, PLATE - 7, z, PLAN_A - 1, PLATE - 4, z + 2, timberDark);
    g.box(PLAN_B + 1, PLATE - 7, z, PLAN_B + 3, PLATE - 4, z + 2, timberDark);
  }

  // Corner rusticated stone quoins (protruding 2 voxels proud on all 4 corners, 1F + 2F)
  for (const qx of [PLAN_A - 2, PLAN_B - 4]) {
    for (const qz of [PLAN_C - 2, PLAN_D - 4]) {
      for (let y = F1_FLOOR + 1; y <= PLATE - 4; y += 6) {
        const longX = ((y / 6) & 1) === 0;
        const x0 = qx === PLAN_A - 2 ? PLAN_A - 2 : (longX ? PLAN_B - 6 : PLAN_B - 4);
        const x1 = qx === PLAN_A - 2 ? (longX ? PLAN_A + 6 : PLAN_A + 4) : PLAN_B + 2;
        const z0 = qz === PLAN_C - 2 ? PLAN_C - 2 : (longX ? PLAN_D - 4 : PLAN_D - 6);
        const z1 = qz === PLAN_C - 2 ? (longX ? PLAN_C + 4 : PLAN_C + 6) : PLAN_D + 2;
        g.box(x0, y, z0, x1, y + 4, z1, stoneQuoin);
      }
    }
  }

  // Proud half-timber vertical pilasters (2 voxels deep) & mid-rails on all 4 facades
  for (let x = PLAN_A + 16; x <= PLAN_B - 16; x += 22) {
    g.box(x, F1_FLOOR + 15, PLAN_D, x + 2, PLATE, PLAN_D + 2, timber);
    g.box(x, F1_FLOOR + 15, PLAN_C - 2, x + 2, PLATE, PLAN_C, timber);
  }
  for (let z = PLAN_C + 14; z <= PLAN_D - 14; z += 20) {
    g.box(PLAN_A - 2, F1_FLOOR + 15, z, PLAN_A, PLATE, z + 2, timber);
    g.box(PLAN_B, F1_FLOOR + 15, z, PLAN_B + 2, PLATE, z + 2, timber);
  }
  // 1F & 2F proud horizontal timber acoustic rails (2 voxels deep)
  for (const ry of [F1_FLOOR + 34, F2_FLOOR + 18, F2_FLOOR + 34]) {
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_B + 2, ry + 2, PLAN_C, timber);
    g.box(PLAN_A - 2, ry, PLAN_D, PLAN_B + 2, ry + 2, PLAN_D + 2, timber);
    g.box(PLAN_A - 2, ry, PLAN_C - 2, PLAN_A, ry + 2, PLAN_D + 2, timber);
    g.box(PLAN_B, ry, PLAN_C - 2, PLAN_B + 2, ry + 2, PLAN_D + 2, timber);
  }

  // Stepped stone buttress piers along West, East, and Rear 1F walls for deep architectural rhythm
  for (const bz of [PLAN_C + 10, PLAN_D - 14]) {
    g.box(PLAN_A - 4, 0, bz, PLAN_A - 1, F1_FLOOR + 36, bz + 4, stoneQuoin);
    g.box(PLAN_A - 5, F1_FLOOR + 36, bz - 1, PLAN_A - 1, F1_FLOOR + 38, bz + 5, brassMid, MAT_METAL);
    g.box(PLAN_B + 1, 0, bz, PLAN_B + 4, F1_FLOOR + 36, bz + 4, stoneQuoin);
    g.box(PLAN_B + 1, F1_FLOOR + 36, bz - 1, PLAN_B + 5, F1_FLOOR + 38, bz + 5, brassMid, MAT_METAL);
  }
  for (const bx of [PLAN_A + 44, CX + 20]) {
    g.box(bx, 0, PLAN_C - 4, bx + 4, F1_FLOOR + 38, PLAN_C - 1, stoneQuoin);
    g.box(bx - 1, F1_FLOOR + 38, PLAN_C - 5, bx + 5, F1_FLOOR + 40, PLAN_C - 1, brassMid, MAT_METAL);
  }

  // =========================================================================
  // 3. CURVED VERDIGRIS COPPER BARREL-VAULTED ROOF & ARCHED GABLES
  // =========================================================================
  const halfSpanX = (PLAN_B - PLAN_A) / 2 + 6;
  const vaultH = RIDGE_Y - PLATE;
  const zRoof0 = PLAN_C - 7;
  const zRoof1 = PLAN_D + 7;
  const stepX = coarse ? 2 : 1;

  for (let x = PLAN_A - 6; x <= PLAN_B + 6; x += stepX) {
    const nx = (x - CX) / halfSpanX;
    const t = Math.max(0, 1 - nx * nx);
    const ry = PLATE + Math.round(vaultH * Math.pow(t, 0.62));
    const xEnd = Math.min(PLAN_B + 6, x + stepX - 1);
    g.box(x, ry - 2, zRoof0, xEnd, ry + 1, zRoof1, copperRoof);
    if (x >= PLAN_A + 4 && x <= PLAN_B - 4) {
      g.box(x, ry - 4, PLAN_C + 4, xEnd, ry - 3, PLAN_D - 4, timberDark);
    }
    if (x >= PLAN_A && x <= PLAN_B && ry > PLATE + 2) {
      g.box(x, PLATE + 1, PLAN_C, xEnd, ry - 2, PLAN_C + 3, plaster);
      g.box(x, PLATE + 1, PLAN_D - 3, xEnd, ry - 2, PLAN_D, plaster);
    }
    g.box(x, ry - 1, zRoof0 - 1, xEnd, ry + 2, zRoof0, brassMid, MAT_METAL);
    g.box(x, ry - 1, zRoof1, xEnd, ry + 2, zRoof1 + 1, brassMid, MAT_METAL);
  }
  for (let x = PLAN_A + 5; x <= PLAN_B - 5; x += 2) {
    const nx = (x - CX) / halfSpanX;
    const t = Math.max(0, 1 - nx * nx);
    const ry = PLATE + Math.round(vaultH * Math.pow(t, 0.62));
    if (ry - 5 > PLATE) {
      g.clear(x, PLATE, PLAN_C + 4, Math.min(PLAN_B - 5, x + 1), ry - 5, PLAN_D - 4);
    }
  }
  g.box(CX - 3, RIDGE_Y, zRoof0 - 1, CX + 3, RIDGE_Y + 4, zRoof1 + 1, brassHi, MAT_METAL);
  g.box(PLAN_A - 7, PLATE - 2, zRoof0, PLAN_A - 5, PLATE + 1, zRoof1, copperSlate);
  g.box(PLAN_B + 5, PLATE - 2, zRoof0, PLAN_B + 7, PLATE + 1, zRoof1, copperSlate);

  // =========================================================================
  // 4. FRONT (SOUTH) ARCHED ENTRANCE, ROSE WINDOW & TWIN ORGAN PIPE TOWERS
  // =========================================================================
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  clearWall(g, 'front', PLAN_D, CX - DOOR_HALF, F1_FLOOR + 1, -4, CX + DOOR_HALF, F1_FLOOR + DOOR_H - 10, 3);
  for (let dy = 0; dy <= DOOR_HALF; dy++) {
    const span = Math.round(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dy * dy)));
    if (span >= 1) {
      clearWall(g, 'front', PLAN_D, CX - span, F1_FLOOR + DOOR_H - 10 + dy, -4, CX + span, F1_FLOOR + DOOR_H - 10 + dy, 3);
    }
  }
  steppedPier(frontStamp, {
    center: CX,
    base: F1_FLOOR,
    spring: F1_FLOOR + DOOR_H - 10,
    half: DOOR_HALF + 2,
    stone: stoneQuoin,
    trim: brassMid,
  });
  archRing(frontStamp, {
    center: CX,
    spring: F1_FLOOR + DOOR_H - 10,
    radius: DOOR_HALF + 1,
    thickness: 3,
    depth: 3,
    stone: stoneQuoin,
    joint: timberDark,
    key: brassHi,
  });

  // Projecting copper-roofed entry porch canopy over main door
  g.box(CX - 18, F1_FLOOR + DOOR_H + 2, PLAN_D + 1, CX + 18, F1_FLOOR + DOOR_H + 5, PLAN_D + 12, timberDark);
  g.box(CX - 20, F1_FLOOR + DOOR_H + 6, PLAN_D + 1, CX + 20, F1_FLOOR + DOOR_H + 8, PLAN_D + 13, copperRoof);
  g.box(CX - 19, F1_FLOOR + DOOR_H + 8, PLAN_D + 12, CX + 19, F1_FLOOR + DOOR_H + 9, PLAN_D + 13, brassHi, MAT_METAL);
  for (const px of [CX - 17, CX + 15]) {
    g.box(px, F1_FLOOR + 1, PLAN_D + 9, px + 2, F1_FLOOR + DOOR_H + 2, PLAN_D + 11, timber);
    g.box(px - 1, F1_FLOOR + 10, PLAN_D + 8, px + 3, F1_FLOOR + 12, PLAN_D + 12, brassMid, MAT_METAL);
  }
  for (const lx of [CX - 16, CX + 16]) {
    g.box(lx - 1, F1_FLOOR + 26, PLAN_D + 12, lx + 1, F1_FLOOR + 28, PLAN_D + 15, iron, MAT_METAL);
    g.box(lx - 1, F1_FLOOR + 21, PLAN_D + 13, lx + 1, F1_FLOOR + 25, PLAN_D + 15, lampGlow, MAT_LAMP);
    g.box(lx - 2, F1_FLOOR + 25, PLAN_D + 12, lx + 2, F1_FLOOR + 26, PLAN_D + 16, brassHi, MAT_METAL);
  }

  // Front 1F flanking arched stained-glass display windows
  carveArchedWindow(g, 'front', PLAN_D, PLAN_A + 28, F1_FLOOR + 12, 8, 16, 8, timber, stoneQuoin, shutterC, brassHi, iron, copperRoof, coarse);
  carveArchedWindow(g, 'front', PLAN_D, PLAN_B - 28, F1_FLOOR + 12, 8, 16, 8, timber, stoneQuoin, shutterC, brassHi, iron, copperRoof, coarse);

  // Front 2F / Gable Central Harmonic Rose Window (radius 15 voxels)
  const roseCY = F2_FLOOR + 34;
  const roseR = 15;
  for (let dy = -roseR; dy <= roseR; dy++) {
    const span = Math.round(Math.sqrt(Math.max(0, roseR * roseR - dy * dy)));
    g.clear(CX - span, roseCY + dy, PLAN_D - 3, CX + span, roseCY + dy, PLAN_D + 2);
  }
  for (let dy = -(roseR + 3); dy <= roseR + 3; dy++) {
    for (let dx = -(roseR + 3); dx <= roseR + 3; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 >= roseR * roseR && d2 <= (roseR + 3) * (roseR + 3)) {
        const col = d2 <= (roseR + 1) * (roseR + 1) ? brassHi : stoneQuoin;
        g.box(CX + dx, roseCY + dy, PLAN_D - 1, CX + dx, roseCY + dy, PLAN_D + 2, col, col === brassHi ? MAT_METAL : undefined);
      }
    }
  }
  g.box(CX - roseR + 1, roseCY, PLAN_D, CX + roseR - 1, roseCY, PLAN_D + 1, brassHi, MAT_METAL);
  g.box(CX, roseCY - roseR + 1, PLAN_D, CX, roseCY + roseR - 1, PLAN_D + 1, brassHi, MAT_METAL);
  g.box(CX - 3, roseCY - 3, PLAN_D, CX + 3, roseCY + 3, PLAN_D + 1, brassMid, MAT_METAL);
  if (!coarse) {
    for (let k = -10; k <= 10; k++) {
      g.box(CX + k, roseCY + k, PLAN_D, CX + k, roseCY + k, PLAN_D, brassMid, MAT_METAL);
      g.box(CX + k, roseCY - k, PLAN_D, CX + k, roseCY - k, PLAN_D, brassMid, MAT_METAL);
    }
  }

  // Front Monumental Twin Gilded Brass Pipe-Organ Towers (flanking the Rose Window)
  const frontPipeZ = PLAN_D + 5;
  for (const side of [-1, 1]) {
    const baseCX = CX + side * 40;
    g.box(baseCX - 18, F2_FLOOR + 2, PLAN_D + 1, baseCX + 18, F2_FLOOR + 7, PLAN_D + 9, timberDark);
    g.box(baseCX - 16, F2_FLOOR - 2, PLAN_D + 1, baseCX + 16, F2_FLOOR + 1, PLAN_D + 6, stoneQuoin);
    g.box(baseCX - 19, F2_FLOOR + 7, PLAN_D + 1, baseCX + 19, F2_FLOOR + 9, PLAN_D + 10, brassMid, MAT_METAL);
    const pipeOffsets = [-14, -7, 0, 7, 14];
    const pipeHeights = side === -1 ? [34, 44, 54, 48, 40] : [40, 48, 54, 44, 34];
    for (let i = 0; i < pipeOffsets.length; i++) {
      const px = baseCX + pipeOffsets[i];
      const py1 = F2_FLOOR + 10 + pipeHeights[i];
      const r = i === 2 ? 3 : 2;
      buildBrassPipe(g, px, frontPipeZ, F2_FLOOR + 10, py1, r, brassHi, brassMid, brassDark, iron, coarse);
    }
    g.box(baseCX - 17, F2_FLOOR + 34, frontPipeZ + 2, baseCX + 17, F2_FLOOR + 36, frontPipeZ + 4, iron, MAT_METAL);
    g.box(baseCX - 16, F2_FLOOR + 35, frontPipeZ + 3, baseCX + 16, F2_FLOOR + 35, frontPipeZ + 4, brassHi, MAT_METAL);
  }

  // =========================================================================
  // 5. ROOFTOP BRASS PIPE-ORGAN CREST CUPOLA (9 Cathedral-Crowned Pipes)
  // =========================================================================
  const crestZ = CZ + 8;
  g.box(CX - 26, RIDGE_Y - 6, crestZ - 11, CX + 26, RIDGE_Y + 6, crestZ + 11, timberDark);
  g.box(CX - 28, RIDGE_Y + 5, crestZ - 12, CX + 28, RIDGE_Y + 8, crestZ + 12, copperRoof);
  g.box(CX - 27, RIDGE_Y + 8, crestZ - 11, CX + 27, RIDGE_Y + 9, crestZ + 11, brassMid, MAT_METAL);
  const roofPipeX = [-22, -16, -11, -6, 0, 6, 11, 16, 22];
  const roofPipeH = [22, 28, 34, 40, 48, 40, 34, 28, 22];
  for (let i = 0; i < roofPipeX.length; i++) {
    const r = i === 4 ? 3 : 2;
    buildBrassPipe(
      g,
      CX + roofPipeX[i],
      crestZ,
      RIDGE_Y + 10,
      RIDGE_Y + 10 + roofPipeH[i],
      r,
      brassHi,
      brassMid,
      brassDark,
      iron,
      coarse,
    );
  }
  g.box(CX - 24, RIDGE_Y + 26, crestZ - 3, CX + 24, RIDGE_Y + 28, crestZ + 3, iron, MAT_METAL);

  // =========================================================================
  // 6. EAST (RIGHT) FACADE: ACOUSTIC RESONANCE BAY, PIPE FLANK & HANGING SIGN
  // =========================================================================
  carveArchedWindow(g, 'right', PLAN_B, CZ - 24, F1_FLOOR + 12, 7, 16, 7, timber, stoneQuoin, shutterC, brassHi, iron, copperRoof, coarse);
  carveArchedWindow(g, 'right', PLAN_B, CZ + 24, F1_FLOOR + 12, 7, 16, 7, timber, stoneQuoin, shutterC, brassHi, iron, copperRoof, coarse);
  carveArchedWindow(g, 'right', PLAN_B, CZ - 22, F2_FLOOR + 12, 7, 15, 7, timber, stoneQuoin, shutterC, brassHi, iron, copperRoof, coarse);
  carveArchedWindow(g, 'right', PLAN_B, CZ + 22, F2_FLOOR + 12, 7, 15, 7, timber, stoneQuoin, shutterC, brassHi, iron, copperRoof, coarse);

  g.box(PLAN_B + 1, F1_FLOOR + 4, CZ - 12, PLAN_B + 9, F2_FLOOR + 4, CZ + 12, stoneFound);
  g.box(PLAN_B + 1, F2_FLOOR + 4, CZ - 13, PLAN_B + 10, F2_FLOOR + 8, CZ + 13, timberDark);
  g.box(PLAN_B + 1, F2_FLOOR + 8, CZ - 12, PLAN_B + 10, F2_FLOOR + 10, CZ + 12, brassMid, MAT_METAL);
  const eastPipeZ = [CZ - 10, CZ - 5, CZ, CZ + 5, CZ + 10];
  const eastPipeH = [24, 32, 42, 32, 24];
  for (let i = 0; i < eastPipeZ.length; i++) {
    buildBrassPipe(
      g,
      PLAN_B + 6,
      eastPipeZ[i],
      F2_FLOOR + 11,
      F2_FLOOR + 11 + eastPipeH[i],
      2,
      brassHi,
      brassMid,
      brassDark,
      iron,
      coarse,
    );
  }
  g.box(PLAN_B + 8, F2_FLOOR + 28, CZ - 11, PLAN_B + 9, F2_FLOOR + 30, CZ + 11, iron, MAT_METAL);

  // Hanging wrought-iron bracket & gilded tuning-fork emblem on southeast corner
  g.box(PLAN_B + 1, F1_FLOOR + 36, PLAN_D - 10, PLAN_B + 14, F1_FLOOR + 37, PLAN_D - 9, iron, MAT_METAL);
  g.box(PLAN_B + 1, F1_FLOOR + 32, PLAN_D - 10, PLAN_B + 5, F1_FLOOR + 35, PLAN_D - 9, iron, MAT_METAL);
  g.box(PLAN_B + 8, F1_FLOOR + 24, PLAN_D - 10, PLAN_B + 13, F1_FLOOR + 34, PLAN_D - 9, burgundy);
  g.box(PLAN_B + 9, F1_FLOOR + 26, PLAN_D - 11, PLAN_B + 12, F1_FLOOR + 32, PLAN_D - 8, brassHi, MAT_METAL);

  // =========================================================================
  // 7. WEST (LEFT) FACADE: EXPOSED COPPER WIND-DUCT MANIFOLD & WINDOWS
  // =========================================================================
  carveArchedWindow(g, 'left', PLAN_A, CZ - 24, F1_FLOOR + 12, 7, 16, 7, timber, stoneQuoin, shutterC, brassHi, iron, copperRoof, coarse);
  carveArchedWindow(g, 'left', PLAN_A, CZ + 24, F1_FLOOR + 12, 7, 16, 7, timber, stoneQuoin, shutterC, brassHi, iron, copperRoof, coarse);
  carveArchedWindow(g, 'left', PLAN_A, CZ - 22, F2_FLOOR + 12, 7, 15, 7, timber, stoneQuoin, shutterC, brassHi, iron, copperRoof, coarse);
  carveArchedWindow(g, 'left', PLAN_A, CZ + 22, F2_FLOOR + 12, 7, 15, 7, timber, stoneQuoin, shutterC, brassHi, iron, copperRoof, coarse);

  g.box(PLAN_A - 8, 0, CZ - 10, PLAN_A - 1, F1_FLOOR + 18, CZ + 10, stoneFound);
  g.box(PLAN_A - 9, F1_FLOOR + 18, CZ - 11, PLAN_A - 1, F1_FLOOR + 21, CZ + 11, copperRoof);
  for (const dz of [-5, 5]) {
    g.box(PLAN_A - 6, F1_FLOOR + 21, CZ + dz - 2, PLAN_A - 2, PLATE - 2, CZ + dz + 2, brassDark, MAT_METAL);
    for (let y = F1_FLOOR + 28; y <= PLATE - 8; y += 14) {
      g.box(PLAN_A - 7, y, CZ + dz - 3, PLAN_A - 1, y + 2, CZ + dz + 3, iron, MAT_METAL);
    }
    g.box(PLAN_A - 6, PLATE - 6, CZ + dz - 2, PLAN_A + 1, PLATE - 2, CZ + dz + 2, brassHi, MAT_METAL);
  }
  g.box(PLAN_A - 9, F1_FLOOR + 28, CZ - 3, PLAN_A - 7, F1_FLOOR + 34, CZ + 3, brassHi, MAT_METAL);
  g.box(PLAN_A - 10, F1_FLOOR + 29, CZ - 2, PLAN_A - 9, F1_FLOOR + 33, CZ + 2, creamGold);

  // =========================================================================
  // 8. REAR (NORTH) FACADE: HEARTH CHIMNEY, BELLOWS ALCOVE & RESONANCE PIPES
  // =========================================================================
  carveArchedWindow(g, 'rear', PLAN_C, CX + 2, F1_FLOOR + 14, 8, 16, 8, timber, stoneQuoin, shutterC, brassHi, iron, copperRoof, coarse);
  carveArchedWindow(g, 'rear', PLAN_C, CX + 2, F2_FLOOR + 12, 8, 15, 8, timber, stoneQuoin, shutterC, brassHi, iron, copperRoof, coarse);
  carveArchedWindow(g, 'rear', PLAN_C, PLAN_B - 24, F2_FLOOR + 12, 7, 15, 7, timber, stoneQuoin, shutterC, brassHi, iron, copperRoof, coarse);

  // Rear 2F flanking gilded brass acoustic resonance pipe racks + gable circular louver vent
  for (const rx of [CX - 22, CX + 26]) {
    g.box(rx - 8, F2_FLOOR + 2, PLAN_C - 6, rx + 8, F2_FLOOR + 6, PLAN_C - 1, timberDark);
    g.box(rx - 9, F2_FLOOR + 6, PLAN_C - 7, rx + 9, F2_FLOOR + 8, PLAN_C - 1, brassMid, MAT_METAL);
    const rpOff = [-5, 0, 5];
    const rpH = [26, 36, 26];
    for (let i = 0; i < rpOff.length; i++) {
      buildBrassPipe(g, rx + rpOff[i], PLAN_C - 4, F2_FLOOR + 9, F2_FLOOR + 9 + rpH[i], 2, brassHi, brassMid, brassDark, iron, coarse);
    }
    g.box(rx - 8, F2_FLOOR + 24, PLAN_C - 6, rx + 8, F2_FLOOR + 26, PLAN_C - 5, iron, MAT_METAL);
  }
  // North gable circular brass acoustic rose louver & diagonal timber framing
  const rearLouverY = PLATE + 15;
  for (let dy = -9; dy <= 9; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 <= 81 && d2 >= 49) {
        g.box(CX + dx, rearLouverY + dy, PLAN_C - 3, CX + dx, rearLouverY + dy, PLAN_C, brassHi, MAT_METAL);
      } else if (d2 < 49 && (dy % 3) === 0) {
        g.box(CX + dx, rearLouverY + dy, PLAN_C - 2, CX + dx, rearLouverY + dy, PLAN_C - 1, timberDark);
      }
    }
  }
  for (let k = 0; k < 22; k++) {
    g.box(CX - 36 + k, PLATE + 2 + Math.floor(k * 0.7), PLAN_C - 2, CX - 34 + k, PLATE + 4 + Math.floor(k * 0.7), PLAN_C, timber);
    g.box(CX + 36 - k, PLATE + 2 + Math.floor(k * 0.7), PLAN_C - 2, CX + 34 - k, PLATE + 4 + Math.floor(k * 0.7), PLAN_C, timber);
  }

  // Northeast projecting Bellows Alcove (exterior housing)
  g.box(PLAN_B - 38, 0, PLAN_C - 10, PLAN_B - 10, F1_FLOOR + 34, PLAN_C - 1, stoneFound);
  g.box(PLAN_B - 39, F1_FLOOR + 34, PLAN_C - 11, PLAN_B - 9, F1_FLOOR + 38, PLAN_C, copperRoof);
  g.box(PLAN_B - 38, F1_FLOOR + 38, PLAN_C - 8, PLAN_B - 10, F1_FLOOR + 41, PLAN_C, copperRoof);
  g.box(PLAN_B - 28, F1_FLOOR + 41, PLAN_C - 6, PLAN_B - 22, PLATE - 4, PLAN_C - 2, brassMid, MAT_METAL);
  g.box(PLAN_B - 29, F2_FLOOR + 12, PLAN_C - 7, PLAN_B - 21, F2_FLOOR + 14, PLAN_C - 1, iron, MAT_METAL);

  // Northwest Stone Hearth & True Hollow-Flue Chimney Stack
  const chX0 = PLAN_A + 16;
  const chX1 = PLAN_A + 32;
  const chZ0 = PLAN_C - 10;
  const chZ1 = PLAN_C + 2;
  const chTop = RIDGE_Y + 22;
  g.box(chX0, 0, chZ0, chX1, F2_FLOOR + 6, chZ1, stoneFound);
  g.box(chX0 + 2, F2_FLOOR + 7, chZ0 + 1, chX1 - 2, chTop, chZ1 - 1, stoneQuoin);
  // True continuous hollow smoke flue (6x6 voxels) from firebox up through chimney cap
  g.clear(chX0 + 5, F1_FLOOR + 4, chZ0 + 4, chX1 - 5, chTop + 1, chZ1 - 4);
  g.clear(chX0 + 4, F1_FLOOR + 2, PLAN_C + 1, chX1 - 4, F1_FLOOR + 16, PLAN_C + 5);
  g.box(chX0 + 6, F1_FLOOR + 2, PLAN_C + 1, chX1 - 6, F1_FLOOR + 4, PLAN_C + 3, lampGlow, MAT_LAMP);
  g.box(chX0 + 1, chTop - 2, chZ0, chX1 - 1, chTop, chZ1, stoneQuoin);
  g.box(chX0 + 2, chTop + 5, chZ0 + 1, chX1 - 2, chTop + 7, chZ1 - 1, brassMid, MAT_METAL);
  for (const cxp of [chX0 + 3, chX1 - 3]) {
    for (const czp of [chZ0 + 2, chZ1 - 2]) {
      g.box(cxp, chTop + 1, czp, cxp, chTop + 4, czp, iron, MAT_METAL);
    }
  }

  // =========================================================================
  // 9. WALKABLE 1F INTERIOR: ORGAN CONSOLE, BELLOWS CHAMBER & SOLID STAIRCASE
  // =========================================================================
  const orgX0 = CX - 14;
  const orgX1 = CX + 16;
  const orgZ0 = PLAN_C + 6;
  g.box(orgX0, F1_FLOOR + 1, orgZ0, orgX1, F1_FLOOR + 34, orgZ0 + 6, timberDark);
  g.box(orgX0 + 2, F1_FLOOR + 1, orgZ0 + 7, orgX1 - 2, F1_FLOOR + 14, orgZ0 + 14, timber);
  g.box(orgX0 + 4, F1_FLOOR + 12, orgZ0 + 11, orgX1 - 4, F1_FLOOR + 13, orgZ0 + 14, ivoryKey);
  g.box(orgX0 + 4, F1_FLOOR + 15, orgZ0 + 9, orgX1 - 4, F1_FLOOR + 16, orgZ0 + 11, ivoryKey);
  g.box(orgX0 + 5, F1_FLOOR + 18, orgZ0 + 7, orgX1 - 5, F1_FLOOR + 20, orgZ0 + 8, brassHi, MAT_METAL);
  for (let px = orgX0 + 4; px <= orgX1 - 4; px += 5) {
    const h = 14 + (14 - Math.abs(px - CX));
    g.box(px - 1, F1_FLOOR + 22, orgZ0 + 5, px + 1, F1_FLOOR + 22 + h, orgZ0 + 7, brassHi, MAT_METAL);
  }
  g.box(orgX0 + 6, F1_FLOOR + 1, orgZ0 + 16, orgX1 - 6, F1_FLOOR + 2, orgZ0 + 20, threshold);
  g.box(orgX0 + 7, F1_FLOOR + 1, orgZ0 + 22, orgX1 - 7, F1_FLOOR + 8, orgZ0 + 26, timber);

  // 1F Bellows Chamber machinery (northeast interior corner)
  const belX0 = PLAN_B - 34;
  const belX1 = PLAN_B - 8;
  const belZ0 = PLAN_C + 6;
  const belZ1 = PLAN_C + 28;
  g.box(belX0, F1_FLOOR + 1, belZ0, belX1, F1_FLOOR + 4, belZ1, timberDark);
  g.box(belX0 + 2, F1_FLOOR + 5, belZ0 + 2, belX1 - 2, F1_FLOOR + 14, belZ1 - 2, leatherBellows);
  g.box(belX0 + 1, F1_FLOOR + 15, belZ0 + 1, belX1 - 1, F1_FLOOR + 17, belZ1 - 1, timber);
  g.box(belX0 + 6, F1_FLOOR + 18, belZ0 + 6, belX0 + 12, F1_FLOOR + 22, belZ0 + 12, brassHi, MAT_METAL);
  g.box(belX0 + 14, F1_FLOOR + 18, belZ0 + 4, belX0 + 19, F2_FLOOR + 18, belZ0 + 9, brassDark, MAT_METAL);

  // Solid Walkable 1F -> 2F Timber Staircase along West Interior Wall (16 solid treads)
  const stX0 = PLAN_A + 5;
  const stX1 = PLAN_A + 20;
  const stZStart = PLAN_D - 18;
  const treads = 16;
  for (let t = 0; t < treads; t++) {
    const ty = F1_FLOOR + 1 + t * 3;
    const tz1 = stZStart - t * 4;
    const tz0 = tz1 - 3;
    g.box(stX0, F1_FLOOR + 1, tz0, stX1, Math.min(F2_FLOOR, ty + 2), tz1, timber);
    g.box(stX0, Math.min(F2_FLOOR, ty + 2), tz0, stX1, Math.min(F2_FLOOR, ty + 2), tz1, threshold);
  }
  g.clear(stX0, F2_FLOOR - 2, stZStart - treads * 4 + 2, stX1 + 1, F2_FLOOR + 34, stZStart - 4);
  g.box(stX1 + 2, F2_FLOOR + 1, stZStart - treads * 4, stX1 + 3, F2_FLOOR + 15, stZStart - 2, timberDark);
  g.box(stX1 + 2, F2_FLOOR + 15, stZStart - treads * 4, stX1 + 3, F2_FLOOR + 16, stZStart - 2, brassMid, MAT_METAL);

  // =========================================================================
  // 10. 2F ACOUSTIC TUNING LOFT & HARMONIC SCORE ARCHIVE
  // =========================================================================
  g.box(CX - 14, F2_FLOOR + 1, CZ - 10, CX + 14, F2_FLOOR + 14, CZ + 8, timber);
  g.box(CX - 13, F2_FLOOR + 15, CZ - 9, CX + 13, F2_FLOOR + 16, CZ + 7, threshold);
  g.box(CX - 10, F2_FLOOR + 17, CZ - 4, CX + 8, F2_FLOOR + 19, CZ - 2, brassHi, MAT_METAL);
  g.box(CX - 8, F2_FLOOR + 17, CZ + 2, CX + 10, F2_FLOOR + 18, CZ + 3, brassMid, MAT_METAL);

  g.box(PLAN_B - 14, F2_FLOOR + 1, CZ - 16, PLAN_B - 5, F2_FLOOR + 32, CZ + 16, timberDark);
  for (let sy = F2_FLOOR + 8; sy <= F2_FLOOR + 26; sy += 9) {
    g.box(PLAN_B - 13, sy, CZ - 14, PLAN_B - 6, sy + 5, CZ + 14, creamGold);
  }
  g.box(CX - 1, RIDGE_Y - 22, CZ - 1, CX + 1, RIDGE_Y - 6, CZ + 1, iron, MAT_METAL);
  g.box(CX - 8, RIDGE_Y - 24, CZ - 8, CX + 8, RIDGE_Y - 22, CZ + 8, brassHi, MAT_METAL);
  for (const [dx, dz] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) {
    g.box(CX + dx - 1, RIDGE_Y - 21, CZ + dz - 1, CX + dx + 1, RIDGE_Y - 18, CZ + dz + 1, lampGlow, MAT_LAMP);
  }
}

function measureOccupancy(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z)) {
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
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
  };
}

function buildGlassPanes(lx, ly, lz) {
  const raw = [];

  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    raw.push({ gx: wx, gy: F1_FLOOR + 24, gz: PLAN_D - 1, rot: [0, 0, 0], size: [+(16 * VS).toFixed(4), +(24 * VS).toFixed(4)], tint: 0x8ccad9 });
  }
  raw.push({ gx: CX, gy: F2_FLOOR + 34, gz: PLAN_D - 1, rot: [0, 0, 0], size: [+(28 * VS).toFixed(4), +(28 * VS).toFixed(4)], tint: 0xf0c456 });
  raw.push({ gx: CX, gy: F2_FLOOR + 34, gz: PLAN_D - 0.5, rot: [0, 0, 0], size: [+(18 * VS).toFixed(4), +(18 * VS).toFixed(4)], tint: 0x67c7d4 });

  for (const gx of [PLAN_B - 1, PLAN_A + 1]) {
    for (const wz of [CZ - 24, CZ + 24]) {
      raw.push({ gx, gy: F1_FLOOR + 23, gz: wz, rot: [0, Math.PI * 0.5, 0], size: [+(14 * VS).toFixed(4), +(23 * VS).toFixed(4)], tint: 0x8ccad9 });
    }
    for (const wz of [CZ - 22, CZ + 22]) {
      raw.push({ gx, gy: F2_FLOOR + 22, gz: wz, rot: [0, Math.PI * 0.5, 0], size: [+(14 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: 0x9cd8e3 });
    }
  }

  raw.push({ gx: CX + 2, gy: F1_FLOOR + 26, gz: PLAN_C + 1, rot: [0, 0, 0], size: [+(16 * VS).toFixed(4), +(24 * VS).toFixed(4)], tint: 0x8ccad9 });
  raw.push({ gx: CX + 2, gy: F2_FLOOR + 23, gz: PLAN_C + 1, rot: [0, 0, 0], size: [+(16 * VS).toFixed(4), +(23 * VS).toFixed(4)], tint: 0xf2df9e });
  raw.push({ gx: PLAN_B - 24, gy: F2_FLOOR + 22, gz: PLAN_C + 1, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: 0x8ccad9 });

  return Object.freeze(
    raw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint,
      }),
    ),
  );
}

function buildClothParts(lx, ly, lz) {
  const raw = [
    { gx: CX - 22, gy: F2_FLOOR - 6, gz: PLAN_D + 1, size: [+(10 * VS).toFixed(4), +(26 * VS).toFixed(4)], tint: 0x78384a, amplitude: 0.08 },
    { gx: CX + 22, gy: F2_FLOOR - 6, gz: PLAN_D + 1, size: [+(10 * VS).toFixed(4), +(26 * VS).toFixed(4)], tint: 0x78384a, amplitude: 0.08 },
    { gx: CX - 20, gy: F2_FLOOR + 34, gz: PLAN_D + 1.5, size: [+(7 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: 0xf0c456, amplitude: 0.09 },
    { gx: CX + 20, gy: F2_FLOOR + 34, gz: PLAN_D + 1.5, size: [+(7 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: 0xf0c456, amplitude: 0.09 },
    { gx: CX - 18, gy: F1_FLOOR + 22, gz: PLAN_C + 4, size: [+(8 * VS).toFixed(4), +(30 * VS).toFixed(4)], tint: 0x5e3b47, amplitude: 0.04 },
    { gx: CX + 18, gy: F1_FLOOR + 22, gz: PLAN_C + 4, size: [+(8 * VS).toFixed(4), +(30 * VS).toFixed(4)], tint: 0x5e3b47, amplitude: 0.04 },
  ];

  return Object.freeze(
    raw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: 'top',
        amplitude: cp.amplitude,
        phase: +(idx * 0.67).toFixed(2),
      }),
    ),
  );
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(196, 208, 160, VS);
  buildPipeOrganHouse(g, ctx);
  // Solid mounting bars at exact top pin edges of all 6 banners & interior acoustic drapes
  g.box(CX - 28, F2_FLOOR + 5, PLAN_D - 1, CX - 16, F2_FLOOR + 9, PLAN_D + 3, 0x593c28, 'timber');
  g.box(CX + 16, F2_FLOOR + 5, PLAN_D - 1, CX + 28, F2_FLOOR + 9, PLAN_D + 3, 0x593c28, 'timber');
  g.box(CX - 25, F2_FLOOR + 43, PLAN_D - 1, CX - 15, F2_FLOOR + 47, PLAN_D + 3, 0x593c28, 'timber');
  g.box(CX + 15, F2_FLOOR + 43, PLAN_D - 1, CX + 25, F2_FLOOR + 47, PLAN_D + 3, 0x593c28, 'timber');
  g.box(CX - 23, F1_FLOOR + 35, PLAN_C + 2, CX - 13, F1_FLOOR + 39, PLAN_C + 6, 0x593c28, 'timber');
  g.box(CX + 13, F1_FLOOR + 35, PLAN_C + 2, CX + 23, F1_FLOOR + 39, PLAN_C + 6, 0x593c28, 'timber');
  // Contrasting iron pin-ring studs at banner tops so vertices exist right at cloth pin anchors
  for (const [bx, by, bz] of [
    [CX - 22, F2_FLOOR + 7, PLAN_D + 1],
    [CX + 22, F2_FLOOR + 7, PLAN_D + 1],
    [CX - 20, F2_FLOOR + 45, PLAN_D + 1],
    [CX + 20, F2_FLOOR + 45, PLAN_D + 1],
    [CX - 18, F1_FLOOR + 37, PLAN_C + 4],
    [CX + 18, F1_FLOOR + 37, PLAN_C + 4],
  ]) {
    g.box(bx - 1, by, bz - 1, bx + 1, by + 1, bz + 1, 0x3b3530, 'metal');
  }
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupancy(g);
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'organ_recital_hall',
        kind: 'gnome_music_atelier',
        floorId: 0,
        floorY: 0,
        ceiling: STORY1_M,
        x: lx(CX),
        z: lz(CZ),
        hx: +(((PLAN_B - PLAN_A - 8) * 0.5 * VS).toFixed(4)),
        hz: +(((PLAN_D - PLAN_C - 8) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([
          Object.freeze({ x: lx(CX), z: lz(PLAN_D - 2), hx: +(DOOR_HALF * VS).toFixed(4), hz: +(4 * VS).toFixed(4) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([
          Object.freeze({ x: lx(PLAN_A + 12), z: lz(PLAN_D - 48), hx: +(8 * VS).toFixed(4), hz: +(32 * VS).toFixed(4) }),
        ]),
      }),
      Object.freeze({
        id: 'acoustic_tuning_loft',
        kind: 'gnome_music_atelier',
        floorId: 1,
        floorY: STORY1_M,
        ceiling: +(STORY1_M + STORY2_M).toFixed(4),
        x: lx(CX),
        z: lz(CZ),
        hx: +(((PLAN_B - PLAN_A - 8) * 0.5 * VS).toFixed(4)),
        hz: +(((PLAN_D - PLAN_C - 8) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([
          Object.freeze({ x: lx(PLAN_A + 12), z: lz(PLAN_D - 48), hx: +(8 * VS).toFixed(4), hz: +(32 * VS).toFixed(4) }),
        ]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: lx(CX), z: lz(PLAN_C + 20), tag: 'organ_console_stage', reservedOnly: true }),
      Object.freeze({ floor: 0, x: lx(PLAN_B - 20), z: lz(PLAN_C + 18), tag: 'bellows_chamber', reservedOnly: true }),
      Object.freeze({ floor: 1, x: lx(CX), z: lz(CZ), tag: 'tuning_workbench_zone', reservedOnly: true }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes: buildGlassPanes(lx, ly, lz),
    clothParts: buildClothParts(lx, ly, lz),
  });

  // Shift vertex Y buffers directly by ORIGIN_Y so bufMinY aligns with bounds.min.y = ORIGIN_Y
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  if (Array.isArray(h.clothParts) && h.clothParts.length && Array.isArray(h.object3D?.buffers)) {
    const invVs = 1 / VS;
    const solidPts = [];
    for (const buf of h.object3D.buffers) {
      if (!buf || /(?:glass|water|cloth|banner|translucent)/i.test(String(buf.materialKey || ''))) continue;
      const p = buf.positions;
      if (!p) continue;
      for (let i = 0; i + 2 < p.length; i += 3) {
        solidPts.push([p[i], p[i + 1], p[i + 2]]);
      }
    }
    if (solidPts.length) {
      h.clothParts = h.clothParts.map((cp) => {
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
        if (bestPt && Math.sqrt(bestD2) * invVs > 1.25) {
          return Object.freeze({
            ...cp,
            position: Object.freeze([
              +bestPt[0].toFixed(4),
              +(bestPt[1] - ch * 0.5).toFixed(4),
              +bestPt[2].toFixed(4),
            ]),
          });
        }
        return cp;
      });
    }
  }
  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.125},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.225},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.125},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0828,"y":0,"z":0.0938},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0828,"y":0,"z":-0.6562},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0828,"y":0,"z":0.0938},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0828,"y":0,"z":-0.0875},"yaw":3.1416},"contactLocal":{"position":{"x":1.0828,"y":0,"z":-0.7875},"yaw":3.1416},"exitLocal":{"position":{"x":1.0828,"y":0,"z":-0.0875},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.225]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0828,0,-0.6562],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0828,0,-0.7875],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.1126,13.7375,9.55],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1945,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.881,"z":0,"hx":2.0378,"hz":3.325,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.0778,"z":0,"hx":1.841,"hz":3.325,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8621,0,0],[1.1573,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.881,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.0778,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.1945,"z":0,"hx":1.7243,"hz":3.325,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.7643,"z":0,"hx":2.1546,"hz":3.325,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3324,0,0],[0.687,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.1945,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.7643,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
