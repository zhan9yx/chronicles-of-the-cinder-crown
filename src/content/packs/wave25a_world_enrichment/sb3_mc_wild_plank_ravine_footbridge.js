/**
 * @file src/content/packs/wave25a_world_enrichment/sb3_mc_wild_plank_ravine_footbridge.js
 * Wave-25A Pod SB-3 standalone pure-JS voxel module:
 * `mc_wild_plank_ravine_footbridge` — arched timber-stringer plank footbridge with
 * twin curved laminated timber arch stringers seated on dressed stone abutment blocks
 * at y=0, individually gapped deck planks with bevel wear, upright posts with sagging
 * catenary twisted rope handrails, and iron tie bolts.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_wild_plank_ravine_footbridge';

const VS = 0.04;
const SX = 154;
const SY = 52;
const SZ = 54;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'stone',
  'ashlar',
  'fabric',
  'iron',
]);

export const spec = Object.freeze({
  id: entryId,
  entryId,
  category: 'prop',
  name: 'Wild Plank Ravine Footbridge',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([SX, SY, SZ]),
  materialKeys: MATERIAL_KEYS,
});

function archTopY(x) {
  const cx = 76.5;
  const halfSpan = 65;
  const u = Math.max(-1, Math.min(1, (x - cx) / halfSpan));
  return 11 + Math.round((1 - u * u) * 14);
}

function buildGrid() {
  const g = new VoxelCraftGrid(SX, SY, SZ, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const timberXY = paint('timber', 0x6f4d31, { plane: 'xy', plankW: 4, plankLen: 24, variance: 0.09 });
  const timberXZ = paint('timber', 0x7a5738, { plane: 'xz', plankW: 4, plankLen: 26, grainAxis: 'z', variance: 0.09 });
  const stringerTimber = paint('timber', 0x523721, { plane: 'xy', plankW: 3, plankLen: 30, variance: 0.08 });
  const endFn = paint('endgrain', 0xb88f5e, { variance: 0.1 });
  const ashlarXY = paint('ashlar', 0x87837b, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.09 });
  const stoneXZ = paint('ashlar', 0x7c7972, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.1 });
  const ropeCol = 0xb4996a;
  const ropeDark = 0x866e48;
  const ironFn = paint('metal', 0x474c54, { variance: 0.08 });

  // Dressed stone/ashlar abutment blocks grounded solidly at y = 0 at both ends
  for (const [ax0, ax1] of [[2, 18], [135, 151]]) {
    g.box(ax0, 0, 5, ax1, 5, 48, stoneXZ, 'stone');
    g.box(ax0 + 1, 6, 7, ax1 - 1, 10, 46, ashlarXY, 'ashlar');
    // Slight wing cheek curbs flanking approach deck
    g.box(ax0, 10, 5, ax1, 12, 9, stoneXZ, 'stone');
    g.box(ax0, 10, 44, ax1, 12, 48, stoneXZ, 'stone');
    // Grounded bevel lip stones
    g.box(ax0 - 1, 0, 8, ax1 + 1, 2, 45, stoneXZ, 'stone');
  }

  // Twin curved laminated timber arch stringers spanning x = 12..141
  const stringerZs = [
    [11, 15],
    [38, 42],
  ];
  for (let x = 12; x <= 141; x += 1) {
    const topY = archTopY(x);
    const thickness = 5;
    for (const [z0, z1] of stringerZs) {
      g.box(x, topY - thickness, z0, x, topY, z1, stringerTimber, 'timber');
      // Subtle laminated horizontal seam band
      if (x % 2 === 0) {
        g.box(x, topY - 2, z0, x, topY - 2, z1, 0x3f2918, 'timber');
      }
    }
    // Iron tie bolts clamping the laminated stringers periodically
    if ((x - 16) % 15 === 0 && x >= 16 && x <= 138) {
      const by = topY - 3;
      g.set(x, by, 10, ironFn(x, by, 10), 'iron');
      g.set(x, by, 43, ironFn(x, by, 43), 'iron');
      // Cross-transom beam tying the twin stringers beneath deck
      g.box(x - 1, topY - 4, 15, x + 1, topY - 1, 38, stringerTimber, 'timber');
    }
  }

  // Individually gapped deck planks (4 voxels wide, 1-voxel gap) with slight bevel wear
  let plankIndex = 0;
  for (let x = 9; x <= 144; x += 5) {
    const xEnd = Math.min(144, x + 3);
    const yMid = archTopY(Math.round((x + xEnd) / 2));
    const wearDip = (plankIndex % 5 === 2) ? 0 : 1;
    // Main deck plank
    g.box(x, yMid + 1, 9, xEnd, yMid + 1 + wearDip, 44, timberXZ, 'timber');
    // Exposed cut endgrain caps on outer edges
    g.box(x, yMid + 1, 9, xEnd, yMid + 1 + wearDip, 9, endFn, 'endgrain');
    g.box(x, yMid + 1, 44, xEnd, yMid + 1 + wearDip, 44, endFn, 'endgrain');
    // Subtle corner wear bevel on tall planks
    if (wearDip === 1 && plankIndex % 3 === 0) {
      g.clear(x, yMid + 2, 11);
      g.clear(xEnd, yMid + 2, 42);
    }
    plankIndex += 1;
  }

  // Upright timber handrail posts along both sides with iron base brackets
  const postXs = [15, 39, 64, 89, 114, 138];
  const postTops = [];
  for (const px of postXs) {
    const deckY = archTopY(px) + 1;
    const topY = deckY + 19;
    postTops.push({ x: px, deckY, topY });
    for (const [pz0, pz1] of [[8, 11], [42, 45]]) {
      g.box(px - 1, deckY - 3, pz0, px + 1, topY, pz1, timberXY, 'timber');
      // Chamfered endgrain cap
      g.box(px - 1, topY + 1, pz0, px + 1, topY + 1, pz1, endFn, 'endgrain');
      g.set(px, topY + 2, Math.round((pz0 + pz1) / 2), endFn(px, topY + 2, pz0), 'endgrain');
      // Iron base clamping plate
      g.box(px - 1, deckY - 2, pz0 === 8 ? 7 : 45, px + 1, deckY, pz0 === 8 ? 8 : 46, ironFn, 'iron');
      // Iron rope eyelet ring near top
      const eyeZ = pz0 === 8 ? 9 : 44;
      g.box(px - 1, topY - 4, eyeZ, px + 1, topY - 2, eyeZ, ironFn, 'iron');
      g.box(px - 1, topY - 12, eyeZ, px + 1, topY - 10, eyeZ, ironFn, 'iron');
    }
  }

  // Sagging catenary twisted rope handrails (upper main rope + lower guard rope)
  for (let i = 0; i < postTops.length - 1; i += 1) {
    const a = postTops[i];
    const b = postTops[i + 1];
    for (const rz of [9, 44]) {
      const upperPts = [];
      const lowerPts = [];
      const segs = 12;
      for (let s = 0; s <= segs; s += 1) {
        const t = s / segs;
        const sag = Math.sin(t * Math.PI) * 3.2;
        const x = a.x + (b.x - a.x) * t;
        const yU = (a.topY - 3) + ((b.topY - 3) - (a.topY - 3)) * t - sag;
        const yL = (a.topY - 11) + ((b.topY - 11) - (a.topY - 11)) * t - sag * 0.8;
        upperPts.push([x, yU, rz]);
        lowerPts.push([x, yL, rz]);
      }
      strand(g, upperPts, (x, y, z) => ((x + y + z) % 2 === 0 ? ropeCol : ropeDark), 0.85, 'fabric');
      strand(g, lowerPts, ropeDark, 0.55, 'fabric');
    }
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
