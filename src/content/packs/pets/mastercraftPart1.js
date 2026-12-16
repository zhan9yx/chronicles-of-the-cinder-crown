/**
 * @file src/content/packs/pets/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 09 (Carbon-05): Full-Pack 20 / 20 V3 Mastercraft Finale
 * for `pack_c2_pets_companions`.
 *
 * Implements all 20 articulated companion pets (`creatures_fauna_and_pets`, `rule.index === 3`):
 * - 16 `quadruped` companions (24 bones each, all 18 mandatory anatomical joint names, special `graze`)
 * - 4 `avian` companions (17-18 bones each, inner/outer wings, special `fly`)
 */

import { paint, strand, upgrade } from '../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { motionDNA } from '../../../core/creature_motion/CreatureMotionDNA.js';

const MAT_IRON = 'hammered_iron';
const MAT_EMBER = 'emissive_ember';

/* ============================================================================
 * Connectivity & World-Space Articulated Bone Authoring Helpers
 * ========================================================================== */

function pruneToLargestComponent(g) {
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const comp = new Int32Array(total);
  const queue = new Int32Array(total);
  let bestId = 0;
  let bestCount = 0;
  let curId = 0;

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || comp[i] !== 0) continue;
    curId += 1;
    let head = 0;
    let tail = 0;
    comp[i] = curId;
    queue[tail++] = i;
    while (head < tail) {
      const idx = queue[head++];
      const y = (idx / strideY) | 0;
      const rem = idx - y * strideY;
      const z = (rem / dimX) | 0;
      const x = rem - z * dimX;
      if (x > 0) {
        const n = idx - 1;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (x + 1 < dimX) {
        const n = idx + 1;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (z > 0) {
        const n = idx - dimX;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (z + 1 < dimZ) {
        const n = idx + dimX;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (y > 0) {
        const n = idx - strideY;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (y + 1 < dimY) {
        const n = idx + strideY;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
    }
    if (tail > bestCount) {
      bestCount = tail;
      bestId = curId;
    }
  }

  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && comp[i] !== bestId) {
      cells[i] = 0;
    }
  }
}

function sweepTube(g, samples, color, mat = 1) {
  for (let i = 1; i < samples.length; i += 1) {
    const a = samples[i - 1];
    const b = samples[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.6));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const rx = a[3] + (b[3] - a[3]) * t;
      const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
      const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
      g.ellipsoid(x, y, z, rx, ry, rz, color, mat);
    }
  }
}

function makePetSolve(vs, extraFn = null) {
  return (n, t, clip, params) => {
    const key = n.name;
    const r = n.rotation;
    if (clip === 'graze') {
      if (key.startsWith('tail')) r.y += 0.16 * Math.sin(4.4 * t);
    } else if (clip === 'fly') {
      if (key.startsWith('tail')) r.x -= 0.12 + 0.06 * Math.sin(4.2 * t);
    }
    extraFn?.(n, t, clip, vs, params);
  };
}

function createWorldRig(id, vs, archetype, ctx, extraSolve = null) {
  const { bone, complete } = rig(id, vs, archetype, ctx, {
    solve: makePetSolve(vs, extraSolve),
  });
  bone('root', null, [0, 0, 0]);

  function wBone(name, parent, pivot, wBox, sculptFn) {
    const [wx0, wx1, wy0, wy1, wz0, wz1] = wBox;
    const dims = [wx1 - wx0 + 1, wy1 - wy0 + 1, wz1 - wz0 + 1];
    const anchor = [pivot[0] - wx0, pivot[1] - wy0, pivot[2] - wz0];
    bone(name, parent, pivot, dims, anchor, (g) => {
      const wrapCol = (c) =>
        typeof c === 'function' ? (lx, ly, lz) => c(lx + wx0, ly + wy0, lz + wz0) : c;
      const wg = {
        raw: g,
        set(x, y, z, c, m = 1) {
          const ix = Math.round(x);
          const iy = Math.round(y);
          const iz = Math.round(z);
          g.set(ix - wx0, iy - wy0, iz - wz0, typeof c === 'function' ? c(ix, iy, iz) : c, m);
        },
        box(x0, y0, z0, x1, y1, z1, c, m = 1) {
          g.box(
            Math.round(x0) - wx0,
            Math.round(y0) - wy0,
            Math.round(z0) - wz0,
            Math.round(x1) - wx0,
            Math.round(y1) - wy0,
            Math.round(z1) - wz0,
            wrapCol(c),
            m
          );
        },
        ellipsoid(cx, cy, cz, rx, ry, rz, c, m = 1) {
          g.ellipsoid(cx - wx0, cy - wy0, cz - wz0, rx, ry, rz, wrapCol(c), m);
        },
        tube(samples, c, m = 1) {
          sweepTube(
            g,
            samples.map((s) => [s[0] - wx0, s[1] - wy0, s[2] - wz0, s[3], s[4], s[5]]),
            wrapCol(c),
            m
          );
        },
        line(pts, c, r = 0, m = 1) {
          strand(
            g,
            pts.map((p) => [p[0] - wx0, p[1] - wy0, p[2] - wz0]),
            wrapCol(c),
            r,
            m
          );
        },
      };
      sculptFn(wg);
      pruneToLargestComponent(g);
    });
  }

  return { wBone, complete };
}

/* ============================================================================
 * Shared Canine Quadruped Parameterized Sculptor (5 Distinct Dog Breeds!)
 *   1. `c2_pet_border_shepherd_dog` (黑白边境牧羊犬, vs = 0.011m)
 *   2. `c2_pet_golden_retriever_hound` (金毛寻回猎犬, vs = 0.012m)
 *   3. `c2_pet_frost_husky_sled_dog` (灰白雪橇犬, vs = 0.0125m)
 *  11. `c5_pet_pasture_sheepdog` (牧羊犬, vs = 0.0115m)
 *  13. `c5_pet_courtyard_yellow_hound` (黄犬, vs = 0.0112m)
 * ========================================================================== */
function buildCanineBreed(id, ctx, cfg) {
  const { wBone, complete } = createWorldRig(id, cfg.vs, 'quadruped', ctx);
  const {
    furPrimary,
    furSecondary,
    furAccent,
    noseDark,
    innerEar,
    eyeCol,
    collarCol,
    metalCol,
    pattern,
    earMode,
    tailMode,
    fluffy,
  } = cfg;

  const R = fluffy ? 9.2 : 8.2;
  const hipY = cfg.hipY;

  const bodyPaint = (x, y, z) => {
    if (y < hipY - 5 && Math.abs(x) < 6) return furSecondary(x, y, z);
    if (pattern === 'border') {
      if (z >= 10) return furSecondary(x, y, z);
      return y > hipY + 5 ? furAccent(x, y, z) : furPrimary(x, y, z);
    }
    if (pattern === 'husky') {
      if (y < hipY - 1 && Math.abs(x) >= 6) return furSecondary(x, y, z);
      return y > hipY + 4 ? furAccent(x, y, z) : furPrimary(x, y, z);
    }
    if (pattern === 'sheepdog') {
      if (z >= 9 || y < hipY - 3) return furSecondary(x, y, z);
      return ((x + y + z) % 6 === 0) ? furAccent(x, y, z) : furPrimary(x, y, z);
    }
    if (pattern === 'golden') {
      return y < hipY - 2 ? furSecondary(x, y, z) : (y > hipY + 5 ? furAccent(x, y, z) : furPrimary(x, y, z));
    }
    // yellow courtyard hound
    return y > hipY + 5 ? furAccent(x, y, z) : furPrimary(x, y, z);
  };

  wBone('pelvis', 'root', [0, hipY, -14], [-13, 13, hipY - 10, hipY + 12, -26, -2], (wg) => {
    wg.tube([
      [0, hipY, -21, R - 1.2, R - 0.8, 6.0],
      [0, hipY + 1, -12, R, R + 0.4, 7.5],
      [0, hipY + 1, -5, R, R + 0.4, 5.5],
    ], bodyPaint);
  });

  wBone('torso', 'pelvis', [0, hipY + 1, -5], [-15, 15, hipY - 12, hipY + 15, -10, 19], (wg) => {
    wg.tube([
      [0, hipY + 1, -5, R, R + 0.5, 6.0],
      [0, hipY + 1, 5, R + 1.0, R + 1.4, 8.5],
      [0, hipY + 2, 14, R + 0.4, R + 1.6, 6.8],
    ], bodyPaint);
    if (fluffy) {
      // Feathered belly/chest fringes on Golden Retriever & Pasture Sheepdog!
      for (let z = -3; z <= 13; z += 4) {
        wg.tube([[0, hipY - 5, z, 5.2, 3.2, 3.0], [0, hipY - 9, z, 3.2, 2.2, 2.4]], furSecondary);
      }
    }
    if (pattern === 'husky') {
      // Sled-dog leather chest/back harness straps & steel D-ring!
      for (let a = 0; a < 18; a += 1) {
        const th = (a / 18) * Math.PI * 2;
        wg.ellipsoid(Math.sin(th) * (R + 1.2), hipY + 1 + Math.cos(th) * (R + 1.5), 6, 1.1, 1.1, 1.3, collarCol);
      }
      wg.box(-2, hipY + R + 2, 4, 2, hipY + R + 3, 8, metalCol, MAT_IRON);
    }
  });

  wBone('neck_0', 'torso', [0, hipY + 4, 14], [-12, 12, hipY - 4, hipY + 18, 9, 26], (wg) => {
    const rNeck = fluffy ? 8.0 : 6.8;
    wg.tube([[0, hipY + 3, 13, rNeck, rNeck + 0.8, 5.2], [0, hipY + 10, 20, rNeck - 0.8, rNeck, 5.0]], (x, y, z) => {
      if (pattern === 'border' || pattern === 'sheepdog' || (y < hipY + 6 && z > 15)) return furSecondary(x, y, z);
      return furPrimary(x, y, z);
    });
    // Breed-specific collar / red kerchief bandana / brass coin tag!
    for (let a = 0; a < 18; a += 1) {
      const th = (a / 18) * Math.PI * 2;
      wg.ellipsoid(Math.sin(th) * (rNeck + 0.4), hipY + 7 + Math.cos(th) * (rNeck + 0.5), 17 - Math.cos(th) * 1.5, 1.2, 1.2, 1.4, collarCol);
    }
    if (pattern === 'border') {
      // Triangular red shepherd bandana kerchief knot on chest!
      wg.tube([[0, hipY + 3, 21, 3.6, 2.4, 2.0], [0, hipY - 2, 22, 1.4, 1.6, 1.4]], collarCol);
    }
    wg.ellipsoid(0, hipY - 1, 21, 2.1, 2.1, 1.8, metalCol, MAT_IRON);
  });

  wBone('neck_1', 'neck_0', [0, hipY + 10, 20], [-10, 10, hipY + 5, hipY + 22, 15, 29], (wg) => {
    const rN = fluffy ? 6.8 : 6.0;
    wg.tube([[0, hipY + 10, 20, rN, rN + 0.4, 4.5], [0, hipY + 15, 24, rN - 0.5, rN, 4.5]], (x, y, z) =>
      (pattern === 'border' || pattern === 'sheepdog' || y < hipY + 12) ? furSecondary(x, y, z) : furPrimary(x, y, z)
    );
  });

  // Breed-distinctive canine cranium, mask markings & muzzle!
  const headY = hipY + 15;
  wBone('head', 'neck_1', [0, headY, 24], [-12, 12, headY - 6, headY + 14, 18, 44], (wg) => {
    wg.ellipsoid(0, headY + 3, 26, 7.6, 6.8, 7.0, (x, y, z) => {
      if (pattern === 'border' && Math.abs(x) <= 1 && z >= 25) return furSecondary(x, y, z);
      if (pattern === 'husky') {
        // Three-fire white forehead & mask markings!
        if (z >= 29 && (Math.abs(x) === 0 || (Math.abs(x) >= 3 && Math.abs(x) <= 5 && y <= headY + 6))) return furSecondary(x, y, z);
        return y > headY + 4 ? furAccent(x, y, z) : furPrimary(x, y, z);
      }
      if (pattern === 'sheepdog' && y >= headY + 5 && z >= 27) return furSecondary(x, y, z);
      return furPrimary(x, y, z);
    });
    if (pattern === 'sheepdog') {
      // Fluffy sheepdog bangs overhanging brow
      wg.ellipsoid(0, headY + 7, 31, 6.2, 2.8, 3.5, furSecondary);
    }
    // Muzzle
    const muzLen = cfg.muzzleLen;
    wg.tube([
      [0, headY + 1, 30, 4.5, 3.8, 3.8],
      [0, headY, 30 + muzLen, 3.0, 2.8, 3.0],
    ], (x, y, z) => {
      if (pattern === 'border' || pattern === 'husky' || pattern === 'sheepdog') return furSecondary(x, y, z);
      if (pattern === 'yellow' && z > 34) return furAccent(x, y, z);
      return furSecondary(x, y, z);
    });
    wg.ellipsoid(0, headY + 1.2, 31.5 + muzLen, 1.9, 1.6, 1.7, noseDark);

    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.6, headY + 4, 31, 1.6, 1.7, 1.8, eyeCol);
      wg.set(s * 5.0, headY + 4.8, 32, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, headY - 2, 29], [-6, 6, headY - 6, headY, 27, 42], (wg) => {
    wg.tube([[0, headY - 2, 29, 3.4, 1.8, 3.2], [0, headY - 2.5, 29 + cfg.muzzleLen, 2.2, 1.5, 2.5]], furSecondary);
    if (pattern === 'golden') {
      // Friendly pink retriever tongue tip!
      wg.ellipsoid(0, headY - 2, 30 + cfg.muzzleLen, 1.6, 0.9, 1.8, innerEar);
    }
  });

  // 3 Distinct Canine Ear Silhouettes: `erect` (husky, yellow), `semi_tip` (border, sheepdog), `drop` (golden)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    if (earMode === 'erect') {
      wBone(`ear_${side}`, 'head', [s * 5, headY + 8, 25], [s * 5 - 5, s * 5 + 5, headY + 6, headY + 19, 21, 29], (wg) => {
        wg.tube([[s * 5, headY + 8, 25, 2.5, 2.2, 2.0], [s * 6.5, headY + 17, 24, 1.2, 1.5, 1.2]], furAccent);
        wg.line([[s * 5, headY + 9, 26], [s * 6, headY + 15, 25]], innerEar, 0.8);
      });
    } else if (earMode === 'semi_tip') {
      wBone(`ear_${side}`, 'head', [s * 5, headY + 8, 25], [s * 5 - 6, s * 5 + 6, headY + 6, headY + 16, 22, 32], (wg) => {
        wg.tube([
          [s * 5, headY + 8, 25, 2.4, 2.2, 2.0],
          [s * 7.5, headY + 14, 25, 2.0, 1.8, 1.8],
          [s * 8.0, headY + 11, 29, 1.5, 1.4, 1.6],
        ], furPrimary);
      });
    } else {
      // soft folded drop ear (golden retriever)
      wBone(`ear_${side}`, 'head', [s * 6, headY + 6, 25], [s * 6 - 5, s * 6 + 5, headY - 4, headY + 9, 21, 30], (wg) => {
        wg.tube([
          [s * 6, headY + 6, 25, 2.0, 2.2, 2.6],
          [s * 8.2, headY - 1, 26, 1.8, 2.6, 3.2],
        ], furAccent);
      });
    }
  }

  // 4 Articulated Canine Legs & Paws
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 5.5;
      const ilx = Math.round(lx);
      const lz = front ? 11 : -16;
      const kneeZ = lz + (front ? -1 : 3);
      const midY = Math.round(hipY * 0.5);
      const sockWhite = pattern === 'border' || pattern === 'husky' || pattern === 'sheepdog';
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [ilx, hipY - 3, lz], [ilx - 5, ilx + 5, midY - 2, hipY + 2, lz - 6, lz + 6], (wg) => {
        wg.tube([[lx, hipY - 2, lz, 3.5, 4.2, 3.8], [lx, midY, kneeZ, 2.6, 2.6, 2.6]], furPrimary);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [ilx, midY, kneeZ], [ilx - 5, ilx + 5, 2, midY + 3, lz - 5, lz + 6], (wg) => {
        wg.tube([[lx, midY, kneeZ, 2.4, 2.4, 2.4], [lx, 4, lz + 1, 2.0, 2.0, 2.0]], sockWhite ? furSecondary : furPrimary);
      });
      wBone(`paw_${tag}`, `leg_${tag}_lower`, [ilx, 4, lz + 1], [ilx - 5, ilx + 5, 0, 6, lz - 3, lz + 7], (wg) => {
        wg.ellipsoid(lx, 2, lz + 2, 2.6, 1.7, 3.3, sockWhite ? furSecondary : furAccent);
      });
    }
  }

  // 2 Distinct Canine Tail Modes: `sickle` (curled up over back for husky & yellow hound) vs `plume` (low brush)
  if (tailMode === 'sickle') {
    wBone('tail_0', 'pelvis', [0, hipY + 2, -23], [-5, 5, hipY, hipY + 13, -31, -20], (wg) => {
      wg.tube([[0, hipY + 2, -23, 3.0, 3.0, 3.0], [0, hipY + 10, -28, 3.2, 3.2, 3.2]], furPrimary);
    });
    wBone('tail_1', 'tail_0', [0, hipY + 10, -28], [-5, 5, hipY + 8, hipY + 21, -31, -20], (wg) => {
      wg.tube([[0, hipY + 10, -28, 3.2, 3.2, 3.2], [0, hipY + 18, -24, 3.0, 3.0, 3.0]], furPrimary);
    });
    wBone('tail_2', 'tail_1', [0, hipY + 18, -24], [-5, 5, hipY + 13, hipY + 22, -26, -15], (wg) => {
      wg.tube([[0, hipY + 18, -24, 2.8, 2.8, 2.8], [0, hipY + 16, -18, 2.0, 2.0, 2.2]], furSecondary);
    });
  } else {
    const rT = fluffy ? 4.2 : 3.4;
    wBone('tail_0', 'pelvis', [0, hipY + 1, -23], [-6, 6, hipY - 7, hipY + 5, -34, -20], (wg) => {
      wg.tube([[0, hipY + 1, -23, 3.0, 3.0, 3.0], [0, hipY - 3, -31, rT, rT, rT]], furPrimary);
    });
    wBone('tail_1', 'tail_0', [0, hipY - 3, -31], [-7, 7, hipY - 12, hipY, -43, -28], (wg) => {
      wg.tube([[0, hipY - 3, -31, rT, rT, rT], [0, hipY - 7, -40, rT, rT + 0.3, rT]], furPrimary);
    });
    wBone('tail_2', 'tail_1', [0, hipY - 7, -40], [-6, 6, hipY - 12, hipY - 2, -51, -37], (wg) => {
      wg.tube([[0, hipY - 7, -40, rT - 0.4, rT - 0.4, rT - 0.4], [0, hipY - 6, -48, 2.0, 2.0, 2.4]], (pattern === 'border' || pattern === 'sheepdog') ? furSecondary : furAccent);
    });
  }

  return complete();
}

function buildBorderShepherdDog(id, ctx = {}) {
  return buildCanineBreed(id, ctx, {
    vs: 0.011,
    hipY: 23,
    muzzleLen: 9,
    pattern: 'border',
    earMode: 'semi_tip',
    tailMode: 'plume',
    fluffy: false,
    furPrimary: paint('fur', 0x1f2229),
    furSecondary: paint('fur', 0xf4f5f8),
    furAccent: paint('fur', 0x3b414d),
    noseDark: paint('ashlar', 0x141518),
    innerEar: paint('plaster', 0xd9a39c),
    eyeCol: 0x3d2817,
    collarCol: paint('silk', 0xb02525),
    metalCol: paint('metal', 0xe0aa38),
  });
}

function buildGoldenRetrieverHound(id, ctx = {}) {
  return buildCanineBreed(id, ctx, {
    vs: 0.012,
    hipY: 25,
    muzzleLen: 9,
    pattern: 'golden',
    earMode: 'drop',
    tailMode: 'plume',
    fluffy: true,
    furPrimary: paint('fur', 0xd6963c),
    furSecondary: paint('fur', 0xf2d699),
    furAccent: paint('fur', 0xa86820),
    noseDark: paint('ashlar', 0x1e1815),
    innerEar: paint('plaster', 0xe38b82),
    eyeCol: 0x362012,
    collarCol: paint('silk', 0x2258c9),
    metalCol: paint('metal', 0xebb42c),
  });
}

function buildFrostHuskySledDog(id, ctx = {}) {
  return buildCanineBreed(id, ctx, {
    vs: 0.0125,
    hipY: 26,
    muzzleLen: 10,
    pattern: 'husky',
    earMode: 'erect',
    tailMode: 'sickle',
    fluffy: false,
    furPrimary: paint('fur', 0x556478),
    furSecondary: paint('fur', 0xf2f6fa),
    furAccent: paint('fur', 0x25303f),
    noseDark: paint('ashlar', 0x17191f),
    innerEar: paint('plaster', 0xdba6a0),
    eyeCol: 0x38bdf8,
    collarCol: paint('silk', 0x7c3316),
    metalCol: paint('metal', 0xc6d2e0),
  });
}

function buildPastureSheepdog(id, ctx = {}) {
  return buildCanineBreed(id, ctx, {
    vs: 0.0115,
    hipY: 24,
    muzzleLen: 8,
    pattern: 'sheepdog',
    earMode: 'semi_tip',
    tailMode: 'plume',
    fluffy: true,
    furPrimary: paint('fur', 0xc47e34),
    furSecondary: paint('fur', 0xf8f6f0),
    furAccent: paint('fur', 0x6e3d1a),
    noseDark: paint('ashlar', 0x18181b),
    innerEar: paint('plaster', 0xe6a69c),
    eyeCol: 0x382213,
    collarCol: paint('silk', 0x7d4918),
    metalCol: paint('metal', 0xe8b228),
  });
}

function buildCourtyardYellowHound(id, ctx = {}) {
  return buildCanineBreed(id, ctx, {
    vs: 0.0112,
    hipY: 24,
    muzzleLen: 9,
    pattern: 'yellow',
    earMode: 'erect',
    tailMode: 'sickle',
    fluffy: false,
    furPrimary: paint('fur', 0xc98532),
    furSecondary: paint('fur', 0xf5ebd8),
    furAccent: paint('fur', 0x754218),
    noseDark: paint('ashlar', 0x17171a),
    innerEar: paint('plaster', 0xd99488),
    eyeCol: 0x2e1c10,
    collarCol: paint('silk', 0xa82020),
    metalCol: paint('metal', 0xdfa636),
  });
}

/* ============================================================================
 * Shared Feline Quadruped Sculptor (3 Distinct Cat Breeds & Silhouettes!)
 *   4. `c2_pet_calico_mouser_cat` (三花捕鼠猫, vs = 0.0085m)
 *   5. `c2_pet_orange_tabby_hearth_cat` (橘纹虎斑猫, vs = 0.0090m, plump round)
 *  12. `c5_pet_hearth_ginger_cat` (橘猫, vs = 0.0082m, bicolor tuxedo bib & high tail)
 * ========================================================================== */
function buildFelineBreed(id, ctx, cfg) {
  const { wBone, complete } = createWorldRig(id, cfg.vs, 'quadruped', ctx);
  const { furBase, furOrange, furDark, furWhite, pinkNose, eyeCol, collarCol, bellCol, mode, plump } = cfg;
  const R = plump ? 7.6 : 6.6;
  const hipY = cfg.hipY;

  const catPaint = (x, y, z) => {
    if (y < hipY - 4 && Math.abs(x) < 5) return furWhite(x, y, z);
    if (mode === 'calico') {
      const patch = Math.sin(x * 0.35 + 0.7) + Math.cos(z * 0.28);
      if (patch > 0.55) return furOrange(x, y, z);
      if (patch < -0.55) return furDark(x, y, z);
      return furBase(x, y, z);
    }
    if (mode === 'tabby') {
      const stripe = Math.floor((z + Math.abs(x) * 0.4) / 4) % 3 === 0;
      return stripe ? furDark(x, y, z) : furOrange(x, y, z);
    }
    // bicolor ginger
    return (z > 8 && y < hipY + 1) ? furWhite(x, y, z) : furOrange(x, y, z);
  };

  wBone('pelvis', 'root', [0, hipY, -11], [-11, 11, hipY - 8, hipY + 10, -21, -2], (wg) => {
    wg.tube([[0, hipY, -17, R - 0.8, R - 0.4, 5.2], [0, hipY + 1, -5, R, R + 0.4, 6.5]], catPaint);
  });

  wBone('torso', 'pelvis', [0, hipY + 1, -4], [-12, 12, hipY - 8, hipY + 11, -8, 15], (wg) => {
    wg.tube([
      [0, hipY + 1, -4, R, R + 0.4, 5.5],
      [0, hipY + 1, 4, R + 0.5, R + 0.8, 6.8],
      [0, hipY + 2, 11, R - 0.3, R + 0.4, 5.2],
    ], catPaint);
  });

  wBone('neck_0', 'torso', [0, hipY + 4, 11], [-10, 10, hipY - 3, hipY + 12, 7, 20], (wg) => {
    wg.tube([[0, hipY + 3, 10, 5.8, 6.2, 4.2], [0, hipY + 8, 15, 5.2, 5.5, 4.2]], (x, y, z) => (y < hipY + 5 && z > 12 ? furWhite(x, y, z) : catPaint(x, y, z)));
    for (let a = 0; a < 16; a += 1) {
      const th = (a / 16) * Math.PI * 2;
      wg.ellipsoid(Math.sin(th) * 5.6, hipY + 5 + Math.cos(th) * 5.6, 13, 1.0, 1.0, 1.2, collarCol);
    }
    wg.ellipsoid(0, hipY - 1, 15, 2.0, 2.0, 2.0, bellCol, MAT_IRON);
  });

  wBone('neck_1', 'neck_0', [0, hipY + 8, 15], [-8, 8, hipY + 3, hipY + 15, 11, 22], (wg) => {
    wg.tube([[0, hipY + 8, 15, 5.0, 5.2, 3.8], [0, hipY + 11, 18, 4.8, 5.0, 3.8]], catPaint);
  });

  const headY = hipY + 11;
  wBone('head', 'neck_1', [0, headY, 18], [-12, 12, headY - 6, headY + 11, 12, 31], (wg) => {
    wg.ellipsoid(0, headY + 3, 20, plump ? 8.0 : 7.3, 6.8, 6.8, (x, y, z) => {
      if (mode === 'calico') return x < -1 && y > headY + 3 ? furOrange(x, y, z) : (x > 2 && y > headY + 3 ? furDark(x, y, z) : furBase(x, y, z));
      if (mode === 'tabby' && y >= headY + 5 && z >= 23 && (Math.abs(x) === 1 || Math.abs(x) === 3)) return furDark(x, y, z);
      if (mode === 'ginger' && Math.abs(x) <= 2 && y <= headY + 4 && z >= 23) return furWhite(x, y, z);
      return furOrange(x, y, z);
    });
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 2.4, headY + 0.5, 26, 2.6, 2.2, 2.4, furWhite);
      wg.ellipsoid(s * 3.8, headY + 4, 25.2, 1.8, 1.9, 1.5, eyeCol);
      wg.set(s * 3.8, headY + 4, 26.5, 0x121810);
      wg.line([[s * 5, headY + 1, 25], [s * 10, headY + 2, 24]], furWhite, 0);
    }
    wg.ellipsoid(0, headY + 2, 27.5, 1.4, 1.1, 1.2, pinkNose);
  });

  wBone('jaw', 'head', [0, headY - 2, 21], [-5, 5, headY - 4, headY, 19, 28], (wg) => {
    wg.tube([[0, headY - 2, 21, 3.0, 1.5, 2.5], [0, headY - 2, 26, 2.0, 1.3, 2.0]], furWhite);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earCol = mode === 'calico' ? (s < 0 ? furOrange : furDark) : (mode === 'tabby' ? furDark : furOrange);
    wBone(`ear_${side}`, 'head', [s * 5, headY + 8, 19], [s * 5 - 5, s * 5 + 5, headY + 6, headY + 17, 15, 23], (wg) => {
      wg.tube([[s * 5, headY + 8, 19, 2.5, 2.2, 1.8], [s * 7, headY + 15, 19, 1.0, 1.4, 1.0]], earCol);
      wg.line([[s * 5, headY + 9, 20], [s * 6.5, headY + 13, 20]], pinkNose, 0.8);
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 4.5;
      const ilx = Math.round(lx);
      const lz = front ? 8 : -13;
      const kneeZ = lz + (front ? -1 : 2);
      const midY = Math.round(hipY * 0.5);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [ilx, hipY - 2, lz], [ilx - 4, ilx + 4, midY - 2, hipY + 2, lz - 5, lz + 5], (wg) => {
        wg.tube([[lx, hipY - 1, lz, 2.9, 3.4, 3.0], [lx, midY, kneeZ, 2.1, 2.1, 2.1]], catPaint);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [ilx, midY, kneeZ], [ilx - 4, ilx + 4, 2, midY + 3, lz - 4, lz + 5], (wg) => {
        wg.tube([[lx, midY, kneeZ, 1.9, 1.9, 1.9], [lx, 3, lz + 1, 1.6, 1.6, 1.6]], mode === 'calico' ? furBase : furOrange);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [ilx, 3, lz + 1], [ilx - 4, ilx + 4, 0, 5, lz - 2, lz + 6], (wg) => {
        wg.ellipsoid(lx, 1.5, lz + 2, 2.2, 1.5, 2.6, furWhite);
        wg.set(ilx, 0, lz + 3, pinkNose);
      });
    }
  }

  if (mode === 'ginger') {
    // High upright question-mark ginger tail!
    wBone('tail_0', 'pelvis', [0, hipY + 2, -18], [-4, 4, hipY, hipY + 13, -24, -16], (wg) => {
      wg.tube([[0, hipY + 2, -18, 2.2, 2.2, 2.2], [0, hipY + 11, -21, 2.0, 2.0, 2.0]], furOrange);
    });
    wBone('tail_1', 'tail_0', [0, hipY + 11, -21], [-4, 4, hipY + 9, hipY + 23, -24, -18], (wg) => {
      wg.tube([[0, hipY + 11, -21, 2.0, 2.0, 2.0], [0, hipY + 21, -21, 2.0, 2.0, 2.0]], furOrange);
    });
    wBone('tail_2', 'tail_1', [0, hipY + 21, -21], [-4, 4, hipY + 19, hipY + 28, -28, -18], (wg) => {
      wg.tube([[0, hipY + 21, -21, 1.9, 1.9, 1.9], [0, hipY + 26, -25, 1.7, 1.7, 1.7]], furWhite);
    });
  } else {
    const tailCol0 = mode === 'calico' ? furOrange : furDark;
    const tailCol1 = mode === 'calico' ? furDark : furOrange;
    wBone('tail_0', 'pelvis', [0, hipY + 2, -18], [-4, 4, hipY, hipY + 11, -28, -16], (wg) => {
      wg.tube([[0, hipY + 2, -18, 2.4, 2.4, 2.4], [0, hipY + 8, -25, 2.2, 2.2, 2.2]], tailCol0);
    });
    wBone('tail_1', 'tail_0', [0, hipY + 8, -25], [-4, 4, hipY + 6, hipY + 19, -32, -22], (wg) => {
      wg.tube([[0, hipY + 8, -25, 2.2, 2.2, 2.2], [0, hipY + 16, -29, 2.1, 2.1, 2.1]], tailCol1);
    });
    wBone('tail_2', 'tail_1', [0, hipY + 16, -29], [-4, 4, hipY + 14, hipY + 25, -36, -26], (wg) => {
      wg.tube([[0, hipY + 16, -29, 2.0, 2.0, 2.0], [0, hipY + 22, -33, 1.6, 1.6, 1.6]], furWhite);
    });
  }

  return complete();
}

function buildCalicoMouserCat(id, ctx = {}) {
  return buildFelineBreed(id, ctx, {
    vs: 0.0085,
    hipY: 18,
    mode: 'calico',
    plump: false,
    furBase: paint('fur', 0xf6f2e9),
    furOrange: paint('fur', 0xd97824),
    furDark: paint('fur', 0x262523),
    furWhite: paint('fur', 0xfaf8f2),
    pinkNose: paint('plaster', 0xf29aa2),
    eyeCol: paint('glaze', 0x76b828),
    collarCol: paint('silk', 0xb81f24),
    bellCol: paint('metal', 0xebb832),
  });
}

function buildOrangeTabbyHearthCat(id, ctx = {}) {
  return buildFelineBreed(id, ctx, {
    vs: 0.0090,
    hipY: 19,
    mode: 'tabby',
    plump: true,
    furBase: paint('fur', 0xe68b2e),
    furOrange: paint('fur', 0xe68b2e),
    furDark: paint('fur', 0x8f3e12),
    furWhite: paint('fur', 0xf7ebd2),
    pinkNose: paint('plaster', 0xeb9288),
    eyeCol: paint('glaze', 0x65a818),
    collarCol: paint('silk', 0x187d40),
    bellCol: paint('metal', 0xf0be36),
  });
}

function buildHearthGingerCat(id, ctx = {}) {
  return buildFelineBreed(id, ctx, {
    vs: 0.0082,
    hipY: 17,
    mode: 'ginger',
    plump: false,
    furBase: paint('fur', 0xf0922b),
    furOrange: paint('fur', 0xf0922b),
    furDark: paint('fur', 0xc25e14),
    furWhite: paint('fur', 0xfaf8f5),
    pinkNose: paint('plaster', 0xf48c84),
    eyeCol: paint('glaze', 0x70b822),
    collarCol: paint('silk', 0xc22222),
    bellCol: paint('metal', 0xf5c438),
  });
}

/* ============================================================================
 * 6. c2_pet_harbor_river_otter — 短毛小水獭 (quadruped, vs = 0.0095m)
 * ========================================================================== */
function buildHarborRiverOtter(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.0095, 'quadruped', ctx);

  const otterChestnut = paint('fur', 0x5e3e28);
  const otterUmber = paint('fur', 0x3b2517);
  const otterCream = paint('fur', 0xdcc7a8);
  const clamShell = paint('glaze', 0xf2b5b8);
  const tealCollar = paint('silk', 0x127870);
  const brassBell = paint('metal', 0xebb42a);

  const otterCoat = (x, y, z) => (y < 12 && Math.abs(x) < 6 ? otterCream(x, y, z) : (y > 18 ? otterUmber(x, y, z) : otterChestnut(x, y, z)));

  wBone('pelvis', 'root', [0, 14, -12], [-12, 12, 7, 23, -23, -2], (wg) => {
    wg.tube([[0, 13, -19, 6.8, 6.2, 5.5], [0, 15, -6, 7.6, 7.0, 7.0]], otterCoat);
  });

  wBone('torso', 'pelvis', [0, 15, -5], [-13, 13, 8, 24, -9, 15], (wg) => {
    wg.tube([
      [0, 15, -5, 7.6, 7.0, 5.5],
      [0, 16, 4, 7.8, 7.4, 6.8],
      [0, 17, 12, 7.0, 6.8, 5.2],
    ], otterCoat);
    // Scalloped harbor clam shell strapped as favorite treasure on chest!
    wg.ellipsoid(0, 13, 14, 3.5, 2.8, 2.0, clamShell);
  });

  wBone('neck_0', 'torso', [0, 19, 12], [-10, 10, 12, 28, 8, 21], (wg) => {
    wg.tube([[0, 18, 11, 6.6, 6.6, 4.5], [0, 23, 16, 6.0, 6.0, 4.5]], (x, y, z) => (y < 21 && z > 13 ? otterCream(x, y, z) : otterChestnut(x, y, z)));
    for (let a = 0; a < 16; a += 1) {
      const th = (a / 16) * Math.PI * 2;
      wg.ellipsoid(Math.sin(th) * 6.4, 21 + Math.cos(th) * 6.4, 14, 1.0, 1.0, 1.2, tealCollar);
    }
    wg.ellipsoid(0, 15, 16, 1.9, 1.9, 1.9, brassBell, MAT_IRON);
  });

  wBone('neck_1', 'neck_0', [0, 23, 16], [-9, 9, 18, 31, 12, 23], (wg) => {
    wg.tube([[0, 23, 16, 5.8, 5.8, 4.0], [0, 26, 19, 5.5, 5.4, 4.0]], (x, y, z) => (y < 25 ? otterCream(x, y, z) : otterChestnut(x, y, z)));
  });

  // Round whiskered river-otter head!
  wBone('head', 'neck_1', [0, 26, 19], [-11, 11, 21, 35, 14, 31], (wg) => {
    wg.ellipsoid(0, 28, 21, 7.2, 6.0, 6.6, otterChestnut);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 3.0, 26.5, 26.5, 3.0, 2.4, 2.5, otterCream);
      wg.ellipsoid(s * 4.2, 29.5, 25.5, 1.5, 1.6, 1.6, 0x181412);
      wg.set(s * 4.6, 30, 26.5, 0xffffff);
      wg.line([[s * 5, 27, 26], [s * 9, 27, 25]], otterCream, 0);
    }
    wg.ellipsoid(0, 28, 28.5, 1.8, 1.4, 1.4, 0x221815);
  });

  wBone('jaw', 'head', [0, 24, 22], [-5, 5, 22, 26, 20, 29], (wg) => {
    wg.tube([[0, 24, 22, 3.2, 1.5, 2.6], [0, 24, 27, 2.2, 1.3, 2.0]], otterCream);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 6, 30, 20], [s * 6 - 4, s * 6 + 4, 28, 35, 17, 23], (wg) => {
      wg.ellipsoid(s * 7, 31.5, 20, 1.8, 2.0, 1.6, otterUmber);
    });
  }

  // Short webbed amphibious otter legs & flippers
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 6;
      const lz = front ? 9 : -14;
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 11, lz], [lx - 5, lx + 5, 5, 15, lz - 5, lz + 5], (wg) => {
        wg.tube([[lx, 12, lz, 3.2, 3.4, 3.4], [lx, 7, lz, 2.6, 2.6, 2.6]], otterChestnut);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 7, lz], [lx - 4, lx + 4, 2, 10, lz - 4, lz + 5], (wg) => {
        wg.tube([[lx, 7, lz, 2.4, 2.4, 2.4], [lx, 3, lz + 1, 2.2, 2.0, 2.2]], otterUmber);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [lx, 3, lz + 1], [lx - 5, lx + 5, 0, 5, lz - 2, lz + 7], (wg) => {
        wg.ellipsoid(lx, 1.4, lz + 2.5, 3.2, 1.4, 3.8, otterUmber);
      });
    }
  }

  // Thick flattened muscular otter rudder tail (`tail_0/1/2` sweeping back to z = -47!)
  wBone('tail_0', 'pelvis', [0, 12, -20], [-7, 7, 7, 17, -31, -18], (wg) => {
    wg.tube([[0, 12, -20, 5.2, 4.0, 4.0], [0, 9, -29, 4.6, 3.2, 4.0]], otterChestnut);
  });
  wBone('tail_1', 'tail_0', [0, 9, -29], [-6, 6, 4, 13, -40, -27], (wg) => {
    wg.tube([[0, 9, -29, 4.4, 3.0, 3.8], [0, 6, -38, 3.4, 2.4, 3.5]], otterUmber);
  });
  wBone('tail_2', 'tail_1', [0, 6, -38], [-5, 5, 2, 10, -48, -36], (wg) => {
    wg.tube([[0, 6, -38, 3.2, 2.2, 3.2], [0, 4, -46, 1.6, 1.4, 2.2]], otterUmber);
  });

  return complete();
}

/* ============================================================================
 * 7. c2_pet_copperanvil_mine_badger — 条纹山獾 (quadruped, vs = 0.010m)
 * ========================================================================== */
function buildCopperanvilMineBadger(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.010, 'quadruped', ctx);

  const badgerGrey = paint('fur', 0x5c5c66);
  const badgerSilver = paint('fur', 0x9fa1ab);
  const badgerBlack = paint('fur', 0x19191e);
  const faceWhite = paint('fur', 0xf4f4f6);
  const clawHorn = paint('endgrain', 0xd8cbb2);
  const harnessLeather = paint('silk', 0x8f3414);
  const brassLamp = paint('metal', 0xe89e1e);
  const lampGlow = paint('glaze', 0xffcf48);

  const badgerCoat = (x, y, z) => (y < 11 ? badgerBlack(x, y, z) : ((x + z) % 5 === 0 ? badgerSilver(x, y, z) : badgerGrey(x, y, z)));

  wBone('pelvis', 'root', [0, 14, -11], [-14, 14, 7, 23, -22, -1], (wg) => {
    wg.tube([[0, 14, -17, 9.0, 7.2, 5.5], [0, 15, -5, 10.4, 8.2, 7.0]], badgerCoat);
  });

  // Broad wedge-shaped miner badger torso + riveted leather harness & glowing miniature miner lamp!
  wBone('torso', 'pelvis', [0, 15, -4], [-15, 15, 7, 27, -9, 15], (wg) => {
    wg.tube([
      [0, 15, -4, 10.5, 8.2, 5.5],
      [0, 15, 4, 10.8, 8.6, 7.0],
      [0, 15, 11, 9.2, 8.0, 5.2],
    ], badgerCoat);
    for (let a = 0; a < 20; a += 1) {
      const th = (a / 20) * Math.PI * 2;
      wg.ellipsoid(Math.sin(th) * 10.8, 15 + Math.cos(th) * 8.6, 5, 1.1, 1.1, 1.4, harnessLeather);
    }
    // Miniature brass miner's lantern strapped atop shoulder (`MAT_EMBER` + `MAT_IRON`, raising Y span!)
    wg.box(-3, 23, 3, 3, 25, 8, brassLamp, MAT_IRON);
    wg.ellipsoid(0, 26, 5.5, 2.2, 2.2, 2.2, lampGlow, MAT_EMBER);
  });

  wBone('neck_0', 'torso', [0, 16, 11], [-10, 10, 10, 25, 7, 20], (wg) => {
    wg.tube([[0, 16, 10, 8.2, 7.5, 4.5], [0, 18, 16, 7.2, 6.8, 4.5]], badgerCoat);
  });

  wBone('neck_1', 'neck_0', [0, 18, 16], [-9, 9, 12, 26, 12, 23], (wg) => {
    wg.tube([[0, 18, 16, 6.8, 6.4, 4.0], [0, 19, 19, 6.2, 5.8, 4.0]], (x, y, z) => (Math.abs(x) <= 1 || Math.abs(x) >= 4 ? faceWhite(x, y, z) : badgerBlack(x, y, z)));
  });

  // Iconic bold black-and-white striped badger head & snout!
  wBone('head', 'neck_1', [0, 19, 19], [-10, 10, 13, 27, 14, 34], (wg) => {
    wg.tube([
      [0, 20, 20, 6.6, 5.8, 5.5],
      [0, 18, 27, 4.8, 4.2, 5.0],
      [0, 17, 32, 3.0, 2.8, 2.8],
    ], (x, y, z) => {
      const ax = Math.abs(x);
      if (ax <= 1.4 || ax >= 4.5) return faceWhite(x, y, z);
      return badgerBlack(x, y, z);
    });
    wg.ellipsoid(0, 17.5, 33, 1.8, 1.5, 1.5, badgerBlack);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 3.2, 20.5, 25.5, 1.3, 1.4, 1.5, 0x141210);
      wg.set(s * 3.5, 21, 26.5, 0xfef3c7);
    }
  });

  wBone('jaw', 'head', [0, 16, 22], [-5, 5, 13, 18, 20, 32], (wg) => {
    wg.tube([[0, 16, 22, 3.6, 1.5, 3.0], [0, 15, 30, 2.2, 1.3, 2.4]], badgerBlack);
  });

  // White-rimmed rounded badger ears (`ear_L`, `ear_R`) rooted firmly into lateral skull
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 23, 20], [s * 5 - 4, s * 5 + 4, 20, 28, 17, 23], (wg) => {
      wg.tube([[s * 4.5, 22, 20, 1.8, 1.8, 1.5], [s * 6, 25.5, 20, 2.0, 2.1, 1.6]], faceWhite);
      wg.ellipsoid(s * 6, 25, 21, 1.2, 1.3, 1.0, badgerBlack);
    });
  }

  // Powerful black badger legs armed with stout pale digging claws!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 7.5;
      const ilx = Math.round(lx);
      const lz = front ? 9 : -13;
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [ilx, 11, lz], [ilx - 5, ilx + 5, 5, 15, lz - 5, lz + 5], (wg) => {
        wg.tube([[lx, 12, lz, 3.6, 3.8, 3.8], [lx, 7, lz, 3.0, 3.0, 3.0]], badgerBlack);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [ilx, 7, lz], [ilx - 4, ilx + 4, 2, 10, lz - 4, lz + 5], (wg) => {
        wg.tube([[lx, 7, lz, 2.8, 2.8, 2.8], [lx, 3, lz + 1, 2.5, 2.4, 2.5]], badgerBlack);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [ilx, 3, lz + 1], [ilx - 5, ilx + 5, 0, 5, lz - 2, lz + 8], (wg) => {
        wg.ellipsoid(lx, 1.5, lz + 2, 3.2, 1.6, 3.4, badgerBlack);
        for (const tx of [-2, 0, 2]) {
          wg.tube([[lx + tx, 1, lz + 4, 0.9, 0.9, 1.0], [lx + tx, 1, lz + 6.5, 0.7, 0.7, 1.0]], clawHorn);
        }
      });
    }
  }

  // Short sturdy 3-part badger tail (`tail_0/1/2`)
  wBone('tail_0', 'pelvis', [0, 14, -19], [-5, 5, 10, 18, -26, -17], (wg) => {
    wg.tube([[0, 14, -19, 3.6, 3.2, 3.2], [0, 13, -24, 3.2, 2.8, 3.0]], badgerGrey);
  });
  wBone('tail_1', 'tail_0', [0, 13, -24], [-5, 5, 9, 17, -30, -22], (wg) => {
    wg.tube([[0, 13, -24, 3.0, 2.6, 2.8], [0, 12, -28, 2.6, 2.4, 2.5]], badgerSilver);
  });
  wBone('tail_2', 'tail_1', [0, 12, -28], [-4, 4, 8, 15, -34, -26], (wg) => {
    wg.tube([[0, 12, -28, 2.4, 2.2, 2.4], [0, 11, -32, 1.6, 1.5, 1.8]], faceWhite);
  });

  return complete();
}

/* ============================================================================
 * 8. c2_pet_emeraldbough_white_ferret — 雪白小雪貂 (quadruped, vs = 0.0072m)
 * ========================================================================== */
function buildEmeraldboughWhiteFerret(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.0072, 'quadruped', ctx);

  const snowWhite = paint('fur', 0xf7f9fc);
  const creamBelly = paint('fur', 0xf2e7cf);
  const warmChampagne = paint('fur', 0xdfd1b8);
  const inkTip = paint('fur', 0x1d2530);
  const pinkNose = paint('plaster', 0xf0959b);
  const emeraldCollar = paint('silk', 0x16803d);
  const goldBell = paint('metal', 0xe2be54);

  const ferretCoat = (x, y, z) => {
    if (y < 12) return creamBelly(x, y, z);
    if ((z + y) % 7 === 0) return warmChampagne(x, y, z);
    return snowWhite(x, y, z);
  };

  wBone('pelvis', 'root', [0, 14, -14], [-10, 10, 8, 22, -24, -4], (wg) => {
    wg.tube([[0, 13, -20, 5.2, 5.4, 5.0], [0, 16, -8, 5.8, 6.2, 6.5]], ferretCoat);
  });

  wBone('torso', 'pelvis', [0, 16, -6], [-10, 10, 9, 24, -10, 15], (wg) => {
    wg.tube([
      [0, 16, -6, 5.8, 6.2, 5.2],
      [0, 18, 3, 5.6, 6.0, 6.2],
      [0, 16, 12, 5.4, 5.6, 5.0],
    ], ferretCoat);
  });

  wBone('neck_0', 'torso', [0, 18, 12], [-9, 9, 13, 30, 8, 21], (wg) => {
    wg.tube([[0, 17, 11, 5.0, 5.2, 4.2], [0, 26, 16, 4.5, 4.6, 4.2]], ferretCoat);
    for (let a = 0; a < 16; a += 1) {
      const th = (a / 16) * Math.PI * 2;
      wg.ellipsoid(Math.sin(th) * 4.9, 22 + Math.cos(th) * 4.9, 14, 0.9, 0.9, 1.1, emeraldCollar);
    }
    wg.ellipsoid(0, 17, 16.5, 1.8, 1.8, 1.8, goldBell, MAT_IRON);
  });

  wBone('neck_1', 'neck_0', [0, 26, 16], [-7, 7, 23, 37, 12, 23], (wg) => {
    wg.tube([[0, 26, 16, 4.4, 4.5, 4.0], [0, 33, 18, 4.2, 4.3, 4.0]], ferretCoat);
  });

  wBone('head', 'neck_1', [0, 33, 18], [-10, 10, 29, 42, 13, 31], (wg) => {
    wg.ellipsoid(0, 35, 20, 5.6, 5.0, 5.8, snowWhite);
    wg.tube([[0, 34, 23, 3.8, 3.2, 3.2], [0, 33.5, 28, 2.2, 2.0, 2.2]], creamBelly);
    wg.ellipsoid(0, 34, 29.5, 1.4, 1.2, 1.2, pinkNose);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.0, 36, 23.5, 1.4, 1.5, 1.5, inkTip);
      wg.set(s * 4.5, 36.5, 24.5, 0xffffff);
      wg.line([[s * 3, 33, 27], [s * 8.5, 34, 26]], warmChampagne, 0);
    }
  });

  wBone('jaw', 'head', [0, 32, 21], [-5, 5, 30, 34, 19, 29], (wg) => {
    wg.tube([[0, 32, 21, 2.8, 1.4, 2.6], [0, 32, 27, 1.6, 1.2, 2.0]], creamBelly);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 38, 18], [s * 5 - 4, s * 5 + 4, 36, 43, 15, 22], (wg) => {
      wg.ellipsoid(s * 6, 40, 18, 2.2, 2.4, 1.6, snowWhite);
      wg.ellipsoid(s * 6, 40, 19, 1.3, 1.4, 1.0, pinkNose);
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 4.5;
      const ilx = Math.round(lx);
      const lz = front ? 9 : -16;
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [ilx, 12, lz], [ilx - 4, ilx + 4, 5, 16, lz - 4, lz + 4], (wg) => {
        wg.tube([[lx, 13, lz, 2.6, 3.0, 2.8], [lx, 7, lz, 2.1, 2.1, 2.1]], warmChampagne);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [ilx, 7, lz], [ilx - 4, ilx + 4, 2, 10, lz - 4, lz + 5], (wg) => {
        wg.tube([[lx, 7, lz, 1.9, 1.9, 1.9], [lx, 3, lz + 1, 1.6, 1.6, 1.6]], creamBelly);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [ilx, 3, lz + 1], [ilx - 4, ilx + 4, 0, 5, lz - 2, lz + 6], (wg) => {
        wg.ellipsoid(lx, 1.5, lz + 2, 2.2, 1.4, 2.8, snowWhite);
        wg.set(ilx, 0, lz + 3, pinkNose);
      });
    }
  }

  wBone('tail_0', 'pelvis', [0, 13, -21], [-5, 5, 8, 17, -31, -19], (wg) => {
    wg.tube([[0, 13, -21, 2.6, 2.6, 2.6], [0, 11, -29, 2.5, 2.5, 2.5]], snowWhite);
  });
  wBone('tail_1', 'tail_0', [0, 11, -29], [-5, 5, 7, 16, -39, -27], (wg) => {
    wg.tube([[0, 11, -29, 2.5, 2.5, 2.5], [0, 11, -37, 2.4, 2.4, 2.4]], creamBelly);
  });
  wBone('tail_2', 'tail_1', [0, 11, -37], [-5, 5, 8, 17, -47, -35], (wg) => {
    wg.tube([[0, 11, -37, 2.5, 2.5, 2.5], [0, 13, -45, 1.7, 1.7, 2.0]], inkTip);
  });

  return complete();
}

/* ============================================================================
 * 9. c2_pet_mistfen_mossback_terrapin — 青苔小草龟 (quadruped, vs = 0.0080m)
 * ========================================================================== */
function buildMistfenMossbackTerrapin(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.0080, 'quadruped', ctx);

  const scuteOlive = paint('scale', 0x455e36);
  const scuteUmber = paint('scale', 0x5c4b30);
  const plastronTan = paint('plaster', 0xc2b286);
  const mossBright = paint('thatch', 0x62963b);
  const mossDeep = paint('thatch', 0x2f6330);
  const skinGreen = paint('scale', 0x4f6e3d);
  const goldStripe = paint('glaze', 0xe2c45a);
  const hempCord = paint('thatch', 0x99621e);
  const brassBell = paint('metal', 0xdfa636);

  const carapacePaint = (x, y, z) => {
    if (y < 9) return plastronTan(x, y, z);
    const hex = (Math.floor(x / 5) + Math.floor(z / 5)) % 2 === 0;
    return hex ? scuteOlive(x, y, z) : scuteUmber(x, y, z);
  };

  wBone('pelvis', 'root', [0, 11, -7], [-16, 16, 5, 25, -19, 2], (wg) => {
    wg.ellipsoid(0, 12, -7, 13.5, 7.5, 10.0, carapacePaint);
    wg.ellipsoid(2, 19, -8, 5.0, 2.8, 4.5, mossDeep);
  });

  // Domed mossy carapace (`torso`, reaching y = 27 -> spanY >= 27!) + braided cord & side brass alarm bell!
  wBone('torso', 'pelvis', [0, 12, -2], [-17, 17, 5, 29, -12, 16], (wg) => {
    wg.ellipsoid(0, 13, 1, 14.8, 9.8, 12.5, carapacePaint);
    // Peripheral shell rim flare
    wg.ellipsoid(0, 10, 1, 15.8, 2.2, 13.5, scuteUmber);
    // Lush emerald pond-moss cushion & sprout crowning top of shell (`y = 21..27`)
    wg.ellipsoid(-2, 22, 1, 8.0, 3.2, 7.5, mossDeep);
    wg.ellipsoid(1, 24.5, 0, 5.2, 2.8, 4.8, mossBright);
    // Braided cord & small brass vibration-alarm bell tied to shell edge
    wg.line([[-14, 12, 4], [0, 21, 5], [14, 12, 4]], hempCord, 0.9);
    wg.ellipsoid(15, 10, 5, 2.0, 2.0, 2.0, brassBell, MAT_IRON);
  });

  wBone('neck_0', 'torso', [0, 11, 13], [-6, 6, 7, 17, 10, 20], (wg) => {
    wg.tube([[0, 11, 12, 4.2, 3.8, 3.5], [0, 13, 18, 3.6, 3.4, 3.5]], (x, y, z) => (y % 3 === 0 ? goldStripe(x, y, z) : skinGreen(x, y, z)));
  });

  wBone('neck_1', 'neck_0', [0, 13, 18], [-6, 6, 9, 19, 15, 24], (wg) => {
    wg.tube([[0, 13, 18, 3.4, 3.2, 3.0], [0, 15, 22, 3.2, 3.0, 3.0]], skinGreen);
  });

  // Gentle golden-striped terrapin head!
  wBone('head', 'neck_1', [0, 15, 22], [-7, 7, 11, 22, 19, 32], (wg) => {
    wg.ellipsoid(0, 16, 25, 4.4, 3.8, 5.0, skinGreen);
    for (const s of [-1, 1]) {
      wg.line([[s * 3.8, 15, 22], [s * 3.2, 16, 28]], goldStripe, 0.8);
      wg.ellipsoid(s * 3.6, 17, 27, 1.3, 1.4, 1.5, 0x161816);
      wg.set(s * 4.0, 17.5, 28, 0xfef08a);
    }
  });

  wBone('jaw', 'head', [0, 13, 24], [-4, 4, 11, 15, 22, 30], (wg) => {
    wg.tube([[0, 13, 24, 2.8, 1.3, 2.4], [0, 13, 28, 2.0, 1.1, 2.0]], plastronTan);
  });

  // Symmetrical golden-mossy temporal ear-tympanum scale plates (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4, 16, 23], [s * 4 - 3, s * 4 + 3, 13, 19, 20, 26], (wg) => {
      wg.ellipsoid(s * 4.8, 16, 23, 1.4, 1.8, 2.0, goldStripe);
    });
  }

  // 4 sturdy scaly clawed terrapin legs emerging from beneath shell rim
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const hipX = s * 11;
      const footX = s * 14;
      const lz = front ? 9 : -11;
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [hipX, 8, lz], [Math.min(hipX, footX) - 4, Math.max(hipX, footX) + 4, 4, 12, lz - 4, lz + 4], (wg) => {
        wg.tube([[hipX, 9, lz, 3.0, 2.8, 3.0], [footX, 5, lz, 2.6, 2.4, 2.6]], skinGreen);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [footX, 5, lz], [footX - 4, footX + 4, 2, 8, lz - 4, lz + 5], (wg) => {
        wg.tube([[footX, 5, lz, 2.4, 2.2, 2.4], [footX, 2.5, lz + 1, 2.2, 2.0, 2.2]], skinGreen);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [footX, 2, lz + 1], [footX - 4, footX + 4, 0, 4, lz - 2, lz + 6], (wg) => {
        wg.ellipsoid(footX, 1.2, lz + 2, 2.8, 1.3, 3.2, scuteUmber);
      });
    }
  }

  // Cute 3-segment terrapin tail (`tail_0/1/2`)
  wBone('tail_0', 'pelvis', [0, 8, -16], [-4, 4, 5, 11, -22, -14], (wg) => {
    wg.tube([[0, 8, -16, 2.5, 2.2, 2.4], [0, 7, -20, 2.1, 1.9, 2.2]], skinGreen);
  });
  wBone('tail_1', 'tail_0', [0, 7, -20], [-4, 4, 4, 10, -25, -18], (wg) => {
    wg.tube([[0, 7, -20, 2.0, 1.8, 2.0], [0, 6, -23, 1.6, 1.5, 1.8]], skinGreen);
  });
  wBone('tail_2', 'tail_1', [0, 6, -23], [-3, 3, 3, 9, -28, -21], (wg) => {
    wg.tube([[0, 6, -23, 1.5, 1.4, 1.6], [0, 5, -26, 1.1, 1.0, 1.3]], goldStripe);
  });

  return complete();
}

/* ============================================================================
 * Shared Burro & Pack Donkey Sculptor (2 Distinct Pack Equines!)
 *  10. `c2_pet_pack_companion_burro` (矮脚灰毛驴, vs = 0.0155m, leather panniers + flowers)
 *  16. `c5_pet_pack_grey_donkey` (小灰驴, vs = 0.0145m, bamboo forage baskets + carrots)
 * ========================================================================== */
function buildEquineBurroOrDonkey(id, ctx, cfg) {
  const { wBone, complete } = createWorldRig(id, cfg.vs, 'quadruped', ctx);
  const { coatMain, coatBelly, coatCross, hoofCol, innerEar, blanketCol, trimCol, bagCol, brassCol, bambooMode } = cfg;

  const donkeyCoat = (x, y, z) => {
    if (y < 23 && Math.abs(x) < 7) return coatBelly(x, y, z);
    if (y > 35 && (Math.abs(x) <= 1 || (z >= 10 && z <= 13))) return coatCross(x, y, z);
    return coatMain(x, y, z);
  };

  wBone('pelvis', 'root', [0, 30, -14], [-15, 15, 18, 44, -27, -2], (wg) => {
    wg.tube([
      [0, 31, -21, 9.2, 9.5, 7.0],
      [0, 32, -12, 10.4, 10.2, 8.5],
      [0, 31, -4, 10.0, 10.0, 6.0],
    ], donkeyCoat);
  });

  // Compact sturdy burro barrel + striped saddlecloth + leather panniers OR woven bamboo forage baskets!
  wBone('torso', 'pelvis', [0, 31, -4], [-21, 21, 18, 48, -10, 22], (wg) => {
    wg.tube([
      [0, 31, -4, 10.2, 10.2, 6.5],
      [0, 31, 6, 11.0, 11.4, 9.0],
      [0, 32, 16, 10.0, 11.0, 7.5],
    ], donkeyCoat);

    for (let z = -6; z <= 11; z += 1) {
      for (let a = -13; a <= 13; a += 1) {
        const ang = (a / 13) * 1.25;
        const bx = Math.round(Math.sin(ang) * 11.8);
        const by = Math.round(31 + Math.cos(ang) * 12.0);
        const stripe = (Math.abs(z) % 4 === 0 || Math.abs(a) >= 12);
        wg.set(bx, by, z, stripe ? trimCol : blanketCol);
      }
    }
    for (const s of [-1, 1]) {
      if (bambooMode) {
        // Woven round bamboo forage baskets filled with green alfalfa & bright orange carrots!
        wg.tube([[s * 14, 27, 2, 4.8, 4.8, 5.8], [s * 14, 37, 2, 5.4, 5.4, 6.4]], bagCol);
        wg.ellipsoid(s * 14, 39, 2, 4.5, 2.6, 5.2, paint('thatch', 0x529c3e));
        wg.tube([[s * 14, 39, 4, 1.4, 1.4, 1.4], [s * 16, 43, 6, 0.9, 0.9, 0.9]], paint('glaze', 0xeb6e1a));
      } else {
        // Buckled leather apothecary pannier saddlebags with brass clasp!
        wg.box(s * 12 - (s < 0 ? 5 : 0), 25, -4, s * 12 + (s > 0 ? 5 : 0), 38, 9, bagCol);
        wg.box(s * 12 - (s < 0 ? 6 : 0), 31, 1, s * 12 + (s > 0 ? 6 : 0), 34, 4, brassCol, MAT_IRON);
      }
    }
  });

  // Short upright bristly donkey mane along `neck_0` & `neck_1`
  wBone('neck_0', 'torso', [0, 35, 16], [-11, 11, 27, 50, 11, 29], (wg) => {
    wg.tube([[0, 34, 15, 7.6, 8.6, 5.5], [0, 42, 23, 6.5, 7.5, 5.2]], donkeyCoat);
    wg.box(-1, 41, 14, 1, 48, 22, coatCross);
  });

  wBone('neck_1', 'neck_0', [0, 42, 23], [-10, 10, 36, 56, 18, 34], (wg) => {
    wg.tube([[0, 42, 23, 6.2, 7.0, 4.8], [0, 48, 28, 5.4, 6.2, 4.6]], coatMain);
    wg.box(-1, 47, 21, 1, 54, 27, coatCross);
  });

  // Big endearing donkey head with white mealy muzzle & white eye-rings!
  wBone('head', 'neck_1', [0, 48, 28], [-11, 11, 39, 58, 23, 47], (wg) => {
    wg.tube([
      [0, 50, 29, 6.0, 6.4, 5.5],
      [0, 46, 37, 4.8, 5.0, 5.2],
      [0, 43, 43, 4.0, 3.8, 3.6],
    ], (x, y, z) => (z >= 39 ? coatBelly(x, y, z) : coatMain(x, y, z)));
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 50, 33, 2.2, 2.4, 2.6, coatBelly); // white eye ring
      wg.ellipsoid(s * 5.6, 50, 33, 1.4, 1.7, 1.8, 0x221914);
      wg.line([[s * 5.5, 51, 29], [s * 4.2, 45, 40]], bagCol, 0.8);
      wg.ellipsoid(s * 4.2, 44, 40, 1.2, 1.2, 1.2, brassCol, MAT_IRON);
    }
  });

  wBone('jaw', 'head', [0, 44, 32], [-7, 7, 38, 47, 29, 45], (wg) => {
    wg.tube([[0, 44, 32, 3.6, 2.2, 3.5], [0, 41, 41, 3.0, 2.0, 3.0]], coatBelly);
  });

  // Extra-long expressive upright donkey ears (`ear_L`, `ear_R`, rising 18 cells above poll!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4, 54, 28], [s * 4 - 7, s * 4 + 7, 52, 74, 22, 32], (wg) => {
      wg.tube([
        [s * 4, 54, 28, 2.2, 2.2, 2.0],
        [s * 7, 64, 26, 2.6, 2.4, 1.8],
        [s * 8, 72, 25, 1.3, 1.6, 1.2],
      ], coatMain);
      wg.line([[s * 4.5, 56, 29], [s * 7, 68, 27]], innerEar, 1.0);
    });
  }

  // Sturdy sure-footed burro legs & small cylindrical hooves
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 6;
      const lz = front ? 14 : -16;
      const kneeZ = lz + (front ? -1 : 3);
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 26, lz], [lx - 6, lx + 6, 12, 32, lz - 6, lz + 6], (wg) => {
        wg.tube([[lx, 28, lz, 3.8, 4.6, 4.2], [lx, 14, kneeZ, 2.6, 2.8, 2.8]], coatMain);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 14, kneeZ], [lx - 5, lx + 5, 3, 18, lz - 5, lz + 6], (wg) => {
        wg.tube([[lx, 14, kneeZ, 2.4, 2.4, 2.4], [lx, 4, lz + 1, 2.0, 2.0, 2.0]], coatMain);
      });
      wBone(`hoof_${tag}`, `leg_${tag}_lower`, [lx, 4, lz + 1], [lx - 4, lx + 4, 0, 7, lz - 4, lz + 6], (wg) => {
        wg.tube([[lx, 4, lz + 1, 2.2, 2.0, 2.2], [lx, 1, lz + 1.5, 2.5, 1.5, 2.8]], hoofCol);
      });
    }
  }

  // Tufted switch donkey tail (`tail_0/1/2`)
  wBone('tail_0', 'pelvis', [0, 31, -23], [-5, 5, 21, 34, -31, -21], (wg) => {
    wg.tube([[0, 31, -23, 2.2, 2.2, 2.2], [0, 24, -28, 2.0, 2.0, 2.0]], coatMain);
  });
  wBone('tail_1', 'tail_0', [0, 24, -28], [-5, 5, 14, 27, -34, -25], (wg) => {
    wg.tube([[0, 24, -28, 2.0, 2.0, 2.0], [0, 17, -30, 2.1, 2.1, 2.1]], coatMain);
  });
  wBone('tail_2', 'tail_1', [0, 17, -30], [-6, 6, 8, 20, -35, -26], (wg) => {
    wg.tube([[0, 17, -30, 2.4, 2.4, 2.4], [0, 11, -31, 2.8, 3.0, 2.6]], coatCross);
  });

  return complete();
}

function buildPackCompanionBurro(id, ctx = {}) {
  return buildEquineBurroOrDonkey(id, ctx, {
    vs: 0.0155,
    bambooMode: false,
    coatMain: paint('fur', 0x857566),
    coatBelly: paint('fur', 0xebe3d5),
    coatCross: paint('fur', 0x423830),
    hoofCol: paint('ashlar', 0x262320),
    innerEar: paint('plaster', 0xd8b2a8),
    blanketCol: paint('silk', 0x9c2824),
    trimCol: paint('silk', 0xe2b23c),
    bagCol: paint('silk', 0x7c4c26),
    brassCol: paint('metal', 0xdfa638),
  });
}

function buildPackGreyDonkey(id, ctx = {}) {
  return buildEquineBurroOrDonkey(id, ctx, {
    vs: 0.0145,
    bambooMode: true,
    coatMain: paint('fur', 0x6b7380),
    coatBelly: paint('fur', 0xf3f4f6),
    coatCross: paint('fur', 0x333942),
    hoofCol: paint('ashlar', 0x22262c),
    innerEar: paint('plaster', 0xd8b4ae),
    blanketCol: paint('silk', 0x1e4e8c),
    trimCol: paint('silk', 0xf2e4b8),
    bagCol: paint('thatch', 0xc49c54),
    brassCol: paint('metal', 0xe8b62c),
  });
}

/* ============================================================================
 * 14. c5_pet_clover_lop_rabbit — 垂耳兔 (quadruped, vs = 0.0080m)
 * ========================================================================== */
function buildCloverLopRabbit(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.0080, 'quadruped', ctx);

  const bunnyCream = paint('fur', 0xebd9c0);
  const bunnyCinnamon = paint('fur', 0xb88958);
  const bunnyWhite = paint('fur', 0xfaf9f6);
  const nosePink = paint('plaster', 0xf47ab0);
  const cloverRibbon = paint('silk', 0x18803d);
  const goldBell = paint('metal', 0xf5c428);

  const lopCoat = (x, y, z) => {
    if (y < 11) return bunnyWhite(x, y, z);
    const dapple = Math.sin(x * 0.38) * Math.cos(z * 0.32) > 0.35;
    return dapple ? bunnyCinnamon(x, y, z) : bunnyCream(x, y, z);
  };

  // Plump rounded bunny hindquarters (`pelvis`)
  wBone('pelvis', 'root', [0, 14, -7], [-13, 13, 6, 26, -18, 3], (wg) => {
    wg.ellipsoid(0, 15, -7, 10.5, 9.5, 9.5, lopCoat);
  });

  wBone('torso', 'pelvis', [0, 15, -1], [-12, 12, 7, 26, -7, 12], (wg) => {
    wg.ellipsoid(0, 15, 3, 9.2, 8.6, 8.2, lopCoat);
  });

  wBone('neck_0', 'torso', [0, 18, 9], [-10, 10, 11, 27, 5, 17], (wg) => {
    wg.ellipsoid(0, 19, 11, 7.2, 6.8, 5.2, bunnyWhite);
    for (let a = 0; a < 16; a += 1) {
      const th = (a / 16) * Math.PI * 2;
      wg.ellipsoid(Math.sin(th) * 6.8, 19 + Math.cos(th) * 6.4, 11, 1.0, 1.0, 1.2, cloverRibbon);
    }
    wg.ellipsoid(0, 13, 14, 1.9, 1.9, 1.9, goldBell, MAT_IRON);
  });

  wBone('neck_1', 'neck_0', [0, 21, 12], [-8, 8, 16, 29, 9, 19], (wg) => {
    wg.ellipsoid(0, 23, 14, 6.2, 5.5, 4.5, bunnyCream);
  });

  // Chubby round lop-bunny head with twitching pink nose & dark berry eyes!
  wBone('head', 'neck_1', [0, 24, 14], [-11, 11, 18, 34, 9, 27], (wg) => {
    wg.ellipsoid(0, 26, 17, 7.8, 7.0, 7.2, (x, y, z) => (Math.abs(x) <= 2 && z >= 21 ? bunnyWhite(x, y, z) : bunnyCream(x, y, z)));
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 3.0, 23.5, 22.5, 2.8, 2.4, 2.4, bunnyWhite);
      wg.ellipsoid(s * 5.2, 27, 20.5, 1.6, 1.8, 1.8, 0x261a15);
      wg.set(s * 5.8, 27.8, 21.2, 0xffffff);
    }
    wg.ellipsoid(0, 25, 24.5, 1.5, 1.3, 1.3, nosePink);
  });

  wBone('jaw', 'head', [0, 21, 18], [-5, 5, 19, 23, 16, 24], (wg) => {
    wg.ellipsoid(0, 21, 20, 3.2, 1.5, 2.8, bunnyWhite);
  });

  // Signature long soft pendulous lop rabbit ears draping down both cheeks (`ear_L`, `ear_R`)!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 28, 16], [s * 7 - 5, s * 7 + 5, 9, 31, 12, 22], (wg) => {
      wg.tube([
        [s * 7, 28, 16, 2.0, 2.2, 2.8],
        [s * 9.5, 19, 17, 2.0, 2.8, 3.6],
        [s * 9.0, 11, 17, 1.6, 2.2, 3.0],
      ], bunnyCinnamon);
    });
  }

  // Short dainty forepaws + long powerful hopper hind feet!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * (front ? 5 : 7);
      const lz = front ? 7 : -8;
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 10, lz], [lx - 5, lx + 5, 4, 15, lz - 5, lz + 5], (wg) => {
        wg.tube([[lx, 11, lz, front ? 2.8 : 4.2, 3.8, front ? 2.8 : 4.2], [lx, 6, lz + 1, 2.4, 2.4, 2.6]], bunnyCream);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 6, lz + 1], [lx - 4, lx + 4, 2, 9, lz - 4, lz + 6], (wg) => {
        wg.tube([[lx, 6, lz + 1, 2.2, 2.2, 2.2], [lx, 3, lz + 2, 2.0, 2.0, 2.2]], bunnyWhite);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [lx, 3, lz + 2], [lx - 5, lx + 5, 0, 5, lz - 2, lz + 9], (wg) => {
        wg.ellipsoid(lx, 1.5, lz + (front ? 2.5 : 4.0), 2.5, 1.5, front ? 3.0 : 5.0, bunnyWhite);
      });
    }
  }

  // Fluffy snow-white round cotton-ball bunny tail (`tail_0/1/2`)
  wBone('tail_0', 'pelvis', [0, 16, -15], [-6, 6, 12, 21, -21, -13], (wg) => {
    wg.ellipsoid(0, 16, -17, 3.8, 3.8, 3.2, bunnyWhite);
  });
  wBone('tail_1', 'tail_0', [0, 17, -19], [-6, 6, 13, 23, -24, -17], (wg) => {
    wg.ellipsoid(0, 18, -20, 4.2, 4.2, 3.5, bunnyWhite);
  });
  wBone('tail_2', 'tail_1', [0, 19, -21], [-5, 5, 16, 25, -26, -19], (wg) => {
    wg.ellipsoid(0, 20, -22, 3.2, 3.2, 2.8, bunnyWhite);
  });

  return complete();
}

/* ============================================================================
 * 15. c5_pet_acorn_striped_chipmunk — 花栗鼠 (quadruped, vs = 0.0065m)
 * ========================================================================== */
function buildAcornStripedChipmunk(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.0065, 'quadruped', ctx);

  const chipCinnamon = paint('fur', 0xc4722c);
  const stripeDark = paint('fur', 0x381d0d);
  const stripeCream = paint('fur', 0xfef4cf);
  const bellyWhite = paint('fur', 0xfaf6ec);
  const satchelGreen = paint('silk', 0x186936);
  const acornNut = paint('glaze', 0xb87028);
  const acornCap = paint('timber', 0x523018);
  const brassBuckle = paint('metal', 0xebb428);

  // Five-stripe dorsal chipmunk coat painter (`五道眉`)!
  const fiveStripeCoat = (x, y, z) => {
    if (y < 11) return bellyWhite(x, y, z);
    const ax = Math.abs(x);
    if (y >= 16) {
      if (ax <= 1.2 || (ax >= 3.8 && ax <= 5.2)) return stripeDark(x, y, z);
      if (ax > 1.2 && ax < 3.8) return stripeCream(x, y, z);
    }
    return chipCinnamon(x, y, z);
  };

  wBone('pelvis', 'root', [0, 13, -8], [-11, 11, 6, 23, -18, 2], (wg) => {
    wg.ellipsoid(0, 14, -8, 8.2, 7.6, 8.0, fiveStripeCoat);
  });

  wBone('torso', 'pelvis', [0, 15, -2], [-13, 13, 8, 26, -7, 13], (wg) => {
    wg.tube([
      [0, 15, -2, 8.0, 7.6, 5.5],
      [0, 17, 6, 7.4, 7.4, 6.2],
    ], fiveStripeCoat);
    // Cross-body green leather acorn foraging satchel + roasted sweet acorn tucked on chest!
    for (let a = 0; a < 18; a += 1) {
      const th = (a / 18) * Math.PI * 2;
      wg.ellipsoid(Math.sin(th) * 7.8, 16 + Math.cos(th) * 7.6, 3 + Math.sin(th) * 2.5, 0.9, 0.9, 1.1, satchelGreen);
    }
    wg.ellipsoid(9.2, 14, 2, 2.8, 3.2, 3.0, satchelGreen);
    wg.set(11, 15, 2, brassBuckle, MAT_IRON);
    // Plump sweet acorn at chest!
    wg.ellipsoid(0, 14, 11.5, 2.6, 2.6, 2.8, acornNut);
    wg.ellipsoid(0, 16, 11.5, 2.8, 1.5, 2.8, acornCap);
  });

  wBone('neck_0', 'torso', [0, 20, 8], [-9, 9, 14, 28, 4, 15], (wg) => {
    wg.ellipsoid(0, 21, 9, 6.2, 5.8, 4.8, (x, y, z) => (y < 20 ? bellyWhite(x, y, z) : chipCinnamon(x, y, z)));
  });

  wBone('neck_1', 'neck_0', [0, 23, 10], [-8, 8, 19, 31, 7, 17], (wg) => {
    wg.ellipsoid(0, 25, 12, 5.6, 5.0, 4.2, chipCinnamon);
  });

  // Puffed-cheek chipmunk head with white eye stripes & glossy black eyes!
  wBone('head', 'neck_1', [0, 26, 12], [-11, 11, 21, 36, 8, 25], (wg) => {
    wg.ellipsoid(0, 28, 15, 6.8, 6.2, 6.6, chipCinnamon);
    // Chubby stuffed cheek pouches (`双颊鼓鼓囊囊` widening X span!)
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6.2, 25.5, 16.5, 3.6, 3.2, 3.8, stripeCream);
      wg.line([[s * 4.8, 29, 12], [s * 4.2, 29, 20]], stripeCream, 0.9);
      wg.ellipsoid(s * 4.8, 29, 17.5, 1.5, 1.7, 1.7, 0x161412);
      wg.set(s * 5.3, 29.8, 18.2, 0xffffff);
    }
    wg.tube([[0, 27, 19, 3.2, 2.6, 2.6], [0, 26.5, 23, 1.8, 1.6, 2.0]], chipCinnamon);
    wg.ellipsoid(0, 27, 24, 1.2, 1.1, 1.1, stripeDark);
  });

  wBone('jaw', 'head', [0, 24, 16], [-5, 5, 22, 26, 14, 23], (wg) => {
    wg.tube([[0, 24, 16, 2.8, 1.3, 2.4], [0, 24, 21, 1.6, 1.1, 1.8]], bellyWhite);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 32, 14], [s * 5 - 4, s * 5 + 4, 30, 38, 11, 18], (wg) => {
      wg.ellipsoid(s * 6, 34.5, 14, 2.0, 2.6, 1.6, chipCinnamon);
      wg.ellipsoid(s * 6, 34.5, 15, 1.1, 1.5, 1.0, 0xf8a5b0);
    });
  }

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * (front ? 5 : 6);
      const lz = front ? 6 : -9;
      wBone(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 10, lz], [lx - 4, lx + 4, 4, 14, lz - 4, lz + 4], (wg) => {
        wg.tube([[lx, 11, lz, 2.6, 3.2, 2.8], [lx, 6, lz, 2.0, 2.0, 2.0]], chipCinnamon);
      });
      wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 6, lz], [lx - 4, lx + 4, 2, 9, lz - 4, lz + 5], (wg) => {
        wg.tube([[lx, 6, lz, 1.8, 1.8, 1.8], [lx, 2.5, lz + 1, 1.5, 1.5, 1.6]], chipCinnamon);
      });
      wBone(`foot_${tag}`, `leg_${tag}_lower`, [lx, 2, lz + 1], [lx - 4, lx + 4, 0, 4, lz - 2, lz + 6], (wg) => {
        wg.ellipsoid(lx, 1.2, lz + 2, 2.0, 1.2, 2.8, stripeCream);
      });
    }
  }

  // Tall upright bushy S-curved chipmunk plume tail (`tail_0/1/2` rising up to y = 44!)
  const bushTail = (x, y, z) => (Math.abs(x) > 3.5 ? stripeCream(x, y, z) : (y % 4 === 0 ? stripeDark(x, y, z) : chipCinnamon(x, y, z)));
  wBone('tail_0', 'pelvis', [0, 14, -15], [-7, 7, 11, 26, -24, -13], (wg) => {
    wg.tube([[0, 14, -15, 3.5, 3.5, 3.5], [0, 22, -21, 5.0, 4.8, 4.5]], bushTail);
  });
  wBone('tail_1', 'tail_0', [0, 22, -21], [-8, 8, 20, 36, -26, -15], (wg) => {
    wg.tube([[0, 22, -21, 5.2, 5.0, 4.6], [0, 33, -20, 5.4, 5.2, 4.8]], bushTail);
  });
  wBone('tail_2', 'tail_1', [0, 33, -20], [-7, 7, 31, 45, -24, -12], (wg) => {
    wg.tube([[0, 33, -20, 5.0, 4.8, 4.4], [0, 42, -16, 3.2, 3.2, 3.2]], bushTail);
  });

  return complete();
}

/* ============================================================================
 * Shared Avian Companion Sculptor (4 Distinct V3.2 Bird Species! W05 Carbon-04)
 *  17. c2_pet_steppe_redtail_falcon (红尾小猎隼, vs = 0.0085m, 4-fold wings [4,4], hooked tomial beak cavity + D)
 *  18. c2_pet_royal_homing_dove (灰羽传书鸽, vs = 0.0068m, 4-fold wings [4,4], columbid oral cavity + D)
 *  19. c5_pet_carrier_homing_pigeon (信鸽, vs = 0.0072m, 4-fold wings [4,4], columbid oral cavity + D)
 *  20. c5_pet_perch_crested_parakeet (长尾鹦鹉, vs = 0.0065m, 4-fold wings [4,4], curved hookbill & thick tongue + D)
 * ========================================================================== */
function buildAvianCompanion(id, ctx, cfg) {
  const { wBone, complete } = createWorldRig(id, cfg.vs, 'avian', ctx);
  const {
    backPlume,
    breastPlume,
    wingAccent,
    wingTip,
    neckGorget,
    tailMain,
    tailTip,
    beakCol,
    cereCol,
    footCol,
    eyeCol,
    gearLeather,
    brassCol,
    mode,
  } = cfg;

  const isRaptor = mode === 'falcon';
  const isParakeet = mode === 'parakeet';
  const pharynxWall = paint('plaster', 0x5c1824);
  const palateCrimson = paint('glaze', 0xb83b4c);
  const tongueRose = paint('glaze', isParakeet ? 0xe85d72 : 0xd94b5e);

  wBone('pelvis', 'root', [0, 14, -4], [-12, 12, 7, 23, -15, 6], (wg) => {
    wg.ellipsoid(0, 14, -4, 8.2, 7.2, 8.5, (x, y, z) => (y < 13 ? breastPlume(x, y, z) : backPlume(x, y, z)));
  });

  wBone('torso', 'pelvis', [0, 19, -1], [-14, 14, 11, 31, -11, 12], (wg) => {
    wg.ellipsoid(0, 21, 1, 9.8, 9.2, 9.6, (x, y, z) => {
      if (z > 2 && Math.abs(x) < 7) {
        if (isRaptor && (x + y) % 4 === 0) return wingTip(x, y, z);
        return breastPlume(x, y, z);
      }
      if (isParakeet && (y + z) % 3 === 0) return wingTip(x, y, z);
      return backPlume(x, y, z);
    });
    // Courier leather harness & miniature dorsal brass message capsule on homing dove & carrier pigeon!
    if (mode === 'dove' || mode === 'pigeon') {
      wg.line([[-8, 24, 3], [0, 18, 9], [8, 24, 3]], gearLeather, 0.9);
      wg.tube([[0, 28, -4, 2.2, 2.2, 2.2], [0, 26, 3, 2.2, 2.2, 2.2]], brassCol, MAT_IRON);
    }
  });

  wBone('neck_0', 'torso', [0, 28, 3], [-10, 10, 23, 35, -5, 11], (wg) => {
    wg.ellipsoid(0, 30, 3, 7.2, 4.8, 6.8, neckGorget);
  });

  // Species-specific avian head, crest, cere, sculpted upper beak palate, tomial ridges & closed pharyngeal throat back-wall!
  wBone('head', 'neck_0', [0, 33, 4], [-11, 11, 29, 52, -5, 21], (wg) => {
    wg.ellipsoid(0, 36, 5, 7.2, 6.6, 7.2, isParakeet ? breastPlume : backPlume);

    if (isParakeet) {
      for (const s of [-1, 1]) {
        wg.ellipsoid(s * 6.0, 34.5, 7.5, 1.8, 2.2, 2.2, cereCol);
      }
      wg.tube([[0, 41, 4, 2.2, 2.2, 2.2], [0, 49, 0, 1.3, 1.5, 1.3]], breastPlume);
      wg.tube([[0, 40, 2, 1.8, 1.8, 1.8], [0, 46, -4, 1.1, 1.2, 1.1]], breastPlume);
    }

    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.8, 37, 8, 1.6, 1.7, 1.8, eyeCol);
      wg.set(s * 6.4, 37.5, 8.8, 0xffffff);
      if (isRaptor) {
        wg.box(s * 5, 39, 6, s * 7, 40, 10, cereCol);
      }
    }

    // Closed dark pharyngeal throat back-wall at z = 9..11 (zero hollow void when jaw opens!)
    wg.box(-2, 33, 9, 2, 36, 11, pharynxWall);

    if (isRaptor) {
      // Raptor hooked maxilla, golden cere, concave palatal vault & notched tomial cutting ridges!
      wg.ellipsoid(0, 36.2, 11.8, 2.3, 1.8, 1.6, cereCol);
      wg.box(-2, 35, 12, 2, 36, 16, beakCol);
      wg.box(-1, 35, 12, 1, 35, 15, palateCrimson);
      for (const s of [-1, 1]) {
        wg.box(s * 2, 34, 12, s * 2, 35, 15, beakCol);
        wg.set(s * 2, 33, 14, beakCol);
      }
      wg.tube([[0, 35.5, 15, 1.7, 1.8, 1.6], [0, 32.5, 18, 1.0, 1.4, 1.2]], beakCol);
    } else if (isParakeet) {
      // Deep decurved parrot upper hookbill + grooved horny palate ridges & closed pharynx!
      wg.ellipsoid(0, 36.2, 11.6, 2.2, 1.6, 1.5, cereCol);
      wg.box(-2, 35, 12, 2, 36, 15, beakCol);
      wg.box(-1, 35, 12, 1, 35, 14, palateCrimson);
      for (const s of [-1, 1]) {
        wg.box(s * 2, 34, 12, s * 2, 35, 15, beakCol);
      }
      wg.tube([[0, 35.6, 14.5, 1.9, 2.0, 1.6], [0, 32.2, 17, 1.0, 1.5, 1.2]], beakCol);
    } else {
      // Slender columbid homing dove / carrier pigeon upper bill, fleshy operculum cere & rose palatal groove!
      wg.ellipsoid(0, 36, 11.8, 1.9, 1.4, 1.4, cereCol);
      wg.box(-1, 35, 12, 1, 36, 17, beakCol);
      wg.box(0, 35, 12, 0, 35, 16, palateCrimson);
      for (const s of [-1, 1]) {
        wg.box(s, 34, 12, s, 35, 16, beakCol);
      }
      wg.tube([[0, 35, 16, 1.2, 1.1, 1.4], [0, 34.4, 18.5, 0.8, 0.9, 1.2]], beakCol);
    }
  });

  // Articulated lower mandible with hinge overlap (z = 10..11), oral trough & sculpted fleshy tongue!
  wBone('jaw', 'head', [0, 33, 10], [-4, 4, 30, 35, 9, 18], (wg) => {
    wg.box(-2, 32, 10, 2, 33, 11, pharynxWall);
    if (isParakeet) {
      // Broad scoop-shaped parrot lower bill + thick muscular rounded parrot tongue!
      wg.box(-2, 32, 11, 2, 33, 14, beakCol);
      wg.box(-1, 33, 11, 1, 34, 14, tongueRose);
      wg.set(0, 33, 15, beakCol);
    } else if (isRaptor) {
      // Raptor V-trough lower mandible + pointed crimson raptor tongue!
      wg.tube([[0, 32.5, 11, 1.8, 1.1, 1.6], [0, 32.5, 15.5, 1.0, 0.9, 1.2]], beakCol);
      wg.box(0, 33, 11, 0, 33, 15, tongueRose);
    } else {
      // Slender columbid lower bill + seed-husking rose tongue!
      wg.tube([[0, 32.8, 11, 1.5, 1.0, 1.6], [0, 33.2, 16.5, 0.8, 0.8, 1.2]], beakCol);
      wg.box(0, 33, 11, 0, 33, 15, tongueRose);
    }
  });

  // Four-Fold Articulated Feathered Avian Wings:
  // wing_L/R_shoulder -> wing_L/R_inner -> wing_L/R_wrist -> wing_L/R_tip (wings = [4, 4])
  // with spherical ball-and-socket overlap at every pivot so extreme flap/fold poses never tear!
  const reachScale = mode === 'falcon' ? 1.12 : mode === 'pigeon' ? 1.08 : isParakeet ? 0.96 : 1.0;
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x1 = Math.round(9 * reachScale);
    const x2 = Math.round(16 * reachScale);
    const x3 = Math.round(23 * reachScale);
    const x4 = Math.round(30 * reachScale);
    const x5 = Math.round(37 * reachScale);
    const spanBox = (a, b) => [Math.min(s * a, s * b) - 4, Math.max(s * a, s * b) + 4];

    // Fold 1: Shoulder & scapular coverts
    wBone(`wing_${side}_shoulder`, 'torso', [s * x1, 24, 2], [...spanBox(x1 - 2, x2 + 1), 16, 29, -9, 7], (wg) => {
      wg.ellipsoid(s * x1, 24, 2, 2.8, 2.8, 3.0, backPlume);
      wg.tube([[s * x1, 24, 2, 2.4, 2.2, 2.4], [s * x2, 25, 2, 2.2, 2.0, 2.2]], backPlume);
      for (let i = 0; i <= x2 - x1 + 1; i += 1) {
        const u = s * (x1 + i);
        const chord = 7 + Math.round(i * 0.35);
        wg.box(u, 23, 2 - chord, u, 24, 2, i % 3 === 0 ? wingAccent : backPlume);
      }
    });

    // Fold 2: Inner secondary covert panel (characteristic wingbars on dove/pigeon/parakeet)
    wBone(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * x2, 25, 2], [...spanBox(x2 - 1, x3 + 1), 17, 30, -12, 6], (wg) => {
      wg.ellipsoid(s * x2, 25, 2, 2.5, 2.4, 2.6, backPlume);
      wg.tube([[s * x2, 25, 2, 2.1, 1.9, 2.1], [s * x3, 26, 1, 1.9, 1.8, 1.9]], wingAccent);
      for (let i = -1; i <= x3 - x2 + 1; i += 1) {
        const k = Math.max(0, i);
        const u = s * (x2 + i);
        const chord = 9 + Math.round(k * 0.25);
        wg.box(
          u,
          24,
          1 - chord,
          u,
          25,
          2,
          (zX, zY, zZ) => ((zZ === -2 || zZ === -6) ? wingAccent(zX, zY, zZ) : backPlume(zX, zY, zZ))
        );
      }
    });

    // Fold 3: Carpal wrist & inner primary flight feathers + alula thumb-plume
    wBone(`wing_${side}_wrist`, `wing_${side}_inner`, [s * x3, 26, 1], [...spanBox(x3 - 1, x4 + 1), 18, 31, -13, 6], (wg) => {
      wg.ellipsoid(s * x3, 26, 1, 2.2, 2.1, 2.3, wingAccent);
      wg.tube([[s * x3, 26, 1, 1.8, 1.7, 1.8], [s * x4, 26, 0, 1.5, 1.5, 1.6]], wingAccent);
      wg.tube([[s * (x3 + 1), 26.5, 2, 1.2, 1.1, 1.2], [s * (x3 + 4), 27.5, 4, 0.9, 0.9, 1.0]], breastPlume);
      for (let i = -1; i <= x4 - x3 + 1; i += 1) {
        const k = Math.max(0, i);
        const u = s * (x3 + i);
        const chord = Math.max(6, 11 - Math.round(k * 0.35));
        wg.box(u, 25, 1 - chord, u, 26, 1, k % 2 === 0 ? wingTip : wingAccent);
      }
    });

    // Fold 4: Outer slotted primary wingtip pinions
    wBone(`wing_${side}_tip`, `wing_${side}_wrist`, [s * x4, 26, 0], [...spanBox(x4 - 1, x5 + 1), 18, 31, -13, 4], (wg) => {
      wg.ellipsoid(s * x4, 26, 0, 1.8, 1.7, 1.9, wingTip);
      wg.tube([[s * x4, 26, 0, 1.5, 1.4, 1.5], [s * x5, 27, -3, 1.0, 1.0, 1.1]], wingTip);
      for (let i = -1; i <= x5 - x4; i += 1) {
        const k = Math.max(0, i);
        const u = s * (x4 + i);
        const slot = !isRaptor && k > 2 && k % 3 === 0 ? 2 : 0;
        const chord = Math.max(3, Math.round(9 * (1 - k / Math.max(4, x5 - x4 + 2))) - slot);
        const zLead = -Math.round((3 * k) / Math.max(1, x5 - x4));
        wg.box(u, 25, zLead - chord, u, 26, zLead, wingTip);
      }
    });
  }

  // Avian legs, grounded talons/toes at exact y = 0 (footGap = 0!) & falconer jesses or brass courier leg-band!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 4.5;
    const ilx = Math.round(lx);
    wBone(`leg_${side}_upper`, 'pelvis', [ilx, 10, 0], [ilx - 4, ilx + 4, 4, 14, -4, 5], (wg) => {
      wg.ellipsoid(lx, 11, 0, 2.8, 2.8, 2.8, breastPlume);
      wg.tube([[lx, 11, 0, 2.8, 3.0, 2.8], [lx, 5.5, 1, 2.1, 2.1, 2.1]], breastPlume);
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [ilx, 5, 1], [ilx - 5, ilx + 6, 0, 8, -5, 9], (wg) => {
      wg.ellipsoid(lx, 5.5, 1, 2.0, 2.0, 2.0, footCol);
      wg.tube([[lx, 5.5, 1, 1.7, 1.7, 1.7], [lx, 1.5, 1.5, 1.5, 1.5, 1.5]], footCol);
      if (s > 0) {
        wg.box(ilx - 1, 3, 0, ilx + 2, 5, 3, brassCol, MAT_IRON);
      }
      if (isRaptor && s < 0) {
        wg.line([[lx, 4, 1], [lx - 2, 2, -3]], gearLeather, 0.8);
      }
      for (const [tx, tz] of [[-2, 6], [0, 7], [2, 6], [0, -3]]) {
        wg.tube([[lx, 1.5, 1.5, 1.1, 1.0, 1.1], [lx + tx, 0.8, tz, 0.9, 0.8, 1.0]], footCol);
        wg.set(ilx + tx, 0, tz, isRaptor ? 0x1e1b18 : footCol);
      }
    });
  }

  // Species-specific tail feathers (tail_0 + tail_1, strictly wy0 >= 3 so feet remain sole ground contact -> footGap = 0!)
  const t1Len = isParakeet ? -36 : -25;
  wBone('tail_0', 'pelvis', [0, 13, -11], [-9, 9, 7, 18, -22, -9], (wg) => {
    wg.ellipsoid(0, 13, -11, 3.2, 2.4, 3.0, tailMain);
    for (const sx of [-3, 0, 3]) {
      wg.tube([[0, 13, -11, 3.2, 2.0, 2.8], [sx, 10, -19, 2.8, 1.6, 3.0]], tailMain);
    }
  });
  wBone('tail_1', 'tail_0', [0, 10, -19], [-10, 10, 3, 14, t1Len - 3, -16], (wg) => {
    wg.ellipsoid(0, 10, -19, 2.8, 1.8, 2.6, tailMain);
    if (isParakeet) {
      wg.tube([[0, 10, -19, 2.8, 1.6, 3.0], [0, 5, -35, 1.4, 1.2, 2.5]], tailTip);
      wg.tube([[-2, 10, -19, 2.0, 1.4, 2.4], [-3, 7, -28, 1.2, 1.1, 2.0]], tailMain);
      wg.tube([[2, 10, -19, 2.0, 1.4, 2.4], [3, 7, -28, 1.2, 1.1, 2.0]], tailMain);
    } else {
      for (const sx of [-5, -1.7, 1.7, 5]) {
        wg.tube([[sx * 0.5, 10, -19, 2.4, 1.4, 2.4], [sx, 7, -25, 2.2, 1.3, 2.5]], tailTip);
      }
    }
  });

  return complete();
}

function buildSteppeRedtailFalcon(id, ctx = {}) {
  return buildAvianCompanion(id, ctx, {
    vs: 0.0085,
    mode: 'falcon',
    backPlume: paint('feather', 0x594230),
    breastPlume: paint('feather', 0xefe3ce),
    wingAccent: paint('feather', 0x856a52),
    wingTip: paint('feather', 0x2b241f),
    neckGorget: paint('feather', 0xefe3ce),
    tailMain: paint('feather', 0xb8441c),
    tailTip: paint('feather', 0x993312),
    beakCol: paint('ashlar', 0x2b2826),
    cereCol: paint('glaze', 0xebac24),
    footCol: paint('scale', 0xe2a422),
    eyeCol: 0x181614,
    gearLeather: paint('silk', 0x7c2d12),
    brassCol: paint('metal', 0xebb428),
  });
}

function buildRoyalHomingDove(id, ctx = {}) {
  return buildAvianCompanion(id, ctx, {
    vs: 0.0068,
    mode: 'dove',
    backPlume: paint('feather', 0xdce4ee),
    breastPlume: paint('feather', 0xf7f5ef),
    wingAccent: paint('feather', 0x6b788a),
    wingTip: paint('feather', 0x94a3b8),
    neckGorget: paint('feather', 0xc9be9f),
    tailMain: paint('feather', 0xd8e1eb),
    tailTip: paint('feather', 0xf8f9fb),
    beakCol: paint('plaster', 0xd99e82),
    cereCol: paint('plaster', 0xf5ebe6),
    footCol: paint('scale', 0xd96b78),
    eyeCol: 0xd95f18,
    gearLeather: paint('silk', 0x991b1b),
    brassCol: paint('metal', 0xebb62c),
  });
}

function buildCarrierHomingPigeon(id, ctx = {}) {
  return buildAvianCompanion(id, ctx, {
    vs: 0.0072,
    mode: 'pigeon',
    backPlume: paint('feather', 0x6b7b8f),
    breastPlume: paint('feather', 0xcfd8e3),
    wingAccent: paint('feather', 0x1e2836),
    wingTip: paint('feather', 0x2a3647),
    neckGorget: (x, y, z) => (y % 2 === 0 ? paint('glaze', 0x188c68)(x, y, z) : paint('glaze', 0x7038a8)(x, y, z)),
    tailMain: paint('feather', 0x5a687a),
    tailTip: paint('feather', 0x1f2733),
    beakCol: paint('ashlar', 0x333c48),
    cereCol: paint('plaster', 0xf4f2ee),
    footCol: paint('scale', 0xc94856),
    eyeCol: 0xf26d18,
    gearLeather: paint('silk', 0x783818),
    brassCol: paint('metal', 0xe2a82c),
  });
}

function buildPerchCrestedParakeet(id, ctx = {}) {
  return buildAvianCompanion(id, ctx, {
    vs: 0.0065,
    mode: 'parakeet',
    backPlume: paint('feather', 0x24bf58),
    breastPlume: paint('feather', 0xfce958),
    wingAccent: paint('feather', 0x1b7a46),
    wingTip: paint('feather', 0x263228),
    neckGorget: paint('feather', 0x34d164),
    tailMain: paint('feather', 0x168c7a),
    tailTip: paint('feather', 0x1d54b8),
    beakCol: paint('glaze', 0xe8731a),
    cereCol: paint('glaze', 0xf96a1c),
    footCol: paint('scale', 0x8c96a6),
    eyeCol: 0x16181c,
    gearLeather: paint('silk', 0x991b1b),
    brassCol: paint('metal', 0xf0be32),
  });
}

/* ============================================================================
 * Mastercraft Full-Pack Upgrade Table (20 / 20 Companion Pets)
 * ========================================================================== */

const W05_AVIAN_MOTION_SPECS = Object.freeze({
  c2_pet_royal_homing_dove: Object.freeze({
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.05,
      sway: 0.032,
      lateral: 0.012,
      counter: 0.045,
      wingLag: 0.54,
      wingAsymmetry: 0.04,
      glideRatio: 0.42,
      tailLag: 0.56,
      crestLag: 0.24,
      breathHz: 0.56,
      breath: 0.006,
      curiosity: 0.24,
      idle: 'preen',
      windup: 0.34,
      strike: 0.16,
      recovery: 0.4,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'bank',
      'attack_bite',
      'attack_pounce',
      'attack_wing_gust',
      'graze',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  }),
  c2_pet_steppe_redtail_falcon: Object.freeze({
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.34,
      sway: 0.028,
      lateral: 0.01,
      counter: 0.052,
      wingLag: 0.48,
      wingAsymmetry: 0.06,
      glideRatio: 0.68,
      tailLag: 0.5,
      crestLag: 0.22,
      breathHz: 0.48,
      breath: 0.005,
      curiosity: 0.28,
      idle: 'guard',
      windup: 0.3,
      strike: 0.13,
      recovery: 0.36,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'bank',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_pounce',
      'attack_wing_gust',
      'attack_tail_sweep',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  }),
  c5_pet_carrier_homing_pigeon: Object.freeze({
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.48,
      sway: 0.035,
      lateral: 0.014,
      counter: 0.048,
      wingLag: 0.5,
      wingAsymmetry: 0.05,
      glideRatio: 0.34,
      tailLag: 0.52,
      crestLag: 0.26,
      breathHz: 0.64,
      breath: 0.007,
      curiosity: 0.22,
      idle: 'forage',
      windup: 0.32,
      strike: 0.15,
      recovery: 0.38,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'bank',
      'attack_bite',
      'attack_charge',
      'attack_wing_gust',
      'graze',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  }),
  c5_pet_perch_crested_parakeet: Object.freeze({
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.72,
      sway: 0.046,
      lateral: 0.018,
      counter: 0.06,
      wingLag: 0.58,
      wingAsymmetry: 0.07,
      glideRatio: 0.28,
      tailLag: 0.76,
      crestLag: 0.48,
      breathHz: 0.72,
      breath: 0.008,
      curiosity: 0.36,
      idle: 'perch',
      windup: 0.28,
      strike: 0.14,
      recovery: 0.35,
    }),
    availableActions: Object.freeze([
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'bank',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_wing_gust',
      'attack_tail_sweep',
      'graze',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  }),
});

const W05_BASE_AVIAN_CLIPS = ['idle', 'walk', 'run', 'attack', 'special'];

export const PET_COMPANION_V3_BUILDERS = Object.freeze({
  c2_pet_border_shepherd_dog: { vs: 0.011, span: [19, 53, 93], build: buildBorderShepherdDog },
  c2_pet_golden_retriever_hound: { vs: 0.012, span: [21, 49, 93], build: buildGoldenRetrieverHound },
  c2_pet_frost_husky_sled_dog: { vs: 0.0125, span: [21, 59, 75], build: buildFrostHuskySledDog },
  c2_pet_calico_mouser_cat: { vs: 0.0085, span: [21, 46, 63], build: buildCalicoMouserCat },
  c2_pet_orange_tabby_hearth_cat: { vs: 0.0090, span: [21, 47, 63], build: buildOrangeTabbyHearthCat },
  c2_pet_harbor_river_otter: { vs: 0.0095, span: [19, 34, 78], build: buildHarborRiverOtter },
  c2_pet_steppe_redtail_falcon: { vs: 0.0085, span: [85, 43, 47], build: buildSteppeRedtailFalcon },
  c2_pet_royal_homing_dove: { vs: 0.0068, span: [77, 43, 47], build: buildRoyalHomingDove },
  c2_pet_copperanvil_mine_badger: { vs: 0.010, span: [23, 28, 68], build: buildCopperanvilMineBadger },
  c2_pet_emeraldbough_white_ferret: { vs: 0.0072, span: [18, 43, 78], build: buildEmeraldboughWhiteFerret },
  c2_pet_mistfen_mossback_terrapin: { vs: 0.0080, span: [34, 28, 58], build: buildMistfenMossbackTerrapin },
  c2_pet_pack_companion_burro: { vs: 0.0155, span: [37, 74, 80], build: buildPackCompanionBurro },
  c5_pet_pasture_sheepdog: { vs: 0.0115, span: [21, 54, 92], build: buildPastureSheepdog },
  c5_pet_hearth_ginger_cat: { vs: 0.0082, span: [21, 45, 55], build: buildHearthGingerCat },
  c5_pet_carrier_homing_pigeon: { vs: 0.0072, span: [83, 43, 47], build: buildCarrierHomingPigeon },
  c5_pet_courtyard_yellow_hound: { vs: 0.0112, span: [19, 57, 74], build: buildCourtyardYellowHound },
  c5_pet_clover_lop_rabbit: { vs: 0.0080, span: [23, 34, 50], build: buildCloverLopRabbit },
  c5_pet_acorn_striped_chipmunk: { vs: 0.0065, span: [21, 46, 51], build: buildAcornStripedChipmunk },
  c5_pet_pack_grey_donkey: { vs: 0.0145, span: [39, 74, 80], build: buildPackGreyDonkey },
  c5_pet_perch_crested_parakeet: { vs: 0.0065, span: [75, 51, 56], build: buildPerchCrestedParakeet },
});

export function upgradePetCompanionEntry(entry) {
  const spec = PET_COMPANION_V3_BUILDERS[entry.id];
  if (!spec) return entry;
  const motionCfg = W05_AVIAN_MOTION_SPECS[entry.id];
  if (!motionCfg) {
    return upgrade(entry, spec.build, spec.vs, spec.span);
  }
  const normalizedProfile = motionDNA(motionCfg.motionProfile, 'avian');
  const fullActions = Object.freeze([...W05_BASE_AVIAN_CLIPS, ...motionCfg.availableActions]);
  const wrappedBuild = (id, ctx = {}) =>
    spec.build(id, {
      motionProfile: normalizedProfile,
      availableActions: motionCfg.availableActions,
      ...ctx,
    });
  return upgrade(entry, wrappedBuild, spec.vs, spec.span, {
    motionProfile: normalizedProfile,
    availableActions: fullActions,
  });
}
