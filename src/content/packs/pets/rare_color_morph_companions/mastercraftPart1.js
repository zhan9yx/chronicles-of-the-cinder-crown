/**
 * @file src/content/packs/pets/rare_color_morph_companions/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 08 (Carbon-09):
 * Part 1 / 2 articulated V3 rework for `pack_c9_rare_color_morph_companions`
 * (14 rare color-morph & hidden-encounter riding mounts):
 *  1. `c9_pet_whiteear_snow_stag` (白耳雪灵鹿 — `quadruped`, `0.020m`)
 *  2. `c9_pet_silvermane_plate_steed` (银鬃重甲驹 — `quadruped`, `0.021m`)
 *  3. `c9_pet_redplume_swift_strider` (赤羽疾走禽 — `avian`, `0.020m`)
 *  4. `c9_pet_blackhorn_plate_rhino` (黑角重甲犀 — `quadruped`, `0.023m`)
 *  5. `c9_pet_starspot_highland_yak` (星斑高地牛 — `quadruped`, `0.022m`)
 *  6. `c9_pet_frostblue_mane_wolf` (霜蓝披毛狼 — `quadruped`, `0.019m`)
 *  7. `c9_pet_copperplate_gear_steed` (铜甲机巧驹 — `quadruped`, `0.020m`)
 *  8. `c9_pet_coral_bay_camel` (珊瑚海湾驼 — `quadruped`, `0.022m`)
 *  9. `c9_pet_jadesaddle_grove_elk` (翠鞍林间麋 — `quadruped`, `0.022m`)
 * 10. `c9_pet_goldstripe_dune_camel` (金纹沙海驼 — `quadruped`, `0.023m`)
 * 11. `c9_pet_greysail_twinsaddle_mule` (灰帆双鞍骡 — `quadruped`, `0.019m`)
 * 12. `c9_pet_gloomcrystal_cavern_lizard` (幽晶地底蜥 — `quadruped`, `0.020m`)
 * 13. `c9_pet_amber_glider_beast` (琥珀滑翔兽 — `winged_drake`, `0.019m`)
 * 14. `c9_pet_redmane_crag_ram` (赤鬃攀岩羊 — `quadruped`, `0.019m`)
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
    const steps = Math.max(2, Math.ceil(dist * 1.9));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        Math.max(0.85, a[3] + (b[3] - a[3]) * t),
        Math.max(0.85, a[4] + (b[4] - a[4]) * t),
        Math.max(0.85, a[5] + (b[5] - a[5]) * t),
        color,
        mat
      );
    }
  }
}

function stampVane(g, p0, p1, p2, fillCol, tipCol, rad = 1.05, mat = 1) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(6, Math.ceil(Math.max(d01, d02, d12) * 1.75));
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
        vane(p0, p1, p2, fillC, tipC, rad = 1.05, m = 1) {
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

/**
 * Shared riding saddle, blanket pad, pommel/cantle, girth strap & hanging stirrups on `torso`.
 */
function sculptMountSaddle(wg, cfg) {
  const {
    yTop,
    zCenter,
    rx,
    lenZ = 9,
    padMat,
    leatherMat,
    trimMat,
    metalMat,
    stirrupDrop = 13,
  } = cfg;
  // Blanket pad & trim skirt draped over dorsal ribs
  wg.ellipsoid(0, yTop - 1, zCenter, rx + 1.4, 3.2, lenZ + 1.5, padMat);
  wg.box(-Math.round(rx + 1), yTop - 5, zCenter - lenZ, Math.round(rx + 1), yTop - 4, zCenter + lenZ, trimMat);
  // Leather seat, raised cantle (-Z) & pommelhorn (+Z)
  wg.ellipsoid(0, yTop + 1, zCenter, rx - 0.8, 2.2, lenZ - 1.5, leatherMat);
  wg.box(-Math.round(rx * 0.65), yTop + 1, zCenter - lenZ + 1, Math.round(rx * 0.65), yTop + 5, zCenter - lenZ + 3, leatherMat);
  wg.box(-Math.round(rx * 0.48), yTop + 1, zCenter + lenZ - 3, Math.round(rx * 0.48), yTop + 5, zCenter + lenZ - 1, leatherMat);
  wg.box(-2, yTop + 4, zCenter + lenZ - 2, 2, yTop + 6, zCenter + lenZ, metalMat);
  // Girth cinch belt + bilateral stirrup leathers & metal stirrup irons
  for (const s of [-1, 1]) {
    const sx = Math.round(s * (rx + 1.4));
    wg.line(
      [
        [sx, yTop, zCenter],
        [sx, yTop - stirrupDrop, zCenter],
      ],
      leatherMat,
      1
    );
    wg.box(sx - 1, yTop - stirrupDrop - 2, zCenter - 2, sx + 1, yTop - stirrupDrop, zCenter + 2, metalMat);
  }
}

const TACK = Object.freeze({
  darkLeather: paint('fur', 0x4a2916),
  warmLeather: paint('fur', 0x7a4624),
  birchLeather: paint('silk', 0xd8cdb8),
  royalBlueVelvet: paint('silk', 0x1d3b7a),
  emeraldVelvet: paint('silk', 0x19694c),
  crimsonCarpet: paint('silk', 0x99242b),
  tealBrocade: paint('silk', 0x187c85),
  greySailcloth: paint('silk', 0x9ea8b5),
  slatePad: paint('silk', 0x3b4454),
  brightGold: paint('metal', 0xebc046),
  agedBrass: paint('metal', 0xa87c34),
  veinSilver: paint('metal', 0xd6e0eb),
  darkIron: paint('metal', 0x262a33),
  burnishedCopper: paint('metal', 0xc2632b),
  verdigrisCopper: paint('metal', 0x358f7d),
  oakFrame: paint('timber', 0x6e4a2e),
});

/* ============================================================================
 * 1. `c9_pet_whiteear_snow_stag` (白耳雪灵鹿 — `quadruped`, `0.020m`, 20 nodes)
 * Boreal frost-cyan to snow-white winter coat, pure snow-white ears edged in
 * ice-blue, translucent branching frost-crystal antlers, deep blue-silver saddle & bell.
 * ========================================================================== */

function buildWhiteearSnowStag(id, ctx) {
  const frostCyan = paint('fur', 0x89cff0);
  const iceSilver = paint('fur', 0xd6eaf8);
  const pureSnow = paint('fur', 0xf7fbff);
  const antlerIce = paint('glaze', 0xaee8ff);
  const hoofSlate = paint('scale', 0x222d3d);

  const stagCoat = (x, y, z) => {
    if (y < 36 || (Math.abs(x) < 4 && z > 16)) return pureSnow(x, y, z);
    if (y > 50) return frostCyan(x, y, z);
    return (x + z) % 5 < 2 ? pureSnow(x, y, z) : iceSilver(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.02, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 46, -16], [-15, 15, 33, 59, -31, 1], (wg) => {
    wg.ellipsoid(0, 46, -16, 10.2, 10.6, 12.5, stagCoat);
    wg.ellipsoid(0, 46, -3, 8.2, 8.5, 3.8, stagCoat);
  });

  wBone('torso', 'pelvis', [0, 46, -3], [-16, 16, 32, 62, -7, 24], (wg) => {
    wg.ellipsoid(0, 47, 8, 11.0, 11.5, 14.5, stagCoat);
    sculptMountSaddle(wg, {
      yTop: 58,
      zCenter: 5,
      rx: 10.2,
      lenZ: 9,
      padMat: TACK.royalBlueVelvet,
      leatherMat: TACK.birchLeather,
      trimMat: TACK.veinSilver,
      metalMat: TACK.brightGold,
      stirrupDrop: 14,
    });
    // Breast strap & hanging bronze snow-bell at chest front
    wg.line([[-10, 52, 12], [0, 46, 22], [10, 52, 12]], TACK.warmLeather, 1.5);
    wg.ellipsoid(0, 43, 22.5, 2.4, 2.6, 2.4, TACK.brightGold);
  });

  wBone('neck_0', 'torso', [0, 52, 18], [-11, 11, 44, 70, 13, 29], (wg) => {
    wg.sweep([[0, 51, 18, 7.2, 7.8, 6.2], [0, 63, 24, 5.8, 6.2, 5.5]], stagCoat);
    // Fluffy snow-white winter throat mane
    wg.ellipsoid(0, 54, 24, 5.4, 7.5, 4.5, pureSnow);
  });

  wBone('neck_1', 'neck_0', [0, 63, 24], [-9, 9, 59, 79, 19, 33], (wg) => {
    wg.sweep([[0, 63, 24, 5.4, 5.6, 5.2], [0, 74, 27, 4.6, 4.8, 4.8]], stagCoat);
  });

  // Stag head crowned with grand multi-forked frost-crystal antlers (reaching y = 112!)
  wBone('head', 'neck_1', [0, 74, 27], [-25, 25, 68, 114, 6, 46], (wg) => {
    wg.ellipsoid(0, 76, 30, 6.2, 6.0, 7.4, iceSilver);
    wg.sweep([[0, 74.5, 34, 4.4, 4.0, 4.2], [0, 73.5, 41, 2.8, 2.5, 2.8]], pureSnow);
    wg.ellipsoid(0, 74, 43, 2.0, 1.7, 1.8, hoofSlate);
    // Birch-leather bridle headstall
    wg.box(-6, 74, 32, 6, 78, 34, TACK.warmLeather);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 77, 32, 1.7, 2.0, 2.2, 0x0b6fa4);
      wg.set(s * 5, 78, 33, 0xffffff);
      // Sweeping translucent frost-crystal royal stag antlers
      wg.line(
        [
          [s * 3, 80, 28],
          [s * 10, 88, 22],
          [s * 17, 98, 15],
          [s * 20, 108, 11],
        ],
        antlerIce,
        2
      );
      wg.line([[s * 7, 84, 25], [s * 11, 91, 33]], 0xbff2ff, 1.5, 'emissive_ice');
      wg.line([[s * 13, 93, 19], [s * 18, 103, 23]], 0xbff2ff, 1.5, 'emissive_ice');
      wg.line([[s * 18, 102, 13], [s * 14, 112, 16]], 0xe6fbff, 1.3, 'emissive_ice');
    }
  });

  wBone('jaw', 'head', [0, 71, 31], [-6, 6, 68, 75, 28, 43], (wg) => {
    wg.sweep([[0, 71.5, 32, 3.0, 2.0, 3.2], [0, 71.5, 39, 2.0, 1.6, 2.8]], pureSnow);
  });

  // Iconic pure snow-white ears edged in frost-cyan (`ear_L/R`) & slender legs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 78, 27], [-18, 18, 74, 89, 20, 31], (wg) => {
      wg.sweep([[s * 5, 78, 27, 2.0, 2.2, 2.0], [s * 14, 86, 23, 1.8, 2.8, 1.5]], pureSnow);
      wg.line([[s * 6, 79, 28], [s * 14, 87, 23]], frostCyan, 1);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 16 : -17;
      const bend = front ? -3 : 4;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 7, 39, lz], [-14, 14, 19, 44, lz - 8, lz + 8], (wg) => {
        wg.sweep([[s * 7, 39, lz, 3.8, 5.5, 4.2], [s * 7, 22, lz + bend, 2.4, 2.5, 2.5]], iceSilver);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 7, 22, lz + bend], [-13, 13, 0, 25, lz - 6, lz + 8], (wg) => {
        wg.sweep([[s * 7, 22, lz + bend, 2.2, 2.2, 2.2], [s * 7, 3, lz, 1.9, 2.0, 2.1]], pureSnow);
        wg.box(s * 7 - 2, 0, lz - 2, s * 7 + 2, 3, lz + 3, hoofSlate);
      });
    }
  }

  wBone('tail_0', 'pelvis', [0, 48, -27], [-6, 6, 43, 53, -33, -24], (wg) => {
    wg.sweep([[0, 48, -27, 2.8, 2.8, 2.6], [0, 46, -31, 2.6, 2.6, 2.4]], pureSnow);
  });
  wBone('tail_1', 'tail_0', [0, 46, -31], [-5, 5, 40, 49, -36, -28], (wg) => {
    wg.sweep([[0, 46, -31, 2.4, 2.4, 2.2], [0, 43, -34, 2.2, 2.2, 2.2]], frostCyan);
  });
  wBone('tail_2', 'tail_1', [0, 43, -34], [-5, 5, 36, 46, -39, -31], (wg) => {
    wg.ellipsoid(0, 40, -35, 2.0, 2.8, 2.0, pureSnow);
  });

  return complete();
}

/* ============================================================================
 * 2. `c9_pet_silvermane_plate_steed` (银鬃重甲驹 — `quadruped`, `0.021m`, 20 nodes)
 * Dapple-slate destrier warhorse, cascading silver-white mane & plumed tail,
 * sapphire-inlaid steel chanfron helm, gold-trimmed veinsilver half-plate barding
 * on chest & croup, and royal blue velvet cavalry saddle.
 * ========================================================================== */

function buildSilvermanePlateSteed(id, ctx) {
  const slateCoat = paint('fur', 0x5c697a);
  const dappleSilver = paint('fur', 0xbcc8d6);
  const maneSnow = paint('silk', 0xf4f7fb);
  const hoofIron = paint('metal', 0x1d222b);
  const sapphireGem = paint('glaze', 0x2678e6);

  const destrierCoat = (x, y, z) =>
    ((Math.floor(x / 3) * 5 + Math.floor(z / 3) * 7) % 6 === 0 ? dappleSilver : slateCoat)(x, y, z);

  const { wBone, complete } = createWorldRig(id, 0.021, 'quadruped', ctx);

  // Muscular destrier croup draped in gold-trimmed royal blue & veinsilver crupper barding (`pelvis`)
  wBone('pelvis', 'root', [0, 45, -17], [-17, 17, 30, 59, -33, 1], (wg) => {
    wg.ellipsoid(0, 45, -17, 11.8, 11.2, 13.5, destrierCoat);
    // Fluted silver & royal-blue croup armor tassets
    for (const s of [-1, 1]) {
      wg.vane(
        [s * 9, 53, -10],
        [s * 13, 36, -12],
        [s * 12, 37, -25],
        TACK.royalBlueVelvet,
        TACK.brightGold,
        1.3
      );
      wg.vane(
        [s * 8, 55, -12],
        [s * 12, 43, -14],
        [s * 11, 44, -24],
        TACK.veinSilver,
        TACK.brightGold,
        1.1
      );
    }
    wg.ellipsoid(0, 45, -3, 9.8, 9.5, 4.0, destrierCoat);
  });

  // Broad warhorse barrel chest with embossed veinsilver peytral breastplate & high velvet saddle (`torso`)
  wBone('torso', 'pelvis', [0, 45, -3], [-18, 18, 30, 63, -7, 26], (wg) => {
    wg.ellipsoid(0, 46, 9, 12.4, 12.2, 15.2, destrierCoat);
    sculptMountSaddle(wg, {
      yTop: 58,
      zCenter: 5,
      rx: 11.4,
      lenZ: 9,
      padMat: TACK.royalBlueVelvet,
      leatherMat: TACK.darkLeather,
      trimMat: TACK.brightGold,
      metalMat: TACK.veinSilver,
      stirrupDrop: 15,
    });
    // Fluted veinsilver peytral chest armor with gold boss & sapphire centerpiece
    wg.sweep(
      [
        [-12, 47, 14, 2.4, 5.2, 3.5],
        [0, 44, 24, 6.8, 5.8, 2.6],
        [12, 47, 14, 2.4, 5.2, 3.5],
      ],
      TACK.veinSilver
    );
    wg.box(-12, 41, 14, 12, 43, 24, TACK.brightGold);
    wg.ellipsoid(0, 45, 25.5, 2.4, 2.8, 1.8, sapphireGem);
  });

  // Arched stallion neck with cascading silver-white waterfall mane & crinet neck plates (`neck_0 -> neck_1`)
  wBone('neck_0', 'torso', [0, 52, 19], [-12, 12, 44, 71, 14, 30], (wg) => {
    wg.sweep([[0, 52, 19, 8.2, 8.8, 6.5], [0, 64, 25, 6.8, 7.2, 5.8]], destrierCoat);
    wg.sweep([[0, 60, 17, 2.6, 3.5, 4.2], [0, 69, 22, 2.4, 3.5, 4.0]], TACK.veinSilver);
    wg.vane([-2, 68, 21], [-9, 51, 20], [-3, 50, 15], maneSnow, dappleSilver, 1.2);
    wg.vane([2, 68, 21], [9, 51, 20], [3, 50, 15], maneSnow, dappleSilver, 1.2);
  });

  wBone('neck_1', 'neck_0', [0, 64, 25], [-10, 10, 60, 79, 19, 34], (wg) => {
    wg.sweep([[0, 64, 25, 6.5, 6.8, 5.5], [0, 73, 29, 5.6, 5.8, 5.2]], destrierCoat);
    wg.vane([0, 75, 26], [-7, 62, 25], [7, 62, 25], maneSnow, maneSnow, 1.2);
  });

  // Warhorse head wearing fluted veinsilver chanfron face-plate with gold ridge & sapphire jewel (`head`)
  wBone('head', 'neck_1', [0, 73, 29], [-11, 11, 64, 86, 23, 49], (wg) => {
    wg.ellipsoid(0, 74, 32, 6.4, 6.4, 7.2, destrierCoat);
    wg.sweep([[0, 71, 36, 4.8, 4.5, 4.8], [0, 68, 44, 3.4, 3.2, 3.2]], dappleSilver);
    // Steel & gold chanfron brow-armor along dorsal bridge of nose
    wg.sweep([[0, 78, 31, 4.4, 2.0, 4.2], [0, 72, 42, 2.6, 1.6, 3.8]], TACK.veinSilver);
    wg.line([[0, 79, 31], [0, 73, 42]], TACK.brightGold, 1);
    wg.ellipsoid(0, 77, 35, 1.6, 1.6, 1.6, sapphireGem);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.4, 75, 34, 1.5, 1.8, 2.0, 0x3b2314);
      wg.set(s * 5, 76, 35, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 67, 34], [-6, 6, 63, 71, 31, 46], (wg) => {
    wg.sweep([[0, 67.5, 35, 3.4, 2.2, 3.6], [0, 66, 43, 2.6, 1.8, 3.0]], slateCoat);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4, 79, 30], [-10, 10, 76, 89, 25, 34], (wg) => {
      wg.sweep([[s * 4, 79, 30, 1.8, 2.0, 1.8], [s * 5.5, 86, 29, 1.2, 2.2, 1.3]], slateCoat);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 16 : -19;
      const bend = front ? -2 : 4;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 8, 38, lz], [-15, 15, 18, 43, lz - 8, lz + 8], (wg) => {
        wg.sweep([[s * 8, 38, lz, 4.4, 5.8, 4.6], [s * 8, 21, lz + bend, 2.8, 2.8, 2.8]], destrierCoat);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 8, 21, lz + bend], [-14, 14, 0, 24, lz - 6, lz + 8], (wg) => {
        wg.sweep([[s * 8, 21, lz + bend, 2.5, 2.5, 2.5], [s * 8, 4, lz, 2.4, 2.2, 2.5]], dappleSilver);
        wg.box(s * 8 - 3, 0, lz - 2, s * 8 + 3, 4, lz + 4, hoofIron);
      });
    }
  }

  // Flowing plumed silver-white warhorse tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 47, -29], [-6, 6, 38, 51, -37, -26], (wg) => {
    wg.sweep([[0, 47, -29, 3.2, 3.2, 3.0], [0, 42, -34, 4.0, 4.2, 3.6]], maneSnow);
  });
  wBone('tail_1', 'tail_0', [0, 42, -34], [-7, 7, 26, 45, -43, -31], (wg) => {
    wg.sweep([[0, 42, -34, 4.0, 4.2, 3.6], [0, 30, -39, 4.4, 4.8, 4.0]], maneSnow);
  });
  wBone('tail_2', 'tail_1', [0, 30, -39], [-6, 6, 16, 33, -46, -35], (wg) => {
    wg.sweep([[0, 30, -39, 4.0, 4.2, 3.6], [0, 19, -42, 2.4, 2.8, 2.8]], dappleSilver);
  });

  return complete();
}

/* ============================================================================
 * 3. `c9_pet_redplume_swift_strider` (赤羽疾走禽 — `avian`, `0.020m`, 21 nodes, 4-fold wings [4,4] + D)
 * Towering mesa sprinting mount bird: powerful golden-scaled runner legs & 3-toed
 * grounded talons (footGap = 0), vermilion-to-amber-gold 4-fold articulated wings,
 * sculpted hooked beak cavity with tongue & closed pharyngeal back-wall, and ranger saddle!
 * ========================================================================== */

function buildRedplumeSwiftStrider(id, ctx) {
  const crimsonPlume = paint('feather', 0xc92222);
  const flameOrange = paint('feather', 0xe8641c);
  const goldTip = paint('feather', 0xf5be36);
  const creamDown = paint('feather', 0xf7ecd0);
  const scaleGold = paint('scale', 0xd68522);
  const talonDark = paint('scale', 0x262326);
  const pharynxWall = paint('plaster', 0x541620);
  const palateCrimson = paint('glaze', 0xb83848);
  const tongueRose = paint('glaze', 0xe05264);

  const striderBody = (x, y, z) => {
    if (y < 38) return creamDown(x, y, z);
    if (y > 51) return crimsonPlume(x, y, z);
    return (y + z) % 4 === 0 ? goldTip(x, y, z) : flameOrange(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.02, 'avian', ctx, {
    solve(n, t, clip) {
      if ((clip === 'walk' || clip === 'run') && n.name.startsWith('neck')) {
        n.rotation.x += 0.14 * Math.sin(t * (clip === 'run' ? 12 : 7));
      }
    },
  });

  wBone('pelvis', 'root', [0, 44, -8], [-15, 15, 33, 56, -21, 5], (wg) => {
    wg.ellipsoid(0, 44, -8, 10.5, 9.2, 10.8, striderBody);
    wg.ellipsoid(0, 45, 1, 8.0, 7.5, 3.5, striderBody);
    pruneBone6Connected(wg.raw);
  });

  wBone('torso', 'pelvis', [0, 45, 0], [-16, 16, 33, 60, -6, 20], (wg) => {
    wg.ellipsoid(0, 45, 7, 11.4, 10.0, 11.8, striderBody);
    sculptMountSaddle(wg, {
      yTop: 54,
      zCenter: 3,
      rx: 10.4,
      lenZ: 8,
      padMat: TACK.emeraldVelvet,
      leatherMat: TACK.warmLeather,
      trimMat: TACK.brightGold,
      metalMat: TACK.agedBrass,
      stirrupDrop: 14,
    });
    wg.box(-5, 55, -7, 5, 59, -3, TACK.emeraldVelvet);
    pruneBone6Connected(wg.raw);
  });

  wBone('neck_0', 'torso', [0, 51, 15], [-9, 9, 46, 70, 10, 24], (wg) => {
    wg.sweep([[0, 50, 15, 6.2, 6.2, 6.0], [0, 65, 19, 4.8, 4.8, 4.8]], flameOrange);
    wg.ellipsoid(0, 58, 17, 5.8, 1.8, 5.8, TACK.warmLeather);
    pruneBone6Connected(wg.raw);
  });
  wBone('neck_1', 'neck_0', [0, 65, 19], [-8, 8, 61, 82, 14, 27], (wg) => {
    wg.sweep([[0, 65, 19, 4.6, 4.6, 4.6], [0, 77, 22, 4.2, 4.2, 4.4]], crimsonPlume);
    pruneBone6Connected(wg.raw);
  });

  // Runner avian head with 3 tall crown plumes, closed pharyngeal back-wall & sculpted upper beak palatal vault!
  wBone('head', 'neck_1', [0, 77, 22], [-10, 10, 72, 98, 10, 38], (wg) => {
    wg.ellipsoid(0, 79, 24, 5.4, 5.2, 6.2, crimsonPlume);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4.6, 80, 26, 1.5, 1.8, 1.8, 0x157a4c);
      wg.set(s * 4, 81, 27, 0xffffff);
    }
    // Closed dark pharyngeal back-wall at z = 26..28 (zero void when jaw opens!)
    wg.box(-3, 75, 26, 3, 79, 28, pharynxWall);
    // Sculpted upper hooked golden beak + crimson grooved palatal vault & tomial cutting rims
    wg.box(-3, 78, 29, 3, 80, 34, goldTip);
    wg.box(-2, 77, 29, 2, 77, 33, palateCrimson);
    for (const s of [-1, 1]) {
      wg.box(s * 3, 76, 29, s * 3, 78, 33, goldTip);
    }
    wg.sweep([[0, 78, 33, 2.2, 2.0, 2.0], [0, 75.2, 36.5, 1.1, 1.5, 1.5]], goldTip);
    for (const [cxOff, topY, backZ] of [
      [0, 96, 13],
      [-3, 93, 15],
      [3, 93, 15],
    ]) {
      wg.line(
        [
          [cxOff * 0.5, 83, 22],
          [cxOff, 90, 18],
          [cxOff * 1.2, topY, backZ],
        ],
        (x, y, z) => (y >= 90 ? goldTip(x, y, z) : crimsonPlume(x, y, z)),
        1.6
      );
    }
    pruneBone6Connected(wg.raw);
  });

  // Articulated lower mandible with pharyngeal hinge overlap & sculpted fleshy strider tongue!
  wBone('jaw', 'head', [0, 75, 27], [-5, 5, 72, 79, 25, 36], (wg) => {
    wg.box(-2, 74, 26, 2, 76, 28, pharynxWall);
    wg.sweep([[0, 74.6, 28, 2.4, 1.4, 2.4], [0, 74.2, 34, 1.2, 1.1, 1.8]], scaleGold);
    wg.box(-1, 75, 28, 1, 76, 33, tongueRose);
    pruneBone6Connected(wg.raw);
  });

  // Four-fold crimson-flame-gold pinion wings (wing_L/R_shoulder -> inner -> wrist -> tip -> wings = [4, 4])
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const spanX = (a, b) => [Math.min(s * a, s * b) - 4, Math.max(s * a, s * b) + 4];

    wBone(`wing_${side}_shoulder`, 'torso', [s * 10, 48, 9], [...spanX(9, 16), 40, 55, -1, 15], (wg) => {
      wg.ellipsoid(s * 10, 48, 9, 2.8, 2.8, 3.0, crimsonPlume);
      wg.sweep([[s * 10, 48, 9, 2.4, 2.4, 2.6], [s * 15, 47, 6, 2.2, 2.2, 2.4]], crimsonPlume);
      for (let i = 0; i <= 6; i += 1) {
        const u = s * (10 + i);
        const fz = 9 - Math.round(i * 0.5);
        wg.box(u, 44, fz - 7, u, 48, fz, i % 3 === 0 ? flameOrange : crimsonPlume);
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 15, 47, 6], [...spanX(14, 21), 39, 54, -7, 11], (wg) => {
      wg.ellipsoid(s * 15, 47, 6, 2.5, 2.5, 2.7, crimsonPlume);
      wg.sweep([[s * 15, 47, 6, 2.2, 2.1, 2.3], [s * 20, 46, 2, 2.0, 2.0, 2.1]], flameOrange);
      for (let i = -1; i <= 6; i += 1) {
        const k = Math.max(0, i);
        const u = s * (15 + i);
        const fz = 6 - Math.round(k * 0.7);
        wg.box(u, 43, fz - 9, u, 47, fz, (x, y, z) => (fz - z > 6 ? goldTip(x, y, z) : flameOrange(x, y, z)));
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 20, 46, 2], [...spanX(19, 26), 38, 54, -14, 8], (wg) => {
      wg.ellipsoid(s * 20, 46, 2, 2.2, 2.2, 2.4, flameOrange);
      wg.sweep([[s * 20, 46, 2, 1.9, 1.8, 2.0], [s * 25, 45, -3, 1.6, 1.6, 1.8]], goldTip);
      wg.sweep([[s * 21, 47, 3, 1.3, 1.2, 1.3], [s * 23, 49, 6, 1.0, 1.0, 1.1]], creamDown);
      for (let i = -1; i <= 6; i += 1) {
        const k = Math.max(0, i);
        const u = s * (20 + i);
        const fz = 2 - Math.round(k * 0.9);
        wg.box(u, 42, fz - 9, u, 46, fz, k % 2 === 0 ? goldTip : flameOrange);
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 25, 45, -3], [...spanX(24, 30), 37, 51, -21, 1], (wg) => {
      wg.ellipsoid(s * 25, 45, -3, 1.9, 1.8, 2.0, goldTip);
      wg.sweep([[s * 25, 45, -3, 1.6, 1.5, 1.7], [s * 29, 43, -10, 1.1, 1.1, 1.2]], goldTip);
      for (let i = -1; i <= 4; i += 1) {
        const k = Math.max(0, i);
        const u = s * (25 + i);
        const fz = -3 - Math.round(k * 1.6);
        const chord = Math.max(4, 8 - k);
        wg.box(u, 41, fz - chord, u, 45, fz, goldTip);
      }
      pruneBone6Connected(wg.raw);
    });

    wBone(`leg_${side}_upper`, 'pelvis', [s * 7, 38, -4], [-14, 14, 19, 43, -13, 4], (wg) => {
      wg.sweep([[s * 7, 38, -4, 4.2, 5.6, 4.8], [s * 7, 21, -9, 2.6, 2.8, 2.8]], crimsonPlume);
      pruneBone6Connected(wg.raw);
    });
    wBone(`leg_${side}_lower`, `leg_${side}_upper`, [s * 7, 21, -9], [-14, 14, 0, 25, -13, 10], (wg) => {
      wg.ellipsoid(s * 7, 21, -9, 2.5, 2.5, 2.5, scaleGold);
      wg.sweep([[s * 7, 21, -9, 2.3, 2.3, 2.3], [s * 7, 3, -1, 2.2, 2.0, 2.4]], scaleGold);
      for (const tx of [-3, 0, 3]) {
        wg.line([[s * 7, 2.2, -1], [s * 7 + tx, 1, 7]], scaleGold, 1.4);
        wg.box(s * 7 + tx - 1, 0, 6, s * 7 + tx + 1, 2, 8, talonDark);
      }
      wg.line([[s * 7, 2.2, -1], [s * 7, 1, -6]], talonDark, 1.2);
      pruneBone6Connected(wg.raw);
    });
  }

  wBone('tail_0', 'pelvis', [0, 47, -17], [-11, 11, 42, 56, -31, -14], (wg) => {
    wg.ellipsoid(0, 47, -17, 3.6, 3.0, 3.0, crimsonPlume);
    wg.vane([0, 47, -17], [-8, 52, -28], [8, 52, -28], crimsonPlume, flameOrange, 1.4);
    pruneBone6Connected(wg.raw);
  });
  wBone('tail_1', 'tail_0', [0, 52, -28], [-14, 14, 47, 62, -42, -25], (wg) => {
    wg.ellipsoid(0, 52, -28, 3.0, 2.4, 2.5, flameOrange);
    wg.vane([0, 52, -28], [-11, 58, -39], [11, 58, -39], flameOrange, goldTip, 1.3);
    pruneBone6Connected(wg.raw);
  });

  return complete();
}
/* ============================================================================
 * 4. `c9_pet_blackhorn_plate_rhino` (黑角重甲犀 — `quadruped`, `0.023m`, 19 nodes)
 * Massive slate-grey dermal-plated war rhinoceros with ochre skin-fold seams,
 * twin obsidian-black iron-banded nasal horns, riveted black-iron spine saddle,
 * and twin flank iron supply chests!
 * ========================================================================== */

function buildBlackhornPlateRhino(id, ctx) {
  const rhinoSlate = paint('scale', 0x4b5059);
  const rhinoFold = paint('ashlar', 0x2e3238);
  const ochreSeam = paint('fur', 0xa8581b);
  const obsidianHorn = paint('glaze', 0x16181f);

  const rhinoHide = (x, y, z) => {
    if (Math.abs(z - 15) <= 1 || Math.abs(z + 11) <= 1) return ochreSeam(x, y, z);
    return y > 38 ? rhinoFold(x, y, z) : rhinoSlate(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.023, 'quadruped', ctx);

  // Heavy dermal-plated hindquarters (`pelvis`, y = 32, z = -17)
  wBone('pelvis', 'root', [0, 32, -17], [-19, 19, 17, 48, -34, 1], (wg) => {
    wg.ellipsoid(0, 33, -17, 14.5, 13.0, 14.2, rhinoHide);
    wg.ellipsoid(0, 34, -13, 15.6, 12.2, 4.2, rhinoFold); // rear armor fold shield
    wg.ellipsoid(0, 33, -2, 12.5, 11.5, 4.0, rhinoHide);
  });

  // Colossal barrel ribcage, riveted iron war-saddle & twin side supply strongboxes (`torso`)
  wBone('torso', 'pelvis', [0, 33, -2], [-23, 23, 16, 54, -7, 25], (wg) => {
    wg.ellipsoid(0, 34, 9, 15.8, 14.2, 14.8, rhinoHide);
    wg.ellipsoid(0, 36, 16, 16.8, 13.5, 4.5, rhinoFold); // heavy shoulder armor plate
    sculptMountSaddle(wg, {
      yTop: 48,
      zCenter: 4,
      rx: 14.2,
      lenZ: 9,
      padMat: TACK.crimsonCarpet,
      leatherMat: TACK.darkIron,
      trimMat: TACK.burnishedCopper,
      metalMat: TACK.veinSilver,
      stirrupDrop: 14,
    });
    // Twin copper-riveted black-iron supply chests slung on saddle flanks
    for (const s of [-1, 1]) {
      wg.box(s * 15 - 3, 33, -3, s * 15 + 3, 43, 10, TACK.darkIron);
      wg.box(s * 15 - 4, 37, -2, s * 15 + 4, 39, 9, TACK.burnishedCopper);
    }
  });

  // Thick low-slung muscular rhino neck (`neck_0`)
  wBone('neck_0', 'torso', [0, 35, 20], [-15, 15, 22, 49, 15, 31], (wg) => {
    wg.sweep([[0, 35, 20, 12.5, 12.0, 6.2], [0, 33, 27, 10.5, 10.2, 5.8]], rhinoFold);
  });

  // Armored rhino skull with small amber eyes & towering twin obsidian iron-collared horns (`head`)
  wBone('head', 'neck_0', [0, 32, 27], [-14, 14, 20, 62, 22, 57], (wg) => {
    wg.sweep(
      [
        [0, 33, 28, 9.6, 9.2, 6.5],
        [0, 29, 38, 7.2, 6.8, 6.5],
        [0, 27, 47, 5.4, 5.0, 4.8],
      ],
      rhinoSlate
    );
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6.8, 33, 35, 1.5, 1.5, 1.8, 0xe38b22);
      wg.set(s * 7, 33, 36, 0x121010);
    }
    // Secondary rear obsidian horn (z = 38..42, rising to y = 45)
    wg.sweep([[0, 34, 39, 3.2, 2.5, 3.2], [0, 44, 42, 1.2, 1.5, 1.4]], obsidianHorn);
    // Primary colossal curved obsidian nasal horn banded in forged copper & iron (rising to y = 59!)
    wg.ellipsoid(0, 32, 46, 4.5, 2.4, 4.5, TACK.burnishedCopper);
    wg.sweep(
      [
        [0, 32, 46, 4.0, 3.2, 4.2],
        [0, 44, 51, 2.6, 2.6, 2.8],
        [0, 58, 53, 1.1, 1.3, 1.3],
      ],
      obsidianHorn
    );
  });

  wBone('jaw', 'head', [0, 24, 33], [-8, 8, 19, 29, 30, 47], (wg) => {
    wg.sweep([[0, 24.5, 34, 5.2, 2.8, 4.5], [0, 23.5, 44, 3.8, 2.2, 3.6]], rhinoFold);
  });

  // Tubular cupped rhino ears & thick 3-toed pillar legs (`y = 0..24`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 40, 28], [-14, 14, 37, 49, 24, 33], (wg) => {
      wg.sweep([[s * 7, 40, 28, 2.0, 2.2, 2.0], [s * 10, 47, 27, 1.8, 2.6, 1.6]], rhinoFold);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 14 : -18;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 11, 23, lz], [-20, 20, 10, 29, lz - 9, lz + 9], (wg) => {
        wg.sweep([[s * 11, 23, lz, 5.6, 6.2, 5.8], [s * 11, 12, lz, 4.6, 4.4, 4.6]], rhinoSlate);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 11, 12, lz], [-20, 20, 0, 16, lz - 8, lz + 10], (wg) => {
        wg.sweep([[s * 11, 12, lz, 4.4, 4.2, 4.4], [s * 11, 2.5, lz, 4.8, 2.8, 5.0]], rhinoFold);
        for (const tx of [-2.5, 0, 2.5]) {
          wg.box(s * 11 + tx - 1, 0, lz + 3, s * 11 + tx + 1, 3, lz + 6, obsidianHorn);
        }
      });
    }
  }

  wBone('tail_0', 'pelvis', [0, 32, -30], [-5, 5, 25, 35, -36, -27], (wg) => {
    wg.sweep([[0, 32, -30, 2.4, 2.4, 2.2], [0, 27, -33, 2.0, 2.0, 2.0]], rhinoFold);
  });
  wBone('tail_1', 'tail_0', [0, 27, -33], [-4, 4, 19, 30, -38, -30], (wg) => {
    wg.sweep([[0, 27, -33, 1.9, 1.9, 1.9], [0, 21, -35, 1.7, 1.7, 1.8]], rhinoFold);
  });
  wBone('tail_2', 'tail_1', [0, 21, -35], [-5, 5, 13, 24, -39, -32], (wg) => {
    wg.ellipsoid(0, 17, -35.5, 2.2, 3.2, 2.2, obsidianHorn);
  });

  return complete();
}

/* ============================================================================
 * 5. `c9_pet_starspot_highland_yak` (星斑高地牛 — `quadruped`, `0.022m`, 19 nodes)
 * Deep night-indigo & dark umber long-haired alpine yak speckled with silver-white
 * star spots along hanging flank shag curtains, wide sweeping ivory horns hung with
 * brass wind-bells, and painted highland carpet timber saddle.
 * ========================================================================== */

function buildStarspotHighlandYak(id, ctx) {
  const nightShag = paint('fur', 0x22253a);
  const umberShag = paint('fur', 0x3f2a1d);
  const starSilver = paint('fur', 0xf0f4ff);
  const ivoryHorn = paint('endgrain', 0xf2ebd9);

  const yakCoat = (x, y, z) => {
    const star = ((Math.floor(x * 0.6) * 13 + Math.floor(y * 0.5) * 7 + Math.floor(z * 0.6) * 17) & 15) === 0;
    if (star && y <= 36) return starSilver(x, y, z);
    return y > 36 ? umberShag(x, y, z) : nightShag(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.022, 'quadruped', ctx);

  // Shaggy star-dappled hindquarters (`pelvis`, y = 31, z = -15)
  wBone('pelvis', 'root', [0, 31, -15], [-19, 19, 13, 47, -31, 1], (wg) => {
    wg.ellipsoid(0, 32, -15, 13.8, 12.5, 13.5, yakCoat);
    // Hanging star-spotted flank shag skirt down to y = 15
    for (const s of [-1, 1]) {
      wg.box(s * 13 - 2, 15, -24, s * 13 + 2, 28, -5, yakCoat);
    }
    wg.ellipsoid(0, 32, -2, 11.5, 10.5, 3.8, yakCoat);
  });

  // High-humped yak torso, hanging star-spotted belly skirt & painted timber carpet saddle (`torso`)
  wBone('torso', 'pelvis', [0, 32, -2], [-21, 21, 13, 56, -6, 24], (wg) => {
    wg.ellipsoid(0, 33, 8, 14.8, 13.5, 14.5, yakCoat);
    wg.ellipsoid(0, 45, 14, 10.2, 7.5, 8.5, umberShag); // towering yak shoulder hump
    for (const s of [-1, 1]) {
      wg.box(s * 14 - 2, 14, -4, s * 14 + 2, 28, 17, yakCoat);
    }
    sculptMountSaddle(wg, {
      yTop: 46,
      zCenter: 3,
      rx: 13.4,
      lenZ: 8,
      padMat: TACK.crimsonCarpet,
      leatherMat: TACK.oakFrame,
      trimMat: TACK.tealBrocade,
      metalMat: TACK.brightGold,
      stirrupDrop: 14,
    });
    // Hanging copper tea-kettle on right saddle rail
    wg.ellipsoid(16, 39, 1, 2.8, 3.2, 2.8, TACK.burnishedCopper);
  });

  wBone('neck_0', 'torso', [0, 36, 19], [-14, 14, 21, 49, 14, 30], (wg) => {
    wg.sweep([[0, 36, 19, 11.0, 11.5, 6.0], [0, 35, 26, 9.0, 9.5, 5.5]], yakCoat);
    wg.ellipsoid(0, 23, 24, 3.0, 3.2, 3.0, TACK.brightGold); // large chest yak bell
  });

  // Shaggy brow yak head & wide sweeping ivory horns hung with brass wind-chimes (`head`)
  wBone('head', 'neck_0', [0, 35, 26], [-27, 27, 24, 52, 21, 45], (wg) => {
    wg.ellipsoid(0, 36, 30, 8.2, 7.8, 7.2, nightShag);
    wg.sweep([[0, 33, 35, 5.8, 5.0, 4.8], [0, 31, 41, 4.8, 4.0, 3.5]], paint('plaster', 0x8f8884));
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6.5, 37, 33, 1.5, 1.6, 1.8, 0x161822);
      wg.set(s * 6, 38, 34, 0xffffff);
      // Wide outward-and-upward sweeping ivory yak horns (reaching x = ±24, y = 50!)
      wg.line(
        [
          [s * 5, 40, 29],
          [s * 16, 41, 31],
          [s * 23, 46, 34],
          [s * 21, 50, 36],
        ],
        ivoryHorn,
        2.1
      );
      // Hanging brass horn-bell tassel under mid-horn
      wg.box(s * 16 - 1, 36, 30, s * 16 + 1, 40, 32, TACK.brightGold);
    }
  });

  wBone('jaw', 'head', [0, 28, 32], [-7, 7, 24, 32, 29, 43], (wg) => {
    wg.sweep([[0, 28.5, 32, 4.4, 2.4, 4.0], [0, 28, 39, 3.6, 2.0, 3.2]], nightShag);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 7, 37, 28], [-15, 15, 32, 41, 24, 33], (wg) => {
      wg.sweep([[s * 7, 37, 28, 1.8, 1.8, 1.8], [s * 12, 35, 27, 1.6, 2.0, 1.8]], nightShag);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 13 : -16;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 9, 22, lz], [-17, 17, 10, 27, lz - 8, lz + 8], (wg) => {
        wg.sweep([[s * 9, 22, lz, 4.8, 5.6, 5.0], [s * 9, 12, lz, 3.6, 3.6, 3.6]], yakCoat);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 9, 12, lz], [-16, 16, 0, 16, lz - 6, lz + 8], (wg) => {
        wg.sweep([[s * 9, 12, lz, 3.2, 3.2, 3.2], [s * 9, 3, lz, 2.8, 2.5, 3.0]], nightShag);
        wg.box(s * 9 - 3, 0, lz - 2, s * 9 + 3, 3, lz + 4, TACK.darkIron);
      });
    }
  }

  // Thick bushy silver-dappled yak tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 32, -27], [-6, 6, 24, 36, -34, -24], (wg) => {
    wg.sweep([[0, 32, -27, 3.4, 3.4, 3.0], [0, 27, -31, 4.2, 4.2, 3.6]], yakCoat);
  });
  wBone('tail_1', 'tail_0', [0, 27, -31], [-7, 7, 16, 30, -38, -28], (wg) => {
    wg.sweep([[0, 27, -31, 4.2, 4.2, 3.6], [0, 19, -34, 4.6, 4.6, 3.8]], yakCoat);
  });
  wBone('tail_2', 'tail_1', [0, 19, -34], [-6, 6, 9, 22, -39, -30], (wg) => {
    wg.ellipsoid(0, 14, -35, 3.6, 4.5, 3.4, starSilver);
  });

  return complete();
}

/* ============================================================================
 * 6. `c9_pet_frostblue_mane_wolf` (霜蓝披毛狼 — `quadruped`, `0.019m`, 19 nodes)
 * Giant boreal direwolf mount: frost-white & silver-blue torso, explosive bristling
 * glacier-blue & cyan shoulder-and-neck mane ruff, amber wolf eyes, iron-buckled
 * fur hunter saddle, and huge blue-to-white sweeping brush tail.
 * ========================================================================== */

function buildFrostblueManeWolf(id, ctx) {
  const glacierBlue = paint('fur', 0x2b6cb0);
  const deepCobalt = paint('fur', 0x1a365d);
  const iceCyan = paint('fur', 0x76e4f7);
  const snowBelly = paint('fur', 0xf0f7ff);
  const boneBuckle = paint('endgrain', 0xf5eedc);

  const direCoat = (x, y, z) => {
    if (y < 29 || (Math.abs(x) < 5 && z > 14)) return snowBelly(x, y, z);
    if (y > 41) return deepCobalt(x, y, z);
    return glacierBlue(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.019, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 35, -17], [-15, 15, 23, 48, -32, 0], (wg) => {
    wg.ellipsoid(0, 36, -17, 9.8, 10.2, 12.2, direCoat);
    wg.ellipsoid(0, 36, -3, 8.6, 8.8, 3.8, direCoat);
  });

  // Powerful wolf ribcage, hunter saddle & explosive bristling frost-blue shoulder mane (`torso`)
  wBone('torso', 'pelvis', [0, 36, -3], [-18, 18, 22, 57, -7, 26], (wg) => {
    wg.sweep([[0, 36, -2, 9.5, 9.8, 7.2], [0, 38, 12, 11.8, 12.4, 12.2]], direCoat);
    sculptMountSaddle(wg, {
      yTop: 48,
      zCenter: 2,
      rx: 10.2,
      lenZ: 8,
      padMat: TACK.slatePad,
      leatherMat: TACK.warmLeather,
      trimMat: iceCyan,
      metalMat: boneBuckle,
      stirrupDrop: 13,
    });
    // Bristling multi-spiked glacier-blue & ice-cyan shoulder mane ruff (z = 11..23, rising to y = 55!)
    wg.ellipsoid(0, 41, 16, 13.8, 12.8, 7.2, (x, y, z) => (y > 47 ? iceCyan(x, y, z) : glacierBlue(x, y, z)));
    for (const [mx, my, mz] of [
      [0, 55, 14],
      [-7, 52, 15],
      [7, 52, 15],
      [-11, 47, 16],
      [11, 47, 16],
    ]) {
      wg.sweep([[mx * 0.6, my - 7, mz + 2, 2.6, 2.6, 2.6], [mx, my, mz - 3, 1.2, 2.0, 2.2]], iceCyan);
    }
  });

  wBone('neck_0', 'torso', [0, 42, 20], [-14, 14, 31, 56, 15, 31], (wg) => {
    wg.sweep([[0, 42, 20, 10.2, 10.6, 6.2], [0, 47, 27, 8.2, 8.6, 5.8]], (x, y, z) =>
      y < 41 ? snowBelly(x, y, z) : y > 49 ? iceCyan(x, y, z) : glacierBlue(x, y, z)
    );
  });

  wBone('head', 'neck_0', [0, 48, 27], [-13, 13, 40, 60, 22, 48], (wg) => {
    wg.ellipsoid(0, 49, 31, 7.8, 7.0, 7.5, (x, y, z) =>
      y < 48 && Math.abs(x) >= 5 ? snowBelly(x, y, z) : deepCobalt(x, y, z)
    );
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 7.8, 47, 29, 2.4, 3.6, 3.8, iceCyan);
      wg.ellipsoid(s * 5.0, 51, 35, 1.6, 1.5, 2.0, 0xf5a623);
      wg.set(s * 5, 51, 36, 0x121216);
    }
    wg.sweep([[0, 47, 36, 4.4, 4.0, 4.8], [0, 46.5, 44, 3.0, 2.8, 3.4]], glacierBlue);
    wg.ellipsoid(0, 47.5, 46, 2.0, 1.8, 1.8, 0x14161c);
  });

  wBone('jaw', 'head', [0, 43, 33], [-8, 8, 39, 48, 30, 46], (wg) => {
    wg.sweep([[0, 43.5, 34, 3.8, 2.2, 4.0], [0, 43.5, 43, 2.5, 1.8, 3.4]], snowBelly);
    for (const s of [-1, 1]) {
      wg.box(s * 2, 44, 41, s * 2, 47, 42, boneBuckle);
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 54, 29], [-12, 12, 51, 66, 24, 33], (wg) => {
      wg.sweep([[s * 5, 54, 29, 2.4, 2.6, 2.2], [s * 7, 64, 27, 1.3, 2.4, 1.4]], deepCobalt);
      wg.line([[s * 5, 55, 30], [s * 6, 62, 28]], snowBelly, 1);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 14 : -18;
      const bend = front ? -2 : 4;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 7, 30, lz], [-14, 14, 14, 35, lz - 8, lz + 8], (wg) => {
        wg.sweep([[s * 7, 30, lz, 4.0, 5.5, 4.4], [s * 7, 16, lz + bend, 2.6, 2.8, 2.8]], glacierBlue);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 7, 16, lz + bend], [-13, 13, 0, 19, lz - 6, lz + 9], (wg) => {
        wg.sweep([[s * 7, 16, lz + bend, 2.4, 2.4, 2.4], [s * 7, 3, lz + 1, 2.4, 2.0, 2.6]], snowBelly);
        wg.ellipsoid(s * 7, 1.8, lz + 3, 2.8, 1.8, 3.6, iceCyan);
      });
    }
  }

  wBone('tail_0', 'pelvis', [0, 36, -28], [-7, 7, 27, 41, -38, -25], (wg) => {
    wg.sweep([[0, 36, -28, 3.8, 3.8, 3.5], [0, 31, -35, 4.8, 4.8, 4.2]], glacierBlue);
  });
  wBone('tail_1', 'tail_0', [0, 31, -35], [-8, 8, 20, 36, -46, -32], (wg) => {
    wg.sweep([[0, 31, -35, 4.8, 4.8, 4.2], [0, 24, -43, 5.2, 5.2, 4.5]], iceCyan);
  });
  wBone('tail_2', 'tail_1', [0, 24, -43], [-7, 7, 14, 29, -53, -39], (wg) => {
    wg.sweep([[0, 24, -43, 4.5, 4.5, 4.0], [0, 17, -50, 2.6, 2.6, 3.2]], snowBelly);
  });

  return complete();
}

/* ============================================================================
 * 7. `c9_pet_copperplate_gear_steed` (铜甲机巧驹 — `quadruped`, `0.020m`, 20 nodes)
 * Burnished copper & brass clockwork automaton charger over blued-steel skeleton,
 * exposed toothed brass gear hubs at shoulders & hips, glowing azure crystal
 * furnace core in chest, twin steam-exhaust pipes, artificer leather saddle &
 * segmented brass-plate mechanical tail.
 * ========================================================================== */

function buildCopperplateGearSteed(id, ctx) {
  const copperPlate = paint('metal', 0xb85d23);
  const brassGear = paint('metal', 0xe0aa3e);
  const darkSteel = paint('metal', 0x303642);
  const patinaTrim = paint('metal', 0x2e8a78);

  const armorShell = (x, y, z) => {
    if (Math.abs(z) % 8 === 0) return darkSteel(x, y, z);
    if (y < 36) return patinaTrim(x, y, z);
    return copperPlate(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.02, 'quadruped', ctx);

  // Riveted copper-plate croup with exposed hip brass gear hubs (`pelvis`)
  wBone('pelvis', 'root', [0, 44, -16], [-17, 17, 30, 58, -31, 1], (wg) => {
    wg.ellipsoid(0, 44, -16, 11.2, 10.8, 12.8, armorShell);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 11.2, 43, -17, 2.2, 4.8, 4.8, brassGear);
      wg.ellipsoid(s * 12.2, 43, -17, 1.4, 2.4, 2.4, darkSteel);
    }
    wg.ellipsoid(0, 44, -3, 9.2, 9.0, 3.8, darkSteel);
  });

  // Clockwork boiler torso, glowing azure crystal furnace core, twin exhaust pipes & saddle (`torso`)
  wBone('torso', 'pelvis', [0, 44, -3], [-18, 18, 29, 66, -7, 26], (wg) => {
    wg.ellipsoid(0, 45, 9, 12.0, 11.8, 14.6, armorShell);
    // Exposed brass shoulder gear wheels
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 12.0, 44, 15, 2.4, 5.4, 5.4, brassGear);
      wg.ellipsoid(s * 13.2, 44, 15, 1.4, 2.6, 2.6, darkSteel);
      // Twin brass-tipped dorsal steam exhaust stacks behind saddle!
      wg.sweep([[s * 6, 54, -4, 1.8, 1.8, 1.8], [s * 7.5, 64, -8, 1.6, 1.6, 1.6]], darkSteel);
      wg.ellipsoid(s * 7.5, 64, -8, 2.0, 1.4, 2.0, brassGear);
    }
    // Glowing azure-cyan clockwork furnace core behind chest rib-bars (`'emissive_core'`)
    wg.ellipsoid(0, 44, 22.5, 4.6, 4.6, 2.4, 0x3ce2ff, 'emissive_core');
    wg.box(-5, 43, 24, 5, 45, 25, brassGear);
    wg.box(-1, 39, 24, 1, 49, 25, brassGear);

    sculptMountSaddle(wg, {
      yTop: 56,
      zCenter: 5,
      rx: 11.0,
      lenZ: 8,
      padMat: TACK.verdigrisCopper,
      leatherMat: TACK.warmLeather,
      trimMat: brassGear,
      metalMat: brassGear,
      stirrupDrop: 14,
    });
  });

  // Segmented copper-and-steel piston neck with serrated brass gear-fin crest (`neck_0 -> neck_1`)
  wBone('neck_0', 'torso', [0, 51, 19], [-11, 11, 43, 69, 14, 30], (wg) => {
    wg.sweep([[0, 51, 19, 7.6, 8.0, 6.0], [0, 62, 24, 6.2, 6.5, 5.4]], armorShell);
    for (let y = 54; y <= 64; y += 3) {
      wg.box(-2, y, 16, 2, y + 2, 21, brassGear);
    }
  });
  wBone('neck_1', 'neck_0', [0, 62, 24], [-9, 9, 58, 78, 19, 34], (wg) => {
    wg.sweep([[0, 62, 24, 6.0, 6.2, 5.2], [0, 72, 28, 5.2, 5.4, 5.0]], copperPlate);
    wg.box(-2, 66, 21, 2, 75, 26, brassGear);
  });

  // Riveted bronze equine head with glowing azure optical lenses (`head`)
  wBone('head', 'neck_1', [0, 72, 28], [-10, 10, 63, 84, 22, 48], (wg) => {
    wg.ellipsoid(0, 73, 31, 6.0, 6.0, 6.8, copperPlate);
    wg.sweep([[0, 70, 35, 4.4, 4.2, 4.5], [0, 67.5, 43, 3.2, 3.0, 3.0]], brassGear);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 74, 33, 1.6, 1.8, 2.0, 0x3ce2ff, 'emissive_core');
    }
  });

  wBone('jaw', 'head', [0, 66, 33], [-6, 6, 62, 70, 30, 45], (wg) => {
    wg.sweep([[0, 66.5, 34, 3.2, 2.0, 3.4], [0, 65.5, 42, 2.4, 1.6, 2.8]], darkSteel);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4, 78, 29], [-10, 10, 75, 88, 25, 33], (wg) => {
      wg.sweep([[s * 4, 78, 29, 1.6, 1.8, 1.6], [s * 5.5, 85, 28, 1.1, 2.0, 1.2]], brassGear);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 15 : -18;
      const bend = front ? -2 : 4;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 8, 37, lz], [-15, 15, 18, 42, lz - 8, lz + 8], (wg) => {
        wg.sweep([[s * 8, 37, lz, 4.0, 5.4, 4.2], [s * 8, 21, lz + bend, 2.8, 2.8, 2.8]], copperPlate);
        wg.ellipsoid(s * 8, 21, lz + bend, 3.2, 3.2, 3.2, brassGear);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 8, 21, lz + bend], [-14, 14, 0, 24, lz - 6, lz + 8], (wg) => {
        wg.sweep([[s * 8, 21, lz + bend, 2.4, 2.4, 2.4], [s * 8, 4, lz, 2.3, 2.2, 2.4]], darkSteel);
        wg.box(s * 8 - 3, 0, lz - 2, s * 8 + 3, 4, lz + 4, brassGear);
      });
    }
  }

  // Articulated brass-and-copper mechanical blade tail (`tail_0..2`)
  wBone('tail_0', 'pelvis', [0, 46, -28], [-5, 5, 39, 50, -35, -25], (wg) => {
    wg.sweep([[0, 46, -28, 2.8, 2.8, 2.6], [0, 42, -32, 3.0, 3.2, 2.8]], brassGear);
  });
  wBone('tail_1', 'tail_0', [0, 42, -32], [-6, 6, 30, 45, -40, -29], (wg) => {
    wg.sweep([[0, 42, -32, 3.0, 3.2, 2.8], [0, 33, -37, 3.2, 3.4, 3.0]], copperPlate);
  });
  wBone('tail_2', 'tail_1', [0, 33, -37], [-5, 5, 22, 36, -43, -34], (wg) => {
    wg.sweep([[0, 33, -37, 2.8, 3.0, 2.6], [0, 25, -40, 1.8, 2.2, 2.2]], patinaTrim);
  });

  return complete();
}

/* ============================================================================
 * 8. `c9_pet_coral_bay_camel` (珊瑚海湾驼 — `quadruped`, `0.022m`, 20 nodes)
 * Tall single-humped coastal bay camel in warm coral-rose to seafoam-cream coat,
 * towering single hump draped in turquoise wave-brocade saddle, twin painted
 * sea-shell water flasks, pearl-and-shell breastplate tassels & broad sandbar feet.
 * ========================================================================== */

function buildCoralBayCamel(id, ctx) {
  const coralRose = paint('fur', 0xf27d8e);
  const coralDeep = paint('fur', 0xd64560);
  const sandCream = paint('fur', 0xfff0eb);
  const shellAqua = paint('glaze', 0x5ce0d8);
  const pearlWhite = paint('glaze', 0xfaf7f2);

  const camelCoat = (x, y, z) => {
    if (y < 38) return sandCream(x, y, z);
    if (y > 56) return coralDeep(x, y, z);
    return coralRose(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.022, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 46, -15], [-16, 16, 33, 60, -29, 1], (wg) => {
    wg.ellipsoid(0, 47, -15, 11.2, 11.0, 12.2, camelCoat);
    wg.ellipsoid(0, 47, -3, 9.5, 9.5, 3.8, camelCoat);
  });

  // High single-humped camel torso, turquoise wave saddle & painted shell water flasks (`torso`)
  wBone('torso', 'pelvis', [0, 47, -3], [-19, 19, 33, 72, -7, 24], (wg) => {
    wg.ellipsoid(0, 48, 8, 12.2, 12.0, 14.2, camelCoat);
    // High rounded single dromedary hump rising to y = 69!
    wg.ellipsoid(0, 60, 4, 8.2, 9.5, 9.5, (x, y, z) => (y > 64 ? coralDeep(x, y, z) : coralRose(x, y, z)));
    sculptMountSaddle(wg, {
      yTop: 64,
      zCenter: 4,
      rx: 10.5,
      lenZ: 9,
      padMat: TACK.tealBrocade,
      leatherMat: TACK.warmLeather,
      trimMat: shellAqua,
      metalMat: TACK.brightGold,
      stirrupDrop: 18,
    });
    // Twin painted turquoise seashell water flasks on saddle flanks + pearl chest garland
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 13.5, 48, 4, 3.0, 4.8, 5.2, shellAqua);
      wg.ellipsoid(s * 15.2, 49, 4, 1.5, 2.2, 2.2, pearlWhite);
    }
    wg.line([[-11, 51, 14], [0, 45, 22], [11, 51, 14]], TACK.tealBrocade, 1.5);
    for (const px of [-6, 0, 6]) {
      wg.ellipsoid(px, 45 + Math.abs(px) * 0.3, 21.5 - Math.abs(px) * 0.3, 1.8, 2.2, 1.8, pearlWhite);
    }
  });

  // Characteristic U-curved long camel neck (`neck_0 -> neck_1`)
  wBone('neck_0', 'torso', [0, 48, 18], [-10, 10, 41, 64, 14, 32], (wg) => {
    wg.sweep([[0, 48, 18, 6.8, 7.2, 5.5], [0, 45, 25, 5.8, 6.2, 5.5], [0, 58, 28, 5.2, 5.5, 5.0]], camelCoat);
  });
  wBone('neck_1', 'neck_0', [0, 58, 28], [-9, 9, 54, 79, 23, 35], (wg) => {
    wg.sweep([[0, 58, 28, 5.0, 5.2, 4.8], [0, 74, 30, 4.6, 4.8, 4.6]], coralRose);
  });

  wBone('head', 'neck_1', [0, 74, 30], [-10, 10, 68, 84, 24, 47], (wg) => {
    wg.ellipsoid(0, 76, 32, 5.8, 5.6, 6.5, coralRose);
    wg.sweep([[0, 74, 36, 4.2, 3.8, 4.2], [0, 72.5, 43, 3.2, 3.0, 3.0]], sandCream);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.0, 77, 34, 1.5, 1.8, 2.0, 0x115e59);
      wg.set(s * 5, 78, 35, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 70, 34], [-6, 6, 67, 74, 31, 45], (wg) => {
    wg.sweep([[0, 70.5, 35, 3.0, 2.0, 3.4], [0, 70, 42, 2.4, 1.8, 2.8]], sandCream);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4, 78, 31], [-10, 10, 75, 86, 26, 35], (wg) => {
      wg.sweep([[s * 4, 78, 31, 1.6, 1.8, 1.6], [s * 6.5, 81.5, 30, 1.8, 2.6, 1.8]], coralDeep);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 15 : -16;
      const bend = front ? -2 : 3;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 8, 40, lz], [-15, 15, 20, 45, lz - 8, lz + 8], (wg) => {
        wg.sweep([[s * 8, 40, lz, 4.0, 5.8, 4.4], [s * 8, 22, lz + bend, 2.6, 2.8, 2.8]], coralRose);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 8, 22, lz + bend], [-15, 15, 0, 25, lz - 6, lz + 9], (wg) => {
        wg.sweep([[s * 8, 22, lz + bend, 2.3, 2.3, 2.3], [s * 8, 3, lz, 2.4, 2.0, 2.5]], sandCream);
        // Wide cushioned two-toed camel sandbar pad
        wg.ellipsoid(s * 8, 1.8, lz + 1.5, 3.6, 1.8, 4.2, paint('scale', 0x57606f));
      });
    }
  }

  wBone('tail_0', 'pelvis', [0, 47, -26], [-5, 5, 39, 50, -32, -23], (wg) => {
    wg.sweep([[0, 47, -26, 2.4, 2.4, 2.2], [0, 41, -29, 2.2, 2.2, 2.2]], coralRose);
  });
  wBone('tail_1', 'tail_0', [0, 41, -29], [-5, 5, 32, 44, -34, -26], (wg) => {
    wg.sweep([[0, 41, -29, 2.1, 2.1, 2.1], [0, 34, -31, 2.0, 2.0, 2.0]], coralRose);
  });
  wBone('tail_2', 'tail_1', [0, 34, -31], [-5, 5, 25, 37, -35, -28], (wg) => {
    wg.ellipsoid(0, 29, -31.5, 2.4, 3.6, 2.4, sandCream);
  });

  return complete();
}

/* ============================================================================
 * 9. `c9_pet_jadesaddle_grove_elk` (翠鞍林间麋 — `quadruped`, `0.022m`, 20 nodes)
 * Towering woodland moose in deep forest-umber mottled with mossy olive dapples,
 * hanging throat bell dewlap, wide palmate shovel-antlers with sprouting lime tips,
 * and jade-buckled emerald velvet forest saddle with vine breastplate!
 * ========================================================================== */

function buildJadesaddleGroveElk(id, ctx) {
  const forestUmber = paint('fur', 0x4f4339);
  const mossDapple = paint('fur', 0x4f7a28);
  const sproutLime = paint('thatch', 0x99d936);
  const palmBone = paint('endgrain', 0xdfd8c8);
  const jadeGem = paint('glaze', 0x38d996);

  const mooseCoat = (x, y, z) => {
    if (y < 36) return paint('fur', 0xbdb5a8)(x, y, z);
    return ((Math.floor(x / 3) * 7 + Math.floor(z / 3) * 11) % 5 === 0 ? mossDapple : forestUmber)(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.022, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 45, -16], [-16, 16, 32, 59, -31, 1], (wg) => {
    wg.ellipsoid(0, 46, -16, 11.2, 11.0, 12.6, mooseCoat);
    wg.ellipsoid(0, 46, -3, 9.5, 9.5, 3.8, mooseCoat);
  });

  // High-shouldered moose torso, jade-inlaid emerald saddle & vine breast-garland (`torso`)
  wBone('torso', 'pelvis', [0, 46, -3], [-18, 18, 32, 66, -7, 25], (wg) => {
    wg.ellipsoid(0, 48, 9, 12.4, 12.8, 14.8, mooseCoat);
    wg.ellipsoid(0, 58, 14, 9.2, 6.2, 7.5, mossDapple); // high moose withers hump
    sculptMountSaddle(wg, {
      yTop: 59,
      zCenter: 3,
      rx: 11.4,
      lenZ: 9,
      padMat: TACK.emeraldVelvet,
      leatherMat: TACK.warmLeather,
      trimMat: sproutLime,
      metalMat: jadeGem,
      stirrupDrop: 15,
    });
    wg.line([[-11, 51, 14], [0, 45, 23], [11, 51, 14]], sproutLime, 1.8);
    wg.ellipsoid(0, 45, 23.5, 2.4, 2.8, 2.0, jadeGem);
  });

  // Moose neck with characteristic hanging throat-bell dewlap (`neck_0 -> neck_1`)
  wBone('neck_0', 'torso', [0, 53, 19], [-12, 12, 38, 66, 14, 31], (wg) => {
    wg.sweep([[0, 53, 19, 8.6, 9.2, 6.2], [0, 59, 26, 7.2, 7.8, 5.8]], mooseCoat);
  });
  wBone('neck_1', 'neck_0', [0, 59, 26], [-10, 10, 42, 71, 21, 35], (wg) => {
    wg.sweep([[0, 59, 26, 6.8, 7.2, 5.2], [0, 64, 30, 5.8, 6.2, 5.0]], forestUmber);
    // Hanging moose throat-bell dewlap
    wg.sweep([[0, 56, 29, 2.4, 2.6, 2.4], [0, 45, 28, 1.5, 2.2, 1.8]], mossDapple);
  });

  // Long Roman-nosed moose head & wide palmate shovel-antlers (`head`, X-span ~64 cells!)
  wBone('head', 'neck_1', [0, 64, 30], [-33, 33, 55, 92, 14, 50], (wg) => {
    wg.ellipsoid(0, 65, 33, 6.4, 6.2, 6.8, forestUmber);
    // Bulbous overhanging moose muzzle
    wg.sweep([[0, 63, 38, 5.2, 5.0, 5.0], [0, 60, 45, 4.4, 4.2, 3.8]], forestUmber);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.4, 67, 35, 1.5, 1.8, 2.0, 0x1e6b3a);
      wg.set(s * 5, 68, 36, 0xffffff);
      // Massive outward-sweeping palmate moose shovel-antler paddles + sprout-green tine tips!
      wg.sweep([[s * 4, 69, 31, 2.2, 2.2, 2.2], [s * 13, 73, 29, 2.2, 2.0, 2.4]], palmBone);
      wg.vane(
        [s * 11, 72, 30],
        [s * 28, 84, 35],
        [s * 27, 86, 20],
        palmBone,
        sproutLime,
        1.6
      );
      for (const tz of [21, 27, 33]) {
        wg.line([[s * 26, 84, tz], [s * 30, 89, tz + 1]], sproutLime, 1.3);
      }
    }
  });

  wBone('jaw', 'head', [0, 58, 36], [-6, 6, 55, 62, 33, 47], (wg) => {
    wg.sweep([[0, 58.5, 36, 3.4, 2.0, 3.6], [0, 57.5, 43, 2.8, 1.8, 3.0]], forestUmber);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 68, 30], [-17, 17, 65, 77, 23, 33], (wg) => {
      wg.sweep([[s * 5, 68, 30, 2.0, 2.2, 2.0], [s * 13, 74, 26, 1.8, 2.6, 1.5]], forestUmber);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 15 : -17;
      const bend = front ? -2 : 4;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 8, 39, lz], [-15, 15, 19, 44, lz - 8, lz + 8], (wg) => {
        wg.sweep([[s * 8, 39, lz, 4.2, 5.8, 4.6], [s * 8, 21, lz + bend, 2.6, 2.8, 2.8]], forestUmber);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 8, 21, lz + bend], [-14, 14, 0, 24, lz - 6, lz + 8], (wg) => {
        wg.sweep([[s * 8, 21, lz + bend, 2.3, 2.3, 2.3], [s * 8, 3, lz, 2.0, 2.0, 2.2]], paint('fur', 0xbdb5a8));
        wg.box(s * 8 - 2, 0, lz - 2, s * 8 + 2, 3, lz + 4, TACK.darkIron);
      });
    }
  }

  wBone('tail_0', 'pelvis', [0, 47, -27], [-5, 5, 42, 51, -33, -24], (wg) => {
    wg.ellipsoid(0, 46, -29, 2.6, 2.8, 2.6, forestUmber);
  });
  wBone('tail_1', 'tail_0', [0, 44, -30], [-5, 5, 39, 48, -35, -27], (wg) => {
    wg.ellipsoid(0, 43, -31, 2.2, 2.4, 2.2, forestUmber);
  });
  wBone('tail_2', 'tail_1', [0, 41, -32], [-4, 4, 36, 45, -36, -29], (wg) => {
    wg.ellipsoid(0, 40, -33, 1.8, 2.0, 1.8, mossDapple);
  });

  return complete();
}

/* ============================================================================
 * 10. `c9_pet_goldstripe_dune_camel` (金纹沙海驼 — `quadruped`, `0.023m`, 20 nodes)
 * Royal twin-humped desert caravan camel: rich amber-dune coat banded with bright
 * golden ripple stripes, twin humps cradling a crimson-and-cobalt gold-fringed
 * royal sun-canopy saddle, cobalt cargo panniers & gilded camel bell!
 * ========================================================================== */

function buildGoldstripeDuneCamel(id, ctx) {
  const duneAmber = paint('fur', 0xc96e12);
  const goldStripe = paint('fur', 0xf7ca3e);
  const creamSand = paint('fur', 0xfef2c8);
  const cobaltTrim = paint('silk', 0x1e4bb8);

  // Rippling golden tiger-stripes flowing across amber desert coat!
  const stripedCamel = (x, y, z) => {
    if (y < 36) return creamSand(x, y, z);
    const wave = Math.round(z + Math.sin(y * 0.25) * 2.5);
    return wave % 5 === 0 ? goldStripe(x, y, z) : duneAmber(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.023, 'quadruped', ctx);

  // Rear hump seated on hindquarters (`pelvis`, rear hump rising to y = 66!)
  wBone('pelvis', 'root', [0, 45, -16], [-16, 16, 32, 68, -31, 1], (wg) => {
    wg.ellipsoid(0, 46, -16, 11.4, 11.0, 12.6, stripedCamel);
    wg.ellipsoid(0, 58, -13, 7.2, 8.2, 6.2, (x, y, z) => (y > 62 ? goldStripe(x, y, z) : stripedCamel(x, y, z)));
    wg.ellipsoid(0, 46, -3, 9.8, 9.5, 3.8, stripedCamel);
  });

  // Front hump, nestled crimson-and-gold royal canopy saddle & cobalt panniers (`torso`)
  wBone('torso', 'pelvis', [0, 46, -3], [-19, 19, 32, 84, -7, 25], (wg) => {
    wg.ellipsoid(0, 47, 8, 12.4, 12.0, 14.5, stripedCamel);
    // Front camel hump at z = 14 (rising to y = 67), cradling the royal saddle at z = 1!
    wg.ellipsoid(0, 59, 14, 7.2, 8.4, 6.0, (x, y, z) => (y > 63 ? goldStripe(x, y, z) : stripedCamel(x, y, z)));

    sculptMountSaddle(wg, {
      yTop: 58,
      zCenter: 1,
      rx: 11.6,
      lenZ: 7,
      padMat: TACK.crimsonCarpet,
      leatherMat: TACK.darkLeather,
      trimMat: TACK.brightGold,
      metalMat: TACK.brightGold,
      stirrupDrop: 15,
    });
    // Four slender gilded canopy posts & crimson-gold royal sun-shade canopy (`drape`, y = 58..82!)
    for (const px of [-8, 8]) {
      for (const pz of [-5, 7]) {
        wg.box(px, 58, pz, px + 1, 78, pz + 1, TACK.brightGold);
      }
    }
    wg.drape(
      18,
      14,
      (ix, iz) => [
        -9 + ix,
        78 + Math.round(Math.sin((ix / 18) * Math.PI) * 3.2),
        -6 + iz,
      ],
      (x, y, z) => ((x + z) % 6 === 0 ? TACK.brightGold(x, y, z) : TACK.crimsonCarpet(x, y, z))
    );
    // Cobalt-blue royal caravan panniers on both flanks
    for (const s of [-1, 1]) {
      wg.box(s * 13 - 2, 41, -4, s * 13 + 2, 51, 6, cobaltTrim);
      wg.box(s * 13 - 3, 46, -3, s * 13 + 3, 48, 5, TACK.brightGold);
    }
  });

  // Sweeping camel neck with large gilded caravan bell (`neck_0 -> neck_1`)
  wBone('neck_0', 'torso', [0, 47, 19], [-10, 10, 38, 63, 15, 33], (wg) => {
    wg.sweep([[0, 47, 19, 7.0, 7.5, 5.5], [0, 44, 26, 6.0, 6.4, 5.5], [0, 57, 29, 5.4, 5.6, 5.0]], stripedCamel);
    wg.ellipsoid(0, 39, 26, 2.8, 3.2, 2.8, TACK.brightGold); // hanging gilded bell
  });
  wBone('neck_1', 'neck_0', [0, 57, 29], [-9, 9, 53, 79, 24, 36], (wg) => {
    wg.sweep([[0, 57, 29, 5.2, 5.4, 4.8], [0, 74, 31, 4.8, 5.0, 4.8]], stripedCamel);
  });

  wBone('head', 'neck_1', [0, 74, 31], [-10, 10, 68, 85, 25, 48], (wg) => {
    wg.ellipsoid(0, 76, 33, 6.0, 5.8, 6.6, duneAmber);
    wg.sweep([[0, 74, 37, 4.4, 4.0, 4.2], [0, 72.5, 44, 3.4, 3.0, 3.0]], creamSand);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.2, 77, 35, 1.5, 1.8, 2.0, 0x4f260b);
      wg.set(s * 5, 78, 36, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 70, 35], [-6, 6, 67, 74, 32, 46], (wg) => {
    wg.sweep([[0, 70.5, 36, 3.2, 2.0, 3.4], [0, 70, 43, 2.4, 1.8, 2.8]], creamSand);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 5, 79, 31], [-10, 10, 76, 86, 27, 35], (wg) => {
      wg.ellipsoid(s * 6.5, 81, 31, 1.8, 2.8, 1.8, goldStripe);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 15 : -17;
      const bend = front ? -2 : 3;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 8, 39, lz], [-15, 15, 19, 44, lz - 8, lz + 8], (wg) => {
        wg.sweep([[s * 8, 39, lz, 4.2, 5.8, 4.4], [s * 8, 21, lz + bend, 2.8, 2.8, 2.8]], stripedCamel);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 8, 21, lz + bend], [-15, 15, 0, 24, lz - 6, lz + 9], (wg) => {
        wg.sweep([[s * 8, 21, lz + bend, 2.4, 2.4, 2.4], [s * 8, 3, lz, 2.5, 2.0, 2.6]], creamSand);
        wg.ellipsoid(s * 8, 1.8, lz + 1.5, 3.6, 1.8, 4.2, paint('scale', 0x4a2912));
      });
    }
  }

  wBone('tail_0', 'pelvis', [0, 46, -27], [-5, 5, 38, 49, -33, -24], (wg) => {
    wg.sweep([[0, 46, -27, 2.4, 2.4, 2.2], [0, 40, -30, 2.2, 2.2, 2.2]], duneAmber);
  });
  wBone('tail_1', 'tail_0', [0, 40, -30], [-5, 5, 31, 43, -35, -27], (wg) => {
    wg.sweep([[0, 40, -30, 2.1, 2.1, 2.1], [0, 33, -32, 2.0, 2.0, 2.0]], duneAmber);
  });
  wBone('tail_2', 'tail_1', [0, 33, -32], [-5, 5, 24, 36, -36, -29], (wg) => {
    wg.ellipsoid(0, 28, -32.5, 2.4, 3.6, 2.4, goldStripe);
  });

  return complete();
}

/* ============================================================================
 * 11. `c9_pet_greysail_twinsaddle_mule` (灰帆双鞍骡 — `quadruped`, `0.019m`, 20 nodes)
 * Sturdy silver-dun caravan mule with dark dorsal cross-stripe, white muzzle &
 * white socks, long expressive mule ears, dual rider-and-pack leather saddle
 * under an arched grey-sailcloth awning (`drape`), side tarp rolls & brass trail-lamp!
 * ========================================================================== */

function buildGreysailTwinsaddleMule(id, ctx) {
  const silverDun = paint('fur', 0x8794a3);
  const crossDark = paint('fur', 0x374151);
  const whiteSock = paint('fur', 0xf4f7fa);
  const hoofDark = paint('scale', 0x1e2530);

  const muleCoat = (x, y, z) => {
    if (y > 47 && (Math.abs(x) <= 1.5 || Math.abs(z - 12) <= 2)) return crossDark(x, y, z);
    if (y < 32) return whiteSock(x, y, z);
    return silverDun(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.019, 'quadruped', ctx);

  // Sturdy hindquarters carrying rear cargo-saddle frame & rolled grey-sailcloth panniers (`pelvis`)
  wBone('pelvis', 'root', [0, 41, -15], [-19, 19, 28, 60, -29, 1], (wg) => {
    wg.ellipsoid(0, 42, -15, 10.6, 10.2, 12.0, muleCoat);
    // Rear pack-saddle compartment + twin rolled grey-sailcloth side bags
    wg.box(-9, 50, -21, 9, 56, -8, TACK.oakFrame);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 12.5, 45, -14, 3.2, 4.8, 6.2, TACK.greySailcloth);
      wg.box(s * 15, 44, -16, s * 16, 47, -12, TACK.warmLeather);
    }
    wg.ellipsoid(0, 42, -3, 9.0, 8.8, 3.8, muleCoat);
  });

  // Front rider saddle, arched grey-sailcloth sun-awning canopy (`drape`) & trail lantern (`torso`)
  wBone('torso', 'pelvis', [0, 42, -3], [-19, 19, 28, 82, -7, 23], (wg) => {
    wg.ellipsoid(0, 43, 8, 11.2, 10.8, 13.6, muleCoat);
    sculptMountSaddle(wg, {
      yTop: 53,
      zCenter: 6,
      rx: 10.4,
      lenZ: 7,
      padMat: TACK.slatePad,
      leatherMat: TACK.warmLeather,
      trimMat: TACK.agedBrass,
      metalMat: TACK.agedBrass,
      stirrupDrop: 13,
    });
    // Four oak canopy struts seated deep into saddle pad & arched grey-sailcloth awning (`drape`)
    for (const px of [-8, 8]) {
      for (const pz of [-1, 11]) {
        wg.box(px, 49, pz, px + 1, 74, pz + 1, TACK.oakFrame);
      }
    }
    wg.drape(
      18,
      16,
      (ix, iz) => [
        -9 + ix,
        73 + Math.round(Math.sin((ix / 18) * Math.PI) * 4.5),
        -2 + iz,
      ],
      TACK.greySailcloth
    );
    // Brass trail lantern hanging from front-right awning post (`'emissive_lamp'`)
    wg.box(8, 64, 11, 11, 69, 14, 0xffcc58, 'emissive_lamp');
    wg.box(7, 69, 10, 12, 71, 15, TACK.agedBrass);
    // Blue-glazed canteen strapped tightly to left saddle flank
    wg.ellipsoid(-10.8, 46, 6, 2.4, 3.6, 3.6, TACK.royalBlueVelvet);
  });

  wBone('neck_0', 'torso', [0, 48, 17], [-10, 10, 40, 64, 12, 27], (wg) => {
    wg.sweep([[0, 47, 17, 7.2, 7.6, 5.8], [0, 58, 22, 5.8, 6.2, 5.2]], muleCoat);
    wg.box(-2, 52, 14, 2, 62, 19, crossDark); // short upright mule mane
  });
  wBone('neck_1', 'neck_0', [0, 58, 22], [-9, 9, 54, 72, 17, 31], (wg) => {
    wg.sweep([[0, 58, 22, 5.6, 5.8, 5.0], [0, 66, 26, 4.8, 5.0, 4.8]], silverDun);
  });

  // Expressive silver-dun mule head with snow-white mealy muzzle (`head`)
  wBone('head', 'neck_1', [0, 66, 26], [-10, 10, 58, 78, 20, 45], (wg) => {
    wg.ellipsoid(0, 68, 29, 5.8, 5.8, 6.5, silverDun);
    wg.sweep([[0, 65, 33, 4.4, 4.2, 4.5], [0, 62.5, 40, 3.2, 3.0, 3.0]], whiteSock);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.0, 69, 31, 1.5, 1.8, 2.0, 0x3b2314);
      wg.set(s * 5, 70, 32, 0xffffff);
    }
  });

  wBone('jaw', 'head', [0, 61, 31], [-6, 6, 57, 65, 28, 42], (wg) => {
    wg.sweep([[0, 61.5, 32, 3.0, 2.0, 3.4], [0, 60.5, 39, 2.4, 1.6, 2.8]], whiteSock);
  });

  // Extra-long upright tapered mule ears (`ear_L/R`, reaching y = 87!) & white-socked legs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 4, 72, 27], [-13, 13, 69, 89, 22, 32], (wg) => {
      wg.sweep(
        [
          [s * 4, 72, 27, 2.0, 2.2, 2.0],
          [s * 7.5, 81, 26, 2.0, 2.8, 1.6],
          [s * 9.0, 87, 26, 1.2, 2.0, 1.2],
        ],
        (x, y, z) => (y > 83 ? crossDark(x, y, z) : silverDun(x, y, z))
      );
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 14 : -16;
      const bend = front ? -2 : 3;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 7, 35, lz], [-14, 14, 17, 40, lz - 7, lz + 7], (wg) => {
        wg.sweep([[s * 7, 35, lz, 3.8, 5.2, 4.2], [s * 7, 19, lz + bend, 2.4, 2.5, 2.5]], silverDun);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 7, 19, lz + bend], [-13, 13, 0, 22, lz - 6, lz + 8], (wg) => {
        wg.sweep([[s * 7, 19, lz + bend, 2.2, 2.2, 2.2], [s * 7, 3, lz, 2.0, 2.0, 2.2]], whiteSock);
        wg.box(s * 7 - 2, 0, lz - 2, s * 7 + 2, 3, lz + 3, hoofDark);
      });
    }
  }

  wBone('tail_0', 'pelvis', [0, 43, -26], [-5, 5, 35, 46, -32, -23], (wg) => {
    wg.sweep([[0, 43, -26, 2.4, 2.4, 2.2], [0, 37, -29, 2.2, 2.2, 2.2]], silverDun);
  });
  wBone('tail_1', 'tail_0', [0, 37, -29], [-5, 5, 27, 40, -34, -26], (wg) => {
    wg.sweep([[0, 37, -29, 2.2, 2.2, 2.1], [0, 29, -31, 2.4, 2.4, 2.2]], crossDark);
  });
  wBone('tail_2', 'tail_1', [0, 29, -31], [-5, 5, 19, 32, -36, -28], (wg) => {
    wg.ellipsoid(0, 24, -31.5, 2.5, 4.2, 2.5, crossDark);
  });

  return complete();
}

/* ============================================================================
 * 12. `c9_pet_gloomcrystal_cavern_lizard` (幽晶地底蜥 — `quadruped`, `0.020m`, 19 nodes)
 * Sprawled deep-indigo & basalt-scaled cavern gecko-lizard: glowing violet &
 * fluorite-cyan crystal dorsal spine clusters, flared crystal-veined neck frills
 * (`ear_L/R`), splayed turquoise suction-pad toes, low explorer saddle with brass
 * miner's lantern, and long banded S-curved lizard tail!
 * ========================================================================== */

function buildGloomcrystalCavernLizard(id, ctx) {
  const indigoScale = paint('scale', 0x2c276e);
  const deepBasalt = paint('scale', 0x19173d);
  const fluoriteTeal = paint('glaze', 0x28d6c4);
  const mintBelly = paint('scale', 0xbff2ea);
  const violetCrystal = paint('glaze', 0x9d4edd);

  const lizardSkin = (x, y, z) => {
    if (y < 15) return mintBelly(x, y, z);
    if (Math.floor(z / 5) % 3 === 0 && Math.abs(x) > 5) return fluoriteTeal(x, y, z);
    return y > 24 ? deepBasalt(x, y, z) : indigoScale(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.02, 'quadruped', ctx, {
    solve(n, t, clip) {
      if ((clip === 'walk' || clip === 'run') && (n.name === 'torso' || n.name === 'pelvis')) {
        n.rotation.y = 0.1 * Math.sin(t * (clip === 'run' ? 9 : 5)); // reptilian lateral undulation!
      }
    },
  });

  // Low muscular reptile pelvis + glowing crystal spines (`pelvis`, y = 19, z = -15)
  wBone('pelvis', 'root', [0, 19, -15], [-16, 16, 10, 36, -29, 1], (wg) => {
    wg.ellipsoid(0, 19, -15, 11.0, 7.6, 12.5, lizardSkin);
    for (const cz of [-23, -17]) {
      wg.sweep([[0, 24, cz, 2.2, 2.2, 2.2], [0, 33, cz - 2, 1.0, 1.5, 1.4]], 0x45f2e8, 'emissive_crystal');
    }
    wg.ellipsoid(0, 19, -3, 9.5, 6.8, 3.8, lizardSkin);
  });

  // Broad cavern-lizard torso, low explorer leather saddle, brass lantern & crystal clusters (`torso`)
  wBone('torso', 'pelvis', [0, 19, -3], [-18, 18, 10, 39, -7, 26], (wg) => {
    wg.ellipsoid(0, 20, 9, 12.6, 8.2, 14.8, lizardSkin);
    sculptMountSaddle(wg, {
      yTop: 28,
      zCenter: 6,
      rx: 11.4,
      lenZ: 8,
      padMat: TACK.verdigrisCopper,
      leatherMat: TACK.darkLeather,
      trimMat: TACK.burnishedCopper,
      metalMat: TACK.brightGold,
      stirrupDrop: 11,
    });
    // Miner's warm brass lantern hung on left saddle flank
    wg.box(-15, 20, 9, -12, 25, 12, TACK.brightGold);
    // Glowing violet-and-cyan fluorite crystal cluster ahead of pommel (y = 26..37)
    for (const [cxOff, topY, czOff, hex] of [
      [0, 37, 18, 0xb565ff],
      [-3, 34, 17, 0x3ef0e4],
      [3, 35, 19, 0x3ef0e4],
    ]) {
      wg.sweep([[cxOff * 0.5, 25, czOff, 2.0, 2.0, 2.0], [cxOff, topY, czOff - 1, 1.0, 1.4, 1.4]], hex, 'emissive_crystal');
    }
  });

  wBone('neck_0', 'torso', [0, 21, 21], [-12, 12, 13, 34, 16, 32], (wg) => {
    wg.sweep([[0, 21, 21, 9.2, 7.2, 5.8], [0, 22, 28, 8.0, 6.5, 5.5]], lizardSkin);
    wg.sweep([[0, 27, 25, 1.8, 2.0, 2.0], [0, 32, 24, 1.0, 1.4, 1.4]], violetCrystal);
  });

  // Broad triangular gecko-reptile skull with golden slit eyes (`head`)
  wBone('head', 'neck_0', [0, 22, 28], [-12, 12, 15, 32, 23, 49], (wg) => {
    wg.sweep(
      [
        [0, 23, 29, 8.4, 6.0, 6.2],
        [0, 22, 38, 6.2, 4.6, 5.5],
        [0, 21, 45, 3.8, 3.0, 3.2],
      ],
      indigoScale
    );
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 6.5, 25, 35, 1.8, 2.0, 2.2, 0xf7c936);
      wg.set(s * 7, 25, 36, 0x111018);
    }
  });

  wBone('jaw', 'head', [0, 18, 31], [-8, 8, 14, 22, 28, 46], (wg) => {
    wg.sweep([[0, 18, 32, 5.8, 2.2, 4.8], [0, 18, 43, 3.2, 1.6, 3.4]], mintBelly);
  });

  // Flared crystal-veined lateral neck frill fins (`ear_L/R`) & sprawled gecko limbs (`y = 0..20`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 8, 23, 29], [-20, 20, 16, 34, 21, 33], (wg) => {
      wg.ellipsoid(s * 8, 23, 29, 2.0, 2.0, 2.0, indigoScale);
      wg.vane(
        [s * 8, 24, 30],
        [s * 17, 31, 24],
        [s * 16, 18, 23],
        violetCrystal,
        fluoriteTeal,
        1.15
      );
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 15 : -16;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 11, 17, lz], [-25, 25, 10, 23, lz - 8, lz + 8], (wg) => {
        // Sprawled horizontal reptile femur/humerus jutting outward to x = ±20
        wg.sweep([[s * 11, 17, lz, 3.8, 3.6, 4.0], [s * 20, 14, lz + (front ? 2 : -2), 3.2, 3.0, 3.4]], indigoScale);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 20, 14, lz], [-28, 28, 0, 18, lz - 7, lz + 10], (wg) => {
        wg.sweep([[s * 20, 14, lz, 2.8, 2.8, 3.0], [s * 21, 2.2, lz + 1, 2.6, 2.2, 2.8]], indigoScale);
        // Splayed turquoise gecko suction-pad toes on y = 0..2!
        for (const [tx, tz] of [
          [-3, 5],
          [0, 6],
          [3, 5],
          [s * 4, 1],
        ]) {
          wg.line([[s * 21, 2, lz + 1], [s * 21 + tx, 1, lz + tz]], fluoriteTeal, 1.2);
          wg.ellipsoid(s * 21 + tx, 1.2, lz + tz, 1.8, 1.2, 1.8, fluoriteTeal);
        }
      });
    }
  }

  // Long banded S-curving cavern lizard tail with crystal spines (`tail_0..2`, reaching z = -62!)
  wBone('tail_0', 'pelvis', [0, 18, -26], [-10, 10, 10, 31, -41, -23], (wg) => {
    wg.sweep([[0, 18, -26, 7.2, 5.6, 4.5], [2, 15, -38, 5.2, 4.4, 4.2]], lizardSkin);
    wg.sweep([[1, 21, -32, 1.6, 1.8, 1.8], [1, 28, -34, 0.9, 1.3, 1.3]], 0xb565ff, 'emissive_crystal');
  });
  wBone('tail_1', 'tail_0', [2, 15, -38], [-8, 10, 6, 24, -53, -35], (wg) => {
    wg.sweep([[2, 15, -38, 5.0, 4.2, 4.0], [-2, 10, -50, 3.4, 3.0, 3.5]], lizardSkin);
  });
  wBone('tail_2', 'tail_1', [-2, 10, -50], [-8, 6, 2, 16, -64, -47], (wg) => {
    wg.sweep([[-2, 10, -50, 3.2, 2.8, 3.2], [0, 5, -61, 1.5, 1.5, 2.2]], fluoriteTeal);
  });

  return complete();
}

/* ============================================================================
 * 13. `c9_pet_amber_glider_beast` (琥珀滑翔兽 — 24 sculpted bones = 24 DC <= 24 DC! vs = 0.019m)
 * Canopy gliding mount: warm cinnamon-amber spotted coat, 4-fold honey-gold
 * leaf-veined gliding patagia (`wings = [4, 4]`) with spherical socket overlaps,
 * sculpted oral cavity (incisors, tongue & closed pharynx), emerald saddle & rudder tail!
 * ========================================================================== */

function buildAmberGliderBeast(id, ctx) {
  const cinnamonCoat = paint('fur', 0x9c4c1a);
  const honeySpot = paint('fur', 0xf5b935);
  const creamBelly = paint('fur', 0xfef3d1);
  const amberPatagium = paint('silk', 0xe89a25);
  const amberDeep = paint('silk', 0xc77716);
  const veinGold = paint('glaze', 0xffe37a);
  const pharynxWall = paint('plaster', 0x541822);
  const palateRose = paint('glaze', 0xc23e4f);
  const tonguePink = paint('glaze', 0xf06578);
  const toothIvory = 0xfaf5e8;

  const gliderCoat = (x, y, z) => {
    if (y < 23) return creamBelly(x, y, z);
    const rosette = ((Math.floor(x / 3) * 7 + Math.floor(z / 3) * 13) % 6) === 0;
    return rosette ? honeySpot(x, y, z) : cinnamonCoat(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.019, 'avian', ctx, { pace: 3 });

  wBone('pelvis', 'root', [0, 27, -15], [-14, 14, 17, 38, -28, 1], (wg) => {
    wg.ellipsoid(0, 27, -15, 9.2, 8.2, 11.2, gliderCoat);
    wg.ellipsoid(0, 27, -3, 8.0, 7.2, 3.5, gliderCoat);
    pruneBone6Connected(wg.raw);
  });

  wBone('torso', 'pelvis', [0, 27, -3], [-15, 15, 17, 43, -7, 23], (wg) => {
    wg.ellipsoid(0, 28, 8, 9.8, 8.8, 13.5, gliderCoat);
    sculptMountSaddle(wg, {
      yTop: 36,
      zCenter: 5,
      rx: 8.8,
      lenZ: 7,
      padMat: TACK.emeraldVelvet,
      leatherMat: TACK.warmLeather,
      trimMat: veinGold,
      metalMat: TACK.brightGold,
      stirrupDrop: 11,
    });
    pruneBone6Connected(wg.raw);
  });

  wBone('neck_0', 'torso', [0, 31, 18], [-10, 10, 23, 42, 13, 28], (wg) => {
    wg.sweep([[0, 31, 18, 7.0, 6.8, 5.2], [0, 36, 24, 5.8, 5.8, 4.8]], gliderCoat);
    pruneBone6Connected(wg.raw);
  });

  // Expressive glider head with large nocturnal ears, closed pharyngeal throat back-wall, palate & incisors!
  wBone('head', 'neck_0', [0, 36, 24], [-14, 14, 30, 50, 19, 40], (wg) => {
    wg.ellipsoid(0, 37, 28, 6.2, 5.8, 6.2, (x, y, z) =>
      Math.abs(x) <= 1.5 && y > 38 ? creamBelly(x, y, z) : cinnamonCoat(x, y, z)
    );
    // Integrated large round nocturnal glider ears with honey inner pinnae
    for (const s of [-1, 1]) {
      wg.sweep([[s * 4, 40, 27, 2.0, 2.0, 1.8], [s * 8.5, 45.5, 26, 3.2, 3.8, 1.9]], cinnamonCoat);
      wg.ellipsoid(s * 8.5, 45.5, 27, 2.0, 2.4, 1.3, honeySpot);
      wg.ellipsoid(s * 4.8, 38, 31, 1.8, 2.2, 2.2, 0x161822);
      wg.set(s * 5, 39, 32, 0xffffff);
    }
    // Closed dark pharyngeal back-wall at z = 28..30 (zero void when jaw opens!)
    wg.box(-3, 32, 28, 3, 36, 30, pharynxWall);
    // Upper muzzle vault + sculpted crimson-rose upper palate & glider incisors
    wg.sweep([[0, 35.8, 31, 3.8, 2.6, 3.2], [0, 35.2, 36.2, 2.4, 2.0, 2.2]], creamBelly);
    wg.box(-2, 34, 31, 2, 34, 35, palateRose);
    wg.box(-1, 33, 36, 1, 34, 36, toothIvory);
    for (const s of [-1, 1]) {
      wg.set(s * 2, 33, 33, toothIvory);
    }
    wg.ellipsoid(0, 35.5, 38, 1.5, 1.3, 1.4, 0x291a14);
    pruneBone6Connected(wg.raw);
  });

  // Articulated lower jaw with pharyngeal hinge overlap, lower incisors & sculpted pink mammalian tongue!
  wBone('jaw', 'head', [0, 32, 29], [-6, 6, 28, 36, 26, 38], (wg) => {
    wg.box(-2, 31, 28, 2, 33, 30, pharynxWall);
    wg.sweep([[0, 31.6, 30, 2.8, 1.5, 3.0], [0, 31.6, 35.5, 1.8, 1.2, 2.2]], creamBelly);
    wg.box(-1, 32, 30, 1, 33, 35, tonguePink);
    wg.box(-1, 32, 36, 1, 33, 36, toothIvory);
    pruneBone6Connected(wg.raw);
  });

  // Four-fold honey-amber leaf-veined gliding patagium wings (wings = [4, 4]):
  // wing_L/R_shoulder -> wing_L/R_inner -> wing_L/R_wrist -> wing_L/R_tip with spherical socket overlaps!
  const gCuts = [9, 21, 34, 46, 56];
  const gRidge = (u) => 29 + Math.round(5 * ((u - 9) / 47));
  const gEdge = (u) => 12 - Math.round(12 * ((u - 9) / 47));
  const gChord = (u) => Math.max(6, Math.round(24 * (1 - 0.65 * Math.pow((u - 9) / 47, 1.15))));
  const gNames = ['shoulder', 'inner', 'wrist', 'tip'];
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (let i = 0; i < 4; i += 1) {
      const start = gCuts[i];
      const end = gCuts[i + 1];
      const bName = `wing_${side}_${gNames[i]}`;
      const pName = i === 0 ? 'torso' : `wing_${side}_${gNames[i - 1]}`;
      const xLo = s < 0 ? -end - 3 : start - 3;
      const xHi = s < 0 ? 3 - start : end + 3;
      wBone(bName, pName, [s * start, gRidge(start), gEdge(start)], [xLo, xHi, 22, 41, -20, 18], (wg) => {
        const rJ = 2.6 - i * 0.25;
        wg.ellipsoid(s * start, gRidge(start), gEdge(start), rJ, rJ, rJ, i < 2 ? cinnamonCoat : veinGold);
        wg.sweep(
          [
            [s * start, gRidge(start), gEdge(start), 2.2 - i * 0.2, 2.0 - i * 0.15, 2.2 - i * 0.2],
            [s * end, gRidge(end), gEdge(end), 1.7 - i * 0.15, 1.6 - i * 0.12, 1.7 - i * 0.15],
          ],
          i < 2 ? cinnamonCoat : veinGold
        );
        if (i === 2) {
          // Styliform wrist cartilage glider spur
          wg.sweep([[s * start, gRidge(start), gEdge(start), 1.4, 1.4, 1.4], [s * (start + 3), gRidge(start) + 3, gEdge(start) + 4, 1.0, 1.0, 1.0]], veinGold);
        }
        for (let u = start - 1; u <= end + (i < 3 ? 1 : 0); u += 1) {
          const wy = gRidge(u);
          const fz = gEdge(u);
          const chord = gChord(u);
          wg.box(s * u, wy - 1, fz - chord, s * u, wy, fz, (x, y, z) => {
            const d = fz - z;
            if (d <= 1 || d >= chord - 1 || (u + z) % 9 === 0) return veinGold(x, y, z);
            return d < chord * 0.5 ? amberPatagium(x, y, z) : amberDeep(x, y, z);
          });
        }
        pruneBone6Connected(wg.raw);
      });
    }

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 14 : -16;
      const bend = front ? -2 : 3;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 7, 23, lz], [-15, 15, 11, 28, lz - 7, lz + 7], (wg) => {
        wg.sweep([[s * 7, 23, lz, 3.4, 4.4, 3.8], [s * 8, 13, lz + bend, 2.4, 2.4, 2.4]], cinnamonCoat);
        pruneBone6Connected(wg.raw);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 8, 13, lz + bend], [-15, 15, 0, 16, lz - 5, lz + 10], (wg) => {
        wg.ellipsoid(s * 8, 13, lz + bend, 2.4, 2.4, 2.4, cinnamonCoat);
        wg.sweep([[s * 8, 13, lz + bend, 2.2, 2.2, 2.2], [s * 8, 2.2, lz + 1, 2.2, 1.8, 2.4]], cinnamonCoat);
        wg.ellipsoid(s * 8, 1.5, lz + 3, 2.8, 1.6, 3.6, honeySpot);
        wg.box(s * 8 - 1, 0, lz + 2, s * 8 + 1, 0, lz + 5, honeySpot);
        pruneBone6Connected(wg.raw);
      });
    }
  }

  wBone('tail_0', 'pelvis', [0, 28, -25], [-11, 11, 24, 33, -37, -22], (wg) => {
    wg.sweep([[0, 28, -25, 5.2, 2.2, 3.2], [0, 29, -34, 7.2, 2.0, 3.8]], cinnamonCoat);
    pruneBone6Connected(wg.raw);
  });
  wBone('tail_1', 'tail_0', [0, 29, -34], [-12, 12, 25, 34, -47, -31], (wg) => {
    wg.sweep([[0, 29, -34, 7.2, 2.0, 3.6], [0, 30, -44, 7.6, 1.9, 3.8]], (x, y, z) =>
      Math.abs(x) > 5 ? honeySpot(x, y, z) : cinnamonCoat(x, y, z)
    );
    pruneBone6Connected(wg.raw);
  });
  wBone('tail_2', 'tail_1', [0, 30, -44], [-10, 10, 26, 35, -56, -41], (wg) => {
    wg.sweep([[0, 30, -44, 7.0, 1.8, 3.4], [0, 31, -53, 4.2, 1.6, 2.8]], honeySpot);
    pruneBone6Connected(wg.raw);
  });

  return complete();
}
/* ============================================================================
 * 14. `c9_pet_redmane_crag_ram` (赤鬃攀岩羊 — `quadruped`, `0.019m`, 19 nodes)
 * Basalt-grey & ash-white mountain bighorn ram, blazing fiery-crimson standing
 * neck-and-chest mane, massive 1.5-turn ridged amber spiral bighorn horns curling
 * past the cheeks, and brass-studded alpine climbing saddle!
 * ========================================================================== */

function buildRedmaneCragRam(id, ctx) {
  const cragGrey = paint('fur', 0x6c6864);
  const ashWhite = paint('fur', 0xe6e2dc);
  const crimsonMane = paint('fur', 0xc22525);
  const flameMane = paint('fur', 0xe85a24);
  const amberHorn = paint('endgrain', 0xc99648);
  const darkRidge = paint('ashlar', 0x4f361b);

  const ramCoat = (x, y, z) => (y < 29 || z < -20 ? ashWhite(x, y, z) : cragGrey(x, y, z));

  const { wBone, complete } = createWorldRig(id, 0.019, 'quadruped', ctx);

  wBone('pelvis', 'root', [0, 37, -15], [-15, 15, 25, 50, -29, 1], (wg) => {
    wg.ellipsoid(0, 38, -15, 10.6, 10.4, 11.8, ramCoat);
    wg.ellipsoid(0, 38, -3, 9.2, 9.0, 3.8, ramCoat);
  });

  // Compact muscular crag-ram torso, fiery shoulder mane crest & studded alpine saddle (`torso`)
  wBone('torso', 'pelvis', [0, 38, -3], [-17, 17, 24, 58, -7, 23], (wg) => {
    wg.ellipsoid(0, 39, 8, 11.8, 11.4, 13.5, ramCoat);
    sculptMountSaddle(wg, {
      yTop: 50,
      zCenter: 4,
      rx: 10.8,
      lenZ: 8,
      padMat: TACK.royalBlueVelvet,
      leatherMat: TACK.darkLeather,
      trimMat: crimsonMane,
      metalMat: TACK.brightGold,
      stirrupDrop: 13,
    });
    // Blazing crimson dorsal-shoulder crest & chest beard apron
    wg.sweep([[0, 50, 12, 3.5, 4.2, 4.5], [0, 55, 17, 4.2, 4.8, 4.5]], flameMane);
    wg.ellipsoid(0, 35, 19, 6.8, 7.5, 5.2, crimsonMane);
  });

  // Thick battering-ram neck cloaked in fiery red-copper mane (`neck_0`)
  wBone('neck_0', 'torso', [0, 44, 17], [-13, 13, 30, 62, 12, 28], (wg) => {
    wg.sweep([[0, 44, 17, 8.8, 9.2, 6.0], [0, 52, 23, 7.4, 7.8, 5.5]], crimsonMane);
    wg.sweep([[0, 53, 16, 3.2, 4.5, 4.5], [0, 59, 21, 2.8, 4.2, 4.2]], flameMane);
    wg.sweep([[0, 39, 21, 5.2, 6.5, 4.5], [0, 33, 22, 3.8, 4.5, 3.8]], crimsonMane);
  });

  // Reinforced bighorn skull crowned by massive 1.5-turn ridged spiral amber horns (`head`)
  wBone('head', 'neck_0', [0, 53, 23], [-24, 24, 42, 74, 14, 42], (wg) => {
    wg.ellipsoid(0, 54, 27, 6.4, 6.2, 6.8, cragGrey);
    wg.sweep([[0, 52, 31, 4.6, 4.2, 4.2], [0, 50, 37, 3.4, 3.2, 3.0]], ashWhite);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5.4, 55, 29, 1.5, 1.6, 1.8, 0xf2a824);
      wg.set(s * 5, 55, 30, 0x161414);

      // Massive 3D spiral bighorn ram horn curling up, out, back, down & forward past cheeks!
      const spiral = [
        [s * 3.5, 58, 26, 3.6, 3.6, 3.6],
        [s * 10, 66, 22, 3.4, 3.4, 3.4],
        [s * 16, 63, 17, 3.0, 3.0, 3.0],
        [s * 19, 52, 19, 2.6, 2.6, 2.6],
        [s * 18, 45, 27, 2.2, 2.2, 2.2],
        [s * 15, 49, 34, 1.6, 1.6, 1.6],
      ];
      wg.sweep(
        spiral,
        (x, y, z) => ((Math.abs(x) + y + z) % 4 === 0 ? darkRidge(x, y, z) : amberHorn(x, y, z))
      );
    }
  });

  wBone('jaw', 'head', [0, 48, 29], [-6, 6, 45, 52, 26, 39], (wg) => {
    wg.sweep([[0, 48.5, 30, 3.2, 2.0, 3.2], [0, 47.5, 36, 2.4, 1.8, 2.8]], ashWhite);
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    wBone(`ear_${side}`, 'head', [s * 6, 55, 24], [-14, 14, 51, 59, 20, 28], (wg) => {
      wg.sweep([[s * 6, 55, 24, 1.8, 1.8, 1.8], [s * 11, 54, 23, 1.5, 1.8, 1.6]], ashWhite);
    });

    for (const front of [true, false]) {
      const fKey = front ? 'F' : 'B';
      const lz = front ? 14 : -16;
      const bend = front ? -2 : 3;
      wBone(`leg_${fKey}${side}_upper`, front ? 'torso' : 'pelvis', [s * 7, 32, lz], [-14, 14, 16, 37, lz - 7, lz + 7], (wg) => {
        wg.sweep([[s * 7, 32, lz, 4.0, 5.2, 4.2], [s * 7, 18, lz + bend, 2.6, 2.6, 2.6]], cragGrey);
      });
      wBone(`leg_${fKey}${side}_lower`, `leg_${fKey}${side}_upper`, [s * 7, 18, lz + bend], [-13, 13, 0, 21, lz - 6, lz + 8], (wg) => {
        wg.sweep([[s * 7, 18, lz + bend, 2.3, 2.3, 2.3], [s * 7, 3, lz, 2.2, 2.0, 2.4]], ashWhite);
        wg.box(s * 7 - 2, 0, lz - 2, s * 7 + 2, 3, lz + 3, TACK.darkIron);
      });
    }
  }

  wBone('tail_0', 'pelvis', [0, 40, -25], [-5, 5, 36, 44, -31, -22], (wg) => {
    wg.sweep([[0, 40, -25, 2.6, 2.6, 2.4], [0, 38, -28, 2.4, 2.4, 2.2]], ashWhite);
  });
  wBone('tail_1', 'tail_0', [0, 38, -28], [-5, 5, 33, 41, -33, -25], (wg) => {
    wg.ellipsoid(0, 37, -29.5, 2.2, 2.2, 2.2, cragGrey);
  });
  wBone('tail_2', 'tail_1', [0, 36, -30], [-4, 4, 31, 39, -35, -27], (wg) => {
    wg.ellipsoid(0, 35, -31, 1.8, 2.0, 1.8, ashWhite);
  });

  return complete();
}

/* ============================================================================
 * Measured Tight LOD0 Spans & Contract-Compliant Part-1 Mount Upgrader
 * ========================================================================== */

const W06_C9_P1_BASE_CLIPS = ['idle', 'walk', 'run', 'attack', 'special'];

const W06_C9_PART1_MOTION_SPECS = Object.freeze({
  c9_pet_redplume_swift_strider: Object.freeze({
    rigType: 'avian',
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.04,
      sway: 0.048,
      lateral: 0.016,
      counter: 0.088,
      wingLag: 0.54,
      wingAsymmetry: 0.05,
      glideRatio: 0.26,
      tailLag: 0.58,
      crestLag: 0.36,
      breathHz: 0.48,
      breath: 0.008,
      curiosity: 0.28,
      idle: 'forage',
      windup: 0.34,
      strike: 0.15,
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
      'attack_charge',
      'attack_pounce',
      'attack_wing_gust',
      'attack_tail_sweep',
      'attack_stomp',
      'graze',
      'hit_flinch',
      'stagger',
      'roar',
      'sleep',
      'death',
    ]),
  }),
  c9_pet_amber_glider_beast: Object.freeze({
    rigType: 'avian',
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 1.68,
      sway: 0.042,
      lateral: 0.015,
      counter: 0.054,
      wingLag: 0.62,
      wingAsymmetry: 0.05,
      glideRatio: 0.72,
      tailLag: 0.68,
      crestLag: 0.28,
      breathHz: 0.44,
      breath: 0.007,
      curiosity: 0.32,
      idle: 'guard',
      windup: 0.38,
      strike: 0.16,
      recovery: 0.44,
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
});

export const PART1_RARE_MOUNT_V3_CONFIGS = Object.freeze({
  c9_pet_whiteear_snow_stag: {
    build: buildWhiteearSnowStag,
    vs: 0.02,
    span: [45, 114, 82],
    saddleY: 1.22,
  },
  c9_pet_silvermane_plate_steed: {
    build: buildSilvermanePlateSteed,
    vs: 0.021,
    span: [29, 88, 92],
    saddleY: 1.28,
  },
  c9_pet_redplume_swift_strider: {
    build: buildRedplumeSwiftStrider,
    vs: 0.02,
    span: [61, 98, 78],
    saddleY: 1.14,
  },
  c9_pet_blackhorn_plate_rhino: {
    build: buildBlackhornPlateRhino,
    vs: 0.023,
    span: [39, 60, 92],
    saddleY: 1.18,
  },
  c9_pet_starspot_highland_yak: {
    build: buildStarspotHighlandYak,
    vs: 0.022,
    span: [51, 53, 83],
    saddleY: 1.12,
  },
  c9_pet_frostblue_mane_wolf: {
    build: buildFrostblueManeWolf,
    vs: 0.019,
    span: [27, 67, 101],
    saddleY: 0.98,
  },
  c9_pet_copperplate_gear_steed: {
    build: buildCopperplateGearSteed,
    vs: 0.02,
    span: [29, 87, 88],
    saddleY: 1.18,
  },
  c9_pet_coral_bay_camel: {
    build: buildCoralBayCamel,
    vs: 0.022,
    span: [33, 83, 79],
    saddleY: 1.46,
  },
  c9_pet_jadesaddle_grove_elk: {
    build: buildJadesaddleGroveElk,
    vs: 0.022,
    span: [63, 91, 83],
    saddleY: 1.34,
  },
  c9_pet_goldstripe_dune_camel: {
    build: buildGoldstripeDuneCamel,
    vs: 0.023,
    span: [33, 83, 81],
    saddleY: 1.38,
  },
  c9_pet_greysail_twinsaddle_mule: {
    build: buildGreysailTwinsaddleMule,
    vs: 0.019,
    span: [33, 90, 77],
    saddleY: 1.06,
  },
  c9_pet_gloomcrystal_cavern_lizard: {
    build: buildGloomcrystalCavernLizard,
    vs: 0.02,
    span: [53, 39, 112],
    saddleY: 0.78,
  },
  c9_pet_amber_glider_beast: {
    build: buildAmberGliderBeast,
    vs: 0.019,
    span: [115, 50, 95],
    saddleY: 0.76,
  },
  c9_pet_redmane_crag_ram: {
    build: buildRedmaneCragRam,
    vs: 0.019,
    span: [43, 70, 73],
    saddleY: 1.0,
  },
});

export const PART1_RARE_MOUNT_IDS = Object.freeze(Object.keys(PART1_RARE_MOUNT_V3_CONFIGS));

export function upgradeC9RareCompanionPart1Entry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const cfg = PART1_RARE_MOUNT_V3_CONFIGS[entry.id];
  if (!cfg) return entry;

  const motionCfg = W06_C9_PART1_MOTION_SPECS[entry.id];
  let buildFn = cfg.build;
  let span = cfg.span;
  let overrides = {};
  if (motionCfg) {
    const normalizedProfile = motionDNA(motionCfg.motionProfile, motionCfg.rigType);
    const fullActions = Object.freeze([...W06_C9_P1_BASE_CLIPS, ...motionCfg.availableActions]);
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
      if (s.socketId === 'saddle_seat') {
        return Object.freeze({
          ...s,
          position: Object.freeze({ x: 0, y: round4(cfg.saddleY), z: round4(s.position.z) }),
        });
      }
      if (s.socketId === 'rein_grip') {
        return Object.freeze({
          ...s,
          position: Object.freeze({ x: 0, y: round4(b.max.y * 0.72), z: round4(b.max.z * 0.46) }),
        });
      }
      if (s.socketId === 'saddlebag_hook') {
        return Object.freeze({
          ...s,
          position: Object.freeze({ x: round4(b.max.x * 0.76), y: round4(b.max.y * 0.52), z: -0.16 }),
        });
      }
      if (s.socketId === 'head_pat') {
        return Object.freeze({
          ...s,
          position: Object.freeze({ x: 0, y: round4(b.max.y * 0.84), z: round4(b.max.z * 0.78) }),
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
