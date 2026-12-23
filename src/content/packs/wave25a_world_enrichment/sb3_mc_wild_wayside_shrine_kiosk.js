/**
 * @file src/content/packs/wave25a_world_enrichment/sb3_mc_wild_wayside_shrine_kiosk.js
 * Wave-25A Pod SB-3 standalone pure-JS voxel module:
 * `mc_wild_wayside_shrine_kiosk` — carved stone roadside shrine with stepped ashlar
 * plinth at y=0, recessed arched niche using orthogonal masonry + carved arch ring
 * & miniature stone guardian relief, overhanging sloped overlapping tile eaves,
 * iron lantern hook with glowing amber candle, and dry stone offering ledge.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'mc_wild_wayside_shrine_kiosk';

const VS = 0.025;
const SX = 76;
const SY = 116;
const SZ = 64;

const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'tile',
  'timber',
  'iron',
  'emissive_rune',
  'fabric',
]);

export const spec = Object.freeze({
  id: entryId,
  entryId,
  category: 'prop',
  name: 'Wild Wayside Shrine Kiosk',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([SX, SY, SZ]),
  materialKeys: MATERIAL_KEYS,
});

function buildGrid() {
  const g = new VoxelCraftGrid(SX, SY, SZ, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const ashlarXY = paint('ashlar', 0x9c968a, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.09 });
  const ashlarZY = paint('ashlar', 0x969084, { plane: 'zy', courseH: 5, blockD: 9, variance: 0.09 });
  const ashlarXZ = paint('ashlar', 0xa49e92, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 });
  const stoneTrim = 0xb4ada0;
  const stoneJoint = 0x5c574f;
  const stoneDark = 0x6f6a61;
  const guardianCol = 0xc2bbb0;
  const guardianShade = 0x878076;
  const tileXZ = paint('tile', 0x4b565c, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.11 });
  const tileEdge = 0x343d42;
  const timberXY = paint('timber', 0x5d3f26, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 });
  const ironFn = paint('metal', 0x42474e, { variance: 0.08 });
  const clothRed = 0x9e322a;
  const clothGold = 0xcfa44a;
  const candleWax = 0xe8dcc2;
  const flameAmber = 0xffbc4a;
  const flameCore = 0xfff3b8;

  // Two-tier stepped ashlar plinth grounded solidly at y = 0..16
  g.box(6, 0, 6, 69, 6, 57, ashlarXZ, 'ashlar');
  g.box(6, 0, 6, 69, 6, 7, ashlarXY, 'ashlar');
  g.box(6, 0, 56, 69, 6, 57, ashlarXY, 'ashlar');
  g.box(5, 7, 5, 70, 8, 58, stoneTrim, 'stone');
  g.box(11, 9, 11, 64, 15, 52, ashlarXY, 'ashlar');
  g.box(11, 14, 11, 64, 15, 52, ashlarXZ, 'ashlar');
  g.box(10, 16, 10, 65, 17, 53, stoneTrim, 'stone');

  // Main carved masonry shrine body (x: 15..60, z: 16..45, y: 18..69)
  g.box(15, 18, 16, 60, 69, 45, ashlarXY, 'ashlar');
  // Apply side orthogonal ashlar grain cleanly on left/right faces
  g.box(15, 18, 16, 17, 69, 45, ashlarZY, 'ashlar');
  g.box(58, 18, 16, 60, 69, 45, ashlarZY, 'ashlar');
  // Rear panel vertical ashlar + cornice band
  g.box(15, 64, 15, 60, 66, 46, stoneTrim, 'stone');
  g.box(13, 67, 13, 62, 69, 48, stoneDark, 'stone');

  // Carve recessed arched niche in the front face (x: 26..49, y: 27..59, z: 24..45)
  const nicheCX = 37.5;
  const nicheSpring = 46;
  const nicheR = 11.5;
  for (let y = 27; y <= 59; y += 1) {
    for (let x = 26; x <= 49; x += 1) {
      const insideRect = y <= nicheSpring;
      const insideArch = y > nicheSpring && Math.hypot(x - nicheCX, y - nicheSpring) <= nicheR;
      if (insideRect || insideArch) {
        g.clearBox(x, y, 24, x, y, 45);
      }
    }
  }
  // Slightly darker interior back wall of the niche for crisp depth
  g.box(26, 27, 23, 49, 57, 24, stoneDark, 'stone');

  // ArchitecturalRelief framing piers & carved radial arch ring on front face
  const frontStamp = wallFrame(g, 'front', 45);
  steppedPier(frontStamp, {
    center: 22,
    base: 18,
    spring: 46,
    half: 3,
    stone: stoneTrim,
    trim: ashlarXY,
  });
  steppedPier(frontStamp, {
    center: 53,
    base: 18,
    spring: 46,
    half: 3,
    stone: stoneTrim,
    trim: ashlarXY,
  });
  archRing(frontStamp, {
    center: 37,
    spring: 46,
    radius: 11,
    thickness: 5,
    depth: 3,
    stone: stoneTrim,
    joint: stoneJoint,
    key: guardianCol,
  });

  // Miniature sculpted stone guardian relief seated inside the niche
  // Stepped pedestal
  g.box(31, 27, 27, 44, 30, 36, stoneTrim, 'stone');
  g.box(33, 31, 28, 42, 33, 35, guardianShade, 'stone');
  // Cross-legged seated base & draped robe
  g.ellipsoid(37.5, 36, 31, 5.5, 3.2, 3.5, guardianShade, 'stone');
  g.ellipsoid(37.5, 41, 30, 4.2, 4.5, 3.0, guardianCol, 'stone');
  // Shoulders & clasped hands
  g.box(34, 38, 32, 41, 42, 34, guardianCol, 'stone');
  // Head & sculpted halo disc
  g.ellipsoid(37.5, 48, 30.5, 2.4, 2.8, 2.2, guardianCol, 'stone');
  g.ellipsoid(37.5, 48, 26.5, 5.5, 5.5, 1.0, stoneTrim, 'stone');
  // Small glowing amber offering candle beside the pedestal
  g.box(29, 27, 36, 30, 33, 37, candleWax, 'stone');
  g.box(29, 34, 36, 30, 35, 37, flameAmber, 'emissive_rune');
  g.set(29, 36, 36, flameCore, 'emissive_rune');

  // Dry stone offering ledge projecting beneath the front niche (x: 18..57, z: 45..55)
  g.box(18, 23, 45, 57, 26, 55, ashlarXZ, 'stone');
  g.box(17, 26, 45, 58, 26, 56, stoneTrim, 'stone');
  // Twin stone corbel brackets under offering ledge
  for (const cx of [23, 52]) {
    g.box(cx - 2, 18, 45, cx + 2, 22, 51, stoneDark, 'stone');
    g.box(cx - 2, 20, 52, cx + 2, 22, 53, stoneTrim, 'stone');
  }
  // Crimson cloth runner draped over front center of ledge
  g.box(32, 27, 47, 43, 27, 56, clothRed, 'fabric');
  g.box(32, 21, 56, 43, 26, 57, clothRed, 'fabric');
  g.box(32, 21, 57, 43, 21, 57, clothGold, 'fabric');
  // Small stone offering bowl on ledge
  g.box(35, 28, 49, 40, 29, 53, stoneDark, 'stone');
  g.clearBox(36, 29, 50, 39, 29, 52);

  // Timber eave plate & rafter frame supporting the overhanging tiled roof
  g.box(10, 69, 10, 65, 72, 52, timberXY, 'timber');
  for (let x = 10; x <= 64; x += 9) {
    g.box(x, 69, 6, x + 2, 71, 56, timberXY, 'timber');
  }

  // Overhanging sloped overlapping tile eaves (hipped/gabled kiosk roof y: 69..109)
  const cz = 31;
  const maxHalfZ = 27;
  const maxHalfX = 34;
  for (let z = 4; z <= 58; z += 1) {
    const dz = Math.abs(z - cz) / maxHalfZ;
    for (let x = 3; x <= 72; x += 1) {
      const dx = Math.abs(x - 37.5) / maxHalfX;
      const t = Math.max(dz, dx * 0.85);
      // Graceful curved pagoda-like kiosk flare
      const h = 106 - Math.round(t * 35 - t * t * 5 + Math.pow(t, 4) * 4);
      const stepOver = (Math.round(Math.abs(z - cz)) % 4 === 0) ? 1 : 0;
      const isEdge = z <= 6 || z >= 56 || x <= 5 || x >= 70;
      const col = isEdge ? tileEdge : tileXZ(x, h, z);
      g.box(x, h - 2, z, x, h + stepOver, z, col, 'tile');
    }
  }
  // Raised stone/tile ridge beam & finial crest
  g.box(22, 106, cz - 2, 53, 109, cz + 2, stoneDark, 'stone');
  g.box(19, 108, cz - 1, 22, 111, cz + 1, stoneTrim, 'stone');
  g.box(53, 108, cz - 1, 56, 111, cz + 1, stoneTrim, 'stone');
  g.box(36, 110, cz - 1, 39, 114, cz + 1, guardianCol, 'stone');

  // Iron lantern hook projecting from right side wall with hanging amber candle lantern
  strand(g, [[60, 62, 42], [68, 62, 42]], ironFn, 0.75, 'iron');
  strand(g, [[60, 56, 42], [66, 62, 42]], ironFn, 0.65, 'iron');
  strand(g, [[68, 61, 42], [68, 55, 42]], ironFn, 0.55, 'iron');
  // Small iron lantern housing
  g.box(65, 53, 39, 71, 54, 45, ironFn, 'iron');
  g.box(65, 44, 39, 71, 45, 45, ironFn, 'iron');
  for (const [lx, lz] of [[65, 39], [71, 39], [65, 45], [71, 45]]) {
    g.box(lx, 45, lz, lx, 53, lz, ironFn, 'iron');
  }
  // Glowing amber candle inside the lantern
  g.box(66, 46, 40, 70, 52, 44, flameAmber, 'emissive_rune');
  g.box(67, 47, 41, 69, 51, 43, flameCore, 'emissive_rune');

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
