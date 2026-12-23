/**
 * @file src/content/packs/flora/fw_02_blackberry_bramble_hedge.js
 * Skill 15 Mastercraft Flora & Landform module (FW-02 Seat 4):
 * `c5_flr_wild_blackberry_bramble_hedge` (野黑莓与蔷薇荆棘田埂绿篱 / Wild Blackberry and Briar-Rose Field Bramble Hedge).
 *
 * Rural hedgerow and field-margin botanical landmark:
 * - Grounded at y = 0 on meadow turf and a weathered dry-stone field-ridge bank with mossy
 *   cobbles and a rustic timber boundary stake with split-rail stub.
 * - Dense arching tangled blackberry and briar-rose thorny canes supporting layered
 *   dark-emerald and sunlit-sage serrated foliage clusters.
 * - Hanging clusters of ripe glossy black-purple and unripe crimson blackberries, wild
 *   five-petal pale-pink and white briar roses with golden stamens, and meadow wildflowers
 *   fringing the hedge base.
 */

import { finish, grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_flr_wild_blackberry_bramble_hedge';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.04; // <= 0.05m flora_and_landforms standard
const DIM_X = 160; // 6.40m long hedgerow segment
const DIM_Y = 80; // 3.20m vertical envelope
const DIM_Z = 80; // 3.20m deep across field-ridge bank

const CX = 80;
const CZ = 40;

export const facadePlan = Object.freeze({
  a: 4,
  b: 155,
  c: 4,
  d: 75,
  grade: 0,
  plate: 66,
});

const r3 = (n) => Number(n.toFixed(3));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(64 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
});

export const kineticMetadata = Object.freeze({
  motionType: 'hedgerow_bramble_wind_rustle',
  windResponsive: true,
  canopyRustleAmplitudeMeters: 0.03,
  wildflowerSwayFrequencyHz: 0.55,
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '野黑莓与蔷薇荆棘田埂绿篱',
  nameZh: '野黑莓与蔷薇荆棘田埂绿篱',
  nameEn: 'Wild Blackberry and Briar-Rose Field Bramble Hedge',
  lore: '田垄干砌青苔卵石矮埂与风化橡木界桩之上，拱生纠结的野黑莓与蔷薇荆棘枝条，层叠深翠与向阳鼠尾草绿锯齿叶丛，缀满熟透黑紫与半熟绯红黑莓果簇、淡粉与雪白五瓣金蕊野蔷薇，埂脚遍生雏菊与毛茛野花。',
  category: 'flora',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'rural_meadow_hedgerows',
  grade: 0,
  footprintW: r3(152 * VOXEL_SIZE),
  footprintD: r3(72 * VOXEL_SIZE),
  totalHeightM: r3(72 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['flora', 'hedgerow', 'blackberry', 'briar_rose', 'bramble', 'meadow']),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Organic serrated foliage tuft cluster
function addFoliageCluster(g, cx, cy, cz, rx, ry, rz, P, sunlit) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
    for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z += 1) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        if (x < 4 || x > 155 || y < 5 || y >= DIM_Y - 1 || z < 4 || z > 75) continue;
        const nx = (x - cx) / Math.max(1, rx);
        const ny = (y - cy) / Math.max(1, ry);
        const nz = (z - cz) / Math.max(1, rz);
        const d2 = nx * nx + ny * ny + nz * nz;
        const serrate = Math.sin(x * 0.9 + y * 0.7) * 0.14 + Math.cos(z * 0.8 - y * 0.6) * 0.12;
        if (d2 <= 1.0 + serrate) {
          let col;
          if (ny > 0.35 && sunlit) {
            col = (x + z) % 3 === 0 ? P.leafSunlit : P.leafSage;
          } else if (ny > 0.0) {
            col = (x + y) % 2 === 0 ? P.leafMid : P.leafEmerald;
          } else {
            col = P.leafDeep;
          }
          g.set(x, y, z, col, 1);
        }
      }
    }
  }
}

// Five-petal wild briar rose blossom with golden stamen center
function addBriarRose(g, cx, cy, cz, faceDirZ, isWhite, P) {
  const petalMain = isWhite ? P.roseWhite : P.rosePink;
  const petalOuter = isWhite ? P.rosePale : P.rosePinkDeep;
  const z = Math.round(cz);
  // 5-petal star arrangement facing outward along +/-Z
  const offsets = [
    [0, 2],
    [2, 1],
    [1, -2],
    [-1, -2],
    [-2, 1],
  ];
  for (const [dx, dy] of offsets) {
    clampBox(g, cx + dx - 1, cy + dy, z, cx + dx + 1, cy + dy, z, petalOuter);
    clampBox(g, cx + Math.round(dx * 0.5), cy + Math.round(dy * 0.5), z + faceDirZ, cx + Math.round(dx * 0.5), cy + Math.round(dy * 0.5), z + faceDirZ, petalMain);
  }
  // Golden stamen boss in the blossom center
  clampBox(g, cx, cy, z + faceDirZ, cx, cy, z + faceDirZ, P.stamenGold);
  clampBox(g, cx, cy, z, cx, cy, z, P.stamenGold);
}

// Hanging blackberry berry cluster (ripe glossy black-purple + unripe crimson drupelets)
function addBlackberryCluster(g, cx, cy, cz, P) {
  // Tiny green stem
  clampBox(g, cx, cy + 2, cz, cx, cy + 3, cz, P.caneGreen);
  // Central ripe glossy black-purple berry
  clampBox(g, cx - 1, cy - 1, cz - 1, cx + 1, cy + 1, cz + 1, P.berryBlack);
  g.set(cx, cy + 1, cz + 1, P.berryPurpleGloss, 1);
  g.set(cx, cy + 1, cz - 1, P.berryPurpleGloss, 1);
  // Flanking secondary ripe & unripe crimson berries
  clampBox(g, cx + 2, cy - 2, cz, cx + 3, cy, cz + 1, P.berryCrimson);
  clampBox(g, cx - 3, cy - 1, cz, cx - 2, cy, cz + 1, P.berryPurpleGloss);
  g.set(cx - 2, cy - 2, cz, P.berryUnripe, 1);
}

// Meadow wildflower clump along the hedge base
function addWildflowerClump(g, cx, baseY, cz, kind, P) {
  const stemOffsets = [
    [0, 0, 7],
    [-3, 2, 6],
    [3, -2, 8],
    [2, 3, 5],
    [-2, -3, 6],
  ];
  for (const [dx, dz, h] of stemOffsets) {
    clampBox(g, cx + dx, baseY, cz + dz, cx + dx, baseY + h - 1, cz + dz, P.grassBright);
    const fx = cx + dx;
    const fy = baseY + h;
    const fz = cz + dz;
    if (kind === 'daisy') {
      clampBox(g, fx - 1, fy, fz, fx + 1, fy, fz, P.roseWhite);
      clampBox(g, fx, fy, fz - 1, fx, fy, fz + 1, P.roseWhite);
      g.set(fx, fy, fz, P.stamenGold, 1);
    } else if (kind === 'buttercup') {
      clampBox(g, fx - 1, fy, fz - 1, fx + 1, fy, fz + 1, P.buttercupGold);
    } else {
      clampBox(g, fx - 1, fy, fz, fx + 1, fy, fz, P.meadowBlue);
      g.set(fx, fy + 1, fz, P.meadowBlue, 1);
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    soilDark: coarsePaint('ashlar', 0x453526, 6),
    soilMid: coarsePaint('ashlar', 0x5c4734, 6),
    turfDark: coarsePaint('ashlar', 0x3b5c2e, 6),
    turfMid: coarsePaint('ashlar', 0x4f7539, 6),
    cobbleDark: coarsePaint('ashlar', 0x5d6166, 6),
    cobbleMid: coarsePaint('ashlar', 0x7c8187, 6),
    cobbleWarm: 0x948c7e,
    mossLush: 0x4b7838,
    mossBright: 0x6c994a,
    stakeBark: coarsePaint('timber', 0x59422e, 6),
    stakeSilver: 0x857869,
    hempTwine: 0xc9b182,
    caneDark: 0x472d24,
    caneReddish: 0x6e362c,
    caneGreen: 0x4e6e36,
    thornPale: 0xa89274,
    leafDeep: 0x1f4526,
    leafEmerald: 0x2d5e31,
    leafMid: 0x41783c,
    leafSage: 0x648f50,
    leafSunlit: 0x84ad62,
    berryBlack: 0x1b1622,
    berryPurpleGloss: 0x3d244a,
    berryCrimson: 0x9c2635,
    berryUnripe: 0x8fa349,
    rosePink: 0xe69eb4,
    rosePinkDeep: 0xc9738e,
    rosePale: 0xf2dce3,
    roseWhite: 0xf5f2eb,
    stamenGold: 0xe8b93a,
    grassDark: 0x3a662e,
    grassBright: 0x619143,
    buttercupGold: 0xf0c435,
    meadowBlue: 0x5a8ac4,
  };

  // =========================================================================
  // 1. ORGANIC SOIL / MOSS / LEAF-LITTER SKIRT & DRY-STONE RIDGE BANK (y = 0..17)
  // =========================================================================
  // Replace rigid rectangular tray base with an undulating scalloped organic earth skirt
  const litterWarm = 0x6b472b;
  const litterOchre = 0x875c34;
  for (let z = 3; z <= 76; z += 1) {
    for (let x = 3; x <= 156; x += 1) {
      const u = (x - CX) / 73;
      const v = (z - CZ) / 34;
      // Rounded stadium-like superellipse with organic multi-harmonic scalloped edge
      const rad = Math.pow(Math.pow(Math.abs(u), 2.8) + Math.pow(Math.abs(v), 2.2), 1 / 2.4);
      const wave =
        Math.sin(x * 0.14 + z * 0.08) * 0.08 +
        Math.cos(x * 0.09 - z * 0.17) * 0.06 +
        Math.sin(x * 0.31 + z * 0.27) * 0.04;
      const edge = 0.96 + wave;
      if (rad > edge) continue;

      const t = 1 - rad / edge; // 1 in center -> 0 at feathered rim
      // Solid grounded y=0 footprint across the entire skirt
      const h = t > 0.32 ? 4 : t > 0.16 ? 3 : t > 0.07 ? 2 : 1;
      for (let y = 0; y < h; y += 1) {
        g.set(x, y, z, y === 0 ? P.soilDark : P.soilMid, 1);
      }
      // Top dressing: mottled meadow turf, moss patches, and fallen russet leaf-litter flecks
      const noise = ((x * 73856093) ^ (z * 19349663)) & 255;
      let topCol;
      if (t < 0.18) {
        // Outer feathered soil & fallen leaf-litter rim
        topCol = noise % 5 === 0 ? litterOchre : noise % 3 === 0 ? litterWarm : P.soilMid;
      } else if (t < 0.36 && noise % 6 === 0) {
        topCol = noise % 2 === 0 ? litterWarm : P.mossLush;
      } else {
        topCol = noise % 4 === 0 ? P.turfMid : noise % 7 === 0 ? P.mossBright : P.turfDark;
      }
      g.set(x, h - 1, z, topCol, 1);
      if (t > 0.28) {
        g.set(x, h, z, noise % 3 === 0 ? P.turfMid : P.turfDark, 1);
      }
    }
  }

  // Elevated organic earth core running along X beneath the hedge
  for (let z = 25; z <= 55; z += 1) {
    for (let x = 13; x <= 147; x += 1) {
      const dx = (x - CX) / 67;
      const dz = (z - CZ) / 15;
      const d = Math.pow(Math.abs(dx), 3.4) + Math.pow(Math.abs(dz), 2.0);
      if (d > 1.0) continue;
      const crownH = 14 + Math.round(Math.sin(x * 0.11) * 1.6 + Math.cos(z * 0.22) * 0.8);
      for (let y = 5; y <= crownH; y += 1) {
        g.set(x, y, z, y >= crownH - 1 ? P.turfDark : P.soilMid, 1);
      }
    }
  }

  // Weathered dry-stacked mossy fieldstone cobbles lining both north & south ridge faces
  for (let x = 16; x <= 142; x += 8) {
    const hS = 6 + ((x * 3) % 5);
    const hN = 6 + ((x * 5) % 5);
    const colS = x % 16 === 0 ? P.cobbleWarm : x % 24 === 0 ? P.cobbleDark : P.cobbleMid;
    const colN = x % 24 === 0 ? P.cobbleWarm : P.cobbleMid;
    const zOffS = (x % 3) - 1;
    const zOffN = ((x + 1) % 3) - 1;
    clampBox(g, x, 4, 52 + zOffS, x + 5, 4 + hS, 56 + zOffS, colS);
    clampBox(g, x + 1, 4 + hS + 1, 53 + zOffS, x + 4, 4 + hS + 1, 55 + zOffS, P.mossLush);
    clampBox(g, x, 4, 24 + zOffN, x + 5, 4 + hN, 28 + zOffN, colN);
    clampBox(g, x + 1, 4 + hN + 1, 25 + zOffN, x + 4, 4 + hN + 1, 27 + zOffN, P.mossBright);
  }
  // End-cap dry-stone cobble cairns on West & East ridge termini
  clampBox(g, 11, 4, 29, 17, 11, 51, P.cobbleDark);
  clampBox(g, 12, 12, 31, 16, 12, 49, P.mossLush);
  clampBox(g, 143, 4, 29, 149, 11, 51, P.cobbleDark);
  clampBox(g, 144, 12, 31, 148, 12, 49, P.mossBright);

  // =========================================================================
  // 2. RUSTIC TIMBER BOUNDARY STAKE & SPLIT-RAIL STUB (y = 4..57)
  // =========================================================================
  // West weathered oak boundary stake (x = 19..24, z = 46..51, y = 4..56)
  clampBox(g, 19, 4, 46, 24, 53, 51, P.stakeBark);
  clampBox(g, 20, 54, 47, 23, 56, 50, P.stakeSilver);
  // Notched weathered split-rail stub extending into the bramble thicket
  clampBox(g, 21, 31, 47, 48, 34, 50, P.stakeSilver);
  clampBox(g, 18, 30, 45, 25, 35, 52, P.hempTwine);
  // East shorter timber boundary peg (x = 138..142, z = 30..34, y = 4..45)
  clampBox(g, 138, 4, 30, 142, 42, 34, P.stakeBark);
  clampBox(g, 139, 43, 31, 141, 45, 33, P.stakeSilver);

  // =========================================================================
  // 3. SMOOTH ORGANIC ARCHING BLACKBERRY & BRIAR-ROSE CANES (y = 14..60)
  // =========================================================================
  // Sample cubic Bezier curves with 18 points so arches curve organically without sharp V-spikes
  const sampleCubicArc = (p0, p1, p2, p3, steps = 18) => {
    const pts = [];
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const u = 1 - t;
      const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
      const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
      const z = u * u * u * p0[2] + 3 * u * u * t * p1[2] + 3 * u * t * t * p2[2] + t * t * t * p3[2];
      pts.push([Math.round(x), Math.round(y), Math.round(z)]);
    }
    return pts;
  };
  const caneArcs = [
    sampleCubicArc([25, 16, 40], [31, 46, 46], [42, 50, 56], [48, 34, 61]),
    sampleCubicArc([38, 16, 36], [45, 48, 30], [56, 54, 23], [63, 36, 18]),
    sampleCubicArc([54, 16, 42], [63, 52, 49], [74, 56, 56], [82, 38, 61]),
    sampleCubicArc([70, 16, 38], [79, 54, 30], [90, 58, 24], [97, 40, 19]),
    sampleCubicArc([86, 16, 42], [96, 52, 49], [107, 56, 55], [116, 36, 60]),
    sampleCubicArc([104, 16, 36], [113, 48, 29], [123, 52, 23], [131, 34, 19]),
    sampleCubicArc([118, 16, 42], [126, 44, 48], [135, 47, 55], [142, 30, 59]),
    // Low sweeping bramble runners draping gently over the west rail & east cobbles
    sampleCubicArc([32, 16, 46], [27, 36, 49], [20, 38, 53], [15, 22, 56]),
    sampleCubicArc([132, 16, 36], [138, 32, 33], [143, 30, 29], [147, 18, 26]),
  ];
  for (let i = 0; i < caneArcs.length; i += 1) {
    const col = i % 3 === 0 ? P.caneReddish : i % 3 === 1 ? P.caneDark : P.caneGreen;
    strand(g, caneArcs[i], col, 0.9);
    // Subtle pale thorns tucked tightly along mid-arch points
    const midA = caneArcs[i][6];
    const midB = caneArcs[i][11];
    g.set(midA[0], midA[1] + 1, midA[2], P.thornPale, 1);
    g.set(midB[0], midB[1] + 1, midB[2], P.thornPale, 1);
  }

  // =========================================================================
  // 4. LAYERED DARK-EMERALD & SUNLIT-SAGE SERRATED FOLIAGE CLUSTERS
  // =========================================================================
  // Dense organic hedge spine built from overlapping multi-elevation foliage billows
  const clusters = [
    [32, 32, 40, 13, 13, 13, false],
    [48, 38, 36, 15, 16, 14, true],
    [64, 42, 44, 16, 17, 15, true],
    [80, 45, 38, 17, 18, 15, true],
    [96, 43, 44, 16, 17, 15, true],
    [112, 39, 36, 15, 16, 14, true],
    [128, 34, 42, 14, 14, 13, false],
    // Outer overhanging sunlit foliage lobes on South & North flanks
    [40, 28, 52, 10, 10, 9, true],
    [72, 34, 55, 11, 11, 9, true],
    [104, 32, 54, 11, 10, 9, true],
    [134, 26, 52, 9, 9, 8, false],
    [54, 30, 26, 10, 10, 9, true],
    [88, 34, 24, 11, 11, 9, true],
    [120, 30, 26, 10, 10, 9, true],
    // High crowning sunlit foliage tufts along the undulating top ridge (y = 56..70)
    [62, 56, 42, 10, 9, 9, true],
    [84, 60, 38, 11, 10, 10, true],
    [106, 55, 42, 10, 9, 9, true],
  ];
  for (const [cx, cy, cz, rx, ry, rz, sunlit] of clusters) {
    addFoliageCluster(g, cx, cy, cz, rx, ry, rz, P, sunlit);
  }

  // =========================================================================
  // 5. RIPE BLACK-PURPLE & CRIMSON BLACKBERRY CLUSTERS + WILD BRIAR ROSES
  // =========================================================================
  // Blackberry berry clusters hanging along South & North faces
  const southBerries = [
    [36, 26, 60],
    [50, 36, 56],
    [66, 32, 62],
    [78, 42, 60],
    [92, 30, 61],
    [108, 36, 61],
    [124, 28, 58],
    [136, 22, 58],
  ];
  for (const [bx, by, bz] of southBerries) {
    addBlackberryCluster(g, bx, by, bz, P);
  }
  const northBerries = [
    [44, 30, 21],
    [60, 38, 20],
    [76, 32, 19],
    [94, 40, 18],
    [112, 34, 20],
    [128, 28, 21],
  ];
  for (const [bx, by, bz] of northBerries) {
    addBlackberryCluster(g, bx, by, bz, P);
  }

  // Wild five-petal pale-pink & white briar roses with golden stamens
  const southRoses = [
    [32, 38, 53, 1, false],
    [46, 46, 52, 1, true],
    [60, 54, 52, 1, false],
    [72, 48, 57, 1, true],
    [86, 58, 50, 1, false],
    [98, 46, 58, 1, true],
    [114, 52, 51, 1, false],
    [128, 38, 54, 1, true],
    [80, 66, 46, 1, false],
  ];
  for (const [rx, ry, rz, dir, white] of southRoses) {
    addBriarRose(g, rx, ry, rz, dir, white, P);
  }
  const northRoses = [
    [38, 36, 25, -1, true],
    [54, 48, 23, -1, false],
    [68, 56, 25, -1, true],
    [84, 52, 20, -1, false],
    [102, 54, 24, -1, true],
    [118, 44, 22, -1, false],
    [132, 34, 26, -1, true],
  ];
  for (const [rx, ry, rz, dir, white] of northRoses) {
    addBriarRose(g, rx, ry, rz, dir, white, P);
  }

  // =========================================================================
  // 6. MEADOW WILDFLOWERS & TALL GRASS TUFTS ALONG THE HEDGE BASE (y = 3..13)
  // =========================================================================
  const flowerSpots = [
    [28, 61, 'daisy'],
    [42, 63, 'buttercup'],
    [60, 64, 'blue'],
    [82, 64, 'daisy'],
    [104, 64, 'buttercup'],
    [122, 62, 'blue'],
    [134, 60, 'daisy'],
    [30, 18, 'buttercup'],
    [50, 16, 'daisy'],
    [74, 15, 'blue'],
    [100, 16, 'daisy'],
    [122, 17, 'buttercup'],
    [134, 19, 'blue'],
  ];
  for (const [fx, fz, kind] of flowerSpots) {
    addWildflowerClump(g, fx, 3, fz, kind, P);
  }

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > 185 && gr > 175 && b > 170) return 'blossom';
    if (r > 135 && gr > 105 && b < 70) return 'blossom';
    if (b > r + 8 && r < 85 && gr < 70) return 'crop_fruit';
    if (r > gr + 25 && r > 110 && b < 75) return 'crop_fruit';
    if (gr > r + 8 && gr > b + 6) return y <= 5 ? 'moss' : 'foliage';
    if (y <= 4 && r < 95 && gr < 78) return 'soil';
    return 'bark';
  });
  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    kineticMetadata,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default build;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([6.08,2.84,2.88]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([6.08,2.84,2.88]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.65,
  amplitudeM: 0.08,
  freqHz: 0.9,
  gustResponse: 0.85,
  phaseSeed: 879,
});


function _w22aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
