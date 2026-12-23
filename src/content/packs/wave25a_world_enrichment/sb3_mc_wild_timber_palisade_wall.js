/**
 * @file src/content/packs/wave25a_world_enrichment/sb3_mc_wild_timber_palisade_wall.js
 * Wave-25A Pod SB-3 standalone pure-JS voxel module:
 * `mc_wild_timber_palisade_wall` — interlocking 3m sharpened-log palisade segment
 * with varied-height peeled logs, tapered carved points, lashed horizontal waling
 * rails, and angled rear A-brace struts anchored to fieldstone chocks grounded at y=0.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_wild_timber_palisade_wall';

const VS = 0.04;
const SX = 80;
const SY = 84;
const SZ = 40;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'stone',
  'fabric',
  'iron',
]);

export const spec = Object.freeze({
  id: entryId,
  entryId,
  category: 'prop',
  name: 'Wild Timber Palisade Wall',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([SX, SY, SZ]),
  materialKeys: MATERIAL_KEYS,
});

function buildLog(g, cx, cz, r, y0, y1, tipH, timberFn, endFn, barkDark, soilDark) {
  const ir = Math.ceil(r) + 1;
  for (let y = y0; y <= y1; y += 1) {
    const isTip = y > y1 - tipH;
    const curR = isTip
      ? Math.max(0.65, r * (1 - (y - (y1 - tipH)) / Math.max(1, tipH)))
      : r * (y < 6 ? 1.06 : 1.0);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= curR) {
          const x = Math.round(cx + dx);
          const z = Math.round(cz + dz);
          if (!g.inBounds(x, y, z)) continue;
          if (isTip) {
            g.set(x, y, z, endFn(x, y, z), 'endgrain');
          } else if (y <= 5 && dist >= curR - 1.1) {
            g.set(x, y, z, soilDark, 'timber');
          } else if (y === y1 - tipH && dist >= curR - 0.8) {
            g.set(x, y, z, barkDark, 'timber');
          } else {
            g.set(x, y, z, timberFn(x, y, z), 'timber');
          }
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(SX, SY, SZ, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const timberXY = paint('timber', 0x735032, { plane: 'xy', plankW: 5, plankLen: 26, variance: 0.09 });
  const timberDark = paint('timber', 0x553922, { plane: 'xy', plankW: 4, plankLen: 28, variance: 0.08 });
  const endFn = paint('endgrain', 0xc09664, { variance: 0.1 });
  const stoneXY = paint('ashlar', 0x77756f, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.11 });
  const stoneXZ = paint('ashlar', 0x828078, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.1 });
  const ropeCol = 0xb2986b;
  const ropeDark = 0x846f4a;
  const ironCol = 0x4b5058;
  const barkDark = 0x402a18;
  const soilDark = 0x3b2c1d;

  // Low packed stone sill along base of palisade (y = 0..4)
  g.box(1, 0, 22, 78, 2, 33, stoneXZ, 'stone');
  for (let x = 2; x <= 74; x += 9) {
    g.ellipsoid(x + 2, 2, 31, 3.6, 2.8, 3.2, stoneXY, 'stone');
  }

  // Row of 11 tightly interlocking varied-height peeled logs with tapered points
  const heights = [67, 74, 70, 78, 72, 69, 77, 73, 66, 75, 71];
  const tipHeights = [10, 12, 11, 13, 11, 10, 12, 11, 10, 12, 11];
  const logXs = [];
  for (let i = 0; i < 11; i += 1) {
    const cx = 5 + i * 7;
    const cz = 27 + (i % 2 === 0 ? 0 : 1);
    const r = 3.55 + ((i * 3) % 2) * 0.25;
    logXs.push({ cx, cz });
    buildLog(g, cx, cz, r, 0, heights[i], tipHeights[i], timberXY, endFn, barkDark, soilDark);
  }

  // Horizontal waling rails: two on the rear (z = 21..24), one lower front kick-rail (z = 31..33)
  g.box(1, 22, 20, 78, 26, 23, timberDark, 'timber');
  g.box(1, 46, 20, 78, 50, 23, timberDark, 'timber');
  g.box(1, 12, 31, 78, 15, 33, timberDark, 'timber');
  // Exposed cut endgrain caps at left/right segment ends
  g.box(0, 22, 20, 0, 26, 23, endFn, 'endgrain');
  g.box(79, 22, 20, 79, 26, 23, endFn, 'endgrain');
  g.box(0, 46, 20, 0, 50, 23, endFn, 'endgrain');
  g.box(79, 46, 20, 79, 50, 23, endFn, 'endgrain');

  // Fabric rope lashings tying rails to logs + iron spike heads
  for (let i = 0; i < logXs.length; i += 1) {
    const { cx, cz } = logXs[i];
    if (i % 2 === 0 || i === logXs.length - 1) {
      for (const ry of [22, 46]) {
        strand(g, [[cx - 2, ry - 1, 20], [cx + 2, ry + 5, 20]], ropeCol, 0.7, 'fabric');
        strand(g, [[cx + 2, ry - 1, 20], [cx - 2, ry + 5, 20]], ropeDark, 0.65, 'fabric');
        strand(g, [[cx - 2, ry + 1, cz + 3], [cx + 2, ry + 2, cz + 3]], ropeCol, 0.55, 'fabric');
        strand(g, [[cx - 2, ry + 2, 20], [cx - 2, ry + 2, cz + 3]], ropeDark, 0.55, 'fabric');
        strand(g, [[cx + 2, ry + 2, 20], [cx + 2, ry + 2, cz + 3]], ropeCol, 0.55, 'fabric');
      }
    } else {
      // Iron bolt/spike pinning mid logs
      g.box(cx, 24, 19, cx + 1, 24, 20, ironCol, 'iron');
      g.box(cx, 48, 19, cx + 1, 48, 20, ironCol, 'iron');
    }
    // Lower front kick-rail nails
    g.set(cx, 13, 34, ironCol, 'iron');
  }

  // Three angled rear A-brace struts anchored to fieldstone chocks grounded at y = 0
  for (const bx of [15, 40, 65]) {
    // Primary sloped strut from upper rail to rear ground foot
    strand(g, [[bx, 48, 21], [bx, 2, 6]], timberDark, 2.0, 'timber');
    // Secondary lower brace forming rigid A-frame
    strand(g, [[bx, 24, 21], [bx, 2, 11]], timberDark, 1.6, 'timber');
    // Horizontal ground tie sill
    g.box(bx - 2, 0, 5, bx + 2, 4, 23, timberDark, 'timber');
    // Rope lashings at upper & mid strut joints
    strand(g, [[bx - 2, 45, 19], [bx + 2, 51, 23]], ropeCol, 0.85, 'fabric');
    strand(g, [[bx + 2, 45, 19], [bx - 2, 51, 23]], ropeDark, 0.75, 'fabric');
    strand(g, [[bx - 2, 21, 19], [bx + 2, 27, 23]], ropeCol, 0.75, 'fabric');

    // Fieldstone chock pile pinning the rear strut foot solidly to y = 0
    g.ellipsoid(bx - 4, 2, 6, 4.2, 3.2, 3.8, stoneXY, 'stone');
    g.ellipsoid(bx + 4, 2, 7, 3.8, 2.9, 3.4, stoneXY, 'stone');
    g.ellipsoid(bx, 2, 4, 4.4, 3.4, 3.2, stoneXZ, 'stone');
    g.ellipsoid(bx - 2, 5, 7, 2.8, 2.4, 2.6, stoneXZ, 'stone');
    g.ellipsoid(bx + 2, 4, 5, 2.6, 2.2, 2.5, stoneXY, 'stone');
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
