/**
 * @file src/content/packs/pets/rare_color_morph_companions/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 09 (Carbon-10):
 * Part 2 / 2 articulated V3 rework for `pack_c9_rare_color_morph_companions`
 * (14 elusive rare color-morph & hidden-encounter companion critters -> Full-Pack 28/28 V3):
 *  1. `c9_pet_frostblue_snow_fox` (霜蓝小雪狐 — `quadruped`, `0.0095m`)
 *  2. `c9_pet_glazemoss_stone_turtle` (琉璃苔石龟 — `quadruped`, `0.0085m`)
 *  3. `c9_pet_nightglow_gold_owl` (夜光金林鸮 — `avian`, `0.0095m`)
 *  4. `c9_pet_crystalwing_rock_gecko` (晶翼小岩蜥 — `winged_drake`, `0.0065m`)
 *  5. `c9_pet_snowfluff_lop_rabbit` (雪绒垂耳兔 — `quadruped`, `0.009m`)
 *  6. `c9_pet_goldcrest_dawn_finch` (金冠报晓雀 — `avian`, `0.006m`)
 *  7. `c9_pet_amberstripe_honey_badger` (琥珀纹蜜獾 — `quadruped`, `0.0105m`)
 *  8. `c9_pet_silverspot_brook_otter` (银斑溪水獭 — `quadruped`, `0.010m`)
 *  9. `c9_pet_mapleleaf_tail_squirrel` (红叶尾松鼠 — `quadruped`, `0.007m`)
 * 10. `c9_pet_starspot_float_jelly` (星点浮水母 — `serpentine_aquatic`, `0.0075m`)
 * 11. `c9_pet_blacknose_truffle_hound` (黑鼻寻宝犬 — `quadruped`, `0.010m`)
 * 12. `c9_pet_celadon_hermit_crab` (青瓷寄居蟹 — `arachnid`, `0.007m`)
 * 13. `c9_pet_hearth_tabby_cat` (暖炉虎斑猫 — `quadruped`, `0.0095m`)
 * 14. `c9_pet_jadeplume_chickadee` (翠羽小山雀 — `avian`, `0.0055m`)
 *
 * Strict hygiene: zero forbidden IP tokens, zero smooth geometry words, zero middle-dots, zero emoji.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { motionDNA } from '../../../../core/creature_motion/CreatureMotionDNA.js';
import { drape, paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

/* ============================================================================
 * Unified Global Bind-Pose Lattice Rig Helper (+Z Forward, +Y Up)
 * ========================================================================== */

function pruneBone6Connected(g) {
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
      if (x > 0 && cells[idx - 1] !== 0 && comp[idx - 1] === 0) { comp[idx - 1] = curId; queue[tail++] = idx - 1; }
      if (x + 1 < dimX && cells[idx + 1] !== 0 && comp[idx + 1] === 0) { comp[idx + 1] = curId; queue[tail++] = idx + 1; }
      if (z > 0 && cells[idx - dimX] !== 0 && comp[idx - dimX] === 0) { comp[idx - dimX] = curId; queue[tail++] = idx - dimX; }
      if (z + 1 < dimZ && cells[idx + dimX] !== 0 && comp[idx + dimX] === 0) { comp[idx + dimX] = curId; queue[tail++] = idx + dimX; }
      if (y > 0 && cells[idx - strideY] !== 0 && comp[idx - strideY] === 0) { comp[idx - strideY] = curId; queue[tail++] = idx - strideY; }
      if (y + 1 < dimY && cells[idx + strideY] !== 0 && comp[idx + strideY] === 0) { comp[idx + strideY] = curId; queue[tail++] = idx + strideY; }
    }
    if (tail > bestCount) { bestCount = tail; bestId = curId; }
  }
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && comp[i] !== bestId) cells[i] = 0;
  }
}
function sweepLimb(g, samples, color, mat = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.95));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        Math.max(0.9, a[3] + (b[3] - a[3]) * t),
        Math.max(0.9, a[4] + (b[4] - a[4]) * t),
        Math.max(0.9, a[5] + (b[5] - a[5]) * t),
        color,
        mat
      );
    }
  }
}

function stampVane(g, p0, p1, p2, fillCol, tipCol, rad = 1.1, mat = 1) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(6, Math.ceil(Math.max(d01, d02, d12) * 1.8));
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const rem = steps - i;
    for (let j = 0; j <= rem; j += 1) {
      const v = j / steps;
      const w = 1 - u - v;
      const px = p0[0] * w + p1[0] * u + p2[0] * v;
      const py = p0[1] * w + p1[1] * u + p2[1] * v;
      const pz = p0[2] * w + p1[2] * u + p2[2] * v;
      const isEdge = i <= 1 || j <= 1 || i + j >= steps - 1;
      g.ellipsoid(px, py, pz, rad, rad, rad, isEdge ? tipCol : fillCol, mat);
    }
  }
}

function createWorldRig(id, vs, archetype, ctx = {}, options = {}) {
  const { bone, complete } = rig(id, vs, archetype, ctx, options);
  bone('root', null, [0, 0, 0]);

  function wBone(name, parent, pivot, wBox, sculptFn) {
    const wx0 = Math.min(wBox[0], pivot[0] - 3);
    const wx1 = Math.max(wBox[1], pivot[0] + 3);
    const wy0 = Math.min(wBox[2], pivot[1] - 3);
    const wy1 = Math.max(wBox[3], pivot[1] + 3);
    const wz0 = Math.min(wBox[4], pivot[2] - 3);
    const wz1 = Math.max(wBox[5], pivot[2] + 3);

    const dims = [wx1 - wx0 + 1, wy1 - wy0 + 1, wz1 - wz0 + 1];
    const anchor = [pivot[0] - wx0, pivot[1] - wy0, pivot[2] - wz0];

    bone(name, parent, pivot, dims, anchor, (g) => {
      const wrap = (c) =>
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
            wrap(c),
            m
          );
        },
        ellipsoid(cx, cy, cz, rx, ry, rz, c, m = 1) {
          g.ellipsoid(cx - wx0, cy - wy0, cz - wz0, rx, ry, rz, wrap(c), m);
        },
        sweep(samples, c, m = 1) {
          sweepLimb(
            g,
            samples.map((s) => [s[0] - wx0, s[1] - wy0, s[2] - wz0, s[3], s[4], s[5]]),
            wrap(c),
            m
          );
        },
        line(pts, c, r = 1, m = 1) {
          strand(
            g,
            pts.map((p) => [p[0] - wx0, p[1] - wy0, p[2] - wz0]),
            wrap(c),
            r,
            m
          );
        },
        vane(p0, p1, p2, fillC, tipC, rad = 1.1, m = 1) {
          stampVane(
            g,
            [p0[0] - wx0, p0[1] - wy0, p0[2] - wz0],
            [p1[0] - wx0, p1[1] - wy0, p1[2] - wz0],
            [p2[0] - wx0, p2[1] - wy0, p2[2] - wz0],
            wrap(fillC),
            wrap(tipC),
            rad,
            m
          );
        },
        drape(w, h, ptFn, c, m = 1) {
          drape(
            g,
            w,
            h,
            (ix, iy) => {
              const p = ptFn(ix, iy);
              return [p[0] - wx0, p[1] - wy0, p[2] - wz0];
            },
            wrap(c),
            m
          );
        },
      };
      sculptFn(wg);
    });
  }

  return { wBone, complete };
}

function sculptEye(wg, cx, cy, cz, rx, ry, rz, irisCol, hiCol = 0xffffff) {
  wg.ellipsoid(cx, cy, cz, rx, ry, rz, (x, y, z) =>
    y >= cy + 0.45 && z >= cz + 0.45 ? hiCol : irisCol
  );
}

const CHARM = Object.freeze({
  crimsonVelvet: paint('silk', 0xc81e1e),
  royalBlueSatin: paint('silk', 0x1d4ed8),
  cloverGreen: paint('silk', 0x15803d),
  warmLeather: paint('timber', 0x78350f),
  darkLeather: paint('timber', 0x451a03),
  wovenBamboo: paint('thatch', 0xd97706),
  brightBrass: paint('metal', 0xfacc15),
  agedSilver: paint('metal', 0xdbe4ee),
  pearlShell: paint('glaze', 0xf8fafc),
  coralCharm: paint('glaze', 0xf43f5e),
});

/* ============================================================================
 * 1. `c9_pet_frostblue_snow_fox` (霜蓝小雪狐 — `quadruped`, `0.0095m`, 19 nodes)
 * Agile frost-blue kit fox: oversized silver-tipped triangular ears with rose
 * inner hollows, crimson velvet collar & brass bell chime, snow-white chest ruff
 * and paws, and a huge S-curved ice-dappled snow-tipped brush tail!
 * ========================================================================== */

function buildFrostblueSnowFox(id, ctx) {
  const glacierBlue = paint('fur', 0x0284c7);
  const frostSky = paint('fur', 0x38bdf8);
  const iceFleck = paint('fur', 0xe0f2fe);
  const snowWhite = paint('fur', 0xf8fafc);
  const rosePinna = paint('fur', 0xf9a8d4);
  const slateClaw = paint('scale', 0x1e293b);

  const foxCoat = (x, y, z) => {
    if (y < 16) return snowWhite(x, y, z);
    const dapple = ((Math.floor(x / 2) * 7 + Math.floor(z / 2) * 11 + Math.floor(y / 3) * 5) % 7) === 0;
    if (dapple) return iceFleck(x, y, z);
    return y > 22 ? glacierBlue(x, y, z) : frostSky(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0095, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 19, -9], [-12, 12, 11, 27, -19, 1], (wg) => {
    wg.ellipsoid(0, 19, -9, 6.8, 6.4, 8.2, foxCoat);
    wg.ellipsoid(0, 19, -2, 6.0, 5.8, 3.2, foxCoat);
  });

  wBone('torso', 'pelvis', [0, 19, -2], [-13, 13, 11, 29, -6, 16], (wg) => {
    wg.ellipsoid(0, 20, 5, 7.4, 6.8, 9.5, foxCoat);
    // Fluffy snow-white winter chest ruff
    wg.ellipsoid(0, 18, 12, 5.8, 5.6, 4.4, snowWhite);
  });

  // Crimson velvet collar & hanging brass bell chime (`neck_0`)
  wBone('neck_0', 'torso', [0, 23, 12], [-10, 10, 14, 32, 8, 20], (wg) => {
    wg.sweep([[0, 23, 12, 5.2, 5.2, 4.4], [0, 28, 15, 4.5, 4.6, 4.2]], foxCoat);
    wg.ellipsoid(0, 24.5, 13.5, 5.6, 2.2, 4.8, CHARM.crimsonVelvet);
    wg.ellipsoid(0, 20.5, 16.8, 2.2, 2.2, 2.2, CHARM.brightBrass);
  });

  wBone('head', 'neck_0', [0, 28, 15], [-10, 10, 22, 38, 10, 29], (wg) => {
    wg.ellipsoid(0, 30, 17, 6.2, 5.6, 6.0, (x, y, z) =>
      y < 28 && Math.abs(x) > 2.5 ? snowWhite(x, y, z) : frostSky(x, y, z)
    );
    // Pointed snow-fox muzzle & dark button nose
    wg.sweep([[0, 27.5, 20, 3.6, 3.0, 3.4], [0, 26.8, 25.5, 1.9, 1.8, 2.2]], snowWhite);
    wg.ellipsoid(0, 27.4, 26.8, 1.5, 1.3, 1.4, 0x0f172a);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 4.4, 31, 20.5, 1.6, 1.9, 2.0, 0xf59e0b, 0xfef9c3);
    }
  });

  wBone('jaw', 'head', [0, 25, 19], [-6, 6, 22, 28, 16, 27], (wg) => {
    wg.sweep([[0, 25.2, 19.5, 2.8, 1.8, 2.8], [0, 25, 24.5, 1.7, 1.5, 2.2]], snowWhite);
  });

  // Oversized triangular silver-tipped kit-fox ears & nimble snow-mitten limbs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4, 34, 16], [-14, 14, 31, 48, 11, 21], (wg) => {
      wg.sweep(
        [
          [s * 4, 34, 16, 2.6, 2.4, 2.0],
          [s * 7.5, 40, 15.5, 2.2, 2.6, 1.6],
          [s * 10, 46, 15, 1.3, 1.8, 1.3],
        ],
        (x, y, z) => (y > 41 ? snowWhite(x, y, z) : glacierBlue(x, y, z))
      );
      wg.ellipsoid(s * 6.5, 38.5, 16.6, 1.4, 2.4, 1.1, rosePinna);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 10 : -10;
      const lx = s * (front ? 5.5 : 6.0);
      const bend = front ? -1.5 : 2.5;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [lx, 16, lz], [-13, 13, 7, 20, lz - 6, lz + 6], (wg) => {
        wg.sweep([[lx, 16, lz, 2.8, 3.6, 3.0], [lx, 9, lz + bend, 2.1, 2.2, 2.2]], frostSky);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [lx, 9, lz + bend], [-13, 13, 0, 12, lz - 5, lz + 7], (wg) => {
        wg.sweep([[lx, 9, lz + bend, 2.0, 2.0, 2.0], [lx, 2, lz + 0.5, 1.9, 1.8, 2.1]], snowWhite);
        wg.ellipsoid(lx, 1.4, lz + 1.8, 2.4, 1.4, 2.8, snowWhite);
        wg.box(lx - 1, 0, lz + 3, lx + 1, 1, lz + 4, slateClaw);
      });
    }
  }

  // Huge plush S-curved frost-dappled brush tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 20, -16], [-8, 8, 16, 29, -26, -13], (wg) => {
    wg.sweep([[0, 20, -16, 3.4, 3.4, 3.2], [0, 24, -23, 5.2, 5.2, 4.8]], foxCoat);
  });
  wBone('tail_1', 'tail_0', [0, 24, -23], [-9, 9, 20, 36, -34, -19], (wg) => {
    wg.sweep([[0, 24, -23, 5.4, 5.4, 4.8], [0, 31, -30, 5.0, 5.2, 4.8]], (x, y, z) =>
      ((x + y + z) % 4 === 0 ? iceFleck(x, y, z) : frostSky(x, y, z))
    );
  });
  wBone('tail_2', 'tail_1', [0, 31, -30], [-8, 8, 28, 42, -37, -25], (wg) => {
    wg.sweep([[0, 31, -30, 4.4, 4.4, 4.2], [0, 38, -33, 2.4, 2.8, 2.4]], snowWhite);
  });

  return complete();
}

/* ============================================================================
 * 2. `c9_pet_glazemoss_stone_turtle` (琉璃苔石龟 — `quadruped`, `0.0085m`, 19 nodes)
 * Domed celadon-glaze hexagonal scute terrapin: golden-green moss cushions &
 * dewdrops, woven bamboo herb basket with fresh medicinal sprigs & brass gourd
 * charms on shell, temporal moss-scale cheek shields (`ear_L/R`), 4 clawed flippers!
 * ========================================================================== */

function buildGlazemossStoneTurtle(id, ctx) {
  const celadonGlaze = paint('glaze', 0x2dd4bf);
  const emeraldScute = paint('glaze', 0x059669);
  const darkGroove = paint('scale', 0x064e3b);
  const goldMoss = paint('thatch', 0x84cc16);
  const sproutLime = paint('thatch', 0xa3e635);
  const creamPlastron = paint('scale', 0xfef3c7);
  const tealSkin = paint('scale', 0x0f766e);

  const carapaceShader = (x, y, z) => {
    if (y < 9) return creamPlastron(x, y, z);
    if (y > 23) return goldMoss(x, y, z);
    const gx = Math.abs(x % 5);
    const gz = Math.abs(z % 5);
    if (gx === 0 || gz === 0) return darkGroove(x, y, z);
    if (y > 19 && ((x + z) % 4 === 0)) return sproutLime(x, y, z);
    return y > 14 ? celadonGlaze(x, y, z) : emeraldScute(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0085, 'quadruped', ctx);

  // Rear domed celadon carapace, plastron & lush moss cushion (`pelvis`)
  wBone('pelvis', 'root', [0, 13, -7], [-17, 17, 5, 29, -20, 3], (wg) => {
    wg.ellipsoid(0, 14, -6, 13.5, 9.2, 11.5, carapaceShader);
    wg.ellipsoid(-3, 23, -8, 4.5, 2.8, 4.5, goldMoss);
    wg.ellipsoid(-3, 25.5, -8, 1.8, 1.4, 1.8, 0xe0f2fe); // dewdrop bead on moss
    wg.ellipsoid(0, 14, -1, 12.0, 8.2, 3.6, carapaceShader);
  });

  // Front domed carapace, leather cinch belt, brass gourds & bamboo herb basket (`torso`)
  wBone('torso', 'pelvis', [0, 14, -1], [-18, 18, 5, 36, -5, 18], (wg) => {
    wg.ellipsoid(0, 14, 5, 13.8, 9.5, 11.8, carapaceShader);
    // Leather cinch harness + twin hanging brass gourd charms on shell flanks
    wg.box(-14, 11, 1, 14, 15, 5, CHARM.warmLeather);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 14.5, 12, 3, 2.0, 2.8, 2.0, CHARM.brightBrass);
    }
    // Woven bamboo herb basket seated solidly atop dorsal moss (y = 21..34)
    wg.ellipsoid(0, 25, 2, 5.6, 4.6, 5.2, (x, y, z) =>
      ((x + y + z) & 1) === 0 ? CHARM.wovenBamboo(x, y, z) : CHARM.warmLeather(x, y, z)
    );
    // Fresh green medicinal herb sprigs & golden berry poking out of basket top
    wg.ellipsoid(-1.5, 30.5, 2, 3.4, 3.2, 3.2, sproutLime);
    wg.ellipsoid(2.2, 31.2, 3, 2.8, 2.8, 2.8, goldMoss);
    wg.ellipsoid(0.5, 33.2, 2.5, 1.8, 1.8, 1.8, CHARM.coralCharm);
  });

  // Extended terrapin neck & beaked head (`neck_0 -> head -> jaw`)
  wBone('neck_0', 'torso', [0, 12, 14], [-8, 8, 7, 21, 10, 23], (wg) => {
    wg.sweep([[0, 12, 14, 4.2, 3.8, 3.8], [0, 15, 20, 3.5, 3.4, 3.5]], tealSkin);
  });

  wBone('head', 'neck_0', [0, 15, 20], [-9, 9, 10, 24, 16, 31], (wg) => {
    wg.ellipsoid(0, 16.5, 23, 4.8, 4.4, 5.2, celadonGlaze);
    wg.sweep([[0, 15.5, 26, 3.2, 2.6, 2.8], [0, 14.8, 29.2, 1.8, 1.6, 2.0]], paint('glaze', 0x99f6e4));
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 3.8, 18, 24.5, 1.5, 1.7, 1.9, 0x0f172a, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 13, 22], [-6, 6, 10, 16, 19, 29], (wg) => {
    wg.sweep([[0, 13, 22.5, 2.8, 1.6, 2.8], [0, 13, 27.5, 1.6, 1.4, 2.0]], creamPlastron);
  });

  // Symmetrical temporal celadon-moss cheek shields (`ear_L/R`) & 4 clawed flipper legs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4, 17, 22], [-11, 11, 13, 23, 18, 26], (wg) => {
      wg.sweep([[s * 4, 17, 22, 1.8, 1.8, 2.0], [s * 6.5, 18.5, 20.5, 1.8, 2.2, 2.2]], goldMoss);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 9 : -10;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 11, 10, lz], [-20, 20, 4, 15, lz - 6, lz + 6], (wg) => {
        wg.sweep([[s * 11, 10, lz, 3.4, 3.2, 3.4], [s * 14.5, 6, lz + (front ? 2 : -1.5), 2.8, 2.6, 2.8]], tealSkin);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 14, 6, lz + (front ? 2 : -1)], [-21, 21, 0, 10, lz - 6, lz + 8], (wg) => {
        const bz = lz + (front ? 2 : -1);
        wg.sweep([[s * 14, 6, bz, 2.6, 2.4, 2.6], [s * 15, 1.8, bz + 1, 3.0, 1.8, 3.4]], darkGroove);
        wg.box(s * 15 - 2, 0, bz + 2, s * 15 + 2, 1, bz + 4, creamPlastron);
      });
    }
  }

  // 3-segment mossy stone-turtle tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 11, -17], [-5, 5, 7, 15, -23, -14], (wg) => {
    wg.sweep([[0, 11, -17, 2.8, 2.4, 2.4], [0, 9.5, -20.5, 2.3, 2.0, 2.2]], tealSkin);
  });
  wBone('tail_1', 'tail_0', [0, 9, -20], [-5, 5, 5, 13, -26, -17], (wg) => {
    wg.sweep([[0, 9.5, -20, 2.2, 1.9, 2.0], [0, 8, -23.5, 1.8, 1.7, 1.9]], tealSkin);
  });
  wBone('tail_2', 'tail_1', [0, 8, -23], [-4, 4, 4, 12, -29, -20], (wg) => {
    wg.sweep([[0, 8, -23, 1.7, 1.6, 1.8], [0, 7, -26, 1.3, 1.3, 1.6]], goldMoss);
  });

  return complete();
}

/* ============================================================================
 * 3. `c9_pet_nightglow_gold_owl` (夜光金林鸮 — `avian`, `0.0095m`, 19 nodes, 4-fold wings [4,4] + D)
 * Nocturnal golden-and-indigo wood-owl: starlight-flecked indigo mantle, 4-fold
 * articulated silent flight wings, sculpted hooked raptor beak cavity with tongue
 * & closed pharyngeal back-wall, grounded talons (footGap = 0) & silver scroll cuff!
 * ========================================================================== */

function buildNightglowGoldOwl(id, ctx) {
  const starIndigo = paint('feather', 0x1e1b4b);
  const royalNight = paint('feather', 0x312e81);
  const goldPlume = paint('feather', 0xf59e0b);
  const warmAmber = paint('feather', 0xd97706);
  const creamDisc = paint('feather', 0xfffbeb);
  const starGlow = paint('glaze', 0x38bdf8);
  const lemonStar = paint('glaze', 0xfef08a);
  const beakSlate = paint('scale', 0x1e293b);
  const talonSlate = paint('scale', 0x334155);
  const pharynxWall = paint('plaster', 0x521520);
  const palateCrimson = paint('glaze', 0xb83848);
  const tongueRose = paint('glaze', 0xe05264);

  const owlTorso = (x, y, z) => {
    if (z > 1) {
      const chevron = ((Math.abs(x) + y) % 5) === 0;
      return chevron ? warmAmber(x, y, z) : (y < 16 ? creamDisc(x, y, z) : goldPlume(x, y, z));
    }
    const star = ((x * 7 + y * 5 + z * 11) % 9) === 0;
    if (star) return ((x + y) & 1) === 0 ? starGlow(x, y, z) : lemonStar(x, y, z);
    return y > 22 ? starIndigo(x, y, z) : royalNight(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0095, 'avian', ctx);

  wBone('torso', 'root', [0, 19, 0], [-13, 13, 8, 31, -12, 12], (wg) => {
    wg.ellipsoid(0, 19, 0, 9.2, 10.6, 9.0, owlTorso);
    wg.ellipsoid(0, 26, 5.5, 6.2, 1.8, 4.5, royalNight);
    wg.ellipsoid(0, 24, 8.5, 2.0, 2.0, 1.6, lemonStar);
    pruneBone6Connected(wg.raw);
  });

  wBone('neck_0', 'torso', [0, 28, 2], [-9, 9, 24, 34, -5, 9], (wg) => {
    wg.sweep([[0, 28, 2, 6.8, 4.5, 6.5], [0, 32, 3, 6.5, 4.2, 6.2]], goldPlume);
    pruneBone6Connected(wg.raw);
  });

  // Big round owl head with cream facial disc, swept golden plumicorns, closed pharyngeal wall & hooked upper beak!
  wBone('head', 'neck_0', [0, 32, 3], [-14, 14, 29, 50, -6, 17], (wg) => {
    wg.ellipsoid(0, 36.5, 3, 8.2, 7.4, 7.6, (x, y, z) =>
      z < 2 ? starIndigo(x, y, z) : goldPlume(x, y, z)
    );
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 3.4, 36.5, 8.5, 4.0, 4.2, 2.4, creamDisc);
      sculptEye(wg, s * 3.4, 36.8, 10.2, 2.2, 2.4, 1.8, 0x0284c7, 0xffffff);
      wg.sweep(
        [
          [s * 5.0, 41, 4, 2.2, 2.2, 2.0],
          [s * 8.5, 45, 2.5, 1.8, 2.0, 1.6],
          [s * 11.0, 48, 1.5, 1.2, 1.5, 1.2],
        ],
        (x, y, z) => (y > 45 ? lemonStar(x, y, z) : goldPlume(x, y, z))
      );
    }
    // Closed dark pharyngeal back-wall at z = 8..10 (zero hollow void when jaw opens!)
    wg.box(-2, 33, 8, 2, 36, 10, pharynxWall);
    // Hooked owl upper beak with grooved crimson palate & sharp tomial cutting rims
    wg.box(-2, 35, 10, 2, 36, 13, beakSlate);
    wg.box(-1, 34, 10, 1, 35, 13, palateCrimson);
    for (const s of [-1, 1]) {
      wg.box(s * 2, 34, 10, s * 2, 35, 13, beakSlate);
    }
    wg.sweep([[0, 35.4, 12.5, 1.6, 1.6, 1.5], [0, 32.5, 15, 0.9, 1.3, 1.2]], beakSlate);
    pruneBone6Connected(wg.raw);
  });

  // Articulated lower owl mandible with pharyngeal hinge overlap & sculpted rose tongue!
  wBone('jaw', 'head', [0, 33, 9], [-4, 4, 30, 36, 7, 15], (wg) => {
    wg.box(-2, 32, 8, 2, 34, 10, pharynxWall);
    wg.sweep([[0, 32.4, 9.5, 1.7, 1.1, 1.6], [0, 32.0, 13.5, 1.0, 0.9, 1.3]], beakSlate);
    wg.box(0, 33, 10, 0, 33, 13, tongueRose);
    pruneBone6Connected(wg.raw);
  });

  // Four-fold starry indigo & gold wings (wing_L/R_shoulder -> inner -> wrist -> tip -> wings = [4, 4])
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const spanX = (a, b) => [Math.min(s * a, s * b) - 4, Math.max(s * a, s * b) + 4];

    wBone(`wing_${side}_shoulder`, 'torso', [s * 8, 23, 2], [...spanX(7, 15), 15, 28, -9, 7], (wg) => {
      wg.ellipsoid(s * 8, 23, 2, 2.6, 2.6, 2.8, royalNight);
      wg.sweep([[s * 8, 23, 2, 2.3, 2.1, 2.3], [s * 14, 24, 2, 2.1, 2.0, 2.1]], royalNight);
      for (let i = 0; i <= 7; i += 1) {
        const u = s * (8 + i);
        const chord = 7 + Math.round(i * 0.3);
        wg.box(u, 22, 2 - chord, u, 23, 2, (x, y, z) => ((z + i) % 4 === 0 ? goldPlume(x, y, z) : royalNight(x, y, z)));
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 14, 24, 2], [...spanX(13, 21), 16, 29, -11, 6], (wg) => {
      wg.ellipsoid(s * 14, 24, 2, 2.4, 2.3, 2.5, goldPlume);
      wg.sweep([[s * 14, 24, 2, 2.0, 1.9, 2.0], [s * 20, 25, 1, 1.8, 1.8, 1.9]], starIndigo);
      for (let i = -1; i <= 7; i += 1) {
        const k = Math.max(0, i);
        const u = s * (14 + i);
        const chord = 9 + Math.round(k * 0.25);
        wg.box(u, 23, 1 - chord, u, 24, 2, (x, y, z) => (z <= -6 ? goldPlume(x, y, z) : ((u + z) % 5 === 0 ? starGlow(x, y, z) : starIndigo(x, y, z))));
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 20, 25, 1], [...spanX(19, 27), 17, 30, -12, 6], (wg) => {
      wg.ellipsoid(s * 20, 25, 1, 2.1, 2.0, 2.2, goldPlume);
      wg.sweep([[s * 20, 25, 1, 1.8, 1.7, 1.8], [s * 26, 25, 0, 1.5, 1.5, 1.6]], goldPlume);
      wg.sweep([[s * 21, 25.5, 2, 1.2, 1.1, 1.2], [s * 23, 26.5, 4, 0.9, 0.9, 1.0]], lemonStar);
      for (let i = -1; i <= 7; i += 1) {
        const k = Math.max(0, i);
        const u = s * (20 + i);
        const chord = Math.max(6, 10 - Math.round(k * 0.35));
        wg.box(u, 24, 1 - chord, u, 25, 1, k % 2 === 0 ? starIndigo : goldPlume);
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 26, 25, 0], [...spanX(25, 33), 17, 30, -12, 4], (wg) => {
      wg.ellipsoid(s * 26, 25, 0, 1.8, 1.7, 1.9, lemonStar);
      wg.sweep([[s * 26, 25, 0, 1.5, 1.4, 1.5], [s * 32, 26, -3, 1.0, 1.0, 1.1]], lemonStar);
      for (let i = -1; i <= 6; i += 1) {
        const k = Math.max(0, i);
        const u = s * (26 + i);
        const slot = k > 2 && k % 2 === 1 ? 2 : 0;
        const chord = Math.max(3, Math.round(9 * (1 - k / 8)) - slot);
        const zLead = -Math.round((3 * k) / 6);
        wg.box(u, 24, zLead - chord, u, 25, zLead, k >= 4 ? lemonStar : starIndigo);
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`leg_${side}_upper`, 'torso', [s * 4, 10, 1], [-9, 9, 4, 14, -4, 6], (wg) => {
      wg.sweep([[s * 4, 10, 1, 2.6, 3.0, 2.6], [s * 4.5, 5, 1.5, 2.1, 2.2, 2.1]], creamDisc);
      if (s > 0) {
        wg.ellipsoid(s * 5.8, 6.5, 1.5, 1.6, 2.2, 1.6, CHARM.agedSilver);
      }
      pruneBone6Connected(wg.raw);
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 4.5, 5, 1.5], [-10, 10, 0, 8, -4, 8], (wg) => {
      wg.ellipsoid(s * 4.5, 5, 1.5, 2.0, 2.0, 2.0, goldPlume);
      wg.sweep([[s * 4.5, 5, 1.5, 1.9, 1.9, 1.9], [s * 4.5, 1.5, 2, 1.8, 1.5, 2.0]], goldPlume);
      for (const [tx, tz] of [[-2, 4.5], [0, 5], [2, 4.5], [0, -2]]) {
        wg.line([[s * 4.5, 1.5, 2], [s * 4.5 + tx, 0.8, 2 + tz]], talonSlate, 1.1);
        wg.set(Math.round(s * 4.5 + tx), 0, Math.round(2 + tz), beakSlate);
      }
      pruneBone6Connected(wg.raw);
    });
  }

  wBone('tail_0', 'torso', [0, 13, -8], [-8, 8, 8, 17, -17, -5], (wg) => {
    wg.sweep([[0, 13, -8, 4.5, 2.4, 2.8], [0, 10.5, -14, 5.4, 2.0, 3.0]], royalNight);
    pruneBone6Connected(wg.raw);
  });
  wBone('tail_1', 'tail_0', [0, 10.5, -14], [-9, 9, 6, 14, -23, -11], (wg) => {
    wg.vane([0, 11, -13], [-6, 8, -20], [6, 8, -20], starIndigo, lemonStar, 1.25);
    pruneBone6Connected(wg.raw);
  });

  return complete();
}

/* ============================================================================
 * 4. `c9_pet_crystalwing_rock_gecko` (晶翼小岩蜥 — 24 sculpted bones = 24 DC <= 24 DC! vs = 0.0065m)
 * Tangerine & amethyst-banded rock gecko: 4-fold faceted amethyst-lilac-cyan
 * crystal dorsal wing-fins (`wings = [4, 4]`), sculpted gecko jaw with fleshy
 * pink tongue & closed pharynx, golden suction-pad toes (footGap = 0) + D!
 * ========================================================================== */

function buildCrystalwingRockGecko(id, ctx) {
  const tangerine = paint('scale', 0xf97316);
  const softPeach = paint('scale', 0xffedd5);
  const amethystBand = paint('scale', 0x9333ea);
  const deepViolet = paint('scale', 0x581c87);
  const crystalLilac = paint('glaze', 0xc084fc);
  const crystalCyan = paint('glaze', 0x38bdf8);
  const crystalOrchid = paint('glaze', 0xf5d0fe);
  const goldPad = paint('glaze', 0xfacc15);
  const pharynxWall = paint('plaster', 0x4f1522);
  const palateRose = paint('glaze', 0xc23e52);
  const tongueCoral = paint('glaze', 0xf45b75);

  const geckoSkin = (x, y, z) => {
    if (y < 9) return softPeach(x, y, z);
    const band = Math.floor((z + 30) / 4) % 3;
    if (band === 0) return y > 14 ? deepViolet(x, y, z) : amethystBand(x, y, z);
    return tangerine(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0065, 'avian', ctx, { pace: 3 });

  wBone('pelvis', 'root', [0, 11, -8], [-11, 11, 5, 19, -18, 2], (wg) => {
    wg.ellipsoid(0, 11, -8, 7.0, 5.2, 8.2, geckoSkin);
    wg.ellipsoid(0, 11, -2, 6.2, 4.8, 3.2, geckoSkin);
    pruneBone6Connected(wg.raw);
  });

  wBone('torso', 'pelvis', [0, 11, -2], [-12, 12, 5, 20, -6, 16], (wg) => {
    wg.ellipsoid(0, 11.5, 5, 7.6, 5.6, 9.6, geckoSkin);
    pruneBone6Connected(wg.raw);
  });

  wBone('neck_0', 'torso', [0, 12, 13], [-9, 9, 5, 20, 9, 21], (wg) => {
    wg.sweep([[0, 12, 13, 5.8, 4.8, 4.0], [0, 13, 18, 5.2, 4.5, 3.8]], geckoSkin);
    wg.ellipsoid(0, 12.5, 15, 6.0, 2.0, 3.2, paint('silk', 0x0f766e));
    wg.box(-2, 6, 15, 2, 10, 18, 0xffd166);
    wg.box(-2, 10, 15, 2, 11, 18, CHARM.brightBrass);
    pruneBone6Connected(wg.raw);
  });

  // Gecko head with integrated cyan crystal cheek-fins, closed pharyngeal back-wall, palate & pearl teeth!
  wBone('head', 'neck_0', [0, 13, 18], [-12, 12, 9, 23, 14, 31], (wg) => {
    wg.sweep([[0, 14.5, 19, 6.2, 4.6, 4.8], [0, 13.8, 25, 4.8, 3.4, 4.2], [0, 13.0, 28.5, 2.8, 2.0, 2.4]], tangerine);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 4.8, 15.5, 23, 1.8, 2.0, 2.1, 0x0f172a, 0xfef9c3);
      wg.sweep([[s * 5, 15, 19, 1.8, 1.8, 1.8], [s * 8.5, 19.5, 16.5, 1.4, 1.8, 1.6]], crystalCyan);
    }
    // Closed dark pharyngeal throat back-wall at z = 18..20 (zero void when gecko opens mouth!)
    wg.box(-3, 10, 18, 3, 14, 20, pharynxWall);
    // Sculpted rose upper palatal vault & tiny marginal pearl gecko teeth
    wg.box(-3, 12, 21, 3, 12, 27, palateRose);
    for (const s of [-1, 1]) {
      for (const tz of [22, 25, 27]) {
        wg.set(s * (tz > 26 ? 2 : 3), 11, tz, 0xfaf5e8);
      }
    }
    pruneBone6Connected(wg.raw);
  });

  // Articulated lower gecko jaw with pharyngeal hinge overlap & broad rounded coral-pink gecko tongue!
  wBone('jaw', 'head', [0, 10, 19], [-7, 7, 7, 14, 17, 30], (wg) => {
    wg.box(-3, 9, 18, 3, 11, 20, pharynxWall);
    wg.sweep([[0, 9.8, 20, 4.2, 1.5, 3.6], [0, 9.8, 27, 2.4, 1.3, 2.5]], softPeach);
    wg.box(-2, 11, 20, 2, 11, 25, tongueCoral);
    wg.set(-1, 11, 26, tongueCoral);
    wg.set(1, 11, 26, tongueCoral);
    pruneBone6Connected(wg.raw);
  });

  // Four-fold faceted amethyst, lilac & cyan crystal dorsal wing-fins (wings = [4, 4])!
  const cCuts = [6, 13, 20, 26, 32];
  const cRidge = (u) => 15 + Math.round(16 * ((u - 6) / 26));
  const cEdge = (u) => 8 - Math.round(10 * ((u - 6) / 26));
  const cChord = (u) => Math.max(4, Math.round(12 * (1 - 0.55 * ((u - 6) / 26))));
  const cNames = ['shoulder', 'inner', 'wrist', 'tip'];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let i = 0; i < 4; i += 1) {
      const start = cCuts[i];
      const end = cCuts[i + 1];
      const bName = `wing_${side}_${cNames[i]}`;
      const pName = i === 0 ? 'torso' : `wing_${side}_${cNames[i - 1]}`;
      const xLo = s < 0 ? -end - 3 : start - 3;
      const xHi = s < 0 ? 3 - start : end + 3;
      wBone(bName, pName, [s * start, cRidge(start), cEdge(start)], [xLo, xHi, 12, 36, -16, 12], (wg) => {
        const rJ = 2.2 - i * 0.2;
        wg.ellipsoid(s * start, cRidge(start), cEdge(start), rJ, rJ, rJ, i === 0 ? amethystBand : (i < 3 ? crystalCyan : crystalOrchid));
        wg.sweep(
          [
            [s * start, cRidge(start), cEdge(start), 2.0 - i * 0.18, 2.0 - i * 0.18, 2.0 - i * 0.18],
            [s * end, cRidge(end), cEdge(end), 1.5 - i * 0.12, 1.5 - i * 0.12, 1.5 - i * 0.12],
          ],
          i < 2 ? crystalLilac : crystalCyan
        );
        if (i === 2) {
          wg.sweep([[s * start, cRidge(start), cEdge(start), 1.3, 1.3, 1.3], [s * (start + 2), cRidge(start) + 3, cEdge(start) + 3, 0.9, 0.9, 0.9]], crystalOrchid);
        }
        for (let u = start - 1; u <= end + (i < 3 ? 1 : 0); u += 1) {
          const wy = cRidge(u);
          const fz = cEdge(u);
          const chord = cChord(u);
          wg.box(s * u, wy - 1, fz - chord, s * u, wy, fz, (x, y, z) => {
            const d = fz - z;
            if (d <= 1) return crystalCyan(x, y, z);
            if (d >= chord - 1) return crystalOrchid(x, y, z);
            return i < 2 ? crystalLilac(x, y, z) : crystalCyan(x, y, z);
          });
        }
        pruneBone6Connected(wg.raw);
      });
    }

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 9 : -9;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 7, 10, lz], [-17, 17, 5, 14, lz - 6, lz + 6], (wg) => {
        wg.sweep([[s * 7, 10, lz, 2.6, 2.5, 2.8], [s * 13, 7, lz + (front ? 1.5 : -1.5), 2.3, 2.2, 2.4]], tangerine);
        pruneBone6Connected(wg.raw);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 13, 7, lz + (front ? 1 : -1)], [-20, 20, 0, 11, lz - 6, lz + 8], (wg) => {
        const bz = lz + (front ? 1 : -1);
        wg.ellipsoid(s * 13, 7, bz, 2.2, 2.2, 2.2, tangerine);
        wg.sweep([[s * 13, 7, bz, 2.1, 2.1, 2.2], [s * 14.5, 2, bz + 0.5, 2.1, 1.8, 2.2]], tangerine);
        for (const [tx, tz] of [[-2, 3.5], [0, 4], [2, 3.5]]) {
          wg.ellipsoid(s * 14.5 + tx, 1.2, bz + tz, 1.5, 1.2, 1.6, goldPad);
          wg.set(Math.round(s * 14.5 + tx), 0, Math.round(bz + tz), goldPad);
        }
        pruneBone6Connected(wg.raw);
      });
    }
  }

  wBone('tail_0', 'pelvis', [0, 11, -15], [-8, 8, 6, 17, -25, -12], (wg) => {
    wg.sweep([[0, 11, -15, 4.4, 3.8, 3.4], [0, 10.5, -22, 5.4, 4.4, 4.0]], geckoSkin);
    pruneBone6Connected(wg.raw);
  });
  wBone('tail_1', 'tail_0', [0, 10.5, -22], [-8, 8, 5, 16, -32, -18], (wg) => {
    wg.sweep([[0, 10.5, -22, 5.2, 4.2, 3.8], [0, 9.5, -28.5, 3.8, 3.2, 3.4]], geckoSkin);
    pruneBone6Connected(wg.raw);
  });
  wBone('tail_2', 'tail_1', [0, 9.5, -28], [-5, 5, 4, 14, -37, -25], (wg) => {
    wg.sweep([[0, 9.5, -28, 3.4, 2.8, 3.0], [0, 8, -33.5, 1.7, 1.7, 2.2]], amethystBand);
    pruneBone6Connected(wg.raw);
  });

  return complete();
}
/* ============================================================================
 * 5. `c9_pet_snowfluff_lop_rabbit` (雪绒垂耳兔 — `quadruped`, `0.009m`, 19 nodes)
 * Plump snowy-cream plush lop rabbit: long peach-blossom gradient lop ears draping
 * down both cheeks, woven clover-green collar with pink blossom bow, ruby-berry
 * eyes & fluffy upturned cotton-puff tail!
 * ========================================================================== */

function buildSnowfluffLopRabbit(id, ctx) {
  const snowCream = paint('fur', 0xf8fafc);
  const warmMilk = paint('fur', 0xfff1f2);
  const honeyBack = paint('fur', 0xfef3c7);
  const peachMid = paint('fur', 0xfbcfe8);
  const peachTip = paint('fur', 0xfda4af);
  const blossomPink = paint('silk', 0xf472b6);

  const rabbitCoat = (x, y, z) => {
    if (y < 14) return 0xffffff;
    if (y > 22 && z < 6) return honeyBack(x, y, z);
    return ((x + z) & 1) === 0 ? snowCream(x, y, z) : warmMilk(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.009, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 16, -7], [-13, 13, 7, 27, -18, 2], (wg) => {
    wg.ellipsoid(0, 17, -7, 9.4, 8.8, 9.5, rabbitCoat);
    wg.ellipsoid(0, 16, -1, 8.4, 7.8, 3.4, rabbitCoat);
  });

  wBone('torso', 'pelvis', [0, 16, -1], [-13, 13, 7, 27, -5, 14], (wg) => {
    wg.ellipsoid(0, 16.5, 4, 8.8, 8.2, 8.8, rabbitCoat);
  });

  // Woven clover-green collar & pink blossom bow at chest (`neck_0`)
  wBone('neck_0', 'torso', [0, 20, 10], [-10, 10, 12, 28, 6, 18], (wg) => {
    wg.sweep([[0, 20, 10, 6.2, 5.8, 4.5], [0, 25, 13, 5.6, 5.4, 4.4]], snowCream);
    wg.ellipsoid(0, 21, 11.5, 6.6, 2.2, 5.0, CHARM.cloverGreen);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 2.8, 19.5, 15.8, 2.2, 1.8, 1.6, blossomPink);
    }
    wg.ellipsoid(0, 19.5, 16.2, 1.6, 1.6, 1.6, CHARM.brightBrass);
  });

  wBone('head', 'neck_0', [0, 25, 13], [-11, 11, 20, 38, 7, 25], (wg) => {
    wg.ellipsoid(0, 28.5, 15, 7.4, 6.8, 6.8, warmMilk);
    // Plump bunny cheeks & pink nose
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 3.2, 26.5, 19.5, 3.2, 2.8, 2.8, 0xffffff);
      sculptEye(wg, s * 5.2, 29.5, 17.5, 1.6, 2.0, 2.0, 0x9f1239, 0xffffff);
    }
    wg.ellipsoid(0, 27.5, 22, 1.8, 1.5, 1.6, 0xf43f5e);
  });

  wBone('jaw', 'head', [0, 23, 16], [-6, 6, 20, 26, 13, 23], (wg) => {
    wg.sweep([[0, 23.5, 16, 3.2, 1.8, 2.8], [0, 23.5, 20.5, 2.2, 1.6, 2.0]], 0xffffff);
  });

  // Soft plush peach-gradient lop ears draping down beside cheeks (`ear_L/R`) & bunny paws
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 6, 31, 14], [-14, 14, 14, 35, 9, 21], (wg) => {
      wg.sweep(
        [
          [s * 6, 31, 14, 2.2, 2.2, 2.2],
          [s * 9.5, 25, 15, 2.2, 3.2, 2.8],
          [s * 9.2, 17.5, 16, 2.0, 2.6, 2.5],
        ],
        (x, y, z) => (y < 21 ? peachTip(x, y, z) : y < 27 ? peachMid(x, y, z) : warmMilk(x, y, z))
      );
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 9 : -8;
      const lx = s * (front ? 5.2 : 6.4);
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [lx, 12, lz], [-13, 13, 4, 16, lz - 6, lz + 6], (wg) => {
        wg.sweep([[lx, 12, lz, 3.0, 3.6, 3.4], [lx, 6, lz + (front ? 0 : 1.5), 2.5, 2.5, 2.8]], warmMilk);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [lx, 6, lz + (front ? 0 : 1.5)], [-13, 13, 0, 9, lz - 5, lz + 8], (wg) => {
        const bz = lz + (front ? 0 : 1.5);
        wg.sweep([[lx, 6, bz, 2.3, 2.2, 2.4], [lx, 1.8, bz + (front ? 1 : 2.5), 2.4, 1.8, 3.2]], 0xffffff);
        wg.ellipsoid(lx, 1.2, bz + (front ? 2 : 3.8), 2.2, 1.2, 2.0, peachTip);
      });
    }
  }

  // Fluffy snow-white cotton-puff bunny tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 18, -15], [-6, 6, 14, 24, -22, -12], (wg) => {
    wg.ellipsoid(0, 18.5, -17, 3.8, 3.8, 3.6, 0xffffff);
  });
  wBone('tail_1', 'tail_0', [0, 20, -19], [-6, 6, 16, 26, -25, -16], (wg) => {
    wg.ellipsoid(0, 21, -20.5, 3.6, 3.6, 3.4, snowCream);
  });
  wBone('tail_2', 'tail_1', [0, 23, -21], [-5, 5, 19, 28, -26, -18], (wg) => {
    wg.ellipsoid(0, 24, -21.5, 2.6, 2.6, 2.6, 0xffffff);
  });

  return complete();
}

/* ============================================================================
 * 6. `c9_pet_goldcrest_dawn_finch` (金冠报晓雀 — `avian`, `0.006m`, 19 nodes, 4-fold wings [4,4] + D)
 * Radiant orchard dawn finch: tall fan-shaped sunburst-gold crown crest, 4-fold
 * tricolor sky-blue/gold/orange songbird wings, sculpted finch beak cavity with
 * tongue & closed pharyngeal back-wall, grounded toes (footGap = 0) & brass bell!
 * ========================================================================== */

function buildGoldcrestDawnFinch(id, ctx) {
  const coralBreast = paint('feather', 0xf43f5e);
  const sunOrange = paint('feather', 0xf97316);
  const creamBelly = paint('feather', 0xfef3c7);
  const skyBack = paint('feather', 0x0284c7);
  const cyanBar = paint('feather', 0x38bdf8);
  const crestGold = paint('feather', 0xfacc15);
  const crestTip = paint('glaze', 0xfef9c3);
  const billBrown = paint('scale', 0x451a03);
  const pharynxWall = paint('plaster', 0x541622);
  const palateCrimson = paint('glaze', 0xbd3a4c);
  const tongueRose = paint('glaze', 0xe65568);

  const finchTorso = (x, y, z) => {
    if (y < 13) return creamBelly(x, y, z);
    if (z > 1) return y > 20 ? coralBreast(x, y, z) : sunOrange(x, y, z);
    return ((y + z) % 5 === 0) ? cyanBar(x, y, z) : skyBack(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.006, 'avian', ctx);

  wBone('torso', 'root', [0, 18, 0], [-12, 12, 8, 28, -12, 12], (wg) => {
    wg.ellipsoid(0, 18, 0, 8.2, 8.8, 9.2, finchTorso);
    pruneBone6Connected(wg.raw);
  });

  wBone('neck_0', 'torso', [0, 25, 4], [-8, 8, 21, 31, -2, 10], (wg) => {
    wg.sweep([[0, 25, 4, 5.8, 4.2, 5.6], [0, 29, 5, 5.4, 4.0, 5.2]], coralBreast);
    pruneBone6Connected(wg.raw);
  });

  // Songbird head crowned with sunburst-gold fan crest, closed pharyngeal back-wall & conical upper finch bill!
  wBone('head', 'neck_0', [0, 29, 5], [-9, 9, 26, 46, -5, 18], (wg) => {
    wg.ellipsoid(0, 32.5, 6, 6.2, 5.8, 6.4, (x, y, z) =>
      z > 6 && y < 33 ? coralBreast(x, y, z) : y > 35 ? crestGold(x, y, z) : skyBack(x, y, z)
    );
    wg.vane([0, 36, 9], [0, 44, 5], [0, 38, -2], crestGold, crestTip, 1.35);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 4.8, 33, 8.5, 1.5, 1.8, 1.8, 0x0f172a, 0xffffff);
    }
    // Closed dark pharyngeal back-wall at z = 9..11 (zero hollow void when bill opens!)
    wg.box(-2, 30, 9, 2, 33, 11, pharynxWall);
    // Conical finch upper bill + crimson palatal groove & tomial cutting rims
    wg.box(-2, 32, 11, 2, 33, 14, billBrown);
    wg.box(-1, 32, 11, 1, 32, 14, palateCrimson);
    for (const s of [-1, 1]) {
      wg.box(s * 2, 31, 11, s * 2, 32, 14, billBrown);
    }
    wg.sweep([[0, 32.2, 13.5, 1.5, 1.3, 1.5], [0, 31.6, 16.5, 0.9, 0.9, 1.2]], billBrown);
    pruneBone6Connected(wg.raw);
  });

  // Articulated lower finch mandible with pharyngeal hinge overlap & coral-rose songbird tongue!
  wBone('jaw', 'head', [0, 30.5, 10], [-4, 4, 28, 34, 8, 17], (wg) => {
    wg.box(-2, 29, 9, 2, 31, 11, pharynxWall);
    wg.sweep([[0, 30.0, 10.5, 1.7, 1.0, 1.6], [0, 30.4, 15.2, 0.9, 0.9, 1.2]], billBrown);
    wg.box(0, 31, 11, 0, 31, 14, tongueRose);
    pruneBone6Connected(wg.raw);
  });

  // Four-fold tricolor sky-blue, gold & orange songbird wings (wings = [4, 4])!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const spanX = (a, b) => [Math.min(s * a, s * b) - 4, Math.max(s * a, s * b) + 4];

    wBone(`wing_${side}_shoulder`, 'torso', [s * 7, 21, 2], [...spanX(6, 13), 14, 26, -8, 7], (wg) => {
      wg.ellipsoid(s * 7, 21, 2, 2.4, 2.4, 2.5, skyBack);
      wg.sweep([[s * 7, 21, 2, 2.1, 1.9, 2.1], [s * 12, 22, 2, 1.9, 1.8, 1.9]], skyBack);
      for (let i = 0; i <= 6; i += 1) {
        const u = s * (7 + i);
        const chord = 6 + Math.round(i * 0.35);
        wg.box(u, 20, 2 - chord, u, 21, 2, i % 3 === 0 ? cyanBar : skyBack);
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 12, 22, 2], [...spanX(11, 18), 15, 27, -10, 6], (wg) => {
      wg.ellipsoid(s * 12, 22, 2, 2.2, 2.1, 2.3, crestGold);
      wg.sweep([[s * 12, 22, 2, 1.9, 1.8, 1.9], [s * 17, 23, 1, 1.7, 1.7, 1.8]], cyanBar);
      for (let i = -1; i <= 6; i += 1) {
        const k = Math.max(0, i);
        const u = s * (12 + i);
        const chord = 8 + Math.round(k * 0.25);
        wg.box(u, 21, 1 - chord, u, 22, 2, (x, y, z) => (z === -2 || z === -5 ? crestGold(x, y, z) : skyBack(x, y, z)));
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 17, 23, 1], [...spanX(16, 23), 16, 28, -11, 6], (wg) => {
      wg.ellipsoid(s * 17, 23, 1, 1.9, 1.9, 2.0, crestGold);
      wg.sweep([[s * 17, 23, 1, 1.6, 1.5, 1.6], [s * 22, 23, 0, 1.4, 1.4, 1.5]], sunOrange);
      wg.sweep([[s * 18, 23.5, 2, 1.1, 1.0, 1.1], [s * 20, 24.5, 4, 0.9, 0.9, 0.9]], crestTip);
      for (let i = -1; i <= 6; i += 1) {
        const k = Math.max(0, i);
        const u = s * (17 + i);
        const chord = Math.max(5, 9 - Math.round(k * 0.35));
        wg.box(u, 22, 1 - chord, u, 23, 1, k % 2 === 0 ? sunOrange : crestGold);
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 22, 23, 0], [...spanX(21, 28), 16, 28, -11, 4], (wg) => {
      wg.ellipsoid(s * 22, 23, 0, 1.6, 1.6, 1.7, sunOrange);
      wg.sweep([[s * 22, 23, 0, 1.4, 1.3, 1.4], [s * 27, 24, -2, 0.9, 0.9, 1.0]], cyanBar);
      for (let i = -1; i <= 5; i += 1) {
        const k = Math.max(0, i);
        const u = s * (22 + i);
        const chord = Math.max(3, Math.round(8 * (1 - k / 7)));
        const zLead = -Math.round((2 * k) / 5);
        wg.box(u, 22, zLead - chord, u, 23, zLead, k >= 3 ? cyanBar : sunOrange);
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`leg_${side}_upper`, 'torso', [s * 3.5, 10, 1], [-8, 8, 4, 13, -3, 6], (wg) => {
      wg.sweep([[s * 3.5, 10, 1, 2.0, 2.4, 2.0], [s * 4, 5, 1.5, 1.7, 1.8, 1.7]], sunOrange);
      if (s < 0) {
        wg.ellipsoid(s * 5.4, 6, 2, 1.7, 1.7, 1.7, CHARM.brightBrass);
      }
      pruneBone6Connected(wg.raw);
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 4, 5, 1.5], [-9, 9, 0, 8, -4, 8], (wg) => {
      wg.ellipsoid(s * 4, 5, 1.5, 1.7, 1.7, 1.7, CHARM.warmLeather);
      wg.sweep([[s * 4, 5, 1.5, 1.6, 1.6, 1.6], [s * 4, 1.4, 2, 1.6, 1.4, 1.8]], CHARM.warmLeather);
      for (const [tx, tz] of [[-1.8, 4], [0, 4.5], [1.8, 4], [0, -2]]) {
        wg.line([[s * 4, 1.4, 2], [s * 4 + tx, 0.8, 2 + tz]], CHARM.darkLeather, 1.05);
        wg.set(Math.round(s * 4 + tx), 0, Math.round(2 + tz), CHARM.darkLeather);
      }
      pruneBone6Connected(wg.raw);
    });
  }

  wBone('tail_0', 'torso', [0, 16, -8], [-7, 7, 12, 21, -17, -5], (wg) => {
    wg.sweep([[0, 16, -8, 3.8, 2.2, 2.6], [0, 18, -14, 4.4, 2.0, 2.8]], skyBack);
    pruneBone6Connected(wg.raw);
  });
  wBone('tail_1', 'tail_0', [0, 18, -14], [-9, 9, 15, 25, -25, -11], (wg) => {
    wg.vane([0, 18, -13], [-6, 22, -22], [6, 22, -22], cyanBar, crestGold, 1.15);
    pruneBone6Connected(wg.raw);
  });

  return complete();
}
/* ============================================================================
 * 7. `c9_pet_amberstripe_honey_badger` (琥珀纹蜜獾 — `quadruped`, `0.0105m`, 19 nodes)
 * Fearless stocky honey badger: charcoal-black undercoat & powerful limbs topped
 * with a bold golden-amber & cream border dorsal mantle from brow to tail, long
 * ivory digging foreclaws & strapped crimson leather expedition canteen!
 * ========================================================================== */

function buildAmberstripeHoneyBadger(id, ctx) {
  const obsidianFur = paint('fur', 0x18181b);
  const charcoalFur = paint('fur', 0x27272a);
  const amberMantle = paint('fur', 0xf59e0b);
  const deepHoney = paint('fur', 0xd97706);
  const creamBorder = paint('fur', 0xfef08a);
  const ivoryClaw = paint('scale', 0xf5f5f4);

  const badgerCoat = (x, y, z) => {
    if (y > 19 && Math.abs(x) < 7.8) {
      if (Math.abs(x) > 5.8) return creamBorder(x, y, z);
      return ((x + z) % 5 === 0) ? deepHoney(x, y, z) : amberMantle(x, y, z);
    }
    return y < 13 ? obsidianFur(x, y, z) : charcoalFur(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0105, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 16, -10], [-14, 14, 8, 26, -21, 2], (wg) => {
    wg.ellipsoid(0, 17, -10, 9.5, 7.6, 9.8, badgerCoat);
    wg.ellipsoid(0, 17, -2, 8.8, 7.2, 3.6, badgerCoat);
  });

  // Broad muscular badger torso + harness & crimson expedition canteen (`torso`)
  wBone('torso', 'pelvis', [0, 17, -2], [-16, 16, 8, 27, -6, 17], (wg) => {
    wg.ellipsoid(0, 17.5, 5, 10.2, 8.0, 10.8, badgerCoat);
    // Cross-body dark leather strap & miniature crimson canteen with silver stopper on left flank
    wg.box(-11, 13, 2, 11, 25, 6, CHARM.darkLeather);
    wg.ellipsoid(-11.5, 17.5, 4, 2.6, 3.8, 3.8, CHARM.crimsonVelvet);
    wg.ellipsoid(-11.5, 21.8, 4, 1.4, 1.6, 1.4, CHARM.agedSilver);
  });

  wBone('neck_0', 'torso', [0, 19, 13], [-10, 10, 12, 28, 9, 22], (wg) => {
    wg.sweep([[0, 19, 13, 7.2, 6.4, 4.8], [0, 22, 18, 6.4, 5.8, 4.4]], badgerCoat);
  });

  // Fierce honey-crowned badger head (`head`)
  wBone('head', 'neck_0', [0, 22, 18], [-10, 10, 16, 31, 14, 31], (wg) => {
    wg.ellipsoid(0, 23.5, 21, 6.8, 5.8, 6.2, (x, y, z) =>
      y > 24 && Math.abs(x) < 5.2 ? creamBorder(x, y, z) : charcoalFur(x, y, z)
    );
    wg.sweep([[0, 21.5, 24, 4.4, 3.6, 3.4], [0, 20.8, 28.5, 2.8, 2.4, 2.4]], obsidianFur);
    wg.ellipsoid(0, 21.5, 29.8, 1.8, 1.5, 1.5, 0x09090b);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 4.8, 24.5, 24, 1.5, 1.7, 1.8, 0x92400e, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 18, 22], [-6, 6, 16, 22, 19, 29], (wg) => {
    wg.sweep([[0, 18.5, 22, 3.6, 2.0, 3.0], [0, 18.5, 27, 2.4, 1.6, 2.4]], obsidianFur);
  });

  // Low rounded badger ear-ridges (`ear_L/R`) & stout limbs with long ivory digging claws
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5.5, 25, 20], [-10, 10, 22, 29, 17, 23], (wg) => {
      wg.ellipsoid(s * 6.5, 26, 20, 1.8, 2.0, 1.8, creamBorder);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 10 : -11;
      const lx = s * 7.5;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [lx, 13, lz], [-15, 15, 5, 17, lz - 6, lz + 6], (wg) => {
        wg.sweep([[lx, 13, lz, 3.4, 3.8, 3.6], [lx, 7, lz + (front ? -1 : 1.5), 2.8, 2.8, 2.8]], charcoalFur);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [lx, 7, lz + (front ? -1 : 1)], [-15, 15, 0, 10, lz - 5, lz + 9], (wg) => {
        const bz = lz + (front ? -1 : 1);
        wg.sweep([[lx, 7, bz, 2.6, 2.5, 2.6], [lx, 2, bz + 0.5, 2.8, 2.0, 3.0]], obsidianFur);
        // Prominent ivory digging claws!
        const clawLen = front ? 5 : 3.5;
        for (const cxOff of [-1.5, 0, 1.5]) {
          wg.line([[lx + cxOff, 1.2, bz + 2], [lx + cxOff, 0.8, bz + clawLen]], ivoryClaw, 1.05);
        }
      });
    }
  }

  // Alert raised amber-striped badger tail (`tail_0..2`, reaching y = 33 so Y-span >= 34!)
  wBone('tail_0', 'pelvis', [0, 19, -18], [-6, 6, 16, 26, -25, -15], (wg) => {
    wg.sweep([[0, 19, -18, 3.4, 3.2, 3.0], [0, 23, -22.5, 3.0, 2.8, 2.8]], amberMantle);
  });
  wBone('tail_1', 'tail_0', [0, 23, -22], [-6, 6, 20, 31, -28, -19], (wg) => {
    wg.sweep([[0, 23, -22.5, 2.8, 2.8, 2.6], [0, 28.5, -25.5, 2.5, 2.5, 2.5]], deepHoney);
  });
  wBone('tail_2', 'tail_1', [0, 28, -25], [-5, 5, 25, 35, -30, -22], (wg) => {
    wg.sweep([[0, 28.5, -25.5, 2.3, 2.3, 2.3], [0, 32.5, -26.5, 1.8, 2.0, 1.8]], creamBorder);
  });

  return complete();
}

/* ============================================================================
 * 8. `c9_pet_silverspot_brook_otter` (银斑溪水獭 — `quadruped`, `0.010m`, 19 nodes)
 * Sleek silver-dappled brook otter in an alert raised-neck lookout pose: slate-grey
 * fur speckled with bright silver-white star spots, snowy throat & belly, chest
 * net pouch cradling a smooth river pebble, webbed paws & flattened rudder tail!
 * ========================================================================== */

function buildSilverspotBrookOtter(id, ctx) {
  const slateCoat = paint('fur', 0x475569);
  const deepRiver = paint('fur', 0x1e293b);
  const silverSpot = paint('fur', 0xe2e8f0);
  const snowThroat = paint('fur', 0xf8fafc);
  const riverNet = paint('silk', 0x0284c7);

  const otterCoat = (x, y, z) => {
    if (y < 13 || (z > 10 && Math.abs(x) < 4.5 && y < 25)) return snowThroat(x, y, z);
    const spot = ((Math.floor(x / 2) * 11 + Math.floor(z / 2) * 7 + Math.floor(y / 2) * 3) % 8) === 0;
    if (spot) return silverSpot(x, y, z);
    return y > 19 ? deepRiver(x, y, z) : slateCoat(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.01, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 13, -10], [-13, 13, 6, 22, -21, 2], (wg) => {
    wg.ellipsoid(0, 13.5, -10, 7.6, 6.4, 9.8, otterCoat);
    wg.ellipsoid(0, 13.5, -2, 7.0, 6.0, 3.6, otterCoat);
  });

  // Streamlined otter torso + woven azure chest net holding cherished river pebble (`torso`)
  wBone('torso', 'pelvis', [0, 14, -2], [-13, 13, 6, 24, -6, 17], (wg) => {
    wg.ellipsoid(0, 15, 5, 7.8, 6.6, 10.6, otterCoat);
    wg.ellipsoid(0, 16, 11.5, 6.8, 3.2, 4.5, riverNet);
    // Smooth cream-jade river pebble tucked snugly in front net pouch
    wg.ellipsoid(0, 14.5, 15.2, 2.6, 2.2, 2.0, CHARM.pearlShell);
  });

  // Arched curious lookout otter neck (`neck_0`, ascending toward y = 27)
  wBone('neck_0', 'torso', [0, 18, 12], [-9, 9, 13, 30, 8, 21], (wg) => {
    wg.sweep([[0, 18, 12, 5.8, 5.4, 4.8], [0, 26, 16, 5.0, 4.8, 4.5]], otterCoat);
  });

  wBone('head', 'neck_0', [0, 26, 16], [-10, 10, 22, 36, 11, 28], (wg) => {
    wg.ellipsoid(0, 29, 18, 5.8, 5.0, 5.8, (x, y, z) =>
      y < 28 && z > 19 ? snowThroat(x, y, z) : slateCoat(x, y, z)
    );
    // Whiskered otter muzzle pads & glossy wet nose
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 2.4, 27.5, 22.8, 2.4, 2.0, 2.2, silverSpot);
      sculptEye(wg, s * 4.2, 30, 20.5, 1.5, 1.7, 1.8, 0x0284c7, 0xfef9c3);
    }
    wg.ellipsoid(0, 28.6, 24.5, 1.7, 1.4, 1.5, 0x0f172a);
  });

  wBone('jaw', 'head', [0, 25, 19], [-6, 6, 22, 28, 16, 26], (wg) => {
    wg.sweep([[0, 25.2, 19.5, 3.2, 1.7, 2.8], [0, 25.2, 23.2, 2.2, 1.5, 2.0]], snowThroat);
  });

  // Neat rounded otter ears (`ear_L/R`) & wide webbed swimmer paws
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 31, 17], [-9, 9, 28, 35, 14, 20], (wg) => {
      wg.ellipsoid(s * 6, 31.5, 17, 1.6, 1.8, 1.6, slateCoat);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 10 : -11;
      const lx = s * 6.8;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [lx, 11, lz], [-14, 14, 4, 15, lz - 6, lz + 6], (wg) => {
        wg.sweep([[lx, 11, lz, 2.8, 3.2, 3.0], [lx + s * 1.2, 5.5, lz + (front ? 1 : -1), 2.4, 2.4, 2.5]], slateCoat);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [lx + s, 5.5, lz], [-15, 15, 0, 9, lz - 5, lz + 8], (wg) => {
        wg.sweep([[lx + s, 5.5, lz, 2.2, 2.1, 2.2], [lx + s * 1.5, 1.5, lz + 1.5, 3.0, 1.5, 3.4]], deepRiver);
      });
    }
  }

  // Thick muscular flattened swimmer rudder tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 12, -18], [-8, 8, 7, 17, -28, -15], (wg) => {
    wg.sweep([[0, 12, -18, 4.8, 3.2, 3.4], [0, 9.5, -25, 4.2, 2.6, 3.4]], otterCoat);
  });
  wBone('tail_1', 'tail_0', [0, 9.5, -25], [-7, 7, 5, 14, -35, -22], (wg) => {
    wg.sweep([[0, 9.5, -25, 4.0, 2.5, 3.2], [0, 6.5, -32, 3.0, 2.0, 3.0]], slateCoat);
  });
  wBone('tail_2', 'tail_1', [0, 6.5, -32], [-6, 6, 2, 11, -41, -29], (wg) => {
    wg.sweep([[0, 6.5, -32, 2.8, 1.8, 2.8], [0, 4.5, -38, 1.6, 1.3, 2.2]], deepRiver);
  });

  return complete();
}

/* ============================================================================
 * 9. `c9_pet_mapleleaf_tail_squirrel` (红叶尾松鼠 — `quadruped`, `0.007m`, 19 nodes)
 * Autumn maple squirrel: warm burnt-orange to crimson coat, white tufted ear tips,
 * diagonal green cloth acorn satchel with brass buckle, and a towering S-curled
 * maple-crimson & golden-edged umbrella plume tail!
 * ========================================================================== */

function buildMapleleafTailSquirrel(id, ctx) {
  const autumnOrange = paint('fur', 0xea580c);
  const mapleCrimson = paint('fur', 0xdc2626);
  const deepBurgundy = paint('fur', 0x991b1b);
  const sunlitGold = paint('fur', 0xfbbf24);
  const creamBelly = paint('fur', 0xfef3c7);
  const snowTuft = paint('fur', 0xffffff);

  const squirrelCoat = (x, y, z) => {
    if (y < 14 && Math.abs(x) < 5) return creamBelly(x, y, z);
    return y > 21 ? mapleCrimson(x, y, z) : autumnOrange(x, y, z);
  };

  const maplePlume = (x, y, z) => {
    if (Math.abs(x) >= 6 || y > 41) return sunlitGold(x, y, z);
    return ((x + y + z) % 4 === 0) ? deepBurgundy(x, y, z) : mapleCrimson(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.007, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 15, -7], [-12, 12, 7, 24, -16, 2], (wg) => {
    wg.ellipsoid(0, 15.5, -7, 7.6, 7.2, 7.8, squirrelCoat);
    wg.ellipsoid(0, 15.5, -1, 6.8, 6.6, 3.2, squirrelCoat);
  });

  // Compact squirrel torso + diagonal forest-green acorn satchel & brass clasp (`torso`)
  wBone('torso', 'pelvis', [0, 16, -1], [-13, 13, 8, 26, -5, 14], (wg) => {
    wg.ellipsoid(0, 17, 4, 7.4, 7.0, 8.2, squirrelCoat);
    wg.box(-8, 13, 1, 8, 23, 5, CHARM.cloverGreen);
    // Plump green cloth satchel pouch on right hip with tucked golden acorn!
    wg.ellipsoid(8.2, 15.5, 2, 2.8, 3.6, 3.8, CHARM.cloverGreen);
    wg.ellipsoid(8.6, 18.8, 2, 1.8, 1.8, 1.8, sunlitGold);
    wg.ellipsoid(-7.6, 18, 3, 1.6, 1.8, 1.8, CHARM.brightBrass);
  });

  wBone('neck_0', 'torso', [0, 21, 9], [-8, 8, 15, 29, 5, 16], (wg) => {
    wg.sweep([[0, 21, 9, 5.2, 5.0, 4.0], [0, 26, 12, 4.8, 4.6, 3.8]], squirrelCoat);
  });

  wBone('head', 'neck_0', [0, 26, 12], [-9, 9, 21, 36, 7, 23], (wg) => {
    wg.ellipsoid(0, 28.5, 14, 5.8, 5.4, 5.8, autumnOrange);
    wg.sweep([[0, 27, 17, 3.6, 3.0, 2.8], [0, 26.5, 20.5, 2.2, 2.0, 2.0]], paint('fur', 0xfdba74));
    wg.ellipsoid(0, 27.2, 21.5, 1.4, 1.3, 1.4, 0x292524);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 4.4, 29.5, 16, 1.6, 1.9, 1.9, 0x1c1917, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 24, 15], [-5, 5, 21, 27, 12, 21], (wg) => {
    wg.sweep([[0, 24.5, 15.5, 2.6, 1.6, 2.4], [0, 24.5, 19, 1.8, 1.4, 1.8]], creamBelly);
  });

  // White-tufted squirrel ears (`ear_L/R`) & splayed agile climbing paws (ensuring X-span >= 22!)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4, 32, 13], [-11, 11, 29, 42, 9, 17], (wg) => {
      wg.sweep(
        [
          [s * 4, 32, 13, 1.9, 2.0, 1.8],
          [s * 6, 36.5, 12.5, 1.6, 2.2, 1.5],
          [s * 7, 40, 12, 1.2, 1.8, 1.2],
        ],
        (x, y, z) => (y > 37 ? snowTuft(x, y, z) : mapleCrimson(x, y, z))
      );
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 8 : -8;
      const lx = s * (front ? 6.2 : 7.4);
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [lx, 12, lz], [-14, 14, 4, 16, lz - 6, lz + 6], (wg) => {
        wg.sweep([[lx, 12, lz, 2.6, 3.4, 2.8], [lx + s * 1.2, 6, lz + (front ? 0 : 1.5), 2.2, 2.4, 2.4]], autumnOrange);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [lx + s, 6, lz + (front ? 0 : 1)], [-15, 15, 0, 9, lz - 5, lz + 8], (wg) => {
        const bz = lz + (front ? 0 : 1);
        wg.sweep([[lx + s, 6, bz, 2.0, 2.0, 2.1], [lx + s * 1.6, 1.5, bz + 2, 2.2, 1.6, 3.0]], deepBurgundy);
      });
    }
  }

  // Towering S-curled maple-leaf crimson & gold-edged umbrella plume tail (`tail_0..2`, reaching y = 47, x = ±9!)
  wBone('tail_0', 'pelvis', [0, 16, -13], [-10, 10, 12, 29, -24, -10], (wg) => {
    wg.sweep([[0, 16, -13, 3.8, 3.8, 3.4], [0, 24, -19, 7.2, 6.2, 5.2]], maplePlume);
  });
  wBone('tail_1', 'tail_0', [0, 24, -19], [-11, 11, 20, 40, -25, -10], (wg) => {
    wg.sweep([[0, 24, -19, 7.6, 6.4, 5.2], [0, 35, -17, 8.4, 6.6, 5.4]], maplePlume);
  });
  wBone('tail_2', 'tail_1', [0, 35, -17], [-10, 10, 32, 48, -20, -6], (wg) => {
    wg.sweep([[0, 35, -17, 7.4, 5.8, 4.8], [0, 44, -11, 5.6, 4.4, 4.2]], maplePlume);
  });

  return complete();
}

/* ============================================================================
 * 10. `c9_pet_starspot_float_jelly` (星点浮水母 — `serpentine_aquatic`, `0.0075m`, 17 nodes)
 * Bioluminescent tidepool jellyfish: domed astral-blue & cyan umbrella bell cap
 * speckled with starlight-gold & violet spots, glowing magenta four-lobed inner
 * core (`head`), pearl-and-coral conch charm clasp, central pleated oral column
 * (`tail_0..1`) & 6 articulated two-stage ribbon tentacles (`segment_0..11`)!
 * ========================================================================== */

function buildStarspotFloatJelly(id, ctx) {
  const astralBlue = paint('glaze', 0x1d4ed8);
  const tideCerulean = paint('glaze', 0x0284c7);
  const bellRimCyan = paint('glaze', 0x67e8f9);
  const starYellow = paint('glaze', 0xfef9c3);
  const nebulaViolet = paint('glaze', 0xc084fc);
  const coreMagenta = paint('glaze', 0xe879f9);
  const ribbonAqua = paint('glaze', 0x38bdf8);

  const bellShader = (x, y, z) => {
    if (y <= 22) return ((x + z) & 1) === 0 ? bellRimCyan(x, y, z) : 0xa5f3fc;
    const star = ((x * 7 + z * 11 + y * 5) % 13);
    if (star === 0) return starYellow(x, y, z);
    if (star === 4) return nebulaViolet(x, y, z);
    return y > 31 ? ribbonAqua(x, y, z) : y > 26 ? astralBlue(x, y, z) : tideCerulean(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0075, 'serpentine_aquatic', ctx, {
    solve(n, t, clip) {
      const pulseRate = clip === 'run' ? 7.5 : clip === 'swim' ? 5.5 : 3.2;
      const amp = clip === 'attack' ? 0.38 : clip === 'swim' ? 0.28 : clip === 'idle' ? 0.12 : 0.22;
      if (n.name === 'torso') {
        n.position.y += 0.0075 * (clip === 'swim' ? 3.2 : 1.4) * Math.sin(t * pulseRate);
        n.rotation.x += amp * 0.25 * Math.sin(t * pulseRate);
      } else if (n.name.startsWith('segment_')) {
        const idx = Number(n.name.slice(8)) || 0;
        const isLower = (idx & 1) === 1;
        n.rotation.x += amp * (isLower ? 1.35 : 0.85) * Math.sin(t * pulseRate - idx * 0.45);
        n.rotation.z += amp * (isLower ? 1.15 : 0.7) * Math.cos(t * pulseRate - idx * 0.55);
      }
    },
  });

  // Domed astral-blue bell cap + scalloped margin + pearl & coral conch charm (`torso`)
  wBone('torso', 'root', [0, 27, 0], [-17, 17, 19, 40, -17, 17], (wg) => {
    wg.ellipsoid(0, 23, 0, 14.8, 14.5, 14.8, (x, y, z) => (y < 21 ? null : bellShader(x, y, z)));
    // Pearl, coral & golden conch identification clasp on front subumbrella margin
    wg.ellipsoid(0, 22, 13.5, 3.8, 1.8, 2.2, CHARM.pearlShell);
    wg.ellipsoid(-2.8, 22, 13.8, 1.6, 1.6, 1.6, CHARM.coralCharm);
    wg.ellipsoid(2.8, 22, 13.8, 1.6, 1.6, 1.6, CHARM.coralCharm);
    wg.ellipsoid(0, 19.8, 14.2, 1.8, 2.0, 1.8, CHARM.brightBrass);
  });

  // Glowing four-lobed magenta-lavender inner gonad core (`head`, touching `torso` at y = 21..27)
  wBone('head', 'torso', [0, 23, 0], [-9, 9, 17, 29, -9, 9], (wg) => {
    wg.ellipsoid(0, 22, 0, 6.2, 4.2, 6.2, coreMagenta);
  });

  // Central pleated oral-arm column (`tail_0 -> tail_1`, descending to y = 3)
  wBone('tail_0', 'head', [0, 19, 0], [-6, 6, 10, 22, -6, 6], (wg) => {
    wg.sweep([[0, 19, 0, 3.4, 2.8, 3.4], [0.8, 12, -0.6, 2.6, 2.4, 2.6]], nebulaViolet);
  });
  wBone('tail_1', 'tail_0', [1, 12, -1], [-5, 6, 2, 15, -6, 5], (wg) => {
    wg.sweep([[0.8, 12, -0.6, 2.4, 2.2, 2.4], [-0.5, 4, 0.5, 1.8, 1.8, 1.8]], starYellow);
  });

  // 6 outer two-segment radial ribbon tentacles reaching y = 0 (`segment_0..11`)
  const radialTentacles = [
    [-9.5, 7.5, ribbonAqua],
    [9.5, 7.5, ribbonAqua],
    [-11.5, -1.0, bellRimCyan],
    [11.5, -1.0, bellRimCyan],
    [-7.5, -9.5, nebulaViolet],
    [7.5, -9.5, nebulaViolet],
  ];
  for (let i = 0; i < radialTentacles.length; i += 1) {
    const [tx, tz, col] = radialTentacles[i];
    const upId = `segment_${i * 2}`;
    const loId = `segment_${i * 2 + 1}`;
    const mx = Math.round(tx * 1.12);
    const mz = Math.round(tz * 1.12);
    wBone(upId, 'torso', [Math.round(tx), 21, Math.round(tz)], [-18, 18, 9, 24, -18, 18], (wg) => {
      wg.sweep([[tx, 21.5, tz, 2.0, 2.0, 2.0], [mx, 11, mz, 1.7, 1.8, 1.7]], col);
    });
    wBone(loId, upId, [mx, 11, mz], [-19, 19, 0, 14, -19, 19], (wg) => {
      wg.sweep([[mx, 11, mz, 1.7, 1.7, 1.7], [tx * 0.95, 1.5, tz * 0.95, 1.6, 1.5, 1.6]], (x, y, z) =>
        y < 4 ? starYellow(x, y, z) : col(x, y, z)
      );
      wg.ellipsoid(tx * 0.95, 1.2, tz * 0.95, 1.8, 1.3, 1.8, starYellow);
    });
  }

  return complete();
}

/* ============================================================================
 * 11. `c9_pet_blacknose_truffle_hound` (黑鼻寻宝犬 — `quadruped`, `0.010m`, 19 nodes)
 * Curly butter-cream truffle hound pup: apricot-spotted floppy hound ears, big
 * glossy wet black sniffer nose, royal-blue collar tag, crimson saddlecloth with
 * miniature leather trowel panniers & jaunty curled cream tail!
 * ========================================================================== */

function buildBlacknoseTruffleHound(id, ctx) {
  const butterCream = paint('fur', 0xfef9c3);
  const warmBiscuit = paint('fur', 0xfde68a);
  const apricotSpot = paint('fur', 0xd97706);
  const richChestnut = paint('fur', 0xb45309);
  const snowBelly = paint('fur', 0xffffff);

  const houndCoat = (x, y, z) => {
    if (y < 14) return snowBelly(x, y, z);
    const curl = ((Math.floor(x / 2) * 5 + Math.floor(z / 2) * 9 + y) % 7) === 0;
    if (curl && y > 20) return apricotSpot(x, y, z);
    return ((x + y + z) & 1) === 0 ? butterCream(x, y, z) : warmBiscuit(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.01, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 17, -9], [-13, 13, 9, 26, -19, 2], (wg) => {
    wg.ellipsoid(0, 17.5, -9, 7.8, 7.2, 8.6, houndCoat);
    wg.ellipsoid(0, 17.5, -2, 7.2, 6.8, 3.4, houndCoat);
  });

  // Curly pup torso + crimson cloth pad & twin leather truffle-trowel saddlebags (`torso`)
  wBone('torso', 'pelvis', [0, 18, -2], [-15, 15, 9, 28, -6, 16], (wg) => {
    wg.ellipsoid(0, 18.5, 5, 8.4, 7.6, 9.8, houndCoat);
    wg.box(-9, 21, 0, 9, 26, 9, CHARM.crimsonVelvet);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 9.8, 18.5, 4.5, 2.6, 4.2, 4.6, CHARM.warmLeather);
      wg.ellipsoid(s * 11.4, 19, 4.5, 1.3, 1.5, 1.5, CHARM.brightBrass);
    }
    // Miniature silver trowel handle strapped atop right pannier
    wg.line([[8.5, 23, 2], [9.5, 25, 8]], CHARM.agedSilver, 1.2);
  });

  // Royal-blue collar & brass hound tag (`neck_0`)
  wBone('neck_0', 'torso', [0, 22, 12], [-9, 9, 14, 31, 8, 20], (wg) => {
    wg.sweep([[0, 22, 12, 5.8, 5.6, 4.4], [0, 27, 15, 5.2, 5.2, 4.2]], houndCoat);
    wg.ellipsoid(0, 23.5, 13.5, 6.2, 2.0, 4.6, CHARM.royalBlueSatin);
    wg.ellipsoid(0, 19.8, 16.8, 2.0, 2.0, 1.8, CHARM.brightBrass);
  });

  // Expressive curly hound head with big glossy wet black truffle-sniffer nose (`head`)
  wBone('head', 'neck_0', [0, 27, 15], [-10, 10, 21, 38, 10, 30], (wg) => {
    wg.ellipsoid(0, 29.5, 17.5, 6.6, 6.2, 6.4, butterCream);
    wg.sweep([[0, 27, 21, 4.4, 3.8, 3.6], [0, 26.5, 26, 3.2, 2.8, 2.6]], warmBiscuit);
    // Oversized glossy black truffle-sniffer nose!
    wg.ellipsoid(0, 27.5, 27.8, 2.4, 2.1, 2.2, 0x09090b);
    for (const s of [-1, 1]) {
      sculptEye(wg, s * 4.6, 30.5, 21, 1.6, 1.9, 1.9, 0x3f1d0b, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 25, 19], [-6, 6, 21, 28, 16, 27], (wg) => {
    wg.sweep([[0, 25.2, 19, 3.2, 2.0, 2.8], [0, 24.4, 24.8, 2.4, 1.7, 2.2]], snowBelly);
  });

  // Curly apricot-spotted floppy hound ears (`ear_L/R`) & sturdy pup paws
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 6, 31, 16], [-14, 14, 17, 34, 11, 22], (wg) => {
      wg.sweep(
        [
          [s * 6, 31, 16, 2.2, 2.2, 2.2],
          [s * 9, 25, 17, 2.2, 3.0, 2.8],
          [s * 8.8, 19.5, 17.5, 2.0, 2.4, 2.6],
        ],
        (x, y, z) => (((x + y) % 3 === 0) ? richChestnut(x, y, z) : apricotSpot(x, y, z))
      );
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 10 : -10;
      const lx = s * 5.8;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [lx, 14, lz], [-13, 13, 6, 18, lz - 6, lz + 6], (wg) => {
        wg.sweep([[lx, 14, lz, 3.0, 3.6, 3.2], [lx, 8, lz + (front ? -1 : 1.5), 2.5, 2.5, 2.6]], warmBiscuit);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [lx, 8, lz + (front ? -1 : 1)], [-13, 13, 0, 11, lz - 5, lz + 8], (wg) => {
        const bz = lz + (front ? -1 : 1);
        wg.sweep([[lx, 8, bz, 2.3, 2.3, 2.4], [lx, 2, bz + 0.5, 2.4, 1.9, 2.6]], butterCream);
        wg.ellipsoid(lx, 1.4, bz + 1.5, 2.6, 1.4, 3.0, snowBelly);
      });
    }
  }

  // Cheerful upward-curled wagging pup tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 20, -16], [-5, 5, 18, 28, -24, -13], (wg) => {
    wg.sweep([[0, 20, -16, 2.8, 2.8, 2.6], [0, 26, -21, 2.6, 2.6, 2.6]], warmBiscuit);
  });
  wBone('tail_1', 'tail_0', [0, 26, -21], [-5, 5, 24, 35, -25, -16], (wg) => {
    wg.sweep([[0, 26, -21, 2.5, 2.5, 2.5], [0, 33, -20, 2.4, 2.4, 2.4]], butterCream);
  });
  wBone('tail_2', 'tail_1', [0, 33, -20], [-5, 5, 31, 41, -22, -13], (wg) => {
    wg.sweep([[0, 33, -20, 2.2, 2.2, 2.2], [0, 38, -16.5, 1.9, 1.9, 1.9]], snowBelly);
  });

  return complete();
}

/* ============================================================================
 * 12. `c9_pet_celadon_hermit_crab` (青瓷寄居蟹 — `arachnid`, `0.007m`, 25 nodes)
 * Porcelain-shelled coastal hermit crab (`arachnid` 25-node rig): tall multi-whorl
 * celadon crackle-glaze spiral shell bound with braided crimson cord & hanging
 * brass coin charm (`pelvis`), coral-crimson carapace (`torso`), stalked pearl-black
 * eyes (`eye_L/R`), asymmetrical left crusher & right cutter claws (`arm_*`), and
 * 4 pairs of jointed walking legs (`leg_L1..4_*`, `leg_R1..4_*`)!
 * ========================================================================== */

function buildCeladonHermitCrab(id, ctx) {
  const celadonBase = paint('glaze', 0x2dd4bf);
  const celadonPale = paint('glaze', 0x99f6e4);
  const celadonMist = paint('glaze', 0xccfbf1);
  const crackleTeal = paint('scale', 0x0f766e);
  const coralRed = paint('scale', 0xe11d48);
  const roseClaw = paint('scale', 0xfb7185);
  const sunsetClaw = paint('scale', 0xf97316);
  const darkTip = paint('scale', 0x9f1239);

  const celadonCrackle = (x, y, z) => {
    const crack = ((x * 5 + y * 7 + z * 11) % 12) === 0;
    if (crack) return crackleTeal(x, y, z);
    if (y > 29) return celadonMist(x, y, z);
    return y > 20 ? celadonPale(x, y, z) : celadonBase(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.007, 'arachnid', ctx, {
    solve(n, t, clip) {
      const rate = clip === 'run' ? 12 : 7;
      if (n.name.startsWith('leg_') && (clip === 'walk' || clip === 'run' || clip === 'scuttle')) {
        const idx = Number(n.name.charAt(5)) || 1;
        const alt = (idx & 1) === 0 ? Math.PI : 0;
        n.rotation.z += n.side * 0.24 * Math.sin(t * rate + alt);
      } else if (n.name === 'arm_L_lower' || n.name === 'arm_R_lower') {
        const pinch = clip === 'attack' ? 0.55 : 0.08 * Math.sin(t * 3);
        n.rotation.y += n.side * pinch;
      } else if (n.name.startsWith('eye_')) {
        n.rotation.z += n.side * 0.08 * Math.sin(t * 3.5);
      }
    },
  });

  // Multi-whorl celadon crackle-glaze spiral porcelain shell + braided crimson cord & coin (`pelvis`)
  wBone('pelvis', 'root', [0, 13, -3], [-15, 15, 5, 39, -23, 8], (wg) => {
    wg.sweep(
      [
        [0, 14, -1, 10.8, 9.4, 9.2],
        [1.2, 20, -7, 8.6, 7.8, 7.6],
        [-0.8, 27, -13, 6.2, 5.8, 5.8],
        [0.6, 33, -17.5, 3.8, 3.6, 3.8],
        [0, 36.5, -20.5, 2.0, 2.0, 2.2],
      ],
      celadonCrackle
    );
    // Braided crimson waist cord, turquoise knot bead & hanging golden coin charm!
    wg.ellipsoid(0.6, 19, -6.5, 9.4, 2.0, 8.2, CHARM.crimsonVelvet);
    wg.ellipsoid(-9.8, 14.5, -6, 1.8, 3.2, 3.2, CHARM.brightBrass);
    wg.ellipsoid(9.5, 19, -6, 2.0, 2.0, 2.0, paint('glaze', 0x38bdf8));
  });

  // Coral-crimson crab cephalothorax emerging from porcelain shell (`torso`)
  wBone('torso', 'pelvis', [0, 10, 4], [-11, 11, 5, 17, -1, 15], (wg) => {
    wg.ellipsoid(0, 10, 6, 8.2, 4.8, 8.0, coralRed);
  });

  // Stalked glossy black-pearl eyes (`eye_L`, `eye_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`eye_${side}`, 'torso', [s * 3, 13, 11], [-8, 8, 10, 22, 8, 17], (wg) => {
      wg.sweep([[s * 3, 13, 11, 1.6, 1.6, 1.6], [s * 4, 18.5, 13.5, 1.5, 1.5, 1.5]], roseClaw);
      sculptEye(wg, s * 4, 19.2, 13.8, 1.9, 1.9, 1.9, 0x0f172a, 0xffffff);
    });
  }

  // Asymmetrical front claws: oversized left coral-pink crusher chela + agile right orange cutter chela!
  wBone('arm_L_upper', 'torso', [-6, 9, 10], [-15, 0, 5, 14, 7, 19], (wg) => {
    wg.sweep([[-6, 9, 10, 2.6, 2.4, 2.6], [-10.5, 8.5, 15.5, 3.0, 2.6, 3.0]], coralRed);
  });
  wBone('arm_L_lower', 'arm_L_upper', [-10, 8.5, 15.5], [-17, -2, 3, 14, 12, 26], (wg) => {
    wg.ellipsoid(-10, 8, 19, 4.6, 3.8, 5.2, roseClaw);
    wg.sweep([[-8, 8, 21, 2.6, 2.2, 2.6], [-5.5, 7.5, 24.5, 1.8, 1.6, 2.0]], CHARM.pearlShell);
  });

  wBone('arm_R_upper', 'torso', [6, 9, 10], [0, 14, 5, 14, 7, 18], (wg) => {
    wg.sweep([[6, 9, 10, 2.2, 2.2, 2.4], [9.5, 8, 15, 2.4, 2.2, 2.5]], coralRed);
  });
  wBone('arm_R_lower', 'arm_R_upper', [9.5, 8, 15], [2, 15, 4, 13, 12, 24], (wg) => {
    wg.ellipsoid(9.2, 7.5, 18, 3.2, 2.8, 4.0, sunsetClaw);
    wg.sweep([[8, 7.5, 20, 2.0, 1.8, 2.2], [5.8, 7, 22.8, 1.5, 1.5, 1.8]], CHARM.pearlShell);
  });

  // 4 pairs of 2-segment walking legs (`leg_L1..4_*`, `leg_R1..4_*`) grounded cleanly at y = 0!
  const legZs = [9, 6, 3, 0];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let k = 0; k < 4; k += 1) {
      const idx = k + 1;
      const lz = legZs[k];
      const zSpread = (1.5 - k) * 2.2;
      const kneeX = s * (13.5 + (k % 2) * 1.5);
      const footX = s * (17.5 + (k === 1 || k === 2 ? 1.5 : 0));
      wBone(`leg_${side}${idx}_upper`, 'torso', [s * 7, 9, lz], [-20, 20, 6, 15, lz - 5, lz + 5], (wg) => {
        wg.sweep([[s * 7, 9, lz, 2.0, 2.0, 2.0], [kneeX, 11, lz + zSpread * 0.5, 1.9, 1.9, 1.9]], coralRed);
      });
      wBone(`leg_${side}${idx}_lower`, `leg_${side}${idx}_upper`, [Math.round(kneeX), 11, Math.round(lz + zSpread * 0.5)], [-22, 22, 0, 14, lz - 7, lz + 7], (wg) => {
        wg.sweep(
          [
            [kneeX, 11, lz + zSpread * 0.5, 1.8, 1.8, 1.8],
            [footX, 1.2, lz + zSpread, 1.6, 1.5, 1.6],
          ],
          (x, y, z) => (y < 4 ? darkTip(x, y, z) : roseClaw(x, y, z))
        );
        wg.ellipsoid(footX, 1.0, lz + zSpread, 1.6, 1.1, 1.6, darkTip);
      });
    }
  }

  return complete();
}

/* ============================================================================
 * 13. `c9_pet_hearth_tabby_cat` (暖炉虎斑猫 — `quadruped`, `0.0095m`, 19 nodes)
 * Cozy tavern cinnamon-amber classic tabby cat: golden-amber coat with dark
 * cinnamon rosette swirls, snow-white chest bib & four mitten paws, emerald-green
 * almond eyes, royal-blue satin collar with brass fish charm & tall white-tipped tail!
 * ========================================================================== */

function buildHearthTabbyCat(id, ctx) {
  const amberGold = paint('fur', 0xf59e0b);
  const warmGinger = paint('fur', 0xd97706);
  const cinnamonStripe = paint('fur', 0x78350f);
  const snowMitten = paint('fur', 0xffffff);
  const creamBib = paint('fur', 0xfffbeb);
  const pinkEar = paint('fur', 0xfda4af);

  const tabbyCoat = (x, y, z) => {
    if (y < 15 && Math.abs(x) < 5) return creamBib(x, y, z);
    const swirl = Math.abs(((Math.round(z * 0.8) + Math.round(y * 0.6)) % 5));
    if (swirl === 0 || (Math.abs(x) <= 1.4 && y > 23)) return cinnamonStripe(x, y, z);
    return y > 20 ? warmGinger(x, y, z) : amberGold(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0095, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 19, -9], [-12, 12, 11, 27, -19, 2], (wg) => {
    wg.ellipsoid(0, 19.5, -9, 6.8, 6.6, 8.4, tabbyCoat);
    wg.ellipsoid(0, 19.5, -2, 6.2, 6.0, 3.2, tabbyCoat);
  });

  wBone('torso', 'pelvis', [0, 19, -2], [-12, 12, 11, 28, -6, 16], (wg) => {
    wg.ellipsoid(0, 20, 5, 7.2, 6.8, 9.6, tabbyCoat);
    wg.ellipsoid(0, 18.5, 12, 5.4, 5.2, 4.0, snowMitten); // snow-white chest bib
  });

  // Royal-blue satin collar & hanging brass fish charm (`neck_0`)
  wBone('neck_0', 'torso', [0, 23, 12], [-9, 9, 15, 31, 8, 20], (wg) => {
    wg.sweep([[0, 23, 12, 5.0, 5.0, 4.2], [0, 28, 15, 4.6, 4.6, 4.0]], tabbyCoat);
    wg.ellipsoid(0, 24.5, 13.5, 5.4, 1.9, 4.5, CHARM.royalBlueSatin);
    // Brass fish-shaped charm tag at throat
    wg.ellipsoid(0, 21, 16.8, 2.4, 1.6, 1.6, CHARM.brightBrass);
  });

  // Rounded feline head with emerald almond eyes & tabby brow stripes (`head`)
  wBone('head', 'neck_0', [0, 28, 15], [-10, 10, 22, 38, 10, 27], (wg) => {
    wg.ellipsoid(0, 30.5, 17.5, 6.6, 6.0, 6.0, (x, y, z) => {
      if (y > 33 && (Math.abs(x) === 1 || Math.abs(x) === 3)) return cinnamonStripe(x, y, z);
      if (y < 29 && z > 19) return snowMitten(x, y, z);
      return amberGold(x, y, z);
    });
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 2.4, 28, 21.8, 2.4, 2.0, 2.0, snowMitten);
      sculptEye(wg, s * 4.2, 31, 21, 1.7, 1.9, 1.9, 0x10b981, 0xfef9c3);
    }
    wg.ellipsoid(0, 29, 23.2, 1.5, 1.3, 1.4, 0xf43f5e);
  });

  wBone('jaw', 'head', [0, 25, 18], [-6, 6, 22, 28, 15, 25], (wg) => {
    wg.sweep([[0, 25.5, 18.5, 2.8, 1.7, 2.6], [0, 25.5, 22.2, 2.0, 1.5, 1.8]], snowMitten);
  });

  // Pointed tabby cat ears (`ear_L/R`) & four snow-white mitten paws
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4.5, 34, 17], [-11, 11, 31, 44, 13, 21], (wg) => {
      wg.sweep(
        [
          [s * 4.5, 34, 17, 2.4, 2.2, 2.0],
          [s * 6.8, 38.5, 16.8, 1.9, 2.2, 1.6],
          [s * 8.0, 42, 16.5, 1.2, 1.6, 1.2],
        ],
        (x, y, z) => (y > 39 ? cinnamonStripe(x, y, z) : warmGinger(x, y, z))
      );
      wg.ellipsoid(s * 6.0, 37.5, 17.8, 1.3, 2.0, 1.0, pinkEar);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 10 : -10;
      const lx = s * 5.4;
      const bend = front ? -1 : 2;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [lx, 16, lz], [-12, 12, 7, 20, lz - 6, lz + 6], (wg) => {
        wg.sweep([[lx, 16, lz, 2.7, 3.6, 2.9], [lx, 9, lz + bend, 2.1, 2.2, 2.2]], tabbyCoat);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [lx, 9, lz + bend], [-12, 12, 0, 12, lz - 5, lz + 7], (wg) => {
        wg.sweep(
          [[lx, 9, lz + bend, 2.0, 2.0, 2.0], [lx, 2, lz + 0.5, 2.0, 1.8, 2.1]],
          (x, y, z) => (y < 6 ? snowMitten(x, y, z) : amberGold(x, y, z))
        );
        wg.ellipsoid(lx, 1.4, lz + 1.6, 2.5, 1.4, 2.8, snowMitten);
      });
    }
  }

  // Graceful upright S-curved striped cat tail with snowy tip (`tail_0..2`, reaching y = 47!)
  const tailStripe = (x, y, z) => ((Math.floor(y / 3) & 1) === 0 ? cinnamonStripe(x, y, z) : amberGold(x, y, z));
  wBone('tail_0', 'pelvis', [0, 21, -16], [-5, 5, 18, 32, -25, -13], (wg) => {
    wg.sweep([[0, 21, -16, 2.5, 2.5, 2.4], [0, 29, -22, 2.3, 2.3, 2.3]], tailStripe);
  });
  wBone('tail_1', 'tail_0', [0, 29, -22], [-5, 5, 26, 41, -27, -18], (wg) => {
    wg.sweep([[0, 29, -22, 2.2, 2.2, 2.2], [0, 39, -24, 2.1, 2.1, 2.1]], tailStripe);
  });
  wBone('tail_2', 'tail_1', [0, 39, -24], [-5, 5, 36, 49, -26, -16], (wg) => {
    wg.sweep([[0, 39, -24, 2.0, 2.0, 2.0], [0, 46, -20, 1.8, 1.9, 1.8]], snowMitten);
  });

  return complete();
}

/* ============================================================================
 * 14. `c9_pet_jadeplume_chickadee` (翠羽小山雀 — `avian`, `0.0055m`, 19 nodes, 4-fold wings [4,4] + D)
 * Plump emerald-jade mountain chickadee: charcoal crown cap & bib, chubby white
 * cheeks, 4-fold emerald-mint-sky articulated wings, sculpted songbird beak cavity
 * with tongue & closed pharyngeal back-wall, grounded toes (footGap = 0) & berry charm!
 * ========================================================================== */

function buildJadeplumeChickadee(id, ctx) {
  const emeraldPlume = paint('feather', 0x10b981);
  const deepJade = paint('feather', 0x047857);
  const mintEdge = paint('feather', 0xa7f3d0);
  const skyFleck = paint('feather', 0x38bdf8);
  const snowBreast = paint('feather', 0xf8fafc);
  const charcoalCap = paint('feather', 0x0f172a);
  const legSlate = paint('scale', 0x475569);
  const toeSlate = paint('scale', 0x334155);
  const pharynxWall = paint('plaster', 0x521520);
  const palateCrimson = paint('glaze', 0xb83848);
  const tongueRose = paint('glaze', 0xe65568);

  const chickadeeTorso = (x, y, z) => {
    if (z > 1 || y < 13) return snowBreast(x, y, z);
    const fleck = ((x * 5 + y * 7 + z * 9) % 8) === 0;
    if (fleck) return skyFleck(x, y, z);
    return y > 20 ? deepJade(x, y, z) : emeraldPlume(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.0055, 'avian', ctx);

  wBone('torso', 'root', [0, 17, 0], [-12, 12, 8, 27, -12, 12], (wg) => {
    wg.ellipsoid(0, 17.5, 0, 8.8, 8.6, 9.2, chickadeeTorso);
    pruneBone6Connected(wg.raw);
  });

  wBone('neck_0', 'torso', [0, 24, 3], [-9, 9, 19, 30, -3, 12], (wg) => {
    wg.sweep([[0, 24, 3, 6.2, 4.4, 6.0], [0, 28, 4, 5.8, 4.2, 5.6]], snowBreast);
    wg.ellipsoid(0, 24.5, 4.5, 6.6, 1.8, 5.8, CHARM.warmLeather);
    wg.ellipsoid(-1.8, 21.8, 9.5, 1.8, 1.8, 1.8, CHARM.coralCharm);
    wg.ellipsoid(1.8, 21.8, 9.5, 1.8, 1.8, 1.8, CHARM.crimsonVelvet);
    wg.ellipsoid(0, 23.2, 9.8, 1.4, 1.4, 1.4, CHARM.brightBrass);
    pruneBone6Connected(wg.raw);
  });

  // Chickadee head: charcoal crown cap & bib, snow-white cheeks, closed pharyngeal wall & conical upper bill!
  wBone('head', 'neck_0', [0, 28, 4], [-10, 10, 25, 40, -5, 17], (wg) => {
    wg.ellipsoid(0, 31.5, 5, 6.8, 6.2, 6.8, (x, y, z) => {
      if (y > 34 || (z > 8 && Math.abs(x) < 2.6 && y < 30)) return charcoalCap(x, y, z);
      if (z < 2) return emeraldPlume(x, y, z);
      return snowBreast(x, y, z);
    });
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.5, 31, 7.2, 2.8, 2.8, 3.0, 0xffffff);
      sculptEye(wg, s * 5.2, 32.5, 7.8, 1.5, 1.7, 1.7, 0x1e293b, 0xfef9c3);
    }
    // Closed dark pharyngeal back-wall at z = 8..10 (zero hollow void when bill opens!)
    wg.box(-2, 29, 8, 2, 32, 10, pharynxWall);
    // Charcoal conical upper chickadee bill + crimson palatal groove & tomial rims
    wg.box(-2, 31, 10, 2, 32, 13, charcoalCap);
    wg.box(-1, 31, 10, 1, 31, 13, palateCrimson);
    for (const s of [-1, 1]) {
      wg.box(s * 2, 30, 10, s * 2, 31, 13, charcoalCap);
    }
    wg.sweep([[0, 31.2, 12.5, 1.4, 1.2, 1.4], [0, 30.6, 15.4, 0.9, 0.9, 1.1]], charcoalCap);
    pruneBone6Connected(wg.raw);
  });

  // Articulated lower chickadee bill with pharyngeal hinge overlap & tiny rose songbird tongue!
  wBone('jaw', 'head', [0, 29.5, 9.5], [-4, 4, 27, 33, 7, 16], (wg) => {
    wg.box(-2, 28, 8, 2, 30, 10, pharynxWall);
    wg.sweep([[0, 29.0, 9.8, 1.6, 1.0, 1.5], [0, 29.4, 14.4, 0.9, 0.9, 1.1]], charcoalCap);
    wg.box(0, 30, 10, 0, 30, 13, tongueRose);
    pruneBone6Connected(wg.raw);
  });

  // Four-fold emerald-jade, mint-edged & sky-flecked chickadee wings (wings = [4, 4])!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const spanX = (a, b) => [Math.min(s * a, s * b) - 4, Math.max(s * a, s * b) + 4];

    wBone(`wing_${side}_shoulder`, 'torso', [s * 8, 20, 2], [...spanX(7, 14), 13, 25, -8, 7], (wg) => {
      wg.ellipsoid(s * 8, 20, 2, 2.4, 2.4, 2.5, emeraldPlume);
      wg.sweep([[s * 8, 20, 2, 2.1, 1.9, 2.1], [s * 13, 21, 2, 1.9, 1.8, 1.9]], emeraldPlume);
      for (let i = 0; i <= 6; i += 1) {
        const u = s * (8 + i);
        const chord = 6 + Math.round(i * 0.35);
        wg.box(u, 19, 2 - chord, u, 20, 2, i % 3 === 0 ? mintEdge : emeraldPlume);
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 13, 21, 2], [...spanX(12, 19), 14, 26, -10, 6], (wg) => {
      wg.ellipsoid(s * 13, 21, 2, 2.2, 2.1, 2.3, mintEdge);
      wg.sweep([[s * 13, 21, 2, 1.9, 1.8, 1.9], [s * 18, 22, 1, 1.7, 1.7, 1.8]], deepJade);
      for (let i = -1; i <= 6; i += 1) {
        const k = Math.max(0, i);
        const u = s * (13 + i);
        const chord = 8 + Math.round(k * 0.25);
        wg.box(u, 20, 1 - chord, u, 21, 2, (x, y, z) => (z === -2 || z === -5 ? mintEdge(x, y, z) : emeraldPlume(x, y, z)));
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 18, 22, 1], [...spanX(17, 24), 15, 27, -11, 6], (wg) => {
      wg.ellipsoid(s * 18, 22, 1, 1.9, 1.9, 2.0, mintEdge);
      wg.sweep([[s * 18, 22, 1, 1.6, 1.5, 1.6], [s * 23, 22, 0, 1.4, 1.4, 1.5]], deepJade);
      wg.sweep([[s * 19, 22.5, 2, 1.1, 1.0, 1.1], [s * 21, 23.5, 4, 0.9, 0.9, 0.9]], snowBreast);
      for (let i = -1; i <= 6; i += 1) {
        const k = Math.max(0, i);
        const u = s * (18 + i);
        const chord = Math.max(5, 9 - Math.round(k * 0.35));
        wg.box(u, 21, 1 - chord, u, 22, 1, k % 2 === 0 ? deepJade : skyFleck);
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 23, 22, 0], [...spanX(22, 29), 15, 27, -11, 4], (wg) => {
      wg.ellipsoid(s * 23, 22, 0, 1.6, 1.6, 1.7, skyFleck);
      wg.sweep([[s * 23, 22, 0, 1.4, 1.3, 1.4], [s * 28, 23, -2, 0.9, 0.9, 1.0]], skyFleck);
      for (let i = -1; i <= 5; i += 1) {
        const k = Math.max(0, i);
        const u = s * (23 + i);
        const chord = Math.max(3, Math.round(8 * (1 - k / 7)));
        const zLead = -Math.round((2 * k) / 5);
        wg.box(u, 21, zLead - chord, u, 22, zLead, k >= 3 ? skyFleck : deepJade);
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`leg_${side}_upper`, 'torso', [s * 3.5, 9, 1], [-8, 8, 4, 13, -3, 6], (wg) => {
      wg.sweep([[s * 3.5, 9, 1, 2.0, 2.4, 2.0], [s * 4, 4.8, 1.5, 1.7, 1.8, 1.7]], snowBreast);
      pruneBone6Connected(wg.raw);
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 4, 4.8, 1.5], [-9, 9, 0, 8, -4, 8], (wg) => {
      wg.ellipsoid(s * 4, 4.8, 1.5, 1.7, 1.7, 1.7, legSlate);
      wg.sweep([[s * 4, 4.8, 1.5, 1.6, 1.6, 1.6], [s * 4, 1.4, 2, 1.6, 1.4, 1.8]], legSlate);
      for (const [tx, tz] of [[-1.8, 4], [0, 4.5], [1.8, 4], [0, -2]]) {
        wg.line([[s * 4, 1.4, 2], [s * 4 + tx, 0.8, 2 + tz]], toeSlate, 1.05);
        wg.set(Math.round(s * 4 + tx), 0, Math.round(2 + tz), toeSlate);
      }
      pruneBone6Connected(wg.raw);
    });
  }

  wBone('tail_0', 'torso', [0, 16, -8], [-7, 7, 13, 21, -17, -5], (wg) => {
    wg.sweep([[0, 16, -8, 3.6, 2.2, 2.6], [0, 18.5, -14, 4.2, 2.0, 2.8]], emeraldPlume);
    pruneBone6Connected(wg.raw);
  });
  wBone('tail_1', 'tail_0', [0, 18.5, -14], [-8, 8, 15, 25, -24, -11], (wg) => {
    wg.ellipsoid(0, 18.5, -14, 2.2, 1.8, 2.0, emeraldPlume);
    wg.vane([0, 18.5, -13], [-5, 22, -21], [5, 22, -21], deepJade, skyFleck, 1.15);
    pruneBone6Connected(wg.raw);
  });

  return complete();
}

/* ============================================================================
 * Part 2 Registry & Non-Destructive Entry Upgrade Wrapper
 * ========================================================================== */

const W06_C9_P2_BASE_CLIPS = ['idle', 'walk', 'run', 'attack', 'special'];

const W06_C9_PART2_MOTION_SPECS = Object.freeze({
  c9_pet_nightglow_gold_owl: Object.freeze({
    rigType: 'avian',
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.02,
      sway: 0.032,
      lateral: 0.012,
      counter: 0.046,
      wingLag: 0.62,
      wingAsymmetry: 0.05,
      glideRatio: 0.66,
      tailLag: 0.54,
      crestLag: 0.32,
      breathHz: 0.44,
      breath: 0.006,
      curiosity: 0.38,
      idle: 'perch',
      windup: 0.32,
      strike: 0.14,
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
  c9_pet_crystalwing_rock_gecko: Object.freeze({
    rigType: 'avian',
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.35,
      sway: 0.044,
      lateral: 0.018,
      counter: 0.052,
      wingLag: 0.52,
      wingAsymmetry: 0.06,
      glideRatio: 0.46,
      tailLag: 0.64,
      crestLag: 0.28,
      breathHz: 0.56,
      breath: 0.007,
      curiosity: 0.34,
      idle: 'forage',
      windup: 0.3,
      strike: 0.14,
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
      'attack_tail_sweep',
      'attack_charge',
      'attack_pounce',
      'attack_wing_gust',
      'attack_stomp',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  }),
  c9_pet_goldcrest_dawn_finch: Object.freeze({
    rigType: 'avian',
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.85,
      sway: 0.04,
      lateral: 0.015,
      counter: 0.056,
      wingLag: 0.56,
      wingAsymmetry: 0.06,
      glideRatio: 0.34,
      tailLag: 0.58,
      crestLag: 0.42,
      breathHz: 0.68,
      breath: 0.007,
      curiosity: 0.34,
      idle: 'preen',
      windup: 0.28,
      strike: 0.13,
      recovery: 0.34,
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
      'attack_tail_sweep',
      'graze',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  }),
  c9_pet_jadeplume_chickadee: Object.freeze({
    rigType: 'avian',
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 3.05,
      sway: 0.045,
      lateral: 0.016,
      counter: 0.06,
      wingLag: 0.54,
      wingAsymmetry: 0.07,
      glideRatio: 0.3,
      tailLag: 0.56,
      crestLag: 0.36,
      breathHz: 0.74,
      breath: 0.008,
      curiosity: 0.4,
      idle: 'perch',
      windup: 0.26,
      strike: 0.13,
      recovery: 0.32,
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

export const PART2_RARE_CRITTER_V3_CONFIGS = Object.freeze({
  c9_pet_frostblue_snow_fox: {
    build: buildFrostblueSnowFox,
    vs: 0.0095,
    span: [23, 48, 64],
  },
  c9_pet_glazemoss_stone_turtle: {
    build: buildGlazemossStoneTurtle,
    vs: 0.0085,
    span: [35, 35, 59],
  },
  c9_pet_nightglow_gold_owl: {
    build: buildNightglowGoldOwl,
    vs: 0.0095,
    span: [67, 50, 38],
  },
  c9_pet_crystalwing_rock_gecko: {
    build: buildCrystalwingRockGecko,
    vs: 0.0065,
    span: [67, 33, 66],
  },
  c9_pet_snowfluff_lop_rabbit: {
    build: buildSnowfluffLopRabbit,
    vs: 0.009,
    span: [23, 35, 48],
  },
  c9_pet_goldcrest_dawn_finch: {
    build: buildGoldcrestDawnFinch,
    vs: 0.006,
    span: [55, 46, 41],
  },
  c9_pet_amberstripe_honey_badger: {
    build: buildAmberstripeHoneyBadger,
    vs: 0.0105,
    span: [26, 35, 60],
  },
  c9_pet_silverspot_brook_otter: {
    build: buildSilverspotBrookOtter,
    vs: 0.01,
    span: [23, 34, 66],
  },
  c9_pet_mapleleaf_tail_squirrel: {
    build: buildMapleleafTailSquirrel,
    vs: 0.007,
    span: [23, 49, 47],
  },
  c9_pet_starspot_float_jelly: {
    build: buildStarspotFloatJelly,
    vs: 0.0075,
    span: [29, 38, 30],
  },
  c9_pet_blacknose_truffle_hound: {
    build: buildBlacknoseTruffleHound,
    vs: 0.01,
    span: [25, 39, 53],
  },
  c9_pet_celadon_hermit_crab: {
    build: buildCeladonHermitCrab,
    vs: 0.007,
    span: [41, 39, 49],
  },
  c9_pet_hearth_tabby_cat: {
    build: buildHearthTabbyCat,
    vs: 0.0095,
    span: [19, 47, 51],
  },
  c9_pet_jadeplume_chickadee: {
    build: buildJadeplumeChickadee,
    vs: 0.0055,
    span: [57, 38, 39],
  },
});

export const PART2_RARE_CRITTER_IDS = Object.freeze(Object.keys(PART2_RARE_CRITTER_V3_CONFIGS));

export function upgradeC9RareCompanionPart2Entry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const cfg = PART2_RARE_CRITTER_V3_CONFIGS[entry.id];
  if (!cfg) return entry;

  const motionCfg = W06_C9_PART2_MOTION_SPECS[entry.id];
  let buildFn = cfg.build;
  let span = cfg.span;
  let overrides = {};
  if (motionCfg) {
    const normalizedProfile = motionDNA(motionCfg.motionProfile, motionCfg.rigType);
    const fullActions = Object.freeze([...W06_C9_P2_BASE_CLIPS, ...motionCfg.availableActions]);
    buildFn = (id, ctx = {}) =>
      cfg.build(id, {
        motionProfile: normalizedProfile,
        availableActions: motionCfg.availableActions,
        ...ctx,
      });
    overrides = { motionProfile: normalizedProfile, availableActions: fullActions };
  }

  const upgraded = upgrade(entry, buildFn, cfg.vs, span, overrides);
  const b = upgraded.bounds;

  const sockets = Object.freeze(
    entry.creatureMeta.sockets.map((s) => {
      if (s.socketId === 'head_pat') {
        return Object.freeze({
          ...s,
          position: Object.freeze({ x: 0, y: round4(b.max.y * 0.82), z: round4(b.max.z * 0.62) }),
        });
      }
      if (s.socketId === 'collar_tag') {
        return Object.freeze({
          ...s,
          position: Object.freeze({ x: 0, y: round4(b.max.y * 0.54), z: round4(b.max.z * 0.44) }),
        });
      }
      if (s.socketId === 'treat_mouth') {
        return Object.freeze({
          ...s,
          position: Object.freeze({ x: 0, y: round4(b.max.y * 0.62), z: round4(b.max.z * 0.86) }),
        });
      }
      return s;
    })
  );

  return Object.freeze({
    ...upgraded,
    interactionSockets: sockets,
    creatureMeta: Object.freeze({
      ...upgraded.creatureMeta,
      sockets,
    }),
  });
}
