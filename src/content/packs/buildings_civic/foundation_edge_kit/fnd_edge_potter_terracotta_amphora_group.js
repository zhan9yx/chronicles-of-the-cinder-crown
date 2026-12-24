import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'fnd_edge_potter_terracotta_amphora_group';
export const id = entryId;
export const nameZh = '陶艺铺陶罐陶瓮陈列组';
export const subGroup = 'storefront_spillout';
export const voxelSizeMeters = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh,
  waveId: 'BLD-FOUNDATION-EDGE-36',
  sliceId: 'F08',
  subGroup,
  worldRole: 'street_prop',
  voxelSizeMeters,
  footprintM: Object.freeze([1.8, 1.3, 1.0]),
  zones: Object.freeze(['market', 'commercial', 'residential']),
  backAlignedZ: 0,
  flushBackFace: true,
  dryShell: true,
});

const W = 36;
const H = 26;
const D = 20;

const STONE_LIGHT = 0xa39885;
const STONE_MID = 0x827868;
const STONE_DARK = 0x5d564b;
const MORTAR = 0x3b3730;
const MOSS_DARK = 0x3e5232;
const MOSS_MID = 0x546e41;

const TIMBER_DARK = 0x453120;
const TIMBER_MID = 0x61452d;
const TIMBER_LIGHT = 0x7f5e3f;
const IRON_DARK = 0x252a30;
const IRON_EDGE = 0x49535e;

const TERRA_BASE = 0xb5643e;
const TERRA_LIGHT = 0xc97b52;
const TERRA_DARK = 0x8c4628;
const TERRA_SOOT = 0x663722;

const GLAZE_COBALT = 0x38587a;
const GLAZE_COBALT_LIGHT = 0x4f78a1;
const GLAZE_CELADON = 0x5a7f6d;
const GLAZE_OCHRE = 0xc29348;
const GLAZE_CREAM = 0xd9cbb0;

const ashlarPaint = paint('ashlar', STONE_MID, { blockW: 6, courseH: 3, variance: 0.06, mortar: true });
const timberPaint = paint('timber', TIMBER_MID, { plankW: 3, plankLen: 14, variance: 0.05, plane: 'xz' });
const terraPaint = paint('tile', TERRA_BASE, { courseH: 2, blockW: 3, variance: 0.06, mortar: false });
const cobaltGlaze = paint('glaze', GLAZE_COBALT, { variance: 0.06 });
const celadonGlaze = paint('glaze', GLAZE_CELADON, { variance: 0.06 });
const ochreGlaze = paint('glaze', GLAZE_OCHRE, { variance: 0.06 });

function drawHandle(g, x0, yTop, yBot, z, dirX, reach, col, mat) {
  strand(
    g,
    [
      [x0, yTop, z],
      [x0 + dirX * reach, yTop - 1, z],
      [x0 + dirX * reach, yBot + 1, z],
      [x0, yBot, z],
    ],
    col,
    0,
    mat,
  );
}

function drawBowlStack(g, cx, cz, yBase, count, radius, colA, colB) {
  for (let i = 0; i < count; i++) {
    const y = yBase + i * 2;
    const r = Math.max(1.5, radius - (i === 0 ? 0 : 0.15));
    lathe(
      g,
      cx,
      cz,
      [
        [y, Math.max(1, r - 1)],
        [y + 1, r],
      ],
      (x, ly, z) => (ly === y + 1 ? colB : colA),
      'glaze',
    );
    // Hollow dark interior hint on topmost bowl
    if (i === count - 1) {
      g.set(cx, y + 1, cz, 0x3b3530, 'stone');
    }
  }
}

export function build(buildId = entryId, ctx = {}) {
  const g = grid(W, H, D, voxelSizeMeters);

  // 1. Flagstone plinth mat grounded at y = 0..1, flush back at z = 0
  for (let z = 0; z <= 17; z++) {
    for (let x = 0; x <= 35; x++) {
      // Slightly chamfer front corners only, keep back flush at z=0
      if (z === 17 && (x === 0 || x === 35)) continue;
      const isMortar = (x % 6 === 0 && z > 0) || (z % 5 === 0 && z > 0);
      const isFrontRim = z === 17 || x === 0 || x === 35;
      g.set(x, 0, z, isMortar ? MORTAR : STONE_DARK, 'stone');
      if (z <= 16 && x >= 1 && x <= 34) {
        g.set(x, 1, z, isFrontRim ? STONE_DARK : (isMortar ? MORTAR : ashlarPaint(x, 1, z)), 'ashlar');
      }
    }
  }
  // Subtle mossy crevices near stone edges
  for (const [mx, mz] of [[1, 16], [2, 16], [11, 15], [22, 16], [33, 15], [34, 14]]) {
    g.set(mx, 1, mz, ((mx + mz) & 1) ? MOSS_DARK : MOSS_MID, 'foliage');
  }

  // 2. Low rear dressed-ashlar curb backing flush at z = 0 (y = 1..9 left, y = 1..4 center-right)
  g.box(1, 2, 0, 14, 8, 9, ashlarPaint, 'ashlar');
  // Molded stone cap on left plinth
  g.box(0, 8, 0, 15, 8, 10, (x, y, z) => (x === 0 || x === 15 || z === 10 ? STONE_LIGHT : STONE_MID), 'ashlar');
  // Rear low splash curb behind timber bench flush at z = 0
  g.box(15, 2, 0, 34, 4, 1, ashlarPaint, 'ashlar');

  // 3. Tall lathe-turned terracotta amphora standing on left stone plinth (cx=7, cz=5, y=9..24)
  lathe(
    g,
    7,
    5,
    [
      [9, 1.5],
      [11, 2.2],
      [14, 3.8],
      [17, 3.6],
      [19, 2.0],
      [21, 1.6],
      [23, 1.8],
      [24, 2.4],
    ],
    (x, y, z) => {
      if (y === 9 || y === 10) return TERRA_SOOT;
      if (y === 16) return TERRA_LIGHT;
      if (y === 15 || y === 23) return TERRA_DARK;
      return terraPaint(x, y, z);
    },
    'tile',
  );
  // Dark interior lip opening
  g.box(6, 24, 4, 8, 24, 6, TERRA_SOOT, 'tile');
  // Twin curved amphora handles solidly joined to neck & shoulder
  drawHandle(g, 5, 21, 17, 5, -1, 2, TERRA_DARK, 'tile');
  drawHandle(g, 9, 21, 17, 5, 1, 2, TERRA_DARK, 'tile');

  // 4. Low wooden ring stand + wide-bellied terracotta urn (cx=12, cz=13, y=2..14)
  lathe(g, 12, 13, [[2, 3.4], [3, 3.0]], TIMBER_DARK, 'timber');
  lathe(
    g,
    12,
    13,
    [
      [3, 2.0],
      [5, 3.6],
      [8, 4.3],
      [11, 3.6],
      [13, 2.3],
      [14, 2.7],
    ],
    (x, y, z) => {
      if (y <= 4) return TERRA_SOOT;
      if (y === 9) return GLAZE_CREAM;
      if (y === 8 || y === 10) return TERRA_DARK;
      return terraPaint(x, y, z);
    },
    'tile',
  );
  g.ellipsoid(12, 14, 13, 1.5, 0.5, 1.5, TERRA_SOOT, 'tile');
  // Small lug handles on urn shoulder
  drawHandle(g, 8, 12, 9, 13, -1, 1, TERRA_DARK, 'tile');
  drawHandle(g, 16, 12, 9, 13, 1, 1, TERRA_DARK, 'tile');

  // 5. Potter's low timber display bench (x = 17..33, z = 1..10, y = 2..8, flush rear against curb)
  // Four stout legs anchored at y = 2
  for (const lx of [18, 31]) {
    for (const lz of [1, 8]) {
      g.box(lx, 2, lz, lx + 1, 7, lz + 1, TIMBER_DARK, 'timber');
      // Iron foot collar
      g.box(lx, 2, lz, lx + 1, 2, lz + 1, IRON_DARK, 'iron');
    }
  }
  // Stretcher rails connecting legs
  g.box(19, 4, 2, 30, 4, 2, TIMBER_MID, 'timber');
  g.box(19, 4, 8, 30, 4, 8, TIMBER_MID, 'timber');
  g.box(18, 4, 2, 19, 4, 8, TIMBER_MID, 'timber');
  g.box(31, 4, 2, 32, 4, 8, TIMBER_MID, 'timber');
  // Planked bench tabletop
  g.box(17, 8, 0, 33, 8, 10, timberPaint, 'timber');
  g.box(17, 7, 9, 33, 7, 9, TIMBER_DARK, 'timber');
  // Iron corner brackets on bench top
  for (const bx of [17, 33]) {
    g.box(bx, 7, 10, bx, 8, 10, IRON_EDGE, 'forged_metal');
  }

  // 6. Glazed stoneware vessels on bench top (y = 9+)
  // Cobalt glazed jug (cx=20, cz=5, y=9..18)
  lathe(
    g,
    20,
    5,
    [
      [9, 1.8],
      [11, 2.5],
      [14, 2.2],
      [16, 1.3],
      [18, 1.6],
    ],
    (x, y, z) => (y === 18 || y === 12 ? GLAZE_COBALT_LIGHT : cobaltGlaze(x, y, z)),
    'glaze',
  );
  drawHandle(g, 22, 17, 13, 5, 1, 1, GLAZE_COBALT_LIGHT, 'glaze');
  // Pouring lip spout
  g.set(18, 18, 5, GLAZE_COBALT_LIGHT, 'glaze');

  // Ochre & cream banded pitcher (cx=26, cz=4, y=9..16)
  lathe(
    g,
    26,
    4,
    [
      [9, 1.4],
      [11, 2.0],
      [13, 1.8],
      [15, 1.2],
      [16, 1.4],
    ],
    (x, y, z) => (y === 12 ? GLAZE_CREAM : ochreGlaze(x, y, z)),
    'glaze',
  );
  drawHandle(g, 28, 15, 12, 4, 1, 1, GLAZE_OCHRE, 'glaze');

  // Stacked nested glazed bowls on bench right (cx=30, cz=7)
  drawBowlStack(g, 30, 7, 9, 3, 2.2, celadonGlaze(30, 9, 7), GLAZE_CREAM);

  // Small terracotta drinking cup in front center of bench (cx=24, cz=8)
  lathe(g, 24, 8, [[9, 1.1], [11, 1.3]], TERRA_LIGHT, 'tile');
  g.set(24, 11, 8, TERRA_SOOT, 'tile');

  // 7. Ground-level terracotta wide planter & stacked saucers (front-right, x=23..32, z=12..16)
  lathe(
    g,
    24,
    14,
    [
      [2, 2.0],
      [4, 2.7],
      [6, 3.0],
      [7, 3.2],
    ],
    (x, y, z) => (y === 2 ? TERRA_SOOT : (y === 7 ? TERRA_LIGHT : terraPaint(x, y, z))),
    'tile',
  );
  g.ellipsoid(24, 7, 14, 2.1, 0.5, 2.1, TERRA_DARK, 'tile');

  // Neat stack of spare unglazed clay saucers (cx=31, cz=13)
  drawBowlStack(g, 31, 13, 2, 3, 2.0, TERRA_BASE, TERRA_LIGHT);

  return finish(buildId, g, ctx, {
    entryId,
    spec,
    backAlignedZ: 0,
    flushBackFace: true,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
