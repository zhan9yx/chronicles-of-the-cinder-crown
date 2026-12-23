/**
 * @file src/content/packs/wave25a_world_enrichment/sb3_mc_wild_timber_palisade_gate.js
 * Wave-25A Pod SB-3 standalone pure-JS voxel module:
 * `mc_wild_timber_palisade_gate` — sharpened-log gatehouse archway with twin braced
 * log towers, cantilevered sentry lintel, pitched overlapping shingle hood, heavy
 * double-gate leaves with iron hinge bands & crossbar latch, and hanging glowing lantern.
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_wild_timber_palisade_gate';

const VS = 0.04;
const SX = 124;
const SY = 118;
const SZ = 64;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'stone',
  'tile',
  'iron',
  'fabric',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  entryId,
  category: 'prop',
  name: 'Wild Timber Palisade Gate',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([SX, SY, SZ]),
  materialKeys: MATERIAL_KEYS,
});

function buildLog(g, cx, cz, r, y0, y1, tipH, timberFn, endFn, barkDark, matBark = 'timber') {
  const ir = Math.ceil(r) + 1;
  for (let y = y0; y <= y1; y += 1) {
    const hRatio = (y - y0) / Math.max(1, y1 - y0);
    const curR = y > y1 - tipH
      ? Math.max(0.65, r * (1 - (y - (y1 - tipH)) / Math.max(1, tipH)))
      : r * (1.03 - hRatio * 0.05);
    const isTip = y > y1 - tipH;
    const isRing = !isTip && (y === y0 + 2 || y === y1 - tipH);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= curR) {
          const x = Math.round(cx + dx);
          const z = Math.round(cz + dz);
          if (!g.inBounds(x, y, z)) continue;
          if (isTip) {
            g.set(x, y, z, endFn(x, y, z), 'endgrain');
          } else if (isRing && dist >= curR - 0.9) {
            g.set(x, y, z, barkDark, matBark);
          } else {
            g.set(x, y, z, timberFn(x, y, z), matBark);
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

  const timberXY = paint('timber', 0x6f4d31, { plane: 'xy', plankW: 5, plankLen: 26, variance: 0.09 });
  const timberZY = paint('timber', 0x68472d, { plane: 'zy', plankW: 5, plankLen: 26, variance: 0.09 });
  const timberXZ = paint('timber', 0x765336, { plane: 'xz', plankW: 5, plankLen: 28, variance: 0.08 });
  const leafPlank = paint('timber', 0x5c3e26, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.09 });
  const railTimber = paint('timber', 0x513621, { plane: 'xy', plankW: 4, plankLen: 30, variance: 0.08 });
  const endFn = paint('endgrain', 0xb68d5e, { variance: 0.1 });
  const stoneXY = paint('ashlar', 0x787670, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.1 });
  const stoneXZ = paint('ashlar', 0x807d76, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.09 });
  const tileXZ = paint('tile', 0x4b423b, { plane: 'xz', courseH: 4, blockW: 7, variance: 0.11 });
  const tileDark = 0x362f29;
  const ironFn = paint('metal', 0x474c54, { variance: 0.08 });
  const ropeCol = 0xa88f64;
  const ropeDark = 0x816c49;
  const barkDark = 0x3e2918;
  const lanternCore = 0xffbd55;
  const lanternHot = 0xfff0b0;

  // Grounded stone plinth pads under left & right log towers (y = 0..5)
  for (const [x0, x1] of [[4, 36], [87, 119]]) {
    g.box(x0, 0, 14, x1, 3, 48, stoneXZ, 'stone');
    g.box(x0 + 1, 4, 15, x1 - 1, 5, 47, stoneXY, 'stone');
    // Slight ground threshold apron stones
    g.box(x0 + 2, 0, 12, x1 - 2, 1, 50, stoneXZ, 'stone');
  }
  // Central cobblestone threshold sill grounded at y = 0..2
  g.box(37, 0, 22, 86, 1, 40, stoneXZ, 'stone');
  for (let x = 39; x <= 84; x += 6) {
    g.box(x, 2, 26, x + 4, 2, 36, stoneXZ, 'stone');
  }

  // Twin heavy braced log towers
  const logTopOffsets = [0, 4, 2, 6, 3, 1];
  for (const side of [0, 1]) {
    const xBase = side === 0 ? 8 : 91;
    // Front & rear rows of vertical sharpened palisade logs
    for (let i = 0; i < 5; i += 1) {
      const lx = xBase + i * 6;
      const hVar = logTopOffsets[(i + side * 2) % logTopOffsets.length];
      buildLog(g, lx, 19, 3.1, 4, 70 + hVar, 9, timberXY, endFn, barkDark);
      buildLog(g, lx, 43, 3.1, 4, 72 + ((hVar + 2) % 6), 9, timberXY, endFn, barkDark);
    }
    // Outer & inner side wall logs
    for (const lz of [25, 31, 37]) {
      const outerX = side === 0 ? xBase : xBase + 24;
      const innerX = side === 0 ? xBase + 24 : xBase;
      buildLog(g, outerX, lz, 3.1, 4, 71 + (lz % 5), 9, timberZY, endFn, barkDark);
      buildLog(g, innerX, lz, 3.1, 4, 68, 8, timberZY, endFn, barkDark);
    }
    // Core corner structural posts extending up to support sentry deck & hood
    const corners = [
      [xBase, 19], [xBase + 24, 19],
      [xBase, 43], [xBase + 24, 43],
    ];
    for (const [cx, cz] of corners) {
      buildLog(g, cx, cz, 3.6, 2, 83, 2, timberXY, endFn, barkDark);
    }
    // Horizontal waling rails around tower exterior
    for (const ry of [18, 38, 54]) {
      g.box(xBase - 3, ry, 15, xBase + 27, ry + 3, 17, railTimber, 'timber');
      g.box(xBase - 3, ry, 45, xBase + 27, ry + 3, 47, railTimber, 'timber');
      g.box(xBase - 3, ry, 15, xBase - 1, ry + 3, 47, railTimber, 'timber');
      g.box(xBase + 25, ry, 15, xBase + 27, ry + 3, 47, railTimber, 'timber');
      // Corner rope lashings
      for (const [cx, cz] of corners) {
        strand(g, [[cx - 3, ry - 1, cz - 3], [cx + 3, ry + 4, cz + 3]], ropeCol, 0.8, 'fabric');
        strand(g, [[cx + 3, ry - 1, cz - 3], [cx - 3, ry + 4, cz + 3]], ropeDark, 0.7, 'fabric');
      }
    }
    // Cross X-bracing on tower front & rear faces (lower bay)
    strand(g, [[xBase, 10, 45], [xBase + 24, 36, 45]], railTimber, 1.3, 'timber');
    strand(g, [[xBase + 24, 10, 45], [xBase, 36, 45]], railTimber, 1.3, 'timber');
    strand(g, [[xBase, 10, 17], [xBase + 24, 36, 17]], railTimber, 1.3, 'timber');
    strand(g, [[xBase + 24, 10, 17], [xBase, 36, 17]], railTimber, 1.3, 'timber');
    // Tower upper platform floor
    g.box(xBase - 1, 56, 18, xBase + 25, 58, 44, timberXZ, 'timber');
  }

  // Heavy archway jamb posts framing the gate opening
  for (const jx of [34, 89]) {
    g.box(jx - 2, 2, 27, jx + 2, 59, 35, timberZY, 'timber');
    // Iron bolt straps at hinge heights
    for (const by of [14, 38]) {
      g.box(jx - 2, by, 26, jx + 2, by + 2, 36, ironFn, 'iron');
    }
  }

  // Heavy double-gate leaves (slightly inset at z = 29..32)
  // Left leaf: x = 37..60, Right leaf: x = 63..86 (real 2-voxel seam gap)
  for (const [lx0, lx1, isLeft] of [[37, 60, true], [63, 86, false]]) {
    for (let x = lx0; x <= lx1; x += 4) {
      const xEnd = Math.min(lx1, x + 3);
      g.box(x, 3, 29, xEnd, 55, 32, leafPlank, 'timber');
      // Subtle bevelled top chamfer per plank
      g.box(x + 1, 55, 30, Math.max(x + 1, xEnd - 1), 56, 31, endFn, 'endgrain');
    }
    // Horizontal cross ledges (back & front)
    for (const ly of [11, 29, 46]) {
      g.box(lx0, ly, 27, lx1, ly + 3, 28, railTimber, 'timber');
    }
    // Diagonal Z-brace on interior side of each leaf
    if (isLeft) {
      strand(g, [[lx0 + 1, 12, 27], [lx1 - 1, 47, 27]], railTimber, 1.3, 'timber');
    } else {
      strand(g, [[lx1 - 1, 12, 27], [lx0 + 1, 47, 27]], railTimber, 1.3, 'timber');
    }
    // Wrought iron hinge bands across front & back
    for (const hy of [14, 38]) {
      g.box(lx0, hy, 33, lx1, hy + 2, 33, ironFn, 'iron');
      const strapEnd = isLeft ? lx1 - 2 : lx0 + 2;
      g.box(isLeft ? lx0 : strapEnd, hy - 1, 33, isLeft ? lx0 + 2 : lx1, hy + 3, 33, ironFn, 'iron');
      for (let rx = lx0 + 4; rx <= lx1 - 3; rx += 6) {
        g.set(rx, hy + 1, 34, 0x676d75, 'iron');
      }
    }
    // Iron ring pull near center seam
    const pullX = isLeft ? lx1 - 4 : lx0 + 4;
    g.box(pullX - 1, 23, 33, pullX + 1, 25, 34, ironFn, 'iron');
    g.box(pullX - 1, 19, 34, pullX + 1, 22, 34, ironFn, 'iron');
    g.clear(pullX, 20, 34);
    g.clear(pullX, 21, 34);
  }
  // Heavy crossbar latch (interior side, z = 25..26) + iron keeper brackets
  g.box(32, 26, 25, 91, 29, 26, railTimber, 'timber');
  for (const kx of [35, 56, 67, 88]) {
    g.box(kx - 1, 25, 24, kx + 1, 30, 27, ironFn, 'iron');
  }

  // Cantilevered timber sentry lintel & walkway deck bridging the archway
  g.box(4, 57, 14, 119, 61, 48, timberXZ, 'timber');
  // Heavy front & back lintel carrier beams
  g.box(4, 54, 15, 119, 57, 19, railTimber, 'timber');
  g.box(4, 54, 43, 119, 57, 47, railTimber, 'timber');
  // Corbelled diagonal knee braces supporting the central lintel span
  for (const zc of [17, 31, 45]) {
    strand(g, [[34, 42, zc], [50, 56, zc]], railTimber, 1.8, 'timber');
    strand(g, [[89, 42, zc], [73, 56, zc]], railTimber, 1.8, 'timber');
  }
  // Sentry parapet walls with defensive merlon gaps
  for (let x = 6; x <= 117; x += 1) {
    const gap = (x >= 20 && x <= 25) || (x >= 44 && x <= 51) || (x >= 72 && x <= 79) || (x >= 98 && x <= 103);
    const topY = gap ? 66 : 74;
    g.box(x, 62, 46, x, topY, 48, timberXY, 'timber');
    g.box(x, 62, 14, x, topY, 16, timberXY, 'timber');
  }
  // Parapet corner & hood support posts
  for (const px of [8, 34, 61, 89, 115]) {
    g.box(px - 1, 62, 14, px + 1, 84, 16, railTimber, 'timber');
    g.box(px - 1, 62, 46, px + 1, 84, 48, railTimber, 'timber');
  }

  // Pitched overlapping shingle hood roof spanning the gatehouse (x: 2..121, z: 7..55)
  const cz = 31;
  const maxHalfZ = 24;
  for (let z = 7; z <= 55; z += 1) {
    const distZ = Math.abs(z - cz);
    const t = distZ / maxHalfZ;
    const baseH = 107 - Math.round(t * 25 - t * t * 3);
    const shingleStep = (distZ % 4 === 0) ? 1 : 0;
    const isEave = distZ >= maxHalfZ - 1;
    for (let x = 2; x <= 121; x += 1) {
      const col = isEave ? tileDark : tileXZ(x, baseH, z);
      g.box(x, baseH - 2, z, x, baseH + shingleStep, z, col, 'tile');
    }
  }
  // Timber fascia & exposed rafter tails beneath the eaves
  for (let x = 6; x <= 117; x += 12) {
    g.box(x - 1, 81, 8, x + 1, 83, 15, railTimber, 'timber');
    g.box(x - 1, 81, 47, x + 1, 83, 54, railTimber, 'timber');
  }
  // Carved timber ridge cap along the peak
  g.box(1, 108, cz - 2, 122, 111, cz + 2, railTimber, 'timber');
  g.box(0, 109, cz - 1, 123, 112, cz + 1, endFn, 'endgrain');

  // Hanging iron bracket & glowing emissive_rune lantern on front-right archway pier
  strand(g, [[89, 53, 47], [89, 53, 55]], ironFn, 0.8, 'iron');
  strand(g, [[89, 47, 47], [89, 53, 53]], ironFn, 0.7, 'iron');
  strand(g, [[89, 52, 55], [89, 46, 55]], ironFn, 0.6, 'iron');
  // Lantern frame & cap
  g.box(86, 45, 52, 92, 46, 58, ironFn, 'iron');
  g.box(87, 47, 53, 91, 47, 57, ironFn, 'iron');
  g.box(86, 37, 52, 92, 38, 58, ironFn, 'iron');
  for (const [lx, lz] of [[86, 52], [92, 52], [86, 58], [92, 58]]) {
    g.box(lx, 38, lz, lx, 45, lz, ironFn, 'iron');
  }
  // Glowing amber rune core inside the iron cage
  g.box(87, 39, 53, 91, 44, 57, lanternCore, 'emissive_rune');
  g.box(88, 40, 54, 90, 43, 56, lanternHot, 'emissive_rune');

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
