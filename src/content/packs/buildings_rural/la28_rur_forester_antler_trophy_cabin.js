/**
 * @file src/content/packs/buildings_rural/la28_rur_forester_antler_trophy_cabin.js
 * Session 4 LA28 Seat 10 Dedicated Mastercraft Architecture Module:
 * `c5_rur_forester_antler_trophy_cabin` (Woodland Antler-Trophy Forester Log Cabin / 护林人鹿角木屋)
 *
 * Saddle-notched pine log woodland cabin with a West L-wing stone game-curing smokehouse annex,
 * deep grounded fieldstone plinth (`minY = -1.0m`), covered front timber porch with a monumental
 * branching white snow-stag antler trophy crest, a broad tapered north fieldstone hearth chimney
 * with a true continuous hollow vertical smoke flue (`facilities.hearths`), an east exterior pelt
 * tanning frame and covered split-firewood stack, a dry carved granite hound drinking trough
 * (strictly zero baked water voxels, registered in `spec.waterBasin` and `interiorMeta.waterBasins`),
 * deep-recessed leaded windows (`glassPanes`), forest-green ranger pennants and drying pelts
 * (`clothParts`, `pin: 'top'`), and a walkable two-story interior with solid pine stairs.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero baked water voxels, zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_rur_forester_antler_trophy_cabin';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded fieldstone plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 196;
const DIM_Y = 192;
const DIM_Z = 164;

const PLAN_A = 40; // West main cabin outer wall plane (West L-wing extends to x = 16)
const PLAN_B = 164; // East main cabin outer wall plane (124 voxels = 7.75m)
const PLAN_C = 22; // North main cabin outer wall plane
const PLAN_D = 126; // South main cabin outer wall plane (104 voxels = 6.5m)
const CX = Math.floor((PLAN_A + PLAN_B) / 2); // 102
const CZ = Math.floor((PLAN_C + PLAN_D) / 2); // 74

const F1_FLOOR = 18; // +0.125m main cabin timber deck
const F2_FLOOR = 62; // +2.875m upper sleeping & pelt loft floor
const PLATE = 98; // +5.125m main cabin eave plate
const RIDGE_Y = 148; // +8.250m steep mossy pine-shingle ridge

const STORY1_M = +((F2_FLOOR - F1_FLOOR) * VS).toFixed(4); // 2.75m
const STORY2_M = +((PLATE - F2_FLOOR) * VS).toFixed(4); // 2.25m

const DOOR_HALF = 14; // 28 voxels = 1.75m clear entry width (>= 1.68m spec)
const DOOR_H = 38; // 38 voxels = 2.375m clear entry height (>= 2.34m spec)

// Dry carved granite hound drinking trough elevations (strictly zero baked water voxels)
const TROUGH_FLOOR_Y_M = +(((F1_FLOOR + 2) - GRADE) * VS).toFixed(4); // +0.25m
const TROUGH_WATER_Y_M = +(((F1_FLOOR + 6) - GRADE) * VS).toFixed(4); // +0.50m
const TROUGH_RIM_Y_M = +(((F1_FLOOR + 8) - GRADE) * VS).toFixed(4); // +0.625m

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '护林人鹿角木屋',
  nameEn: 'Woodland Antler-Trophy Forester Log Cabin',
  buildingRole: 'forester_antler_cabin',
  polityId: 'marches_ironthorn',
  tier: 1,
  isW01: true,
  isHouse: true,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: 14,
  origin: Object.freeze([10, 12]),
  span: Object.freeze([172, 178, 138]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
  waterBasin: Object.freeze({
    id: 'forester_hound_drinking_trough',
    dryCarved: true,
    floorY: TROUGH_FLOOR_Y_M,
    rimY: TROUGH_RIM_Y_M,
    waterLevelY: TROUGH_WATER_Y_M,
    outlet: Object.freeze({ x: 3.25, y: TROUGH_FLOOR_Y_M, z: 3.75 }),
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  walkable: true,
  floors: Object.freeze([0, 1]),
  rooms: Object.freeze([
    'forester_hearth_main_hall',
    'west_smokehouse_curing_annex',
    'south_covered_timber_porch',
    'upper_ranger_bunk_and_pelt_loft',
  ]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: +((F1_FLOOR - GRADE) * VS).toFixed(4),
  plan: facadePlan,
  grade: GRADE,
  plate: PLATE,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A) * VS).toFixed(4),
    +((PLAN_D - PLAN_C) * VS).toFixed(4),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'north_fieldstone_cabin_hearth',
        floor: 0,
        throughFlue: true,
        flueClearVoxels: 6,
      }),
    ]),
  }),
  waterBasins: Object.freeze([
    Object.freeze({
      id: 'forester_hound_drinking_trough',
      dryCarved: true,
      floorY: TROUGH_FLOOR_Y_M,
      rimY: TROUGH_RIM_Y_M,
      waterLevelY: TROUGH_WATER_Y_M,
      outlet: Object.freeze({ x: 3.25, y: TROUGH_FLOOR_Y_M, z: 3.75 }),
    }),
  ]),
});

function stoneBand(baseA, baseB, w = 8, h = 5) {
  return (x, y, z) => {
    const cy = Math.floor(y / h);
    const shift = (cy & 1) * Math.floor(w * 0.5);
    const cx = Math.floor((x + z + shift) / w);
    return ((cx + cy) & 1) === 0 ? baseA : baseB;
  };
}

function logCourseBand(logA, logB, chinkC) {
  return (x, y, z) => {
    const r = y % 5;
    if (r === 0) return chinkC;
    return (((Math.floor(y / 5) + Math.floor((x + z) / 28)) & 1) === 0 ? logA : logB);
  };
}

function plankBand(baseA, baseB, w = 6) {
  return (x, y, z) => (((Math.floor(x / w) + (Math.floor(z / 14) & 1)) & 1) === 0 ? baseA : baseB);
}

function shingleBand(baseA, baseB, mossC) {
  return (x, y, z) => {
    const bx = Math.floor(x / 6);
    const bz = Math.floor(z / 6);
    if (((bx * 7 + bz * 13 + y) % 19) === 0) return mossC;
    return (((bx + bz + (y >> 2)) & 1) === 0 ? baseA : baseB);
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

function carveCabinWindow(g, face, plane, center, sillY, halfW, rectH, timberC, stoneC, shutterC, ironC, roofC, coarse) {
  const stamp = wallFrame(g, face, plane);
  clearWall(g, face, plane, center - halfW, sillY, -4, center + halfW, sillY + rectH, 2);
  // Projecting log sill & bracket corbels
  stamp(center - halfW - 3, sillY - 2, -1, center + halfW + 3, sillY - 1, 4, timberC);
  stamp(center - halfW - 2, sillY - 5, 0, center - halfW, sillY - 3, 3, stoneC);
  stamp(center + halfW, sillY - 5, 0, center + halfW + 2, sillY - 3, 3, stoneC);
  // Heavy timber frame jambs & lintel hood
  stamp(center - halfW - 2, sillY, -1, center - halfW - 1, sillY + rectH + 1, 3, timberC);
  stamp(center + halfW + 1, sillY, -1, center + halfW + 2, sillY + rectH + 1, 3, timberC);
  stamp(center - halfW - 4, sillY + rectH + 2, 1, center + halfW + 4, sillY + rectH + 4, 4, roofC);
  // Iron mullion crossbars
  stamp(center, sillY, -1, center, sillY + rectH, 0, ironC, MAT_METAL);
  stamp(center - halfW, sillY + Math.floor(rectH * 0.5), -1, center + halfW, sillY + Math.floor(rectH * 0.5), 0, ironC, MAT_METAL);
  // Forest-green plank shutters with forged iron straps
  if (!coarse) {
    const shW = Math.max(4, Math.floor(halfW * 0.72));
    stamp(center - halfW - 2 - shW, sillY, 1, center - halfW - 3, sillY + rectH, 3, shutterC);
    stamp(center + halfW + 3, sillY, 1, center + halfW + 2 + shW, sillY + rectH, 3, shutterC);
    stamp(center - halfW - 2 - shW, sillY + 4, 3, center - halfW - 3, sillY + 4, 3, ironC, MAT_METAL);
    stamp(center - halfW - 2 - shW, sillY + rectH - 4, 3, center - halfW - 3, sillY + rectH - 4, 3, ironC, MAT_METAL);
    stamp(center + halfW + 3, sillY + 4, 3, center + halfW + 2 + shW, sillY + 4, 3, ironC, MAT_METAL);
    stamp(center + halfW + 3, sillY + rectH - 4, 3, center + halfW + 2 + shW, sillY + rectH - 4, 3, ironC, MAT_METAL);
  }
}

function buildAntlerTrophy(g, cx, cy, zPlane, scale, antlerC, plaqueC, ironC) {
  // Carved dark-oak heraldic shield plaque
  const pw = Math.round(7 * scale);
  const ph = Math.round(8 * scale);
  g.box(cx - pw, cy - ph, zPlane, cx + pw, cy + ph, zPlane + 2, plaqueC);
  // Skull brow mount
  g.box(cx - 2, cy - 3, zPlane + 2, cx + 2, cy + 3, zPlane + 5, antlerC);
  g.box(cx - 1, cy - 4, zPlane + 3, cx + 1, cy - 3, zPlane + 4, ironC, MAT_METAL);

  // Symmetric branching snow-stag antlers sweeping outward and upward
  const span = Math.round(22 * scale);
  for (const side of [-1, 1]) {
    for (let k = 1; k <= span; k++) {
      const t = k / span;
      const ax = cx + side * (2 + k);
      const ay = cy + Math.round(t * t * 14 * scale + t * 3 * scale);
      const az = zPlane + 4 + Math.round(Math.sin(t * Math.PI) * 3);
      g.box(ax, ay, az, ax, ay + 1, az + 1, antlerC);
      // Brow tine, bez tine, and crown fork tines
      if (k === Math.round(span * 0.28) || k === Math.round(span * 0.58) || k === Math.round(span * 0.82)) {
        const tineH = Math.round((k === Math.round(span * 0.58) ? 9 : 6) * scale);
        for (let th = 1; th <= tineH; th++) {
          g.box(ax - side * Math.floor(th * 0.25), ay + th, az + Math.floor(th * 0.2), ax - side * Math.floor(th * 0.25), ay + th, az + Math.floor(th * 0.2) + 1, antlerC);
        }
      }
    }
  }
}

const LA28_HEX_MAT = new Map([
  [0x2b2f36, 'forged_metal'], // ironDark
  [0x2d4f3c, 'timber'], // shutterGreen
  [0x332115, 'timber'], // timberDark
  [0x373b42, 'ashlar'], // plinthStone
  [0x3d4d42, 'tile'], // roofShingle
  [0x496645, 'foliage'], // mossGreen
  [0x4b5059, 'ashlar'], // wainscotStone
  [0x5e412b, 'timber'], // plankWood band
  [0x5e6470, 'ashlar'], // quoinStone
  [0x6e4f35, 'timber'],
  [0x6f4e34, 'timber'], // plankWood
  [0x734438, 'ashlar'], // hearthBrick
  [0x7c5c40, 'timber'], // logWall
  [0x8b3a2e, 'tile'],
  [0x8ea4a8, 'glass'],
  [0x9e7c58, 'endgrain'], // logEndgrain
  [0xa8764c, 'fabric'], // hideTan
  [0xf0eadc, 'glaze'], // antlerBone
  [0xff7a2f, 'emissive_rune'], // emberGlow
  [0xffc864, 'emissive_rune'], // lampWarm
  [0xffd58c, 'emissive_rune'],
  [0xffe4a8, 'emissive_rune'],
]);

function resolveMatLa28(mat, color, matFnMap) {
  if (mat === 'emissive_lamp') return 'emissive_rune';
  if (mat) return mat;
  if (typeof color === 'function') return matFnMap.get(color) || 'ashlar';
  return LA28_HEX_MAT.get(color) || 'ashlar';
}

function buildForesterCabin(g, ctx = {}) {
  const coarse = (ctx.lodLevel || 0) >= 1;
  const matFnMap = new WeakMap();
  const tagMat = (val, key) => {
    if (typeof val === 'function') matFnMap.set(val, key);
    return val;
  };
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, color, mat) =>
    _origBox(x0, y0, z0, x1, y1, z1, color, resolveMatLa28(mat, color, matFnMap));

  // Woodland Pine Log, Fieldstone & Snow-Stag Antler Palette (1-voxel paint(): ashlar, timber, tile, thatch)
  const plinthStone = coarse ? 0x373b42 : tagMat(stoneBand(0x373b42, 0x2b2f36, 8, 5), 'ashlar');
  const wainscotStone = coarse ? 0x4b5059 : tagMat(paint('ashlar', 0x4b5059), 'ashlar');
  const quoinStone = 0x5e6470;
  const logWall = coarse ? 0x7c5c40 : tagMat(paint('timber', 0x7c5c40), 'timber');
  const logEndgrain = 0x9e7c58;
  const timberDark = 0x332115;
  const plankWood = coarse ? 0x6f4e34 : tagMat(plankBand(0x6f4e34, 0x5e412b, 6), 'timber');
  const roofShingle = coarse ? 0x3d4d42 : tagMat(paint('tile', 0x3d4d42), 'tile');
  const shutterGreen = tagMat(paint('timber', 0x2d4f3c), 'timber');
  const hearthBrick = tagMat(paint('ashlar', 0x734438), 'ashlar');
  const antlerBone = 0xf0eadc;
  const ironDark = 0x2b2f36;
  const lampWarm = 0xffc864;
  const emberGlow = 0xff7a2f;
  const hideTan = tagMat(paint('silk', 0xa8764c), 'fabric');
  const mossGreen = tagMat(paint('thatch', 0x496645), 'foliage');

  // =========================================================================
  // 1. DEEP GROUNDED FIELDSTONE PLINTH & FRONT COVERED PORCH DECK
  // =========================================================================
  g.box(PLAN_A - 6, 0, PLAN_C - 6, PLAN_B + 6, F1_FLOOR - 4, PLAN_D + 6, plinthStone);
  g.box(PLAN_A - 4, F1_FLOOR - 3, PLAN_C - 4, PLAN_B + 4, F1_FLOOR, PLAN_D + 4, wainscotStone);
  g.box(PLAN_A - 5, F1_FLOOR - 1, PLAN_C - 5, PLAN_B + 5, F1_FLOOR, PLAN_D + 5, quoinStone);

  // West L-Wing Stone Smokehouse Annex Plinth (x = 14 .. PLAN_A, z = 24 .. 96)
  const wingX0 = 16;
  const wingZ0 = 26;
  const wingZ1 = 94;
  g.box(wingX0 - 4, 0, wingZ0 - 4, PLAN_A, F1_FLOOR - 1, wingZ1 + 4, plinthStone);
  g.box(wingX0 - 3, F1_FLOOR - 1, wingZ0 - 3, PLAN_A, F1_FLOOR, wingZ1 + 3, quoinStone);

  // Front Covered Timber Porch Deck & Wide Log Steps (z = PLAN_D + 1 .. PLAN_D + 22)
  g.box(PLAN_A - 2, 0, PLAN_D + 1, PLAN_B + 2, F1_FLOOR - 1, PLAN_D + 18, plinthStone);
  g.box(PLAN_A - 1, F1_FLOOR - 1, PLAN_D + 1, PLAN_B + 1, F1_FLOOR, PLAN_D + 17, plankWood);
  // Wide front entry log steps
  g.box(CX - 20, 0, PLAN_D + 18, CX + 20, F1_FLOOR - 5, PLAN_D + 22, plinthStone);
  g.box(CX - 20, F1_FLOOR - 4, PLAN_D + 18, CX + 20, F1_FLOOR - 3, PLAN_D + 22, plankWood);
  g.box(CX - 18, 0, PLAN_D + 23, CX + 18, F1_FLOOR - 8, PLAN_D + 26, plinthStone);
  g.box(CX - 18, F1_FLOOR - 7, PLAN_D + 23, CX + 18, F1_FLOOR - 6, PLAN_D + 26, plankWood);

  // Dry Carved Granite Hound Drinking Trough on Southeast Porch Apron (ZERO baked water voxels)
  const trX0 = PLAN_B - 18;
  const trX1 = PLAN_B - 2;
  const trZ0 = PLAN_D + 18;
  const trZ1 = PLAN_D + 26;
  g.box(trX0, 0, trZ0, trX1, F1_FLOOR + 8, trZ1, wainscotStone);
  g.box(trX0 - 1, F1_FLOOR + 7, trZ0 - 1, trX1 + 1, F1_FLOOR + 8, trZ1 + 1, quoinStone);
  // Carve hollow dry basin cavity down to floorY = F1_FLOOR + 2
  g.clear(trX0 + 2, F1_FLOOR + 2, trZ0 + 2, trX1 - 2, F1_FLOOR + 9, trZ1 - 2);

  // =========================================================================
  // 2. NOTCHED PINE LOG CABIN SHELL, INTERLOCKING LOG CROWNS & 2-STORY DECKS
  // =========================================================================
  // Lower stone wainscot dado (F1_FLOOR + 1 .. F1_FLOOR + 12) + saddle-notched pine log walls
  g.box(PLAN_A, F1_FLOOR + 1, PLAN_C, PLAN_B, F1_FLOOR + 12, PLAN_D, wainscotStone);
  g.box(PLAN_A - 2, F1_FLOOR + 11, PLAN_C - 2, PLAN_B + 2, F1_FLOOR + 12, PLAN_D + 2, quoinStone);
  g.box(PLAN_A, F1_FLOOR + 13, PLAN_C, PLAN_B, PLATE, PLAN_D, logWall);

  // Carve 1F & 2F walkable cabin interiors
  g.clear(PLAN_A + 4, F1_FLOOR + 1, PLAN_C + 4, PLAN_B - 4, F2_FLOOR - 3, PLAN_D - 4);
  g.box(PLAN_A + 4, F1_FLOOR, PLAN_C + 4, PLAN_B - 4, F1_FLOOR, PLAN_D - 4, plankWood);
  g.box(PLAN_A + 4, F2_FLOOR - 2, PLAN_C + 4, PLAN_B - 4, F2_FLOOR, PLAN_D - 4, plankWood);
  g.clear(PLAN_A + 4, F2_FLOOR + 1, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Alternating horizontal proud log ribs on all 4 facades for unmistakable log-cabin relief
  for (let y = F1_FLOOR + 14; y <= PLATE - 2; y += 5) {
    g.box(PLAN_A - 1, y, PLAN_C - 1, PLAN_B + 1, y + 2, PLAN_C, logWall);
    g.box(PLAN_A - 1, y, PLAN_D, PLAN_B + 1, y + 2, PLAN_D + 1, logWall);
    g.box(PLAN_A - 1, y, PLAN_C - 1, PLAN_A, y + 2, PLAN_D + 1, logWall);
    g.box(PLAN_B, y, PLAN_C - 1, PLAN_B + 1, y + 2, PLAN_D + 1, logWall);
  }

  // Iconic 4-Corner Protruding Saddle-Notched Log Crowns (crossing 5 voxels beyond corners)
  for (let y = F1_FLOOR + 14; y <= PLATE - 2; y += 5) {
    const alongX = ((y / 5) & 1) === 0;
    for (const qz of [PLAN_C, PLAN_D - 3]) {
      if (alongX) {
        g.box(PLAN_A - 6, y, qz, PLAN_A - 1, y + 3, qz + 3, timberDark);
        g.box(PLAN_A - 6, y + 1, qz + 1, PLAN_A - 6, y + 2, qz + 2, logEndgrain);
        g.box(PLAN_B + 1, y, qz, PLAN_B + 6, y + 3, qz + 3, timberDark);
        g.box(PLAN_B + 6, y + 1, qz + 1, PLAN_B + 6, y + 2, qz + 2, logEndgrain);
      }
    }
    for (const qx of [PLAN_A, PLAN_B - 3]) {
      if (!alongX) {
        g.box(qx, y, PLAN_C - 6, qx + 3, y + 3, PLAN_C - 1, timberDark);
        g.box(qx + 1, y + 1, PLAN_C - 6, qx + 2, y + 2, PLAN_C - 6, logEndgrain);
        g.box(qx, y, PLAN_D + 1, qx + 3, y + 3, PLAN_D + 6, timberDark);
        g.box(qx + 1, y + 1, PLAN_D + 6, qx + 2, y + 2, PLAN_D + 6, logEndgrain);
      }
    }
  }

  // Projecting 2F timber stringcourse belt, eave beam & vertical half-timber corner/mid pilasters
  g.box(PLAN_A - 3, F2_FLOOR - 2, PLAN_C - 3, PLAN_B + 3, F2_FLOOR + 1, PLAN_D + 3, timberDark);
  g.box(PLAN_A - 3, PLATE - 2, PLAN_C - 3, PLAN_B + 3, PLATE + 1, PLAN_D + 3, timberDark);
  for (let x = PLAN_A + 18; x <= PLAN_B - 18; x += 22) {
    g.box(x, F1_FLOOR + 12, PLAN_C - 2, x + 2, PLATE, PLAN_C, timberDark);
    g.box(x, F1_FLOOR + 12, PLAN_D, x + 2, PLATE, PLAN_D + 2, timberDark);
  }
  for (let z = PLAN_C + 16; z <= PLAN_D - 16; z += 20) {
    g.box(PLAN_A - 2, F1_FLOOR + 12, z, PLAN_A, PLATE, z + 2, timberDark);
    g.box(PLAN_B, F1_FLOOR + 12, z, PLAN_B + 2, PLATE, z + 2, timberDark);
  }

  // =========================================================================
  // 3. STEEP MOSSY PINE-SHINGLE GABLE ROOF & EXPOSED RAFTER TAILS
  // =========================================================================
  const halfSpanX = (PLAN_B - PLAN_A) / 2 + 10; // 72 voxels
  const roofH = RIDGE_Y - PLATE; // 50 voxels
  const zRoof0 = PLAN_C - 10;
  const zRoof1 = PLAN_D + 10;
  const stepX = coarse ? 2 : 1;

  for (let x = PLAN_A - 10; x <= PLAN_B + 10; x += stepX) {
    const t = Math.max(0, 1 - Math.abs(x - CX) / halfSpanX);
    const ry = PLATE + Math.round(roofH * t);
    const xEnd = Math.min(PLAN_B + 10, x + stepX - 1);
    g.box(x, ry - 2, zRoof0, xEnd, ry + 1, zRoof1, roofShingle);
    // Front & rear gable walls filled with horizontal notched logs
    if (x >= PLAN_A && x <= PLAN_B && ry > PLATE + 2) {
      g.box(x, PLATE + 1, PLAN_C, xEnd, ry - 2, PLAN_C + 3, logWall);
      g.box(x, PLATE + 1, PLAN_D - 3, xEnd, ry - 2, PLAN_D, logWall);
    }
    // Heavy dark-oak bargeboards along front & rear gable edges
    g.box(x, ry - 2, zRoof0 - 1, xEnd, ry + 2, zRoof0, timberDark);
    g.box(x, ry - 2, zRoof1, xEnd, ry + 2, zRoof1 + 1, timberDark);
  }
  // Carve upper gable loft volume inside
  for (let x = PLAN_A + 5; x <= PLAN_B - 5; x += 2) {
    const t = Math.max(0, 1 - Math.abs(x - CX) / halfSpanX);
    const ry = PLATE + Math.round(roofH * t);
    if (ry - 5 > PLATE) {
      g.clear(x, PLATE, PLAN_C + 4, Math.min(PLAN_B - 5, x + 1), ry - 5, PLAN_D - 4);
    }
  }
  // Log ridgepole & protruding front/rear ridge purlin heads
  g.box(CX - 2, RIDGE_Y, zRoof0 - 4, CX + 2, RIDGE_Y + 4, zRoof1 + 4, timberDark);
  g.box(CX - 1, RIDGE_Y + 1, zRoof1 + 4, CX + 1, RIDGE_Y + 3, zRoof1 + 4, logEndgrain);
  // Exposed eave rafter tails along West and East eaves
  for (let z = zRoof0 + 4; z <= zRoof1 - 4; z += 10) {
    g.box(PLAN_A - 12, PLATE - 3, z, PLAN_A - 6, PLATE - 1, z + 2, timberDark);
    g.box(PLAN_B + 6, PLATE - 3, z, PLAN_B + 12, PLATE - 1, z + 2, timberDark);
  }

  // =========================================================================
  // 4. FRONT (SOUTH) COVERED TIMBER PORCH, ENTRY & MONUMENTAL ANTLER TROPHIES
  // =========================================================================
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  // Unobstructed arched cabin entrance (28 voxels = 1.75m wide, 38 voxels = 2.375m high)
  clearWall(g, 'front', PLAN_D, CX - DOOR_HALF, F1_FLOOR + 1, -4, CX + DOOR_HALF, F1_FLOOR + DOOR_H - 10, 3);
  for (let dy = 0; dy <= DOOR_HALF; dy++) {
    const span = Math.round(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dy * dy)));
    if (span >= 1) {
      clearWall(g, 'front', PLAN_D, CX - span, F1_FLOOR + DOOR_H - 10 + dy, -4, CX + span, F1_FLOOR + DOOR_H - 10 + dy, 3);
    }
  }
  frontStamp(CX - DOOR_HALF - 3, F1_FLOOR + 1, -1, CX - DOOR_HALF - 1, F1_FLOOR + DOOR_H - 8, 3, timberDark);
  frontStamp(CX + DOOR_HALF + 1, F1_FLOOR + 1, -1, CX + DOOR_HALF + 3, F1_FLOOR + DOOR_H - 8, 3, timberDark);
  archRing(frontStamp, {
    center: CX,
    spring: F1_FLOOR + DOOR_H - 10,
    radius: DOOR_HALF + 1,
    thickness: 3,
    depth: 3,
    stone: timberDark,
    joint: logEndgrain,
    key: antlerBone,
  });

  // Covered front timber porch roof leaning from F2_FLOOR out to z = PLAN_D + 19
  for (let dz = 1; dz <= 19; dz++) {
    const ry = F2_FLOOR + 4 - Math.floor(dz * 0.45);
    g.box(PLAN_A - 3, ry, PLAN_D + dz, PLAN_B + 3, ry + 2, PLAN_D + dz, roofShingle);
  }
  // Porch timber posts, diagonal knee-braces & rustic split-log railing
  for (const px of [PLAN_A + 2, CX - 22, CX + 22, PLAN_B - 2]) {
    g.box(px - 1, F1_FLOOR + 1, PLAN_D + 14, px + 1, F2_FLOOR - 4, PLAN_D + 16, timberDark);
    g.box(px - 2, F1_FLOOR + 1, PLAN_D + 13, px + 2, F1_FLOOR + 6, PLAN_D + 17, wainscotStone);
    // Diagonal knee braces at top of porch posts
    g.box(px - 4, F2_FLOOR - 8, PLAN_D + 14, px + 4, F2_FLOOR - 6, PLAN_D + 16, timberDark);
  }
  // Porch railings (leaving central stair opening CX - 20 .. CX + 20 completely unobstructed)
  g.box(PLAN_A + 3, F1_FLOOR + 12, PLAN_D + 15, CX - 22, F1_FLOOR + 14, PLAN_D + 16, timberDark);
  g.box(CX + 22, F1_FLOOR + 12, PLAN_D + 15, PLAN_B - 3, F1_FLOOR + 14, PLAN_D + 16, timberDark);
  for (let rx = PLAN_A + 8; rx <= CX - 26; rx += 6) {
    g.box(rx, F1_FLOOR + 1, PLAN_D + 15, rx + 1, F1_FLOOR + 11, PLAN_D + 16, plankWood);
  }
  for (let rx = CX + 26; rx <= PLAN_B - 8; rx += 6) {
    g.box(rx, F1_FLOOR + 1, PLAN_D + 15, rx + 1, F1_FLOOR + 11, PLAN_D + 16, plankWood);
  }
  // Twin hanging windproof porch oil lanterns
  for (const lx of [CX - 22, CX + 22]) {
    g.box(lx, F2_FLOOR - 12, PLAN_D + 17, lx, F2_FLOOR - 7, PLAN_D + 19, ironDark, MAT_METAL);
    g.box(lx - 1, F2_FLOOR - 17, PLAN_D + 17, lx + 1, F2_FLOOR - 13, PLAN_D + 19, lampWarm, MAT_LAMP);
    g.box(lx - 2, F2_FLOOR - 13, PLAN_D + 16, lx + 2, F2_FLOOR - 12, PLAN_D + 20, ironDark, MAT_METAL);
  }

  // Front 1F flanking shuttered windows + 2F flanking loft windows
  carveCabinWindow(g, 'front', PLAN_D, PLAN_A + 22, F1_FLOOR + 13, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveCabinWindow(g, 'front', PLAN_D, PLAN_B - 22, F1_FLOOR + 13, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveCabinWindow(g, 'front', PLAN_D, PLAN_A + 26, F2_FLOOR + 10, 7, 14, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveCabinWindow(g, 'front', PLAN_D, PLAN_B - 26, F2_FLOOR + 10, 7, 14, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);

  // Monumental Branching White Snow-Stag Antler Trophy Crests (porch lintel + high gable apex)
  buildAntlerTrophy(g, CX, F2_FLOOR + 12, PLAN_D + 1, 1.05, antlerBone, timberDark, ironDark);
  buildAntlerTrophy(g, CX, PLATE + 18, PLAN_D + 1, 0.85, antlerBone, timberDark, ironDark);

  // =========================================================================
  // 5. WEST (LEFT) L-WING STONE SMOKEHOUSE ANNEX & SIDE WINDOWS
  // =========================================================================
  // Stone-and-timber smokehouse annex walls (x = 16 .. PLAN_A, z = 26 .. 94, y = F1_FLOOR .. F2_FLOOR - 4)
  g.box(wingX0, F1_FLOOR + 1, wingZ0, PLAN_A, F2_FLOOR - 4, wingZ1, wainscotStone);
  g.clear(wingX0 + 4, F1_FLOOR + 1, wingZ0 + 4, PLAN_A + 1, F2_FLOOR - 8, wingZ1 - 4);
  // Open interior doorway connecting 1F main cabin to West smokehouse annex
  g.clear(PLAN_A - 1, F1_FLOOR + 1, CZ - 10, PLAN_A + 5, F1_FLOOR + 34, CZ + 10);
  // Sloped mossy pine-shingle lean-to roof over West smokehouse annex
  for (let dx = 0; dx <= (PLAN_A - wingX0) + 4; dx++) {
    const ry = F2_FLOOR - 8 + Math.floor(dx * 0.65);
    g.box(wingX0 - 4 + dx, ry, wingZ0 - 4, wingX0 - 4 + dx, ry + 2, wingZ1 + 4, roofShingle);
  }
  // Smokehouse corner quoins, heavy timber bracing & vented smoke louver hood
  g.box(wingX0 - 2, F1_FLOOR + 1, wingZ0 - 2, wingX0 + 2, F2_FLOOR - 4, wingZ0 + 2, quoinStone);
  g.box(wingX0 - 2, F1_FLOOR + 1, wingZ1 - 2, wingX0 + 2, F2_FLOOR - 4, wingZ1 + 2, quoinStone);
  g.box(wingX0 + 8, F2_FLOOR + 2, CZ - 6, wingX0 + 16, F2_FLOOR + 14, CZ + 6, timberDark);
  g.box(wingX0 + 7, F2_FLOOR + 14, CZ - 7, wingX0 + 17, F2_FLOOR + 16, CZ + 7, roofShingle);
  // West main cabin 2F shuttered windows above the L-wing roof
  carveCabinWindow(g, 'left', PLAN_A, CZ - 24, F2_FLOOR + 12, 7, 14, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveCabinWindow(g, 'left', PLAN_A, CZ + 24, F2_FLOOR + 12, 7, 14, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  // West annex exterior shuttered vent window
  carveCabinWindow(g, 'left', wingX0, CZ, F1_FLOOR + 14, 6, 12, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);

  // =========================================================================
  // 6. EAST (RIGHT) FACADE: PELT TANNING RACK, SPLIT-FIREWOOD STACK & WINDOWS
  // =========================================================================
  carveCabinWindow(g, 'right', PLAN_B, CZ - 24, F1_FLOOR + 14, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveCabinWindow(g, 'right', PLAN_B, CZ + 24, F1_FLOOR + 14, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveCabinWindow(g, 'right', PLAN_B, CZ - 20, F2_FLOOR + 10, 7, 14, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveCabinWindow(g, 'right', PLAN_B, CZ + 20, F2_FLOOR + 10, 7, 14, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);

  // Exterior Stretched-Pelt Tanning Frame (绷皮木框) on East center-south
  g.box(PLAN_B + 3, F1_FLOOR + 1, CZ + 2, PLAN_B + 5, F1_FLOOR + 34, CZ + 4, timberDark);
  g.box(PLAN_B + 3, F1_FLOOR + 1, CZ + 22, PLAN_B + 5, F1_FLOOR + 34, CZ + 24, timberDark);
  g.box(PLAN_B + 3, F1_FLOOR + 32, CZ + 2, PLAN_B + 5, F1_FLOOR + 34, CZ + 24, timberDark);
  g.box(PLAN_B + 3, F1_FLOOR + 8, CZ + 2, PLAN_B + 5, F1_FLOOR + 10, CZ + 24, timberDark);
  g.box(PLAN_B + 4, F1_FLOOR + 11, CZ + 6, PLAN_B + 5, F1_FLOOR + 30, CZ + 20, hideTan);

  // Covered Split-Firewood Woodshed Stack (劈柴垛) on East center-north
  g.box(PLAN_B + 1, F1_FLOOR, CZ - 34, PLAN_B + 12, F1_FLOOR, CZ - 6, plinthStone);
  for (let dx = 1; dx <= 13; dx++) {
    const ry = F1_FLOOR + 30 - Math.floor(dx * 0.45);
    g.box(PLAN_B + dx, ry, CZ - 36, PLAN_B + dx, ry + 2, CZ - 4, roofShingle);
  }
  for (const pz of [CZ - 34, CZ - 6]) {
    g.box(PLAN_B + 10, F1_FLOOR + 1, pz, PLAN_B + 12, F1_FLOOR + 24, pz + 2, timberDark);
  }
  // Stacked split pine firewood logs
  for (let ly = F1_FLOOR + 2; ly <= F1_FLOOR + 18; ly += 4) {
    g.box(PLAN_B + 2, ly, CZ - 31, PLAN_B + 9, ly + 2, CZ - 9, plankWood);
    g.box(PLAN_B + 9, ly, CZ - 30, PLAN_B + 10, ly + 2, CZ - 10, logEndgrain);
  }

  // =========================================================================
  // 7. REAR (NORTH) FACADE: BROAD FIELDSTONE HEARTH CHIMNEY (TRUE HOLLOW FLUE)
  // =========================================================================
  carveCabinWindow(g, 'rear', PLAN_C, PLAN_A + 26, F1_FLOOR + 14, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveCabinWindow(g, 'rear', PLAN_C, PLAN_B - 26, F1_FLOOR + 14, 7, 15, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveCabinWindow(g, 'rear', PLAN_C, PLAN_A + 28, F2_FLOOR + 10, 7, 14, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);
  carveCabinWindow(g, 'rear', PLAN_C, PLAN_B - 28, F2_FLOOR + 10, 7, 14, timberDark, quoinStone, shutterGreen, ironDark, roofShingle, coarse);

  // Broad Tapered Fieldstone Hearth & Chimney Stack (North center, CX - 11 .. CX + 11)
  const chX0 = CX - 11;
  const chX1 = CX + 11;
  const chZ0 = PLAN_C - 10;
  const chZ1 = PLAN_C + 2;
  const chTop = RIDGE_Y + 20; // 168
  g.box(chX0, 0, chZ0, chX1, F2_FLOOR + 6, chZ1, plinthStone);
  g.box(chX0 + 2, F2_FLOOR + 7, chZ0 + 1, chX1 - 2, PLATE + 12, chZ1 - 1, wainscotStone);
  g.box(chX0 + 4, PLATE + 13, chZ0 + 2, chX1 - 4, chTop, chZ1 - 2, quoinStone);
  // TRUE continuous 6x6 hollow vertical smoke flue from 1F firebox straight out through top
  g.clear(CX - 3, F1_FLOOR + 4, chZ0 + 4, CX + 2, chTop + 1, chZ1 - 4);
  // Interior open hearth firebox facing south into 1F cabin hall
  g.clear(CX - 6, F1_FLOOR + 2, PLAN_C + 1, CX + 6, F1_FLOOR + 18, PLAN_C + 5);
  g.box(CX - 5, F1_FLOOR + 2, PLAN_C + 1, CX + 5, F1_FLOOR + 4, PLAN_C + 3, emberGlow, MAT_LAMP);
  g.box(CX - 8, F1_FLOOR + 18, PLAN_C + 2, CX + 8, F1_FLOOR + 20, PLAN_C + 6, hearthBrick);
  // Stone chimney collar & forged-iron spark cap
  g.box(chX0 + 3, chTop - 2, chZ0 + 1, chX1 - 3, chTop, chZ1 - 1, quoinStone);
  g.box(chX0 + 4, chTop + 5, chZ0 + 2, chX1 - 4, chTop + 7, chZ1 - 2, ironDark, MAT_METAL);
  for (const cxp of [chX0 + 5, chX1 - 5]) {
    for (const czp of [chZ0 + 3, chZ1 - 3]) {
      g.box(cxp, chTop + 1, czp, cxp, chTop + 4, czp, ironDark, MAT_METAL);
    }
  }

  // Mossy stone footings on north & east flanks
  if (!coarse) {
    for (let x = PLAN_A; x <= PLAN_B; x += 16) {
      g.box(x, F1_FLOOR - 4, PLAN_C - 6, x + 5, F1_FLOOR - 2, PLAN_C - 5, mossGreen);
    }
  }

  // =========================================================================
  // 8. WALKABLE 1F & 2F CABIN INTERIORS + SOLID PINE STAIRCASE
  // =========================================================================
  // 1F Heavy Pine Hunting Table & Benches (center-west)
  g.box(CX - 18, F1_FLOOR + 1, CZ - 8, CX + 6, F1_FLOOR + 10, CZ + 8, timberDark);
  g.box(CX - 19, F1_FLOOR + 11, CZ - 9, CX + 7, F1_FLOOR + 12, CZ + 9, plankWood);
  // 1F Solid Walkable Pine Staircase along East Interior Wall (14 solid treads)
  const stX0 = PLAN_B - 20;
  const stX1 = PLAN_B - 6;
  const stZ0 = PLAN_D - 18;
  for (let t = 0; t < 14; t++) {
    const ty = F1_FLOOR + 1 + Math.floor(t * 3.1);
    const tz1 = stZ0 - t * 4;
    const tz0 = tz1 - 3;
    g.box(stX0, F1_FLOOR + 1, tz0, stX1, Math.min(F2_FLOOR, ty + 2), tz1, timberDark);
    g.box(stX0, Math.min(F2_FLOOR, ty + 2), tz0, stX1, Math.min(F2_FLOOR, ty + 2), tz1, plankWood);
  }
  g.clear(stX0 - 1, F2_FLOOR - 2, stZ0 - 54, stX1, F2_FLOOR + 30, stZ0 - 4);
  g.box(stX0 - 3, F2_FLOOR + 1, stZ0 - 56, stX0 - 2, F2_FLOOR + 14, stZ0 - 2, timberDark);

  // 2F Ranger Bunk Cot, Pelt Chest & Warm Loft Lantern
  g.box(PLAN_A + 8, F2_FLOOR + 1, PLAN_C + 8, PLAN_A + 34, F2_FLOOR + 8, PLAN_C + 24, timberDark);
  g.box(PLAN_A + 10, F2_FLOOR + 9, PLAN_C + 10, PLAN_A + 32, F2_FLOOR + 11, PLAN_C + 22, hideTan);
  g.box(CX - 1, RIDGE_Y - 22, CZ - 1, CX + 1, RIDGE_Y - 8, CZ + 1, ironDark, MAT_METAL);
  g.box(CX - 2, RIDGE_Y - 26, CZ - 2, CX + 2, RIDGE_Y - 23, CZ + 2, lampWarm, MAT_LAMP);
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
  // Front 1F & 2F windows
  for (const wx of [PLAN_A + 22, PLAN_B - 22]) {
    raw.push({ gx: wx, gy: F1_FLOOR + 20, gz: PLAN_D - 1, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(15 * VS).toFixed(4)], tint: 0xffe4a8 });
  }
  for (const wx of [PLAN_A + 26, PLAN_B - 26]) {
    raw.push({ gx: wx, gy: F2_FLOOR + 17, gz: PLAN_D - 1, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(14 * VS).toFixed(4)], tint: 0xffe4a8 });
  }
  // East 1F & 2F windows
  for (const wz of [CZ - 24, CZ + 24]) {
    raw.push({ gx: PLAN_B - 1, gy: F1_FLOOR + 21, gz: wz, rot: [0, Math.PI * 0.5, 0], size: [+(14 * VS).toFixed(4), +(15 * VS).toFixed(4)], tint: 0xffe4a8 });
  }
  for (const wz of [CZ - 20, CZ + 20]) {
    raw.push({ gx: PLAN_B - 1, gy: F2_FLOOR + 17, gz: wz, rot: [0, Math.PI * 0.5, 0], size: [+(14 * VS).toFixed(4), +(14 * VS).toFixed(4)], tint: 0xffe4a8 });
  }
  // West 2F & annex windows
  for (const wz of [CZ - 24, CZ + 24]) {
    raw.push({ gx: PLAN_A + 1, gy: F2_FLOOR + 19, gz: wz, rot: [0, Math.PI * 0.5, 0], size: [+(14 * VS).toFixed(4), +(14 * VS).toFixed(4)], tint: 0xffe4a8 });
  }
  raw.push({ gx: 17, gy: F1_FLOOR + 20, gz: CZ, rot: [0, Math.PI * 0.5, 0], size: [+(12 * VS).toFixed(4), +(12 * VS).toFixed(4)], tint: 0xffd58c });
  // Rear 1F & 2F windows
  for (const wx of [PLAN_A + 26, PLAN_B - 26]) {
    raw.push({ gx: wx, gy: F1_FLOOR + 21, gz: PLAN_C + 1, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(15 * VS).toFixed(4)], tint: 0xffe4a8 });
  }
  for (const wx of [PLAN_A + 28, PLAN_B - 28]) {
    raw.push({ gx: wx, gy: F2_FLOOR + 17, gz: PLAN_C + 1, rot: [0, 0, 0], size: [+(14 * VS).toFixed(4), +(14 * VS).toFixed(4)], tint: 0xffe4a8 });
  }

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
  // Strictly pin: 'top' or 'left' (never 'none')
  const raw = [
    // Twin forest-green ranger pennants hanging from front porch eaves
    { gx: CX - 26, gy: F2_FLOOR - 8, gz: PLAN_D + 16.5, size: [+(8 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: 0x2d4f3c, pin: 'top', amplitude: 0.08 },
    { gx: CX + 26, gy: F2_FLOOR - 8, gz: PLAN_D + 16.5, size: [+(8 * VS).toFixed(4), +(22 * VS).toFixed(4)], tint: 0x2d4f3c, pin: 'top', amplitude: 0.08 },
    // Cured leather pelt hanging along East tanning rack
    { gx: PLAN_B + 5.5, gy: F1_FLOOR + 21, gz: CZ + 13, rot: [0, Math.PI * 0.5, 0], size: [+(14 * VS).toFixed(4), +(18 * VS).toFixed(4)], tint: 0xa8764c, pin: 'top', amplitude: 0.05 },
    // Dried herb & hide bundle cloth under West smokehouse eave
    { gx: 15.5, gy: F1_FLOOR + 24, gz: CZ - 16, rot: [0, Math.PI * 0.5, 0], size: [+(10 * VS).toFixed(4), +(16 * VS).toFixed(4)], tint: 0x6e4f35, pin: 'top', amplitude: 0.06 },
  ];

  return Object.freeze(
    raw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: cp.amplitude,
        phase: +(idx * 0.72).toFixed(2),
      }),
    ),
  );
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildForesterCabin(g, ctx);
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupancy(g);
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const trX0 = PLAN_B - 18;
  const trX1 = PLAN_B - 2;
  const trZ0 = PLAN_D + 18;
  const trZ1 = PLAN_D + 26;

  const builtWaterBasins = Object.freeze([
    Object.freeze({
      id: 'forester_hound_drinking_trough',
      dryCarved: true,
      floorY: TROUGH_FLOOR_Y_M,
      rimY: TROUGH_RIM_Y_M,
      waterLevelY: TROUGH_WATER_Y_M,
      bounds: Object.freeze({
        minX: lx(trX0 + 2),
        maxX: lx(trX1 - 2),
        minZ: lz(trZ0 + 2),
        maxZ: lz(trZ1 - 2),
      }),
      outlet: Object.freeze({ x: lx(trX0 + 8), y: TROUGH_FLOOR_Y_M, z: lz(trZ0 + 4) }),
    }),
  ]);

  const builtFacilities = Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'north_fieldstone_cabin_hearth',
        floor: 0,
        position: Object.freeze({ x: lx(CX), y: ly(F1_FLOOR + 2), z: lz(PLAN_C + 2) }),
        flueTop: Object.freeze({ x: lx(CX), y: ly(RIDGE_Y + 20), z: lz(PLAN_C - 4) }),
        throughFlue: true,
        flueClearVoxels: 6,
      }),
    ]),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'forester_hearth_main_hall',
        kind: 'forester_antler_cabin',
        floorId: 0,
        floorY: ly(F1_FLOOR),
        ceiling: ly(F2_FLOOR - 2),
        x: lx(CX),
        z: lz(CZ),
        hx: +(((PLAN_B - PLAN_A - 8) * 0.5 * VS).toFixed(4)),
        hz: +(((PLAN_D - PLAN_C - 8) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([
          Object.freeze({ x: lx(CX), z: lz(PLAN_D - 2), hx: +(DOOR_HALF * VS).toFixed(4), hz: +(4 * VS).toFixed(4) }),
        ]),
        windows: Object.freeze([]),
        stairs: Object.freeze([
          Object.freeze({ x: lx(PLAN_B - 13), z: lz(PLAN_D - 45), hx: +(7 * VS).toFixed(4), hz: +(28 * VS).toFixed(4) }),
        ]),
      }),
      Object.freeze({
        id: 'upper_ranger_bunk_and_pelt_loft',
        kind: 'forester_antler_cabin',
        floorId: 1,
        floorY: ly(F2_FLOOR),
        ceiling: ly(PLATE),
        x: lx(CX),
        z: lz(CZ),
        hx: +(((PLAN_B - PLAN_A - 8) * 0.5 * VS).toFixed(4)),
        hz: +(((PLAN_D - PLAN_C - 8) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([
          Object.freeze({ x: lx(PLAN_B - 13), z: lz(PLAN_D - 45), hx: +(7 * VS).toFixed(4), hz: +(28 * VS).toFixed(4) }),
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
    facilities: builtFacilities,
    waterBasins: builtWaterBasins,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: lx(CX - 6), z: lz(CZ), tag: 'forester_hunting_table', reservedOnly: true }),
      Object.freeze({ floor: 0, x: lx(28), z: lz(CZ), tag: 'west_smokehouse_curing_rack', reservedOnly: true }),
      Object.freeze({ floor: 1, x: lx(PLAN_A + 20), z: lz(PLAN_C + 16), tag: 'ranger_bunk_cot', reservedOnly: true }),
    ]),
  });

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'porch_windproof_oil_lantern_west',
      kind: 'pendulum_sway',
      pivot: Object.freeze([lx(CX - 22), ly(F2_FLOOR - 8), lz(PLAN_D + 18)]),
      axis: Object.freeze([0, 0, 1]),
      amplitudeRad: 0.06,
      frequencyHz: 0.55,
    }),
  ]);

  const h = finish(id, g, ctx, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes: buildGlassPanes(lx, ly, lz),
    clothParts: buildClothParts(lx, ly, lz),
    kineticParts: Object.freeze([]),
  });

  // Shift vertex Y buffers directly by ORIGIN_Y for BOTH LOD0 and LOD1, updating buf.bounds too
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  // Mount required metadata references on returned handle
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = builtInteriorMeta;
  h.kineticParts = Object.freeze([]);
  h.kineticMetadata = kineticMetadata;

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.3125},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.4125},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.3125},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0894,"y":0,"z":0.0656},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0894,"y":0,"z":-0.6844},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0894,"y":0,"z":0.0656},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0894,"y":0,"z":1.1606},"yaw":3.1416},"contactLocal":{"position":{"x":1.0894,"y":0,"z":0.4106},"yaw":3.1416},"exitLocal":{"position":{"x":1.0894,"y":0,"z":1.1606},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0894,"y":0,"z":-0.1212},"yaw":3.1416},"contactLocal":{"position":{"x":1.0894,"y":0,"z":-0.8212},"yaw":3.1416},"exitLocal":{"position":{"x":1.0894,"y":0,"z":-0.1212},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.2125},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.3625},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.2125},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.4125]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0894,0,-0.6844],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0894,0,0.4106]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0894,0,-0.8212],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.3625]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.175,11.8,9.925],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2078,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-1.8924,"z":0,"hx":2.0501,"hz":3.4675,"floorY":0,"ceiling":3.25},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":2.0901,"z":0,"hx":1.8524,"hz":3.4675,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-0.8673,0,0],[1.1639,0,0]]}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-1.8924,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[2.0901,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-2.2078,"z":0,"hx":1.7347,"hz":3.4675,"floorY":0,"ceiling":3.25},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.7747,"z":0,"hx":2.1678,"hz":3.4675,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-1.3405,0,0],[0.6908,0,0]]}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-2.2078,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.7747,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c5_rur_forester_antler_trophy_cabin_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c5_rur_forester_antler_trophy_cabin_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
function __arch46OrigBuild(...args) {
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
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
