/**
 * @file src/content/packs/furnishings/wt_02_inn_copper_washbasin_vanity.js
 * Phase 1 Dry-Container Mastercraft module (Blueprint 402B):
 * `c5_furn_inn_copper_washbasin_mirror_vanity`
 * (旅店客房铜脸盆水壶毛巾架与梳妆镜台 / Inn Guestroom Copper Washbasin Pitcher Towel-Rail and Mirror Vanity).
 *
 * Carved walnut inn guestroom washstand vanity:
 * - Grounded at y = 0 on carved walnut bracket feet with an open slatted lower towel
 *   shelf, recessed paneled cabinet doors, twin upper drawers with brass ring pulls,
 *   and a veined cream marble slab countertop with backsplash.
 * - Recessed hollow hammered-copper washbasin bowl set into the marble deck (zero
 *   baked static flat water voxels; watertight closed copper shell), declared via
 *   pure-data `fluidContainers`.
 * - Curved hammered-copper water pitcher, ceramic soap dish with olive soap bar,
 *   side forged-brass towel-rails draped with linen hand-towels (`clothParts`,
 *   `pin: 'top'`), and an arched walnut-framed vanity mirror (`glassPanes`).
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_furn_inn_copper_washbasin_mirror_vanity';

const VOXEL_SIZE = 0.015; // <= 0.02m (furnishings_and_interiors V3 standard)
const DIM_X = 92; // 1.380m (occupied x = 2..89 -> 88 voxels = 1.32m)
const DIM_Y = 116; // 1.740m (occupied y = 0..111 -> 112 voxels = 1.68m)
const DIM_Z = 60; // 0.900m (occupied z = 2..57 -> 56 voxels = 0.84m)

export const facadePlan = Object.freeze({
  a: 12,
  b: 80,
  c: 8,
  d: 50,
  grade: 6,
  plate: 108,
});

const r4 = (n) => Number(n.toFixed(4));
const r5 = (n) => Number(n.toFixed(5));

// Occupied footprint spans x = 2..89 (cx = 46), z = 2..57 (cz = 30), y = 0..111 (minY = 0)
const NOMINAL_CX = 46;
const NOMINAL_CZ = 30;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const localVec = (x, y, z) =>
  Object.freeze({
    x: r4((x - NOMINAL_CX) * VOXEL_SIZE),
    y: r4(y * VOXEL_SIZE),
    z: r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  });

const BASIN_FLOOR_VY = 46;
const BASIN_RIM_VY = 56;
const BASIN_WATER_VY = 52.5;

const COPPER_WASHBASIN = Object.freeze({
  id: 'recessed_hammered_copper_washbasin',
  kind: 'copper_washbasin',
  floorY: r4(BASIN_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(BASIN_RIM_VY * VOXEL_SIZE),
  waterY: r4(BASIN_WATER_VY * VOXEL_SIZE),
  freeboard: r4((BASIN_RIM_VY - BASIN_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(46, BASIN_FLOOR_VY, 30),
  bedYMeters: r4(BASIN_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(BASIN_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(BASIN_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 34, y0: BASIN_FLOOR_VY, z0: 18, x1: 58, y1: BASIN_RIM_VY, z1: 42 }),
  rimBoundsVoxels: Object.freeze({ x0: 31, y0: 44, z0: 15, x1: 61, y1: 57, z1: 45 }),
  min: localPos(34, BASIN_FLOOR_VY, 18),
  max: localPos(59, BASIN_RIM_VY, 43),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'recessed_hammered_copper_washbasin',
    closedShell: true,
    initialMass: 0,
    capacityL: 10,
    spillRimY: r4(BASIN_RIM_VY * VOXEL_SIZE),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'washbasin_open_top',
        kind: 'open_top',
        localPos: localVec(NOMINAL_CX, BASIN_RIM_VY, NOMINAL_CZ),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: r4(12 * VOXEL_SIZE),
      }),
      Object.freeze({
        id: 'washbasin_drain_outlet',
        kind: 'outlet',
        localPos: localVec(NOMINAL_CX, BASIN_FLOOR_VY, NOMINAL_CZ),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.025,
      }),
    ]),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([COPPER_WASHBASIN]),
  fluidContainers,
});


export const furnishingMeta = Object.freeze({
  functionalSlotType: 'storage_chest',
  storageProfile: Object.freeze({ kind: 'vanity_cabinet', slots: 10 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'c5_furn_inn_copper_washbasin_mirror_vanity_socket_freshen_up_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.84, z: 0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.04 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'vanity_cabinet_storage',
      kind: 'storage',
      socket: 'c5_furn_inn_copper_washbasin_mirror_vanity_socket_freshen_up_front',
      at: Object.freeze([0, 0.42, 0.12]),
      slots: 10,
      accepts: Object.freeze(['bowl', 'cup', 'pouch', 'parchment_sheet', 'potion_bottle']),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '旅店客房铜脸盆水壶毛巾架与梳妆镜台',
  nameZh: '旅店客房铜脸盆水壶毛巾架与梳妆镜台',
  nameEn: 'Inn Guestroom Copper Washbasin Pitcher Towel-Rail and Mirror Vanity',
  lore: '雕花胡桃木旅店客房盥洗梳妆台，大理石台面内嵌捶打红铜脸盆，配曲颈铜水壶、瓷皂碟、拱顶胡桃木梳妆镜与两侧黄铜毛巾架。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  footprintW: r4(88 * VOXEL_SIZE),
  footprintD: r4(56 * VOXEL_SIZE),
  totalHeightM: r4(112 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  fluidContainers,
  tags: Object.freeze(['furnishing', 'inn', 'vanity', 'washbasin', 'mirror', 'water_feature']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'timber') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    walnutDark: coarsePaint('timber', 0x3b2416, 4),
    walnutDarkFlat: 0x3b2416,
    walnutMid: coarsePaint('timber', 0x593722, 4),
    walnutMidFlat: 0x593722,
    walnutWarm: coarsePaint('timber', 0x764c30, 4),
    walnutWarmFlat: 0x764c30,
    marbleCream: coarsePaint('plaster', 0xebe5d9, 5),
    marbleVein: 0xc9c2b6,
    copperDeep: 0x994c2c,
    copperMid: 0xc4693d,
    copperBright: 0xdf8956,
    brass: 0xc79b42,
    brassBright: 0xe2b95c,
    mirrorBack: 0x93a8b5,
    ceramicWhite: 0xf2eee4,
    soapOlive: 0x8ea36b,
    towelLinen: 0xeee7d5,
    towelStripe: 0x9c4136,
    rugBase: coarsePaint('silk', 0x6b3a34, 4),
    rugTrim: 0xc9a362,
  };

  // =========================================================================
  // 1. WOVEN GUESTROOM FLOOR MAT & CARVED WALNUT WASHSTAND CABINET (y = 0..52)
  // =========================================================================
  // Low woven guestroom bath runner mat grounding the footprint (x = 2..89, z = 2..57, y = 0..1)
  clampBox(g, 8, 0, 6, 83, 0, 57, P.rugBase, 'fabric');
  clampBox(g, 10, 0, 8, 81, 0, 55, P.rugTrim, 'fabric');
  clampBox(g, 12, 0, 10, 79, 0, 53, P.rugBase, 'fabric');

  // Four carved walnut corner feet grounded at y = 0..7
  for (const [fx, fz] of [[15, 11], [77, 11], [15, 47], [77, 47]]) {
    clampBox(g, fx - 2, 0, fz - 2, fx + 2, 7, fz + 2, P.walnutDarkFlat);
    clampBox(g, fx - 3, 0, fz - 3, fx + 3, 2, fz + 3, P.walnutMidFlat);
    clampBox(g, fx - 2, 2, fz - 2, fx + 2, 3, fz + 2, P.brass, 'brass');
  }
  // Open slatted lower walnut towel shelf (y = 8..10) holding folded guestroom towels
  clampBox(g, 14, 8, 10, 78, 10, 48, P.walnutMid);
  for (let sx = 20; sx <= 72; sx += 6) {
    g.clearBox(sx, 8, 14, sx + 2, 10, 44);
  }
  // Folded spare linen towel stack resting on the lower shelf
  clampBox(g, 24, 11, 20, 44, 14, 38, P.towelLinen, 'fabric');
  clampBox(g, 25, 15, 21, 43, 17, 37, P.towelLinen, 'fabric');
  clampBox(g, 24, 13, 20, 44, 13, 38, P.towelStripe, 'fabric');

  // Main walnut washstand cabinet carcass (x = 14..78, z = 10..48, y = 18..51)
  clampBox(g, 14, 18, 10, 78, 51, 48, P.walnutMid);
  // Corner carved pilasters & base/crown cabinet moldings
  clampBox(g, 13, 18, 9, 79, 20, 49, P.walnutDarkFlat);
  clampBox(g, 13, 49, 9, 79, 51, 49, P.walnutDarkFlat);
  for (const cx of [14, 75]) {
    clampBox(g, cx, 18, 47, cx + 3, 51, 49, P.walnutDarkFlat);
    clampBox(g, cx, 18, 9, cx + 3, 51, 11, P.walnutDarkFlat);
  }
  // Twin recessed paneled cabinet doors on front (y = 21..39, z = 47..49)
  for (const [dx0, dx1] of [[20, 44], [48, 72]]) {
    clampBox(g, dx0, 22, 47, dx1, 38, 49, P.walnutDarkFlat);
    clampBox(g, dx0 + 3, 25, 48, dx1 - 3, 35, 49, P.walnutWarm);
    // Forged-brass ring pull handle
    const px = dx0 === 20 ? dx1 - 3 : dx0 + 3;
    clampBox(g, px - 1, 29, 49, px + 1, 31, 50, P.brassBright, 'brass');
  }
  // Twin upper vanity drawers (y = 41..48, z = 47..49) with brass knobs
  for (const [dx0, dx1] of [[20, 44], [48, 72]]) {
    clampBox(g, dx0, 41, 47, dx1, 48, 49, P.walnutWarm);
    clampBox(g, dx0, 41, 49, dx1, 41, 49, P.walnutDarkFlat);
    const mx = Math.round((dx0 + dx1) * 0.5);
    clampBox(g, mx - 2, 44, 49, mx + 2, 45, 50, P.brassBright, 'brass');
  }
  // Recessed walnut side relief panels on West & East flanks
  for (const sx of [13, 79]) {
    clampBox(g, sx, 23, 15, sx, 46, 43, P.walnutWarmFlat);
    clampBox(g, sx, 26, 19, sx, 43, 39, P.walnutDarkFlat);
  }

  // =========================================================================
  // 2. VEINED MARBLE SLAB COUNTERTOP & HOLLOW HAMMERED-COPPER WASHBASIN
  //    (STRICTLY HOLLOW WATERTIGHT SHELL - ZERO BAKED STATIC WATER VOXELS!)
  // =========================================================================
  // Beveled veined cream marble countertop slab (x = 12..80, z = 8..50, y = 52..55)
  clampBox(g, 12, 52, 8, 80, 55, 50, P.marbleCream, 'ashlar');
  // Subtle grey marble veining streaks
  for (let x = 16; x <= 76; x += 14) {
    clampBox(g, x, 55, 12, x + 5, 55, 46, P.marbleVein, 'ashlar');
  }
  // Rear marble backsplash plinth (x = 12..80, z = 8..11, y = 56..62)
  clampBox(g, 12, 56, 8, 80, 62, 11, P.marbleCream, 'ashlar');
  clampBox(g, 12, 62, 8, 80, 62, 11, P.marbleVein, 'ashlar');

  // Recessed Hammered-Copper Washbasin Bowl centered at (x = 46, z = 30)
  // Carve cabinet & marble cavity first
  g.ellipsoid(46, 54, 30, 14, 11, 14, 0);
  // Reinforce watertight solid copper under-floor backing at y = 44
  g.ellipsoid(46, 44, 30, 9, 0.7, 9, P.copperDeep, 'brass');
  // Sculpt outer hammered-copper basin shell (radius 14..15, floor at y = 44..45, rim at y = 56)
  for (let y = 45; y <= 56; y += 1) {
    const t = (y - 45) / 11;
    const outerR = Math.round(8 + 6.5 * Math.sqrt(t));
    const col = y >= 55 ? P.copperBright : y % 3 === 0 ? P.copperDeep : P.copperMid;
    g.ellipsoid(46, y, 30, outerR, 0.7, outerR, col, 'brass');
  }
  // Carve strictly hollow interior bowl cavity (floor at y = 46, completely empty above!)
  for (let y = 46; y <= 58; y += 1) {
    const t = Math.min(1, (y - 46) / 10);
    const innerR = Math.max(6, Math.round(6 + 6.2 * Math.sqrt(t)));
    g.ellipsoid(46, y, 30, innerR, 0.7, innerR, 0);
  }
  // Brass drain rosette centered at basin floor (y = 45)
  clampBox(g, 45, 45, 29, 47, 45, 31, P.brass, 'brass');

  // =========================================================================
  // 3. CURVED COPPER WATER PITCHER, SOAP DISH & SIDE BRASS TOWEL-RAILS
  // =========================================================================
  // Curved Hammered-Copper Water Pitcher (`铜水壶`) on right marble deck (x = 69, z = 24, y = 56..74)
  const px = 69;
  const pz = 24;
  const pitcherProfile = [
    [56, 4], [57, 5], [59, 6], [62, 6.5], [65, 5.5], [68, 3.5], [71, 3], [73, 4], [74, 4.5],
  ];
  for (let i = 1; i < pitcherProfile.length; i += 1) {
    const [y0, r0] = pitcherProfile[i - 1];
    const [y1, r1] = pitcherProfile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      const col = y >= 72 ? P.copperBright : y % 3 === 0 ? P.copperDeep : P.copperMid;
      g.ellipsoid(px, y, pz, r, 0.6, r, col, 'brass');
    }
  }
  // Hollow pitcher mouth
  g.clearBox(px - 2, 72, pz - 2, px + 2, 75, pz + 2);
  // Pinched pouring spout pointing West toward washbasin
  clampBox(g, px - 6, 72, pz - 1, px - 3, 74, pz + 1, P.copperBright, 'brass');
  // Curved brass C-handle on East side of pitcher
  clampBox(g, px + 4, 71, pz - 1, px + 8, 72, pz + 1, P.brass, 'brass');
  clampBox(g, px + 7, 61, pz - 1, px + 8, 71, pz + 1, P.brass, 'brass');
  clampBox(g, px + 5, 60, pz - 1, px + 8, 61, pz + 1, P.brass, 'brass');

  // Glazed ceramic soap dish & olive soap bar on left marble deck (x = 22, z = 34, y = 56..59)
  clampBox(g, 18, 56, 31, 26, 57, 37, P.ceramicWhite, 'glaze');
  clampBox(g, 20, 58, 32, 24, 59, 36, P.soapOlive, 'plaster');

  // Left & Right Side Forged-Brass Towel-Rails (`毛巾架`) extending to x = 2 and x = 89
  // West towel-rail (x = 2..13, z = 18..42, y = 44..47)
  clampBox(g, 4, 44, 18, 13, 46, 20, P.brass, 'brass');
  clampBox(g, 4, 44, 40, 13, 46, 42, P.brass, 'brass');
  clampBox(g, 2, 44, 16, 4, 46, 44, P.brassBright, 'brass');
  // East towel-rail (x = 79..89, z = 18..42, y = 44..47)
  clampBox(g, 79, 44, 18, 87, 46, 20, P.brass, 'brass');
  clampBox(g, 79, 44, 40, 87, 46, 42, P.brass, 'brass');
  clampBox(g, 87, 44, 16, 89, 46, 44, P.brassBright, 'brass');

  // =========================================================================
  // 4. ARCHED WALNUT-FRAMED VANITY MIRROR (`glassPanes`, y = 62..111)
  // =========================================================================
  // Twin carved walnut mirror stanchions rising from backsplash (x = 18..22 & 70..74)
  for (const sx of [18, 70]) {
    clampBox(g, sx, 62, 8, sx + 4, 98, 13, P.walnutDarkFlat);
    clampBox(g, sx + 1, 64, 13, sx + 3, 96, 14, P.walnutWarmFlat);
    clampBox(g, sx + 1, 99, 9, sx + 3, 103, 12, P.brassBright, 'brass');
  }
  // Lower mirror sill & dark-silvered backing plate (x = 22..70, y = 63..105, z = 9..11)
  clampBox(g, 22, 62, 8, 70, 65, 13, P.walnutDarkFlat);
  clampBox(g, 23, 66, 9, 69, 98, 10, P.mirrorBack, 'glass');
  // Sculpted arched walnut crown frame (y = 95..111)
  for (let x = 20; x <= 72; x += 1) {
    const dx = (x - 46) / 26;
    const archY = Math.round(96 + 12 * Math.sqrt(Math.max(0, 1 - dx * dx)));
    clampBox(g, x, archY - 3, 8, x, archY, 13, P.walnutDarkFlat);
    clampBox(g, x, archY - 1, 13, x, archY, 14, P.walnutWarmFlat);
    if (x >= 23 && x <= 69 && archY - 4 >= 96) {
      clampBox(g, x, 96, 9, x, archY - 4, 10, P.mirrorBack, 'glass');
    }
  }
  // Carved brass shell-crest medallion at mirror apex (y = 107..111)
  clampBox(g, 42, 107, 9, 50, 111, 13, P.walnutDarkFlat);
  clampBox(g, 44, 108, 13, 48, 110, 14, P.brassBright, 'brass');

  // =========================================================================
  // 5. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const toLocal = (x, y, z) =>
    Object.freeze([
      r5((x - cx) * VOXEL_SIZE),
      r5((y - minVY) * VOXEL_SIZE),
      r5((z - cz) * VOXEL_SIZE),
    ]);

  // Reflective vanity mirror pane
  const glassPanes = Object.freeze([
    Object.freeze({
      position: toLocal(46, 82, 11.4),
      size: Object.freeze([r4(44 * VOXEL_SIZE), r4(34 * VOXEL_SIZE)]),
      tint: 0xd9eef7,
    }),
  ]);

  // Draped linen hand-towels hanging from the West and East side brass towel-rails (`pin: 'top'`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: toLocal(3.0, 34.5, 30),
      size: Object.freeze([r4(18 * VOXEL_SIZE), r4(21 * VOXEL_SIZE)]),
      rotation: Object.freeze([0, r5(-Math.PI * 0.5), 0]),
      tint: P.towelLinen,
      pin: 'top',
      amplitude: 0.025,
      phase: 0.0,
    }),
    Object.freeze({
      position: toLocal(88.0, 35.5, 30),
      size: Object.freeze([r4(16 * VOXEL_SIZE), r4(19 * VOXEL_SIZE)]),
      rotation: Object.freeze([0, r5(Math.PI * 0.5), 0]),
      tint: P.towelStripe,
      pin: 'top',
      amplitude: 0.025,
      phase: 0.9,
    }),
  ]);

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    glassPanes,
    clothParts,
    kineticParts: Object.freeze([]),
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  fluidContainers,
  furnishingMeta,
  atomicSpec,
  spec,
  build,
});
