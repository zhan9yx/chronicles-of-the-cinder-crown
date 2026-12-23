/**
 * @file src/content/packs/wave25a_world_enrichment/sb3_mc_wild_bandit_spike_barricade.js
 * Wave-25A Pod SB-3 standalone pure-JS voxel module:
 * `mc_wild_bandit_spike_barricade` — defensive cheval-de-frise with heavy notched
 * central timber spine beam, alternating angled sharpened stakes with scorched
 * endgrain tips, rope lashings, iron binding pins, and angular fieldstones pinning
 * the base solidly at y=0.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_wild_bandit_spike_barricade';

const VS = 0.025;
const SX = 116;
const SY = 60;
const SZ = 68;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'fabric',
  'iron',
  'stone',
]);

export const spec = Object.freeze({
  id: entryId,
  entryId,
  category: 'prop',
  name: 'Wild Bandit Spike Barricade',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([SX, SY, SZ]),
  materialKeys: MATERIAL_KEYS,
});

function buildTaperedStake(g, p0, p1, rBase, timberFn, endFn, charTipCol) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.max(1, Math.hypot(dx, dy, dz));
  const steps = Math.ceil(len * 1.5);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const isTip = t >= 0.78;
    const isScorched = t >= 0.90;
    const r = isTip
      ? Math.max(0.55, rBase * (1 - (t - 0.78) / 0.22))
      : rBase;
    const colFn = isScorched
      ? charTipCol
      : isTip
        ? endFn
        : timberFn;
    const mat = isTip ? 'endgrain' : 'timber';
    g.ellipsoid(cx, cy, cz, r, r, r, colFn, mat);
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(SX, SY, SZ, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const spineTimber = paint('timber', 0x5c3e25, { plane: 'xy', plankW: 4, plankLen: 28, variance: 0.09 });
  const stakeTimber = paint('timber', 0x725032, { plane: 'zy', plankW: 4, plankLen: 22, variance: 0.09 });
  const endFn = paint('endgrain', 0xbe9462, { variance: 0.1 });
  const stoneXY = paint('ashlar', 0x7a7872, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.11 });
  const stoneXZ = paint('ashlar', 0x85827a, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.1 });
  const ropeCol = 0xb59b6d;
  const ropeDark = 0x846d49;
  const ironFn = paint('metal', 0x454a52, { variance: 0.08 });
  const charTip = 0x2d241c;

  // Heavy notched central horizontal timber spine beam (x: 5..110, y: 19..28, z: 29..38)
  const sy0 = 19;
  const sy1 = 28;
  const sz0 = 29;
  const sz1 = 38;
  g.box(5, sy0, sz0, 110, sy1, sz1, spineTimber, 'timber');
  // Octagonal chamfer along top & bottom edges of spine
  g.clearBox(5, sy0, sz0, 110, sy0, sz0);
  g.clearBox(5, sy0, sz1, 110, sy0, sz1);
  g.clearBox(5, sy1, sz0, 110, sy1, sz0);
  g.clearBox(5, sy1, sz1, 110, sy1, sz1);
  // Exposed cut endgrain faces
  g.box(4, sy0 + 1, sz0 + 1, 4, sy1 - 1, sz1 - 1, endFn, 'endgrain');
  g.box(111, sy0 + 1, sz0 + 1, 111, sy1 - 1, sz1 - 1, endFn, 'endgrain');
  // Iron reinforcement bands near both ends of the spine
  for (const bx of [8, 106]) {
    g.box(bx, sy0 - 1, sz0 - 1, bx + 2, sy1 + 1, sz1 + 1, ironFn, 'iron');
  }

  // Alternating angled sharpened stakes passing through notched spine beam
  const stakeXs = [15, 32, 49, 66, 83, 100];
  for (let i = 0; i < stakeXs.length; i += 1) {
    const sx = stakeXs[i];
    // Carve slight notch grooves into spine sides at each joint
    g.clearBox(sx - 2, sy1, sz0, sx + 2, sy1, sz0);
    g.clearBox(sx - 2, sy1, sz1, sx + 2, sy1, sz1);

    // Front-pointing upward spike & rear-grounded leg
    const leanA = (i % 2 === 0) ? 2 : -2;
    buildTaperedStake(
      g,
      [sx - 1, 1, 10],
      [sx - 1 + leanA, 55, 62],
      2.3,
      stakeTimber,
      endFn,
      charTip
    );
    // Rear-pointing upward spike & front-grounded leg
    buildTaperedStake(
      g,
      [sx + 2, 1, 57],
      [sx + 2 - leanA, 54, 5],
      2.3,
      stakeTimber,
      endFn,
      charTip
    );

    // Rope lashings crisscrossing each stake-to-spine joint
    strand(g, [[sx - 4, sy0 - 1, sz0 - 2], [sx + 5, sy1 + 2, sz1 + 2]], ropeCol, 0.85, 'fabric');
    strand(g, [[sx + 5, sy0 - 1, sz0 - 2], [sx - 4, sy1 + 2, sz1 + 2]], ropeDark, 0.8, 'fabric');
    strand(g, [[sx - 4, sy0 + 2, sz1 + 2], [sx + 5, sy1 - 2, sz0 - 2]], ropeCol, 0.7, 'fabric');

    // Iron binding pin driven horizontally through the joint
    g.box(sx, 23, sz0 - 3, sx + 1, 24, sz1 + 3, ironFn, 'iron');
  }

  // Stacked angular fieldstones pinning the base of the stakes solidly at y = 0
  const stoneClusters = [
    [14, 11, 5.5, 4.0, 4.5],
    [18, 56, 5.0, 3.8, 4.2],
    [32, 12, 4.8, 3.6, 4.2],
    [35, 55, 4.5, 3.4, 3.8],
    [49, 10, 5.2, 4.1, 4.4],
    [52, 57, 4.8, 3.5, 4.0],
    [66, 11, 4.6, 3.4, 4.0],
    [69, 55, 5.4, 4.0, 4.6],
    [83, 12, 5.0, 3.8, 4.3],
    [86, 56, 4.8, 3.6, 4.1],
    [100, 10, 5.5, 4.2, 4.6],
    [102, 55, 5.2, 3.8, 4.4],
  ];
  for (let i = 0; i < stoneClusters.length; i += 1) {
    const [x, z, rx, ry, rz] = stoneClusters[i];
    g.ellipsoid(x, 2, z, rx, ry, rz, i % 2 === 0 ? stoneXY : stoneXZ, 'stone');
    g.ellipsoid(x + (i % 2 === 0 ? 3 : -3), 5, z + (i % 2 === 0 ? 2 : -2), rx * 0.62, ry * 0.65, rz * 0.62, stoneXZ, 'stone');
  }
  // Low stone ballast ridge under center spine (keeps silhouette grounded)
  g.box(10, 0, 27, 106, 2, 40, stoneXZ, 'stone');
  for (let x = 22; x <= 94; x += 24) {
    g.ellipsoid(x, 3, 33, 4.5, 3.0, 5.0, stoneXY, 'stone');
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const g = buildGrid();
  const handle = finish(entryId, g, opts, { spec, materialKeys: g.materialKeys });
  return { ...handle, id: entryId, entryId, spec, materialKeys: g.materialKeys };
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  entryId,
  spec,
  build,
  buildVisual,
});
