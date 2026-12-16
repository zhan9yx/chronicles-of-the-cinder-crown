/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/mastercraftPart2.js
 * 霸主巨兽与霸主锻造武具包后半卷二十四项第三代微体素精雕模块
 * 涵盖八头跨生态区多关节可动霸主巨兽与十六件霸主素材锻造神兵防具，
 * 严守官方霜翼冰脊龙金标与前半卷二十四项零改动铁律，实现整包四十八项满贯收官。
 */

import { motionDNA } from '../../../../core/creature_motion/CreatureMotionDNA.js';
import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  countershadePaint,
  createV3ApexRig,
  dualTonePaint,
  turnAxisY,
} from './apexVoxelMesher.js';

const MAT_BASE = 1;
const MAT_ACCENT = 'apex_v3_accent';
const MAT_GARMENT_DYE = 1;
const MAT_GARMENT_FIXED = 'c7_apex_garment_plate_trim_shared';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function qPaint(kind, hex, q = 2) {
  const fn = paint(kind, hex);
  return (x, y, z) =>
    fn(
      Math.floor(x / q) * q,
      Math.floor(y / q) * q,
      Math.floor(z / q) * q
    );
}

function parseHexInput(raw, fallbackHex) {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw & 0xffffff;
  }
  if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(/^#|^0x/i, '');
    if (/^[0-9a-f]{6}$/i.test(cleaned)) {
      return Number.parseInt(cleaned, 16) & 0xffffff;
    }
  }
  return fallbackHex & 0xffffff;
}

function resolveApexGarmentDyes(ctx, defaultPri, defaultSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseHexInput(rawPri, defaultPri),
    secHex: parseHexInput(rawSec, defaultSec),
  };
}

function sweepWorld(w, pts, r0, r1, color, mat = MAT_BASE) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.max(
      2,
      Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))
    );
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const gt = (i - 1 + u) / (pts.length - 1);
      const r = Math.max(0.9, r0 + (r1 - r0) * gt);
      w.ellipsoid(
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        r,
        r,
        r,
        color,
        mat
      );
    }
  }
}

function sheetWorld(w, pA, pB, pC, color, r = 0.9, mat = MAT_BASE) {
  const n = Math.max(
    14,
    Math.ceil(
      Math.max(
        Math.hypot(pB[0] - pA[0], pB[1] - pA[1], pB[2] - pA[2]),
        Math.hypot(pC[0] - pA[0], pC[1] - pA[1], pC[2] - pA[2]),
        Math.hypot(pC[0] - pB[0], pC[1] - pB[1], pC[2] - pB[2])
      ) * 1.35
    )
  );
  for (let i = 0; i <= n; i += 1) {
    const u = i / n;
    w.strand(
      [
        [
          pA[0] + (pB[0] - pA[0]) * u,
          pA[1] + (pB[1] - pA[1]) * u,
          pA[2] + (pB[2] - pA[2]) * u,
        ],
        [
          pA[0] + (pC[0] - pA[0]) * u,
          pA[1] + (pC[1] - pA[1]) * u,
          pA[2] + (pC[2] - pA[2]) * u,
        ],
      ],
      color,
      r,
      mat
    );
  }
}

function sweepLocal(g, pts, r0, r1, color, mat = MAT_BASE) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.max(
      2,
      Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.2)
    );
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const gt = (i - 1 + u) / (pts.length - 1);
      const r = Math.max(0.85, r0 + (r1 - r0) * gt);
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        r,
        r,
        r,
        color,
        mat
      );
    }
  }
}

function coordsOfIdx(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridge6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_GARMENT_DYE) {
  let x = ax;
  let y = ay;
  let z = az;
  while (x !== bx || y !== by || z !== bz) {
    if (x !== bx) x += bx > x ? 1 : -1;
    else if (y !== by) y += by > y ? 1 : -1;
    else if (z !== bz) z += bz > z ? 1 : -1;
    if (!g.isSolid(x, y, z)) {
      const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      g.set(x, y, z, c, mat);
    }
  }
}

function weldDrape(g, uSteps, vSteps, liningOffset, liningColorFn, mat = MAT_GARMENT_DYE) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length !== cols * rows) return;

  for (let iv = 0; iv < rows; iv += 1) {
    for (let iu = 0; iu < cols; iu += 1) {
      const [x, y, z] = coordsOfIdx(g, sheet[iv * cols + iu]);
      if (iu + 1 < cols) {
        const [nx, ny, nz] = coordsOfIdx(g, sheet[iv * cols + iu + 1]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridge6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
      if (iv + 1 < rows) {
        const [nx, ny, nz] = coordsOfIdx(g, sheet[(iv + 1) * cols + iu]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridge6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
    }
  }

  if (!liningOffset) return;
  const [ox, oy, oz] = liningOffset;
  for (let i = 0; i < sheet.length; i += 1) {
    const [x, y, z] = coordsOfIdx(g, sheet[i]);
    const lx = clampInt(x + ox, 1, g.dimX - 2);
    const ly = clampInt(y + oy, 1, g.dimY - 2);
    const lz = clampInt(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
    }
  }
}

function stampBevelPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_GARMENT_FIXED) {
  for (let y = y0; y <= y1; y += 1) {
    const topDist = y1 - y;
    const inset = topDist < bevel ? bevel - topDist : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) +
          Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function finalizeGearGrid(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

/* ============================================================================
 * 第一部分：八头多关节动态霸主巨兽（Part 2 / 2 剩余巨兽全量 V3 升级）
 * ========================================================================== */

/**
 * 1. c7_apex_coralback_seaturtle（珊甲巨海龟）
 * 超大型深海生态霸主（colossal_megafauna, vs = 0.032m <= 0.036m）：
 * 标准 quadruped 全套 18 强制关节 + 4 片宽大海翼鳍掌共 23 骨骼节点，支持五段动作（含 graze）。
 */
function buildCoralbackSeaturtleV3(id, ctx) {
  const vs = 0.032;
  const r = createV3ApexRig(id, vs, 'quadruped', ctx, {
    motionProfile: APEX_W02_PART2_DESCRIPTORS.c7_apex_coralback_seaturtle.motionProfile,
    availableActions: APEX_W02_PART2_DESCRIPTORS.c7_apex_coralback_seaturtle.availableActions,
    solve(n, t, clip, _params, { beat, attack, stride, swing }) {
      if (n.name.startsWith('leg_')) {
        n.rotation.z = n.side * (0.14 + stride * 0.36 * swing);
        n.rotation.y = n.side * stride * 0.28 * Math.cos(beat + n.phase);
      } else if (n.name.startsWith('foot_')) {
        n.rotation.z = n.side * (0.18 * Math.sin(beat + n.phase) + 0.22 * attack);
      }
    },
  });

  const shellTeal = dualTonePaint('ashlar', 0x0f4c48, 'scale', 0x166962, 5);
  const plastronGold = qPaint('ashlar', 0xe8d096, 2);
  const flipperHide = countershadePaint('scale', 0x0e5a54, 0x178077, 0xbfe3d8, 16, 12);
  const coralCyan = qPaint('glaze', 0x26d9e8, 2);
  const coralRose = qPaint('glaze', 0xf2496b, 2);
  const coralAmber = qPaint('glaze', 0xf59238, 2);
  const beakIvory = qPaint('endgrain', 0xf5ead0, 2);

  r.bone('root', null, [0, 0, 0]);

  r.worldBone('pelvis', 'root', [0, 22, -24], [-38, 8, -54], [38, 56, 2], (w) => {
    w.ellipsoid(0, 22, -24, 34, 14, 27, (x, y, z) =>
      y < 15 ? plastronGold(x, y, z) : shellTeal(x, y, z)
    );
    /* 后甲缘锯齿盾板与橙红扇形珊瑚群 */
    for (const s of [-1, 1]) {
      sweepWorld(w, [[s * 14, 32, -30], [s * 24, 48, -38], [s * 29, 53, -43]], 4.0, 1.4, coralAmber, MAT_ACCENT);
      sweepWorld(w, [[s * 20, 30, -16], [s * 30, 44, -20]], 3.5, 1.3, coralRose, MAT_ACCENT);
    }
    sweepWorld(w, [[0, 34, -34], [0, 51, -46]], 4.2, 1.5, coralCyan, MAT_ACCENT);
  });

  r.worldBone('torso', 'pelvis', [0, 24, -4], [-42, 8, -10], [42, 74, 46], (w) => {
    w.ellipsoid(0, 24, 16, 38, 17, 29, (x, y, z) =>
      y < 15 ? plastronGold(x, y, z) : shellTeal(x, y, z)
    );
    /* 龟背高耸鹿角青晶珊瑚主峰与两侧玫瑰脑珊瑚礁丛 */
    sweepWorld(w, [[0, 37, 14], [0, 58, 8], [0, 71, 2]], 5.5, 1.6, coralCyan, MAT_ACCENT);
    for (const s of [-1, 1]) {
      sweepWorld(w, [[0, 52, 10], [s * 14, 68, 4]], 3.2, 1.3, coralCyan, MAT_ACCENT);
      sweepWorld(w, [[s * 16, 35, 22], [s * 26, 56, 26]], 4.2, 1.5, coralRose, MAT_ACCENT);
      sweepWorld(w, [[s * 22, 33, 6], [s * 33, 50, 2]], 3.6, 1.3, coralAmber, MAT_ACCENT);
      w.ellipsoid(s * 11, 38, 28, 5.5, 4.5, 5.5, coralAmber, MAT_ACCENT);
    }
  });

  r.worldBone('neck_0', 'torso', [0, 21, 40], [-14, 11, 35], [14, 34, 58], (w) => {
    sweepWorld(w, [[0, 21, 39], [0, 25, 55]], 10.5, 9.0, flipperHide);
  });

  r.worldBone('head', 'neck_0', [0, 25, 55], [-16, 17, 50], [16, 42, 82], (w) => {
    w.ellipsoid(0, 27, 63, 12, 9.5, 13, flipperHide);
    /* 鹰嘴龟钩曲角质上喙与藤壶眉骨 */
    sweepWorld(w, [[0, 25, 72], [0, 21, 79]], 6.8, 2.2, beakIvory);
    for (const s of [-1, 1]) {
      w.ellipsoid(s * 10, 29, 66, 2.2, 2.4, 2.8, 0xffd166, MAT_ACCENT);
      sweepWorld(w, [[s * 6, 34, 60], [s * 10, 39, 55]], 2.6, 1.1, coralCyan, MAT_ACCENT);
      for (const fz of [65, 70, 74]) {
        sweepWorld(w, [[s * 5.2, 22, fz], [s * 5.2, 19.5, fz]], 1.2, 0.8, beakIvory);
      }
    }
    // Sealed pharyngeal throat back-wall & upper palate
    w.ellipsoid(0, 22, 57, 6.8, 4.4, 4.0, 0x26141a);
    w.ellipsoid(0, 22, 66, 6.0, 1.8, 7.2, 0x7d323e);
  });

  r.worldBone('jaw', 'head', [0, 19, 58], [-10, 12, 54], [10, 23, 77], (w) => {
    w.ellipsoid(0, 17, 65, 7.5, 3.6, 10, beakIvory);
    w.ellipsoid(0, 19, 57, 5.6, 2.2, 3.6, 0x26141a);
    w.ellipsoid(0, 19, 65, 4.8, 1.6, 7.6, 0xab4452);
    for (const s of [-1, 1]) {
      for (const fz of [66, 71]) {
        sweepWorld(w, [[s * 4.8, 19, fz], [s * 4.8, 21, fz]], 1.1, 0.7, beakIvory);
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    r.worldBone(
      `ear_${side}`,
      'head',
      [s * 10, 28, 56],
      [s < 0 ? -24 : 7, 23, 44],
      [s < 0 ? -7 : 24, 36, 59],
      (w) => {
        sheetWorld(w, [s * 10, 28, 56], [s * 22, 34, 46], [s * 18, 24, 48], coralRose, 1.3);
      }
    );

    for (const front of [true, false]) {
      const key = `leg_${front ? 'F' : 'B'}${side}`;
      const rootX = s * (front ? 32 : 28);
      const midX = s * (front ? 52 : 44);
      const tipX = s * (front ? 78 : 60);
      const lz = front ? 24 : -26;
      r.worldBone(
        `${key}_upper`,
        front ? 'torso' : 'pelvis',
        [rootX, 18, lz],
        [Math.min(rootX, midX) - 6, 8, lz - 12],
        [Math.max(rootX, midX) + 6, 25, lz + 12],
        (w) => {
          sweepWorld(w, [[rootX, 18, lz], [midX, 12, lz - 3]], front ? 8.0 : 6.8, front ? 6.4 : 5.2, flipperHide);
        }
      );
      r.worldBone(
        `${key}_lower`,
        `${key}_upper`,
        [midX, 12, lz - 3],
        [Math.min(midX, tipX) - 6, 3, lz - 18],
        [Math.max(midX, tipX) + 6, 17, lz + 8],
        (w) => {
          sweepWorld(w, [[midX, 12, lz - 3], [Math.round((midX + tipX) * 0.5), 6, lz - 9]], 6.0, 4.5, flipperHide);
        }
      );
      r.worldBone(
        `foot_${front ? 'F' : 'B'}${side}`,
        `${key}_lower`,
        [Math.round((midX + tipX) * 0.5), 6, lz - 9],
        [Math.min(midX, tipX) - 8, 0, lz - 28],
        [Math.max(midX, tipX) + 8, 10, lz + 4],
        (w) => {
          const ax = Math.round((midX + tipX) * 0.5);
          sheetWorld(w, [ax, 6, lz - 6], [tipX, 1, lz - 25], [ax + s * 4, 2, lz - 22], flipperHide, 1.8);
          w.ellipsoid(ax + s * 3, 2.5, lz - 10, 5.5, 2.5, 6.0, shellTeal);
        }
      );
    }
  }

  r.worldBone('tail_0', 'pelvis', [0, 18, -48], [-9, 11, -68], [9, 25, -44], (w) => {
    sweepWorld(w, [[0, 18, -47], [0, 15, -65]], 7.2, 5.4, flipperHide);
  });
  r.worldBone('tail_1', 'tail_0', [0, 15, -65], [-7, 9, -82], [7, 21, -61], (w) => {
    sweepWorld(w, [[0, 15, -64], [0, 12, -79]], 5.2, 3.8, flipperHide);
  });
  r.worldBone('tail_2', 'tail_1', [0, 12, -79], [-9, 6, -98], [9, 22, -75], (w) => {
    sweepWorld(w, [[0, 12, -78], [0, 11, -94]], 3.8, 2.0, shellTeal);
    sweepWorld(w, [[0, 14, -84], [0, 20, -95]], 2.4, 1.1, coralCyan);
  });

  return r.complete();
}

/**
 * 2. c7_apex_magmacrown_tyrant（熔冠暴君蜥）
 * 火山熔岩霸主暴龙巨蜥（colossal_megafauna, vs = 0.032m <= 0.036m）：
 * 标准 biped 19 骨骼节点（>= 12）+ roar 咆哮五段动作，头顶五峰炽热熔岩王冠。
 */
function buildMagmacrownTyrantV3(id, ctx) {
  const vs = 0.032;
  const r = createV3ApexRig(id, vs, 'biped', ctx, {
    motionProfile: APEX_W02_PART2_DESCRIPTORS.c7_apex_magmacrown_tyrant.motionProfile,
    availableActions: APEX_W02_PART2_DESCRIPTORS.c7_apex_magmacrown_tyrant.availableActions,
    solve(n, t, clip, _params, { attack, breath }) {
      if (clip === 'roar') {
        if (n.name === 'head') n.rotation.x = -0.34 + 0.08 * Math.sin(6 * t);
        if (n.name === 'neck_0') n.rotation.x = -0.22;
        if (n.name.startsWith('arm_')) n.rotation.x = -0.45 + 0.15 * breath;
      } else if (n.name.startsWith('arm_') && clip === 'attack') {
        n.rotation.x = -0.6 * attack;
      }
    },
  });

  const basaltScale = countershadePaint('scale', 0x221f26, 0x8c1d18, 0xd96b1b, 56, 26);
  const obsidianArmor = dualTonePaint('ashlar', 0x1c191f, 'scale', 0x4a1818, 4);
  const magmaCrown = dualTonePaint('glaze', 0xff6a14, 'glaze', 0xffe047, 3);
  const fangBone = qPaint('endgrain', 0xfaf5e8, 2);

  r.bone('root', null, [0, 0, 0]);

  r.worldBone('pelvis', 'root', [0, 50, -18], [-24, 30, -44], [24, 78, 8], (w) => {
    w.ellipsoid(0, 50, -18, 20, 19, 24, basaltScale);
    for (const z of [-34, -22, -10]) {
      sweepWorld(w, [[0, 66, z], [0, 76, z - 5]], 3.4, 1.2, magmaCrown, MAT_ACCENT);
    }
  });

  r.worldBone('torso', 'pelvis', [0, 55, 4], [-26, 32, -2], [26, 86, 44], (w) => {
    w.ellipsoid(0, 55, 20, 22, 22, 23, basaltScale);
    for (const z of [6, 18, 30]) {
      sweepWorld(w, [[0, 73, z], [0, 84, z - 5]], 3.6, 1.2, magmaCrown, MAT_ACCENT);
    }
    for (const s of [-1, 1]) {
      w.ellipsoid(s * 18, 60, 22, 5.0, 5.5, 14, obsidianArmor);
    }
  });

  r.worldBone('neck_0', 'torso', [0, 63, 38], [-18, 46, 33], [18, 86, 58], (w) => {
    sweepWorld(w, [[0, 61, 37], [0, 71, 54]], 15, 13.5, basaltScale);
    sweepWorld(w, [[0, 75, 45], [0, 84, 40]], 3.0, 1.1, magmaCrown);
  });

  r.worldBone('head', 'neck_0', [0, 71, 54], [-20, 56, 48], [20, 114, 94], (w) => {
    /* 宽厚方吻暴君龙颅与上颌锯齿巨牙 */
    w.ellipsoid(0, 73, 66, 15, 13, 15, obsidianArmor);
    w.ellipsoid(0, 70, 80, 11.5, 10, 12, basaltScale);
    for (const s of [-1, 1]) {
      w.ellipsoid(s * 12, 76, 69, 2.4, 2.4, 3.0, 0xffe659, MAT_ACCENT);
      for (const fz of [70, 76, 82, 87]) {
        sweepWorld(w, [[s * 8, 63, fz], [s * 8, 58, fz + 1]], 1.8, 0.9, fangBone);
      }
    }
    /* 标志性五峰炽燃熔岩棘冠（y = 82..112） */
    sweepWorld(w, [[0, 83, 66], [0, 111, 54]], 4.8, 1.4, magmaCrown, MAT_ACCENT);
    for (const s of [-1, 1]) {
      sweepWorld(w, [[s * 6, 82, 65], [s * 12, 105, 53]], 3.8, 1.2, magmaCrown, MAT_ACCENT);
      sweepWorld(w, [[s * 11, 79, 63], [s * 17, 96, 52]], 3.2, 1.1, magmaCrown, MAT_ACCENT);
    }
    // Sealed pharyngeal throat back-wall & upper palate
    w.ellipsoid(0, 64, 59, 8.8, 5.8, 4.8, 0x2b0e10);
    w.ellipsoid(0, 63, 72, 7.6, 2.0, 10.5, 0x7a1f1b);
  });

  r.worldBone('jaw', 'head', [0, 60, 58], [-13, 48, 53], [13, 65, 89], (w) => {
    w.ellipsoid(0, 56, 71, 9.5, 5.2, 16, obsidianArmor);
    w.ellipsoid(0, 58, 59, 7.4, 3.2, 4.2, 0x2b0e10);
    w.ellipsoid(0, 58, 70, 6.0, 2.6, 11, magmaCrown, MAT_ACCENT);
    for (const s of [-1, 1]) {
      for (const fz of [72, 79, 85]) {
        sweepWorld(w, [[s * 7, 59, fz], [s * 7, 63, fz]], 1.6, 0.9, fangBone);
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    /* 短悍双爪暴龙前肢 */
    r.worldBone(
      `arm_${side}_upper`,
      'torso',
      [s * 18, 50, 32],
      [s < 0 ? -28 : 14, 38, 28],
      [s < 0 ? -14 : 28, 55, 44],
      (w) => {
        sweepWorld(w, [[s * 18, 50, 32], [s * 22, 41, 40]], 4.8, 3.6, obsidianArmor);
      }
    );
    r.worldBone(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [s * 22, 41, 40],
      [s < 0 ? -28 : 16, 30, 37],
      [s < 0 ? -16 : 28, 45, 53],
      (w) => {
        sweepWorld(w, [[s * 22, 41, 40], [s * 21, 34, 48]], 3.5, 2.4, obsidianArmor);
        sweepWorld(w, [[s * 20, 34, 48], [s * 19, 31, 51]], 1.4, 0.9, fangBone);
        sweepWorld(w, [[s * 23, 34, 48], [s * 22, 31, 51]], 1.4, 0.9, fangBone);
      }
    );

    /* 反关节巨型兽脚类后肢与三趾黑曜钩爪（接地 y = 0） */
    const hx = s * 16;
    r.worldBone(
      `leg_B${side}_upper`,
      'pelvis',
      [hx, 46, -16],
      [hx - 11, 22, -26],
      [hx + 11, 53, 2],
      (w) => {
        sweepWorld(w, [[hx, 47, -16], [hx + s * 2, 25, -4]], 10.0, 7.2, basaltScale);
      }
    );
    r.worldBone(
      `leg_B${side}_lower`,
      `leg_B${side}_upper`,
      [hx + s * 2, 25, -4],
      [hx - 9, 5, -24],
      [hx + 11, 30, 2],
      (w) => {
        sweepWorld(w, [[hx + s * 2, 26, -4], [hx + s * 2, 14, -18], [hx + s * 2, 7, -10]], 6.8, 4.8, obsidianArmor);
      }
    );
    r.worldBone(
      `foot_B${side}`,
      `leg_B${side}_lower`,
      [hx + s * 2, 7, -10],
      [hx - 11, 0, -20],
      [hx + 13, 10, 10],
      (w) => {
        const fx = hx + s * 2;
        w.ellipsoid(fx, 4.2, -5, 7.2, 4.2, 8.0, obsidianArmor);
        for (const tx of [-5, 0, 5]) {
          sweepWorld(w, [[fx + tx, 3, 0], [fx + tx, 1, 8]], 2.2, 1.0, fangBone);
        }
      }
    );
  }

  r.worldBone('tail_0', 'pelvis', [0, 48, -40], [-15, 34, -74], [15, 64, -36], (w) => {
    sweepWorld(w, [[0, 48, -39], [0, 44, -70]], 13.5, 9.8, basaltScale);
    sweepWorld(w, [[0, 57, -54], [0, 63, -59]], 2.6, 1.0, magmaCrown);
  });
  r.worldBone('tail_1', 'tail_0', [0, 44, -70], [-11, 32, -102], [11, 56, -66], (w) => {
    sweepWorld(w, [[0, 44, -69], [0, 41, -98]], 9.6, 6.2, basaltScale);
  });
  r.worldBone('tail_2', 'tail_1', [0, 41, -98], [-8, 32, -130], [8, 52, -94], (w) => {
    sweepWorld(w, [[0, 41, -97], [0, 40, -126]], 6.0, 2.2, obsidianArmor);
    sweepWorld(w, [[0, 44, -112], [0, 50, -124]], 2.6, 1.1, magmaCrown, MAT_ACCENT);
  });

  return r.complete();
}

export const APEX_W02_PART2_DESCRIPTORS = Object.freeze({
  c7_apex_coralback_seaturtle: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'colossal_boss',
        idle: 'graze',
        strideHz: 0.76,
        breathHz: 0.24,
        breath: 0.022,
        sway: 0.045,
        lateral: 0.042,
        counter: 0.04,
        tailLag: 0.64,
        curiosity: 0.08,
        windup: 0.46,
        strike: 0.26,
        recovery: 0.76,
      },
      'quadruped'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'swim',
      'dive',
      'surface',
      'backstep',
      'graze',
      'attack_bite',
      'attack_charge',
      'attack_stomp',
      'attack_tail_sweep',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_magmacrown_tyrant: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'colossal_boss',
        idle: 'guard',
        strideHz: 0.88,
        breathHz: 0.26,
        breath: 0.022,
        sway: 0.052,
        lateral: 0.044,
        counter: 0.075,
        tailLag: 0.78,
        crestLag: 0.2,
        curiosity: 0.09,
        windup: 0.44,
        strike: 0.24,
        recovery: 0.72,
      },
      'biped'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_charge',
      'attack_stomp',
      'attack_breath',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_brimstone_twinsalamander: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'quadruped',
        idle: 'prowl',
        strideHz: 1.28,
        breathHz: 0.34,
        breath: 0.013,
        sway: 0.074,
        counter: 0.06,
        tailLag: 0.76,
        curiosity: 0.16,
        windup: 0.38,
        strike: 0.2,
        recovery: 0.58,
      },
      'quadruped'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'backstep',
      'graze',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_breath',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_gloomfungus_scythebug: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'crustacean_arachnid',
        idle: 'forage',
        strideHz: 1.72,
        breathHz: 0.36,
        breath: 0.011,
        sway: 0.062,
        lateral: 0.038,
        counter: 0.045,
        tailLag: 0.54,
        curiosity: 0.16,
        windup: 0.34,
        strike: 0.18,
        recovery: 0.52,
      },
      'arachnid'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'backstep',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_pounce',
      'attack_charge',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_darkmagnet_armorrhino: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'colossal_boss',
        idle: 'guard',
        strideHz: 0.84,
        breathHz: 0.25,
        breath: 0.02,
        sway: 0.042,
        lateral: 0.046,
        counter: 0.055,
        tailLag: 0.62,
        curiosity: 0.09,
        windup: 0.42,
        strike: 0.24,
        recovery: 0.72,
      },
      'quadruped'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'backstep',
      'graze',
      'attack_bite',
      'attack_charge',
      'attack_stomp',
      'attack_tail_sweep',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_ashplume_firebird: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'avian_winged',
        idle: 'preen',
        strideHz: 1.56,
        breathHz: 0.38,
        breath: 0.01,
        wingLag: 0.62,
        wingAsymmetry: 0.08,
        glideRatio: 0.54,
        tailLag: 0.64,
        curiosity: 0.14,
        windup: 0.34,
        strike: 0.18,
        recovery: 0.54,
      },
      'avian'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'attack_bite',
      'attack_pounce',
      'attack_wing_gust',
      'attack_breath',
      'attack_tail_sweep',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_blacksteel_taildrake: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'avian_winged',
        idle: 'guard',
        strideHz: 0.98,
        breathHz: 0.28,
        breath: 0.014,
        wingLag: 0.72,
        wingAsymmetry: 0.06,
        glideRatio: 0.38,
        tailLag: 0.82,
        curiosity: 0.09,
        windup: 0.42,
        strike: 0.24,
        recovery: 0.72,
      },
      'winged_drake'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_charge',
      'attack_pounce',
      'attack_wing_gust',
      'attack_breath',
      'attack_stomp',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
  c7_apex_crystalcluster_blinddrake: Object.freeze({
    motionProfile: motionDNA(
      {
        archetype: 'avian_winged',
        idle: 'prowl',
        strideHz: 1.18,
        breathHz: 0.32,
        breath: 0.012,
        wingLag: 0.66,
        wingAsymmetry: 0.07,
        glideRatio: 0.44,
        tailLag: 0.7,
        curiosity: 0.16,
        windup: 0.36,
        strike: 0.2,
        recovery: 0.6,
      },
      'winged_drake'
    ),
    availableActions: Object.freeze([
      'idle',
      'walk',
      'run',
      'attack',
      'special',
      'prowl',
      'backstep',
      'takeoff',
      'fly_flap',
      'fly_glide',
      'land',
      'attack_bite',
      'attack_claw_l',
      'attack_claw_r',
      'attack_tail_sweep',
      'attack_charge',
      'attack_pounce',
      'attack_wing_gust',
      'attack_breath',
      'attack_stomp',
      'roar',
      'hit_flinch',
      'stagger',
      'sleep',
      'death',
    ]),
  }),
});

function sculptFourFoldChordWing(r, s, side, cfg) {
  const names = ['shoulder', 'inner', 'wrist', 'tip'];
  const { cuts, ridge, edge, chordAt, sparPaint, upperPaint, lowerPaint, tipPaint, spurPaint } = cfg;
  const spanTotal = cuts[4] - cuts[0];

  for (let i = 0; i < 4; i += 1) {
    const start = cuts[i];
    const end = cuts[i + 1];
    const prefix = `wing_${side}_`;
    r.worldBone(
      prefix + names[i],
      i === 0 ? 'torso' : prefix + names[i - 1],
      [s * start, ridge(start), edge(start)],
      [s < 0 ? -end : start - 1, cfg.minY, cfg.minZ],
      [s < 0 ? 1 - start : end, cfg.maxY, cfg.maxZ],
      (w) => {
        for (let u = start - 1; u <= end; u += 1) {
          const along = (u - start) / Math.max(1, end - start);
          const spanU = (u - cuts[0]) / Math.max(1, spanTotal);
          const chord = chordAt(u, along, spanU);
          const top = ridge(u);
          const front = edge(u);
          let prev = top;
          for (let z = 0; z <= chord; z += 1) {
            const camber = Math.max(0, Math.sin(Math.PI * along));
            const y =
              top -
              camber *
                ((4.2 * z) / Math.max(1, chord) +
                  2.4 * Math.sin((Math.PI * z) / Math.max(1, chord)));
            const col =
              z < 3
                ? sparPaint
                : z > chord - 3
                  ? tipPaint
                  : z < chord * 0.44
                    ? upperPaint
                    : lowerPaint;
            const next = Math.round(y);
            for (let py = Math.min(prev, next) - 1; py <= Math.max(prev, next); py += 1) {
              w.set(s * u, py, front - z, col, MAT_BASE);
            }
            prev = next;
          }
        }
        sweepWorld(
          w,
          [
            [s * start, ridge(start), edge(start)],
            [s * end, ridge(end), edge(end)],
          ],
          i === 0 ? 2.8 : 2.2,
          i === 3 ? 1.2 : 1.7,
          sparPaint,
          MAT_BASE
        );
        const reach = chordAt(start, 0, (start - cuts[0]) / Math.max(1, spanTotal));
        sweepWorld(
          w,
          [
            [s * start, ridge(start), edge(start)],
            [s * (start + 3), ridge(start) - 2, edge(start) - reach + 3],
          ],
          1.8,
          1.0,
          sparPaint,
          MAT_BASE
        );
        if (i === 2 && spurPaint) {
          sweepWorld(
            w,
            [
              [s * start, ridge(start), edge(start)],
              [s * (start + 4), ridge(start) + 6, edge(start) + 5],
            ],
            2.1,
            1.0,
            spurPaint,
            MAT_BASE
          );
        }
      }
    );
  }
}

/**
 * 3. c7_apex_ashplume_firebird（灰烬火翼鸟）
 * 火山烟柱大型猛禽霸主（large_beast, vs = 0.022m <= 0.025m）：
 * V3.2 四折铰接火羽双翼（shoulder -> inner -> wrist -> tip, [4, 4]）与三翎流火长尾。
 */
function buildAshplumeFirebirdV3(id, ctx) {
  const vs = 0.022;
  const r = createV3ApexRig(id, vs, 'avian', ctx, {
    motionProfile: APEX_W02_PART2_DESCRIPTORS.c7_apex_ashplume_firebird.motionProfile,
    availableActions: APEX_W02_PART2_DESCRIPTORS.c7_apex_ashplume_firebird.availableActions,
    solve(n, t, clip, _params, { attack }) {
      if (n.name.startsWith('tail_')) {
        n.rotation.x = 0.08 * Math.sin(3 * t) + (clip === 'fly' ? 0.16 * Math.cos(4 * t) : 0);
      } else if (n.name === 'head' && clip === 'attack') {
        n.rotation.x = 0.35 * attack;
      }
    },
  });

  const ashPlumage = countershadePaint('feather', 0x38363d, 0x9e3616, 0xf7b963, 48, 22, 4);
  const cinderWing = dualTonePaint('feather', 0xd94e14, 'feather', 0x423d47, 5, 4);
  const emberGold = dualTonePaint('glaze', 0xff8c1a, 'feather', 0xffe45e, 4, 4);
  const raptorTalon = qPaint('ashlar', 0x242026, 4);
  const goldBeak = qPaint('metal', 0xf2b632, 4);

  r.bone('root', null, [0, 0, 0]);

  r.worldBone('pelvis', 'root', [0, 42, -14], [-16, 28, -32], [16, 58, 4], (w) => {
    w.ellipsoid(0, 42, -14, 13, 12, 16, ashPlumage);
  });

  r.worldBone('torso', 'pelvis', [0, 47, 2], [-20, 30, -4], [20, 68, 32], (w) => {
    w.ellipsoid(0, 48, 12, 16, 16, 18, ashPlumage);
    w.ellipsoid(0, 46, 24, 12, 11, 7, emberGold);
  });

  r.worldBone('neck_0', 'torso', [0, 58, 24], [-11, 48, 19], [11, 76, 39], (w) => {
    sweepWorld(w, [[0, 57, 23], [0, 70, 35]], 9.2, 7.6, ashPlumage);
  });

  r.worldBone('head', 'neck_0', [0, 70, 35], [-13, 62, 14], [13, 106, 58], (w) => {
    w.ellipsoid(0, 72, 41, 9.0, 8.2, 9.5, ashPlumage);
    sweepWorld(w, [[0, 71, 48], [0, 66, 56]], 4.4, 1.2, goldBeak);
    sweepWorld(w, [[0, 78, 38], [0, 96, 24], [0, 103, 17]], 3.0, 1.1, emberGold);
    for (const s of [-1, 1]) {
      w.ellipsoid(s * 7.5, 74, 43, 1.8, 2.0, 2.2, 0xfff3a1);
      sweepWorld(w, [[s * 4, 77, 38], [s * 9, 94, 23]], 2.4, 1.0, emberGold);
    }
  });

  r.worldBone('jaw', 'head', [0, 66, 42], [-6, 61, 38], [6, 69, 54], (w) => {
    sweepWorld(w, [[0, 66, 42], [0, 64, 52]], 3.2, 1.1, goldBeak);
  });

  const firebirdWingCfg = {
    cuts: [13, 40, 70, 98, 124],
    minY: 38,
    maxY: 74,
    minZ: -34,
    maxZ: 28,
    ridge: (u) => 56 + Math.round(7 * Math.sin((u - 13) * 0.035)),
    edge: (u) => 18 + Math.round(5 * Math.sin((u - 13) * 0.04) - 0.16 * (u - 13)),
    chordAt: (u, along, spanU) =>
      Math.floor(
        Math.min(
          16 + 0.95 * (u - 13),
          6 + Math.pow(Math.max(0, 1 - spanU), 0.55) * (36 - 6 * Math.sin(Math.PI * along))
        )
      ) + ((u >> 1) % 2 === 0 ? 2 : 0),
    sparPaint: ashPlumage,
    upperPaint: cinderWing,
    lowerPaint: emberGold,
    tipPaint: emberGold,
    spurPaint: goldBeak,
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    sculptFourFoldChordWing(r, s, side, firebirdWingCfg);

    const lx = s * 9;
    r.worldBone(
      `leg_B${side}_upper`,
      'pelvis',
      [lx, 36, -10],
      [lx - 7, 18, -18],
      [lx + 7, 41, 0],
      (w) => {
        sweepWorld(w, [[lx, 37, -10], [lx, 20, -5]], 5.2, 3.6, ashPlumage);
      }
    );
    r.worldBone(
      `leg_B${side}_lower`,
      `leg_B${side}_upper`,
      [lx, 20, -5],
      [lx - 6, 4, -15],
      [lx + 6, 24, 2],
      (w) => {
        sweepWorld(w, [[lx, 21, -5], [lx, 6, -9]], 3.2, 2.2, goldBeak);
      }
    );
    r.worldBone(
      `foot_B${side}`,
      `leg_B${side}_lower`,
      [lx, 6, -9],
      [lx - 8, 0, -18],
      [lx + 8, 9, 6],
      (w) => {
        w.ellipsoid(lx, 3.5, -8, 3.6, 2.8, 4.2, goldBeak);
        for (const tx of [-4, 0, 4]) {
          sweepWorld(w, [[lx + tx, 2.5, -5], [lx + tx, 1, 4]], 1.4, 0.9, raptorTalon);
        }
        sweepWorld(w, [[lx, 2.5, -11], [lx, 1, -16]], 1.4, 0.9, raptorTalon);
      }
    );
  }

  r.worldBone('tail_0', 'pelvis', [0, 42, -28], [-18, 32, -68], [18, 52, -24], (w) => {
    sheetWorld(w, [0, 43, -27], [-15, 38, -64], [15, 38, -64], cinderWing, 1.5);
    sweepWorld(w, [[0, 44, -27], [0, 42, -65]], 3.6, 2.4, emberGold);
  });
  r.worldBone('tail_1', 'tail_0', [0, 42, -65], [-24, 28, -104], [24, 52, -61], (w) => {
    sheetWorld(w, [0, 42, -64], [-21, 34, -100], [0, 38, -98], cinderWing, 1.3);
    sheetWorld(w, [0, 42, -64], [21, 34, -100], [0, 38, -98], cinderWing, 1.3);
    sweepWorld(w, [[0, 42, -64], [0, 41, -101]], 2.6, 1.8, emberGold);
  });
  r.worldBone('tail_2', 'tail_1', [0, 41, -101], [-26, 26, -138], [26, 54, -97], (w) => {
    sweepWorld(w, [[0, 41, -100], [0, 49, -135]], 2.4, 1.1, emberGold);
    for (const s of [-1, 1]) {
      sweepWorld(w, [[s * 6, 39, -100], [s * 22, 31, -132]], 2.2, 1.0, emberGold);
    }
  });

  return r.complete();
}

/**
 * 4. c7_apex_blacksteel_taildrake（黑钢锤尾龙）
 * 富铁火山矿脉重甲飞龙（colossal_megafauna, vs = 0.032m <= 0.036m）：
 * V3.2 四折黑钢飞翼（[4, 4], 翼展 7.20m）与尾端锻铁渣流星骨锤镶熔火裂纹。
 */
function buildBlacksteelTaildrakeV3(id, ctx) {
  const vs = 0.035;
  const r = createV3ApexRig(id, vs, 'winged_drake', ctx, {
    motionProfile: APEX_W02_PART2_DESCRIPTORS.c7_apex_blacksteel_taildrake.motionProfile,
    availableActions: APEX_W02_PART2_DESCRIPTORS.c7_apex_blacksteel_taildrake.availableActions,
    solve(n, t, _clip, _params, { attack, stride }) {
      if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.slice(5));
        n.rotation.y = (0.18 + 0.25 * stride) * Math.sin(t * 3.2 - idx * 0.55) + 0.45 * attack;
        n.rotation.x = 0.14 * attack;
      }
    },
  });

  const blackSteel = dualTonePaint('metal', 0x20232a, 'ashlar', 0x3b404c, 6, 4);
  const slagHide = countershadePaint('scale', 0x262930, 0x484d59, 0x8c8275, 42, 20, 4);
  const forgedBlade = qPaint('metal', 0xd6dce5, 4);
  const moltenSeam = qPaint('glaze', 0xff6b1a, 4);

  r.bone('root', null, [0, 0, 0]);

  r.worldBone('pelvis', 'root', [0, 40, -20], [-20, 22, -43], [20, 62, 4], (w) => {
    w.ellipsoid(0, 40, -20, 16, 15, 20, slagHide);
    for (const z of [-34, -21, -9]) {
      sweepWorld(w, [[0, 53, z], [0, 60, z - 4]], 2.8, 1.2, blackSteel);
    }
  });

  r.worldBone('torso', 'pelvis', [0, 43, 2], [-23, 24, -4], [23, 68, 38], (w) => {
    w.ellipsoid(0, 43, 16, 18.5, 17, 20, slagHide);
    for (const z of [4, 15, 26]) {
      sweepWorld(w, [[0, 57, z], [0, 65, z - 4]], 3.2, 1.2, forgedBlade);
    }
    for (const s of [-1, 1]) {
      w.ellipsoid(s * 16, 47, 18, 4.0, 5.0, 11.5, blackSteel);
      w.box(s * 17, 44, 11, s * 19, 48, 24, moltenSeam);
    }
  });

  r.worldBone('neck_0', 'torso', [0, 48, 34], [-15, 34, 30], [15, 66, 52], (w) => {
    sweepWorld(w, [[0, 47, 33], [0, 55, 49]], 11.5, 10.2, slagHide);
  });

  r.worldBone('head', 'neck_0', [0, 55, 49], [-17, 44, 42], [17, 79, 78], (w) => {
    w.ellipsoid(0, 57, 59, 11.5, 10, 12.5, blackSteel);
    w.ellipsoid(0, 54, 70, 8.5, 6.8, 7.8, blackSteel);
    for (const s of [-1, 1]) {
      w.ellipsoid(s * 9, 60, 62, 2.0, 2.0, 2.5, 0xff9f1c);
      sweepWorld(w, [[s * 7, 63, 55], [s * 14, 76, 45]], 3.2, 1.1, forgedBlade);
      for (const fz of [63, 69, 74]) {
        sweepWorld(w, [[s * 6, 49, fz], [s * 6, 46, fz]], 1.5, 0.9, forgedBlade);
      }
    }
  });

  r.worldBone('jaw', 'head', [0, 47, 53], [-10, 39, 48], [10, 52, 74], (w) => {
    w.ellipsoid(0, 44, 62, 7.4, 4.0, 11.5, slagHide);
  });

  const taildrakeWingCfg = {
    cuts: [15, 35, 55, 74, 91],
    minY: 32,
    maxY: 72,
    minZ: -28,
    maxZ: 28,
    ridge: (u) => 53 + Math.round(6 * Math.sin((u - 15) * 0.042)),
    edge: (u) => 20 + Math.round(5 * Math.sin((u - 15) * 0.045) - 0.18 * (u - 15)),
    chordAt: (u, along, spanU) =>
      Math.floor(
        Math.min(
          10 + 0.92 * (u - 15),
          4 + Math.pow(Math.max(0, 1 - spanU), 0.6) * (27 - 5 * Math.sin(Math.PI * along))
        )
      ),
    sparPaint: 0x242830,
    upperPaint: (x, y, z) => ((x >> 2) & 1 ? 0x484d59 : 0x3b404c),
    lowerPaint: (x, y, z) => ((z >> 2) & 1 ? 0x262930 : 0x323640),
    tipPaint: 0xd6dce5,
    spurPaint: forgedBlade,
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    r.worldBone(
      'ear_' + side,
      'head',
      [s * 10, 56, 51],
      [s < 0 ? -20 : 7, 50, 41],
      [s < 0 ? -7 : 20, 65, 54],
      (w) => {
        sweepWorld(w, [[s * 10, 56, 51], [s * 17, 62, 44]], 2.8, 1.1, blackSteel);
      }
    );

    sculptFourFoldChordWing(r, s, side, taildrakeWingCfg);

    for (const front of [true, false]) {
      const key = 'leg_' + (front ? 'F' : 'B') + side;
      const lx = s * (front ? 15 : 13);
      const lz = front ? 20 : -20;
      const bendZ = lz + (front ? -5 : 6);
      r.worldBone(
        key + '_upper',
        front ? 'torso' : 'pelvis',
        [lx, 36, lz],
        [lx - 8, 16, Math.min(lz, bendZ) - 6],
        [lx + 8, 42, Math.max(lz, bendZ) + 6],
        (w) => {
          sweepWorld(w, [[lx, 38, lz], [lx, 19, bendZ]], 6.6, 4.8, slagHide);
        }
      );
      r.worldBone(
        key + '_lower',
        key + '_upper',
        [lx, 19, bendZ],
        [lx - 8, 0, Math.min(lz + 3, bendZ) - 6],
        [lx + 8, 23, Math.max(lz + 3, bendZ) + 11],
        (w) => {
          sweepWorld(w, [[lx, 20, bendZ], [lx, 4, lz + 2]], 4.8, 4.0, blackSteel);
          w.ellipsoid(lx, 3.2, lz + 4, 5.5, 3.2, 6.0, blackSteel);
          for (const tx of [-3, 0, 3]) {
            sweepWorld(w, [[lx + tx, 2.2, lz + 7], [lx + tx, 1, lz + 12]], 1.5, 0.9, forgedBlade);
          }
        }
      );
    }
  }

  r.worldBone('tail_0', 'pelvis', [0, 40, -40], [-12, 30, -67], [12, 50, -36], (w) => {
    sweepWorld(w, [[0, 40, -39], [0, 38, -64]], 9.4, 7.4, slagHide);
  });
  r.worldBone('tail_1', 'tail_0', [0, 38, -64], [-10, 30, -89], [10, 48, -60], (w) => {
    sweepWorld(w, [[0, 38, -63], [0, 38, -86]], 7.2, 6.0, blackSteel);
  });
  r.worldBone('tail_2', 'tail_1', [0, 38, -86], [-23, 24, -121], [23, 53, -82], (w) => {
    w.ellipsoid(0, 38, -102, 13.5, 10.8, 16, blackSteel);
    w.box(-3, 47, -114, 3, 51, -90, moltenSeam);
    for (const s of [-1, 1]) {
      sheetWorld(w, [s * 9, 38, -92], [s * 21, 38, -103], [s * 10, 38, -114], forgedBlade, 1.6);
      for (const sz of [-94, -103, -112]) {
        sweepWorld(w, [[s * 10, 43, sz], [s * 16, 50, sz - 2]], 2.4, 1.0, forgedBlade);
      }
    }
  });

  return r.complete();
}

/**
 * 5. c7_apex_brimstone_twinsalamander（硫火双头鲵）
 * 沸腾硫磺毒泉双首巨螈（large_beast, vs = 0.022m <= 0.025m）：
 * 标准 quadruped 全套 18 强制关节齐全 + 四掌 + 独立可动右颈右首右颌共 26 骨骼节点，零 DETACHED！
 */
function buildBrimstoneTwinsalamanderV3(id, ctx) {
  const vs = 0.022;
  const r = createV3ApexRig(id, vs, 'quadruped', ctx, {
    motionProfile: APEX_W02_PART2_DESCRIPTORS.c7_apex_brimstone_twinsalamander.motionProfile,
    availableActions: APEX_W02_PART2_DESCRIPTORS.c7_apex_brimstone_twinsalamander.availableActions,
    solve(n, t, clip, _params, { attack, breath }) {
      if (n.name === 'neck_R' || n.name === 'head_R') {
        n.rotation.x = -0.04 * breath + 0.28 * attack + (clip === 'graze' ? 0.56 : 0);
        n.rotation.y = -0.08 * Math.cos(1.6 * t);
      } else if (n.name === 'jaw_R') {
        n.rotation.x = 0.06 - 0.04 * breath + 0.65 * attack;
      }
    },
  });

  const salamanderHide = countershadePaint('scale', 0x3b0d63, 0x5c1d8c, 0xf7df8b, 26, 14);
  const sulfurHead = dualTonePaint('scale', 0x9e4711, 'scale', 0xd98218, 4);
  const violetHead = dualTonePaint('scale', 0x541880, 'scale', 0x8632b8, 4);
  const sulfurGlow = qPaint('glaze', 0xffcc29, 2);
  const acidGlow = qPaint('glaze', 0xc966ff, 2);
  const clawAmber = qPaint('endgrain', 0xe09626, 2);

  r.bone('root', null, [0, 0, 0]);

  r.worldBone('pelvis', 'root', [0, 24, -26], [-22, 10, -50], [22, 42, 0], (w) => {
    w.ellipsoid(0, 24, -26, 18, 13, 22, salamanderHide);
    sheetWorld(w, [0, 34, -10], [0, 40, -30], [0, 33, -46], acidGlow, 1.3, MAT_ACCENT);
  });

  r.worldBone('torso', 'pelvis', [0, 26, -4], [-25, 11, -10], [25, 44, 42], (w) => {
    w.ellipsoid(0, 26, 16, 22, 14, 24, salamanderHide);
    for (const s of [-1, 1]) {
      for (const wz of [4, 16, 28]) {
        w.ellipsoid(s * 14, 34, wz, 3.2, 2.6, 3.2, s < 0 ? sulfurGlow : acidGlow, MAT_ACCENT);
      }
    }
  });

  /* 左支硫火首（承担标准 neck_0 -> head -> jaw + ear_L/ear_R 强制命名关节） */
  r.worldBone('neck_0', 'torso', [-10, 29, 36], [-22, 17, 31], [0, 44, 58], (w) => {
    sweepWorld(w, [[-9, 28, 35], [-15, 36, 54]], 10.0, 8.4, sulfurHead);
  });

  r.worldBone('head', 'neck_0', [-15, 36, 54], [-27, 20, 49], [-3, 49, 82], (w) => {
    w.ellipsoid(-15, 38, 63, 10.0, 7.5, 11.5, sulfurHead);
    w.ellipsoid(-15, 37, 73, 7.2, 5.5, 7.5, sulfurHead);
    /* 鼓胀金黄硫火毒囊 */
    w.ellipsoid(-15, 27, 61, 8.2, 6.2, 8.8, sulfurGlow, MAT_ACCENT);
    w.ellipsoid(-22, 41, 65, 2.0, 2.0, 2.4, 0xff7b1c, MAT_ACCENT);
    w.ellipsoid(-8, 41, 65, 2.0, 2.0, 2.4, 0xff7b1c, MAT_ACCENT);
    // Left head sealed pharyngeal throat back-wall, upper palate & sulfur fangs
    w.ellipsoid(-15, 34, 57, 5.8, 3.8, 3.6, 0x2c140e);
    w.ellipsoid(-15, 34, 67, 5.0, 1.5, 7.6, 0x8a3418);
    for (const dx of [-4.5, 4.5]) {
      for (const fz of [65, 70, 75]) {
        sweepWorld(w, [[-15 + dx, 34, fz], [-15 + dx, 31.8, fz]], 1.0, 0.7, clawAmber);
      }
    }
  });

  r.worldBone('jaw', 'head', [-15, 31, 58], [-23, 24, 54], [-7, 35, 79], (w) => {
    w.ellipsoid(-15, 29, 67, 6.4, 3.2, 10.5, clawAmber);
    w.ellipsoid(-15, 31, 58, 4.8, 2.0, 3.2, 0x2c140e);
    w.ellipsoid(-15, 31, 67, 3.8, 1.3, 8.0, 0xd4522a);
    for (const dx of [-4, 4]) {
      for (const fz of [66, 72]) {
        sweepWorld(w, [[-15 + dx, 31, fz], [-15 + dx, 33, fz]], 0.9, 0.65, clawAmber);
      }
    }
  });

  r.worldBone('ear_L', 'head', [-23, 40, 56], [-34, 34, 46], [-20, 52, 59], (w) => {
    sweepWorld(w, [[-23, 40, 56], [-32, 49, 49]], 2.6, 1.1, sulfurGlow);
    sweepWorld(w, [[-23, 38, 56], [-31, 43, 48]], 2.2, 1.0, sulfurHead);
  });

  r.worldBone('ear_R', 'head', [-7, 40, 56], [-10, 34, 46], [2, 52, 59], (w) => {
    sweepWorld(w, [[-7, 40, 56], [0, 49, 49]], 2.6, 1.1, sulfurGlow);
  });

  /* 右支紫酸毒首（独立颈头颌三关节反向律动，完整呈现双首霸主奇观） */
  r.worldBone('neck_R', 'torso', [10, 29, 36], [0, 17, 31], [22, 44, 58], (w) => {
    sweepWorld(w, [[9, 28, 35], [15, 36, 54]], 10.0, 8.4, violetHead);
  });

  r.worldBone('head_R', 'neck_R', [15, 36, 54], [3, 20, 49], [27, 52, 82], (w) => {
    w.ellipsoid(15, 38, 63, 10.0, 7.5, 11.5, violetHead);
    w.ellipsoid(15, 37, 73, 7.2, 5.5, 7.5, violetHead);
    /* 鼓胀紫晶酸雾喉囊与外鳃羽 */
    w.ellipsoid(15, 27, 61, 8.2, 6.2, 8.8, acidGlow, MAT_ACCENT);
    w.ellipsoid(8, 41, 65, 2.0, 2.0, 2.4, 0xffee59, MAT_ACCENT);
    w.ellipsoid(22, 41, 65, 2.0, 2.0, 2.4, 0xffee59, MAT_ACCENT);
    sweepWorld(w, [[23, 40, 56], [26, 50, 50]], 2.4, 1.0, acidGlow, MAT_ACCENT);
    // Right head sealed pharyngeal throat back-wall, upper palate & acid fangs
    w.ellipsoid(15, 34, 57, 5.8, 3.8, 3.6, 0x220e2e);
    w.ellipsoid(15, 34, 67, 5.0, 1.5, 7.6, 0x6b2288);
    for (const dx of [-4.5, 4.5]) {
      for (const fz of [65, 70, 75]) {
        sweepWorld(w, [[15 + dx, 34, fz], [15 + dx, 31.8, fz]], 1.0, 0.7, clawAmber);
      }
    }
  });

  r.worldBone('jaw_R', 'head_R', [15, 31, 58], [7, 24, 54], [23, 35, 79], (w) => {
    w.ellipsoid(15, 29, 67, 6.4, 3.2, 10.5, violetHead);
    w.ellipsoid(15, 31, 58, 4.8, 2.0, 3.2, 0x220e2e);
    w.ellipsoid(15, 31, 67, 3.8, 1.3, 8.0, 0xa838c8);
    for (const dx of [-4, 4]) {
      for (const fz of [66, 72]) {
        sweepWorld(w, [[15 + dx, 31, fz], [15 + dx, 33, fz]], 0.9, 0.65, clawAmber);
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const key = `leg_${front ? 'F' : 'B'}${side}`;
      const hipX = s * (front ? 18 : 16);
      const kneeX = s * (front ? 32 : 29);
      const lz = front ? 22 : -26;
      r.worldBone(
        `${key}_upper`,
        front ? 'torso' : 'pelvis',
        [hipX, 21, lz],
        [Math.min(hipX, kneeX) - 6, 11, lz - 8],
        [Math.max(hipX, kneeX) + 6, 27, lz + 8],
        (w) => {
          sweepWorld(w, [[hipX, 22, lz], [kneeX, 15, lz + (front ? -3 : 3)]], 5.6, 4.4, salamanderHide);
        }
      );
      r.worldBone(
        `${key}_lower`,
        `${key}_upper`,
        [kneeX, 15, lz + (front ? -3 : 3)],
        [kneeX - 6, 3, lz - 8],
        [kneeX + 6, 19, lz + 8],
        (w) => {
          sweepWorld(w, [[kneeX, 16, lz + (front ? -3 : 3)], [kneeX, 5, lz]], 4.2, 3.4, salamanderHide);
        }
      );
      r.worldBone(
        `foot_${front ? 'F' : 'B'}${side}`,
        `${key}_lower`,
        [kneeX, 5, lz],
        [kneeX - 8, 0, lz - 5],
        [kneeX + 8, 8, lz + 14],
        (w) => {
          w.ellipsoid(kneeX, 3.0, lz + 3, 5.4, 2.8, 5.8, salamanderHide);
          for (const tx of [-4, 0, 4]) {
            sweepWorld(w, [[kneeX + tx, 2, lz + 7], [kneeX + tx, 1, lz + 12]], 1.4, 0.9, clawAmber);
          }
        }
      );
    }
  }

  r.worldBone('tail_0', 'pelvis', [0, 22, -46], [-10, 12, -76], [10, 38, -42], (w) => {
    sweepWorld(w, [[0, 22, -45], [0, 19, -73]], 9.0, 6.6, salamanderHide);
    sheetWorld(w, [0, 29, -46], [0, 36, -60], [0, 26, -72], sulfurGlow, 1.2);
  });
  r.worldBone('tail_1', 'tail_0', [0, 19, -73], [-8, 10, -102], [8, 34, -69], (w) => {
    sweepWorld(w, [[0, 19, -72], [0, 16, -99]], 6.4, 4.2, salamanderHide);
    sheetWorld(w, [0, 24, -73], [0, 32, -88], [0, 21, -98], acidGlow, 1.2);
  });
  r.worldBone('tail_2', 'tail_1', [0, 16, -99], [-6, 8, -128], [6, 30, -95], (w) => {
    sweepWorld(w, [[0, 16, -98], [0, 14, -125]], 4.0, 1.6, violetHead);
    sheetWorld(w, [0, 18, -99], [0, 27, -114], [0, 14, -125], sulfurGlow, 1.2);
  });

  return r.complete();
}

/**
 * 6. c7_apex_crystalcluster_blinddrake（晶簇盲眼龙）
 * 无光深渊晶窟回声盲龙（large_beast, vs = 0.024m <= 0.025m）：
 * V3.2 四折共鸣晶膜双翼（[4, 4], 翼展 5.21m）与苍白盲颅紫青共鸣晶簇覆背。
 */
function buildCrystalclusterBlinddrakeV3(id, ctx) {
  const vs = 0.024;
  const r = createV3ApexRig(id, vs, 'winged_drake', ctx, {
    motionProfile: APEX_W02_PART2_DESCRIPTORS.c7_apex_crystalcluster_blinddrake.motionProfile,
    availableActions: APEX_W02_PART2_DESCRIPTORS.c7_apex_crystalcluster_blinddrake.availableActions,
    solve(n, t, _clip, _params, { attack }) {
      if (n.name.startsWith('ear_')) {
        n.rotation.y = n.side * (0.2 + 0.16 * Math.sin(4.2 * t) + 0.35 * attack);
      }
    },
  });

  const paleSuede = countershadePaint('scale', 0xa8b5c7, 0xdbe3ee, 0xf7faff, 38, 18, 4);
  const cavernSlate = qPaint('ashlar', 0x5c687a, 4);
  const violetQuartz = dualTonePaint('glaze', 0x9b3df2, 'glaze', 0xe68aff, 4, 4);
  const cyanQuartz = qPaint('glaze', 0x38d9f5, 4);

  r.bone('root', null, [0, 0, 0]);

  r.worldBone('pelvis', 'root', [0, 36, -24], [-20, 20, -48], [20, 68, 2], (w) => {
    w.ellipsoid(0, 36, -24, 16, 14, 22, paleSuede);
    sweepWorld(w, [[0, 48, -26], [0, 66, -34]], 4.0, 1.2, violetQuartz);
    for (const s of [-1, 1]) {
      sweepWorld(w, [[s * 8, 46, -18], [s * 15, 60, -24]], 3.2, 1.1, cyanQuartz);
    }
  });

  r.worldBone('torso', 'pelvis', [0, 39, 0], [-22, 22, -6], [22, 78, 40], (w) => {
    w.ellipsoid(0, 39, 16, 18, 16, 21, paleSuede);
    sweepWorld(w, [[0, 52, 18], [0, 76, 10]], 4.8, 1.3, violetQuartz);
    sweepWorld(w, [[0, 51, 6], [0, 71, -2]], 4.2, 1.2, cyanQuartz);
    for (const s of [-1, 1]) {
      sweepWorld(w, [[s * 9, 50, 22], [s * 17, 69, 16]], 3.6, 1.1, cyanQuartz);
      sweepWorld(w, [[s * 11, 48, 10], [s * 18, 64, 4]], 3.4, 1.1, violetQuartz);
    }
  });

  r.worldBone('neck_0', 'torso', [0, 44, 35], [-14, 31, 30], [14, 62, 55], (w) => {
    sweepWorld(w, [[0, 43, 34], [0, 50, 51]], 11, 9.5, paleSuede);
  });

  r.worldBone('head', 'neck_0', [0, 50, 51], [-16, 39, 46], [16, 68, 82], (w) => {
    w.ellipsoid(0, 51, 61, 11.5, 9.5, 12.5, paleSuede);
    w.ellipsoid(0, 49, 73, 8.0, 6.5, 8.0, cavernSlate);
    sweepWorld(w, [[0, 58, 60], [0, 66, 52]], 3.2, 1.1, violetQuartz);
    for (const s of [-1, 1]) {
      sweepWorld(w, [[s * 8, 47, 70], [s * 14, 42, 62]], 2.0, 0.9, violetQuartz);
      for (const fz of [66, 72, 77]) {
        sweepWorld(w, [[s * 6, 44, fz], [s * 6, 41, fz]], 1.4, 0.9, 0xffffff);
      }
    }
  });

  r.worldBone('jaw', 'head', [0, 42, 55], [-10, 34, 51], [10, 46, 78], (w) => {
    w.ellipsoid(0, 40, 65, 7.2, 3.6, 11.5, cavernSlate);
  });

  const blinddrakeWingCfg = {
    cuts: [14, 38, 64, 88, 108],
    minY: 30,
    maxY: 68,
    minZ: -32,
    maxZ: 28,
    ridge: (u) => 48 + Math.round(7 * Math.sin((u - 14) * 0.038)),
    edge: (u) => 19 + Math.round(5 * Math.sin((u - 14) * 0.042) - 0.18 * (u - 14)),
    chordAt: (u, along, spanU) =>
      Math.floor(
        Math.min(
          12 + 1.05 * (u - 14),
          5 + Math.pow(Math.max(0, 1 - spanU), 0.58) * (36 - 7 * Math.sin(Math.PI * along))
        )
      ),
    sparPaint: 0xcbd5e1,
    upperPaint: (x,y,z)=>((x>>2)&1?0x9b3df2:0xc066ff),
    lowerPaint: (x,y,z)=>((z>>2)&1?0x38d9f5:0x67e8f9),
    tipPaint: 0xe68aff,
    spurPaint: violetQuartz,
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    r.worldBone(
      `ear_${side}`,
      'head',
      [s * 10, 52, 53],
      [s < 0 ? -30 : 7, 42, 40],
      [s < 0 ? -7 : 30, 68, 56],
      (w) => {
        sheetWorld(w, [s * 10, 52, 53], [s * 28, 66, 42], [s * 25, 44, 44], cyanQuartz, 1.3);
      }
    );

    sculptFourFoldChordWing(r, s, side, blinddrakeWingCfg);

    for (const front of [true, false]) {
      const key = `leg_${front ? 'F' : 'B'}${side}`;
      const lx = s * (front ? 15 : 13);
      const lz = front ? 18 : -24;
      const bendZ = lz + (front ? -6 : 6);
      r.worldBone(
        `${key}_upper`,
        front ? 'torso' : 'pelvis',
        [lx, 33, lz],
        [lx - 8, 15, Math.min(lz, bendZ) - 6],
        [lx + 8, 39, Math.max(lz, bendZ) + 6],
        (w) => {
          sweepWorld(w, [[lx, 35, lz], [lx, 18, bendZ]], 6.4, 4.6, paleSuede);
        }
      );
      r.worldBone(
        `${key}_lower`,
        `${key}_upper`,
        [lx, 18, bendZ],
        [lx - 8, 0, Math.min(lz + 2, bendZ) - 6],
        [lx + 8, 22, Math.max(lz + 2, bendZ) + 11],
        (w) => {
          sweepWorld(w, [[lx, 19, bendZ], [lx, 4, lz + 2]], 4.5, 3.6, cavernSlate);
          w.ellipsoid(lx, 3.0, lz + 4, 5.4, 3.0, 5.8, cavernSlate);
          for (const tx of [-3, 0, 3]) {
            sweepWorld(w, [[lx + tx, 2, lz + 7], [lx + tx, 1, lz + 11]], 1.4, 0.9, 0xffffff);
          }
        }
      );
    }
  }

  r.worldBone('tail_0', 'pelvis', [0, 35, -44], [-10, 24, -72], [10, 44, -40], (w) => {
    sweepWorld(w, [[0, 35, -43], [0, 31, -69]], 8.5, 6.0, paleSuede);
  });
  r.worldBone('tail_1', 'tail_0', [0, 31, -69], [-8, 20, -96], [8, 39, -65], (w) => {
    sweepWorld(w, [[0, 31, -68], [0, 27, -93]], 5.8, 4.0, paleSuede);
  });
  r.worldBone('tail_2', 'tail_1', [0, 27, -93], [-12, 18, -124], [12, 46, -89], (w) => {
    sweepWorld(w, [[0, 27, -92], [0, 26, -118]], 4.0, 2.2, cavernSlate);
    sweepWorld(w, [[0, 28, -108], [0, 44, -121]], 3.6, 1.2, violetQuartz);
    for (const s of [-1, 1]) {
      sweepWorld(w, [[s * 3, 27, -110], [s * 10, 38, -120]], 2.8, 1.1, cyanQuartz);
    }
  });

  return r.complete();
}

/**
 * 7. c7_apex_gloomfungus_scythebug（幽蕈巨镰虫）
 * 地下荧光巨蕈林寄生节肢巨虫（large_beast, vs = 0.022m <= 0.025m）：
 * 标准 arachnid 23 骨骼节点（>= 18）+ scuttle 疾行五段动作，背生三朵发光幽蕈伞群与双锯齿巨镰前肢。
 */
function buildGloomfungusScythebugV3(id, ctx) {
  const vs = 0.022;
  const r = createV3ApexRig(id, vs, 'arachnid', ctx, {
    motionProfile: APEX_W02_PART2_DESCRIPTORS.c7_apex_gloomfungus_scythebug.motionProfile,
    availableActions: APEX_W02_PART2_DESCRIPTORS.c7_apex_gloomfungus_scythebug.availableActions,
    solve(n, t, clip, _params, { beat, attack, stride, swing }) {
      if (n.name.startsWith('leg_')) {
        const lower = n.name.endsWith('_lower');
        n.rotation.y = n.side * stride * (lower ? 0.25 : 0.45) * swing;
        n.rotation.z = n.side * (clip === 'scuttle' ? 0.34 : 0.16 * stride) * Math.cos(beat + n.phase);
      } else if (n.name.startsWith('arm_')) {
        n.rotation.x = -0.25 + 0.72 * attack + 0.08 * Math.sin(3 * t);
      } else if (n.name.startsWith('claw_')) {
        n.rotation.x = 0.35 + 0.58 * attack;
      }
    },
  });

  const indigoChitin = dualTonePaint('scale', 0x28236e, 'ashlar', 0x3d3699, 4);
  const darkBelly = qPaint('ashlar', 0x191642, 2);
  const fungusStalk = qPaint('timber', 0xdde3f0, 2);
  const fungusCapCyan = dualTonePaint('glaze', 0x22d3ee, 'glaze', 0x9b5de5, 3);
  const scytheEdge = qPaint('glaze', 0x5ef2ff, 2);

  r.bone('root', null, [0, 0, 0]);

  r.worldBone('body', 'root', [0, 28, 0], [-24, 14, -40], [24, 84, 34], (w) => {
    /* 分节靛蓝甲壳胸腹腔 */
    w.ellipsoid(0, 28, -14, 19, 14, 24, indigoChitin);
    w.ellipsoid(0, 31, 16, 15, 13, 16, indigoChitin);
    w.ellipsoid(0, 20, -4, 14, 6, 28, darkBelly);

    /* 背部寄生三簇双层菌褶发光巨蕈伞（y = 40..82） */
    sweepWorld(w, [[0, 39, -10], [0, 68, -14]], 4.4, 3.4, fungusStalk);
    w.ellipsoid(0, 72, -14, 17, 7.5, 17, (x, y, z) =>
      y < 71 ? fungusStalk(x, y, z) : fungusCapCyan(x, y, z),
      MAT_ACCENT
    );
    for (const s of [-1, 1]) {
      sweepWorld(w, [[s * 9, 38, -24], [s * 14, 56, -28]], 3.2, 2.4, fungusStalk);
      w.ellipsoid(s * 14, 59, -28, 10, 5.2, 10, fungusCapCyan, MAT_ACCENT);
    }
  });

  r.worldBone('head', 'body', [0, 36, 31], [-15, 26, 27], [15, 62, 56], (w) => {
    w.ellipsoid(0, 38, 39, 11, 9, 10, indigoChitin);
    for (const s of [-1, 1]) {
      w.ellipsoid(s * 9, 41, 43, 3.2, 3.4, 3.6, 0xffd633, MAT_ACCENT);
      /* 修长弯弧触角 */
      sweepWorld(w, [[s * 5, 44, 44], [s * 11, 59, 53]], 1.8, 0.9, scytheEdge);
      sweepWorld(w, [[s * 4, 34, 45], [s * 2.5, 32, 49]], 1.3, 0.8, scytheEdge);
    }
    // Sealed pharyngeal back-wall & upper labrum palate
    w.ellipsoid(0, 34, 38, 6.2, 3.8, 3.6, 0x1b1236);
    w.ellipsoid(0, 34, 44, 5.2, 1.6, 4.4, 0x5c2c82);
  });

  r.worldBone('jaw', 'head', [0, 31, 41], [-10, 24, 37], [10, 35, 55], (w) => {
    for (const s of [-1, 1]) {
      sweepWorld(w, [[s * 6, 31, 41], [s * 3, 28, 53]], 2.8, 1.1, scytheEdge);
    }
    w.ellipsoid(0, 31, 42, 6.5, 3.0, 4.5, darkBelly);
    w.ellipsoid(0, 31, 39, 5.0, 2.0, 3.0, 0x1b1236);
    w.ellipsoid(0, 31.5, 44, 3.6, 1.3, 4.2, 0x7c3ca8);
  });

  /* 六条高拱节肢步足（上下两段共 12 骨骼，精准接地 y = 0） */
  const legZs = [14, -2, -18];
  for (let i = 0; i < 3; i += 1) {
    const lz = legZs[i];
    for (const s of [-1, 1]) {
      const side = s < 0 ? 'L' : 'R';
      const hipX = s * 16;
      const kneeX = s * 36;
      const tipX = s * 48;
      r.worldBone(
        `leg_${side}${i + 1}`,
        'body',
        [hipX, 27, lz],
        [Math.min(hipX, kneeX) - 5, 22, lz - 7],
        [Math.max(hipX, kneeX) + 5, 44, lz + 7],
        (w) => {
          sweepWorld(w, [[hipX, 27, lz], [kneeX, 40, lz - 1]], 3.8, 2.8, indigoChitin);
        }
      );
      r.worldBone(
        `leg_${side}${i + 1}_lower`,
        `leg_${side}${i + 1}`,
        [kneeX, 40, lz - 1],
        [Math.min(kneeX, tipX) - 5, 0, lz - 7],
        [Math.max(kneeX, tipX) + 5, 43, lz + 8],
        (w) => {
          sweepWorld(w, [[kneeX, 40, lz - 1], [tipX, 1, lz + 2]], 2.8, 1.3, darkBelly);
        }
      );
    }
  }

  /* 双侧螳螂式锯齿破甲巨镰前肢（6 骨骼） */
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    r.worldBone(
      `arm_${side}_upper`,
      'body',
      [s * 13, 33, 24],
      [s < 0 ? -28 : 9, 28, 20],
      [s < 0 ? -9 : 28, 52, 48],
      (w) => {
        sweepWorld(w, [[s * 13, 33, 24], [s * 22, 48, 44]], 4.2, 3.6, indigoChitin);
      }
    );
    r.worldBone(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [s * 22, 48, 44],
      [s < 0 ? -28 : 16, 34, 40],
      [s < 0 ? -16 : 28, 54, 64],
      (w) => {
        sweepWorld(w, [[s * 22, 48, 44], [s * 20, 39, 60]], 3.8, 3.2, indigoChitin);
      }
    );
    r.worldBone(
      `claw_${side}`,
      `arm_${side}_lower`,
      [s * 20, 39, 60],
      [s < 0 ? -26 : 12, 12, 46],
      [s < 0 ? -12 : 26, 44, 78],
      (w) => {
        sheetWorld(w, [s * 20, 40, 60], [s * 17, 15, 74], [s * 20, 30, 50], scytheEdge, 1.4, MAT_ACCENT);
        sweepWorld(w, [[s * 20, 40, 60], [s * 17, 15, 74]], 2.4, 1.0, indigoChitin);
      }
    );
  }

  r.worldBone('tail_0', 'body', [0, 26, -36], [-12, 18, -60], [12, 38, -32], (w) => {
    sweepWorld(w, [[0, 26, -35], [0, 29, -52]], 9.5, 4.5, indigoChitin);
    for (const s of [-1, 1]) {
      sweepWorld(w, [[s * 4, 29, -51], [s * 9, 35, -58]], 1.8, 0.9, scytheEdge);
    }
  });

  return r.complete();
}

/**
 * 8. c7_apex_darkmagnet_armorrhino（暗磁重甲犀）
 * 地底磁铁矿洞重甲巨角战犀（colossal_megafauna, vs = 0.032m <= 0.036m）：
 * 标准 quadruped 全套 18 强制关节 + 4 铁蹄共 23 骨骼节点，周身吸附磁铁矿棱刺与双导轨电磁巨角。
 */
function buildDarkmagnetArmorrhinoV3(id, ctx) {
  const vs = 0.032;
  const r = createV3ApexRig(id, vs, 'quadruped', ctx, {
    motionProfile: APEX_W02_PART2_DESCRIPTORS.c7_apex_darkmagnet_armorrhino.motionProfile,
    availableActions: APEX_W02_PART2_DESCRIPTORS.c7_apex_darkmagnet_armorrhino.availableActions,
    solve(n, _t, clip, _params, { attack }) {
      if (n.name === 'head' && clip === 'attack') {
        n.rotation.x = -0.42 * attack;
      }
    },
  });

  const magnetitePlate = dualTonePaint('metal', 0x1e2128, 'ashlar', 0x383e4a, 4);
  const ironBelly = qPaint('ashlar', 0x4f5663, 2);
  const silverSteel = qPaint('metal', 0xd0d8e3, 2);
  const fluxGlow = dualTonePaint('glaze', 0x38bdf8, 'glaze', 0x818cf8, 3);

  r.bone('root', null, [0, 0, 0]);

  r.worldBone('pelvis', 'root', [0, 42, -26], [-25, 22, -52], [25, 72, 2], (w) => {
    w.ellipsoid(0, 42, -26, 21, 19, 24, magnetitePlate);
    for (const s of [-1, 1]) {
      sweepWorld(w, [[s * 16, 52, -28], [s * 23, 68, -34]], 3.6, 1.2, fluxGlow, MAT_ACCENT);
    }
  });

  r.worldBone('torso', 'pelvis', [0, 46, -4], [-28, 22, -10], [28, 82, 46], (w) => {
    w.ellipsoid(0, 46, 18, 24, 22, 26, (x, y, z) =>
      y < 32 ? ironBelly(x, y, z) : magnetitePlate(x, y, z)
    );
    /* 高耸重装肩峰铁甲与吸附悬浮式磁矿棱刺簇 */
    w.ellipsoid(0, 62, 24, 18, 12, 16, magnetitePlate);
    for (const s of [-1, 1]) {
      for (const sz of [6, 20, 34]) {
        sweepWorld(w, [[s * 18, 56, sz], [s * 26, 76, sz - 4]], 3.6, 1.2, silverSteel);
        sweepWorld(w, [[s * 14, 62, sz], [s * 20, 79, sz - 2]], 2.6, 1.0, fluxGlow, MAT_ACCENT);
      }
    }
  });

  r.worldBone('neck_0', 'torso', [0, 44, 42], [-19, 28, 37], [19, 64, 60], (w) => {
    sweepWorld(w, [[0, 44, 40], [0, 42, 56]], 16, 14.5, magnetitePlate);
  });

  r.worldBone('head', 'neck_0', [0, 42, 56], [-19, 30, 50], [19, 90, 114], (w) => {
    w.ellipsoid(0, 43, 67, 14, 12, 14, magnetitePlate);
    w.ellipsoid(0, 40, 80, 11, 9.5, 11, magnetitePlate);
    /* 额后副铁角与前端擎天导磁双轨主巨角（z = 78..111, y = 40..88） */
    sweepWorld(w, [[0, 51, 68], [0, 69, 72]], 4.6, 1.5, silverSteel);
    for (const s of [-1, 1]) {
      w.ellipsoid(s * 12, 45, 70, 2.2, 2.2, 2.6, 0x38bdf8, MAT_ACCENT);
      sweepWorld(
        w,
        [
          [s * 3.5, 42, 82],
          [s * 3.5, 56, 98],
          [s * 2.5, 86, 110],
        ],
        4.8,
        1.4,
        silverSteel
      );
    }
    /* 双轨磁角之间奔涌的青紫磁暴电弧桥 */
    sweepWorld(w, [[0, 45, 86], [0, 82, 108]], 2.2, 1.0, fluxGlow, MAT_ACCENT);
    // Sealed pharyngeal throat back-wall, upper palate & armored molars
    w.ellipsoid(0, 35, 62, 7.2, 4.8, 4.2, 0x24141a);
    w.ellipsoid(0, 35, 73, 6.4, 1.8, 8.6, 0x752e3a);
    for (const s of [-1, 1]) {
      for (const fz of [69, 75, 81]) {
        sweepWorld(w, [[s * 6, 35, fz], [s * 6, 32.5, fz]], 1.4, 0.9, silverSteel);
      }
    }
  });

  r.worldBone('jaw', 'head', [0, 32, 60], [-11, 24, 55], [11, 37, 84], (w) => {
    w.ellipsoid(0, 30, 70, 8.5, 4.2, 12, ironBelly);
    w.ellipsoid(0, 32, 62, 6.0, 2.4, 3.8, 0x24141a);
    w.ellipsoid(0, 32.5, 71, 5.2, 1.6, 8.8, 0xa33e4c);
    for (const s of [-1, 1]) {
      for (const fz of [70, 76, 81]) {
        sweepWorld(w, [[s * 5.5, 32.5, fz], [s * 5.5, 34.5, fz]], 1.2, 0.8, silverSteel);
      }
    }
  });

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    r.worldBone(
      `ear_${side}`,
      'head',
      [s * 10, 50, 62],
      [s < 0 ? -22 : 7, 46, 50],
      [s < 0 ? -7 : 22, 66, 65],
      (w) => {
        sweepWorld(w, [[s * 10, 50, 62], [s * 19, 64, 53]], 3.4, 1.3, magnetitePlate);
      }
    );

    for (const front of [true, false]) {
      const key = `leg_${front ? 'F' : 'B'}${side}`;
      const lx = s * (front ? 17 : 15);
      const lz = front ? 24 : -26;
      r.worldBone(
        `${key}_upper`,
        front ? 'torso' : 'pelvis',
        [lx, 36, lz],
        [lx - 10, 17, lz - 10],
        [lx + 10, 42, lz + 10],
        (w) => {
          sweepWorld(w, [[lx, 38, lz], [lx, 20, lz + (front ? -2 : 2)]], 8.4, 6.8, magnetitePlate);
        }
      );
      r.worldBone(
        `${key}_lower`,
        `${key}_upper`,
        [lx, 20, lz + (front ? -2 : 2)],
        [lx - 9, 4, lz - 10],
        [lx + 9, 24, lz + 10],
        (w) => {
          sweepWorld(w, [[lx, 21, lz + (front ? -2 : 2)], [lx, 6, lz]], 6.6, 6.0, ironBelly);
        }
      );
      r.worldBone(
        `foot_${front ? 'F' : 'B'}${side}`,
        `${key}_lower`,
        [lx, 6, lz],
        [lx - 10, 0, lz - 9],
        [lx + 10, 9, lz + 13],
        (w) => {
          w.ellipsoid(lx, 4.0, lz + 1, 7.6, 4.0, 8.2, magnetitePlate);
          for (const tx of [-4, 0, 4]) {
            w.ellipsoid(lx + tx, 2.2, lz + 8, 2.0, 2.2, 2.8, silverSteel);
          }
        }
      );
    }
  }

  r.worldBone('tail_0', 'pelvis', [0, 42, -48], [-7, 31, -64], [7, 47, -44], (w) => {
    sweepWorld(w, [[0, 42, -47], [0, 34, -61]], 4.8, 3.6, magnetitePlate);
  });
  r.worldBone('tail_1', 'tail_0', [0, 34, -61], [-6, 22, -74], [6, 38, -58], (w) => {
    sweepWorld(w, [[0, 34, -60], [0, 25, -71]], 3.6, 2.8, magnetitePlate);
  });
  r.worldBone('tail_2', 'tail_1', [0, 25, -71], [-8, 13, -84], [8, 29, -68], (w) => {
    sweepWorld(w, [[0, 25, -71], [0, 19, -77]], 3.2, 4.4, magnetitePlate);
    w.ellipsoid(0, 19, -77, 5.6, 5.2, 5.8, silverSteel);
  });

  return r.complete();
}

/* ============================================================================
 * 第二部分：十六件霸主素材锻造武器与双通道可染防具（Part 2 / 2 全量 V3 升级）
 * ========================================================================== */

/**
 * 9. c7_apex_gear_icecrown_mammoth（冻牙重战锤, weapon_tool）
 */
function buildGearIcecrownMammoth(id, ctx) {
  const vs = 0.009;
  const g = grid(72, 146, 34, vs);
  const cx = 36;
  const cz = 17;

  const ironwood = qPaint('timber', 0x6e482b, 2);
  const furGrip = qPaint('fur', 0x3b2415, 2);
  const coldIron = dualTonePaint('metal', 0x2b3648, 'ashlar', 0x4b5c75, 3);
  const mammothIvory = qPaint('endgrain', 0xf2ede0, 2);
  const frostCrystal = dualTonePaint('glaze', 0x4cc9ff, 'glaze', 0xd6f4ff, 3);
  const brassStud = paint('metal', 0xe0a938);

  /* 寒铁破冰尾锤与防滑兽皮缠柄（y = 0..102） */
  turnAxisY(
    g,
    cx,
    cz,
    [
      [0, 3.2],
      [4, 5.4],
      [9, 3.2],
      [98, 3.0],
      [104, 4.6],
    ],
    (x, y, z) => (y < 9 ? coldIron(x, y, z) : y % 9 < 3 ? furGrip(x, y, z) : ironwood(x, y, z)),
    MAT_BASE
  );
  g.ellipsoid(cx, 2, cz, 2.2, 2.0, 2.2, brassStud, MAT_ACCENT);

  /* 寒铁重锤箍框与双侧截段猛犸冻长牙撞击锤首（x = 7..65, y = 98..124, z = 6..28） */
  g.box(cx - 9, 98, cz - 8, cx + 9, 122, cz + 8, coldIron, MAT_BASE);
  for (const s of [-1, 1]) {
    sweepLocal(
      g,
      [
        [cx + s * 7, 110, cz],
        [cx + s * 20, 111, cz],
        [cx + s * 29, 108, cz],
      ],
      9.4,
      7.2,
      mammothIvory,
      MAT_BASE
    );
    /* 寒铁捆扎箍带与锤面冰晶冲击棱 */
    g.box(cx + s * 14 - 2, 100, cz - 9, cx + s * 14 + 2, 121, cz + 9, coldIron, MAT_ACCENT);
    for (const [dy, dz] of [[0, 0], [-4, -3], [-4, 3], [4, -3], [4, 3]]) {
      sweepLocal(
        g,
        [
          [cx + s * 27, 108 + dy, cz + dz],
          [cx + s * 32, 108 + dy, cz + dz],
        ],
        2.2,
        1.1,
        frostCrystal,
        MAT_ACCENT
      );
    }
  }

  /* 锤顶冰冠破甲尖矛（y = 120..141） */
  sweepLocal(g, [[cx, 120, cz], [cx, 140, cz]], 5.2, 1.1, frostCrystal, MAT_ACCENT);

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 10. c7_apex_gear_frostwing_icedrake（霜翼斩太刀, weapon_tool）
 */
function buildGearFrostwingIcedrake(id, ctx) {
  const vs = 0.0092;
  const g = grid(44, 154, 28, vs);
  const cx = 22;
  const cz = 14;

  const permafrostBase = dualTonePaint('ashlar', 0x26354a, 'glaze', 0x5ba8d6, 4);
  const tsukaWrap = dualTonePaint('silk', 0x1b2838, 'glaze', 0x38bdf8, 3);
  const silverSteel = qPaint('metal', 0xe8f4fc, 2);
  const wingFrost = dualTonePaint('glaze', 0x62d2ff, 'metal', 0xbceaff, 3);
  const goldKashira = paint('metal', 0xebb438);

  /* 永冻冰岩陈列刀座（确保 Z >= 18 立体稳固并承托刀柄尾端，y = 0..12） */
  stampBevelPlinth(g, 9, 0, 5, 35, 7, 23, 2, permafrostBase, MAT_BASE);
  sweepLocal(g, [[13, 6, cz - 5], [cx, 13, cz]], 3.2, 2.2, wingFrost, MAT_ACCENT);
  sweepLocal(g, [[31, 6, cz + 5], [cx, 13, cz]], 3.2, 2.2, wingFrost, MAT_ACCENT);

  /* 菱格缠绳长太刀握柄（y = 6..38） */
  g.ellipsoid(cx, 8, cz, 3.2, 2.6, 3.6, goldKashira, MAT_ACCENT);
  for (let y = 9; y <= 38; y += 1) {
    g.ellipsoid(cx, y, cz, 2.2, 1.0, 2.9, tsukaWrap, MAT_BASE);
  }

  /* 展翼冰脊龙锷护手（x = 5..39, y = 37..45, z = 7..21） */
  g.ellipsoid(cx, 39, cz, 5.2, 2.2, 5.4, silverSteel, MAT_ACCENT);
  for (const s of [-1, 1]) {
    sweepLocal(
      g,
      [
        [cx + s * 3, 39, cz],
        [cx + s * 11, 41, cz + s * 3],
        [cx + s * 17, 45, cz + s * 5],
      ],
      2.6,
      1.1,
      wingFrost,
      MAT_ACCENT
    );
  }

  /* 优雅反曲居合霜翼长刀身（y = 40..149，带血槽冰脉与背脊霜棘） */
  for (let y = 40; y <= 149; y += 1) {
    const t = (y - 40) / 109;
    const curveZ = cz + Math.round(Math.pow(t, 1.85) * 6.5);
    const halfBladeZ = Math.max(1, Math.round(3.6 * (1 - Math.pow(t, 2.2) * 0.68)));
    for (let dz = -halfBladeZ; dz <= halfBladeZ; dz += 1) {
      const isEdge = dz === halfBladeZ;
      const isSpine = dz === -halfBladeZ;
      const col = isEdge ? silverSteel : isSpine ? permafrostBase : wingFrost;
      g.box(
        cx - (isEdge ? 0 : 1),
        y,
        curveZ + dz,
        cx + (isEdge ? 0 : 1),
        y,
        curveZ + dz,
        col,
        isSpine ? MAT_BASE : MAT_ACCENT
      );
    }
    if (y >= 48 && y <= 132 && y % 12 === 0) {
      strand(g, [[cx, y, curveZ - halfBladeZ], [cx, y + 5, curveZ - halfBladeZ - 3]], wingFrost, 1.1, MAT_ACCENT);
    }
  }

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 11. c7_apex_gear_avalanche_sabertooth（寒牙双刺刃, weapon_tool）
 * 冰岩猎人刀架单连通锁扣成对反握中空冰髓剑齿双刺刃（6-邻接单连通，0 DISCONNECTED！）
 */
function buildGearAvalancheSabertooth(id, ctx) {
  const vs = 0.0076;
  const g = grid(66, 108, 28, vs);
  const cx = 33;
  const cz = 14;

  const slateRock = dualTonePaint('ashlar', 0x2c3748, 'ashlar', 0x475569, 3);
  const hideWrap = qPaint('fur', 0x3b2a20, 2);
  const fangIvory = qPaint('endgrain', 0xf6f9fc, 2);
  const marrowIce = dualTonePaint('glaze', 0x38bdf8, 'glaze', 0xc8f0ff, 3);
  const bronzeTrim = paint('metal', 0xd69936);

  /* 单连通猎人公会寒岩嵌铜双刃底座（x = 9..57, y = 0..14, z = 5..23） */
  stampBevelPlinth(g, 9, 0, 5, 57, 9, 23, 2, slateRock, MAT_BASE);
  g.box(24, 3, 21, 42, 7, 23, bronzeTrim, MAT_ACCENT);
  sweepLocal(g, [[18, 8, cz], [cx, 15, cz], [48, 8, cz]], 4.2, 3.6, slateRock, MAT_BASE);

  /* 左右对称微倾成对剑齿寒霜双刺刃（s = -1, 1） */
  for (const s of [-1, 1]) {
    const bxBase = cx + s * 14;
    /* 反握兽皮缠柄与配重冰珀球（y = 9..31） */
    g.ellipsoid(bxBase, 10, cz, 3.2, 2.8, 3.2, bronzeTrim, MAT_ACCENT);
    sweepLocal(g, [[bxBase, 11, cz], [bxBase + s * 2, 30, cz]], 2.6, 2.4, hideWrap, MAT_BASE);

    /* 剑齿兽颚骨护手（y = 29..36） */
    sweepLocal(
      g,
      [
        [bxBase + s * 2 - 7, 33, cz - 2],
        [bxBase + s * 2, 31, cz],
        [bxBase + s * 2 + 7, 34, cz + 2],
      ],
      2.6,
      1.4,
      slateRock,
      MAT_BASE
    );

    /* 弯弧剑齿象牙主刃与中空透光冰髓血槽（y = 33..102） */
    for (let y = 33; y <= 102; y += 1) {
      const t = (y - 33) / 69;
      const fx = bxBase + s * (2 + Math.sin(t * Math.PI * 0.85) * 6.5);
      const fz = cz + s * Math.sin(t * Math.PI) * 2.0;
      const rw = Math.max(1.0, 4.2 * (1 - Math.pow(t, 1.45) * 0.78));
      const rd = Math.max(0.9, 2.2 * (1 - t * 0.55));
      const inFuller = t > 0.12 && t < 0.78;
      g.ellipsoid(Math.round(fx), y, Math.round(fz), rw, 1.0, rd, fangIvory, MAT_BASE);
      if (inFuller) {
        g.box(
          Math.round(fx) - 1,
          y,
          Math.round(fz) - 2,
          Math.round(fx) + 1,
          y,
          Math.round(fz) + 2,
          marrowIce,
          MAT_ACCENT
        );
      }
    }
  }

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 12. c7_apex_gear_sandstorm_hornwhale（沙鲸螺旋枪, weapon_tool）
 */
function buildGearSandstormHornwhale(id, ctx) {
  const vs = 0.0094;
  const g = grid(40, 164, 40, vs);
  const cx = 20;
  const cz = 20;

  const desertShaft = dualTonePaint('timber', 0x6e3614, 'fur', 0x3d1c0a, 4);
  const bronzeGuard = dualTonePaint('metal', 0xd6891c, 'ashlar', 0x8f4f12, 3);
  const hornIvory = qPaint('endgrain', 0xf5dfa3, 2);
  const spiralGold = qPaint('glaze', 0xffd24c, 2);
  const darkSteel = qPaint('metal', 0x334155, 2);

  /* 配重破岩尾锥与握持枪杆（y = 0..44） */
  turnAxisY(
    g,
    cx,
    cz,
    [
      [0, 1.8],
      [6, 4.2],
      [11, 2.6],
      [40, 2.6],
      [44, 4.5],
    ],
    (x, y, z) => (y < 10 ? darkSteel(x, y, z) : desertShaft(x, y, z)),
    MAT_BASE
  );

  /* 宽幅钟罩形鎏金防沙护手盘（x = 6..34, y = 42..55, z = 6..34） */
  turnAxisY(
    g,
    cx,
    cz,
    [
      [42, 14.2],
      [46, 13.0],
      [51, 9.6],
      [55, 7.2],
    ],
    bronzeGuard,
    MAT_ACCENT
  );
  g.clearBox(cx - 8, 42, cz - 8, cx + 8, 44, cz + 8);
  turnAxisY(g, cx, cz, [[40, 3.4], [46, 4.4]], desertShaft, MAT_BASE);

  /* 三道导沙螺旋深槽巨型骑枪钻头（y = 54..159） */
  for (let y = 54; y <= 159; y += 1) {
    const t = (y - 54) / 105;
    const baseR = Math.max(1.0, 8.2 * (1 - Math.pow(t, 1.15) * 0.86));
    const ceilR = Math.ceil(baseR) + 2;
    for (let dz = -ceilR; dz <= ceilR; dz += 1) {
      for (let dx = -ceilR; dx <= ceilR; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > baseR + 1.2) continue;
        const ang = Math.atan2(dz, dx);
        const flute = Math.sin(ang * 3 + y * 0.24);
        const effR = baseR + flute * (1.2 * (1 - t * 0.65));
        if (dist > effR) continue;
        const isRidge = flute > 0.45 && dist >= effR - 1.4;
        const isGroove = flute < -0.45;
        const col = isRidge ? spiralGold : isGroove ? bronzeGuard : hornIvory;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), isRidge ? MAT_ACCENT : MAT_BASE);
      }
    }
  }

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 13. c7_apex_gear_goldplate_scorpking（金螯重塔盾, weapon_tool）
 */
function buildGearGoldplateScorpking(id, ctx) {
  const vs = 0.008;
  const g = grid(66, 104, 30, vs);
  const cx = 33;
  const cz = 16;

  const goldCarapace = dualTonePaint('metal', 0xebb026, 'scale', 0xc47b16, 4);
  const darkChitin = qPaint('ashlar', 0x4f280e, 2);
  const pincerTooth = qPaint('endgrain', 0xfcf6dc, 2);
  const rubyVenom = qPaint('glaze', 0xef3326, 2);
  const gripLeather = qPaint('fur', 0x332018, 2);

  /* 塔盾底部双驻地骨刺（y = 0..10） */
  for (const s of [-1, 1]) {
    sweepLocal(g, [[cx + s * 13, 0, cz], [cx + s * 15, 10, cz]], 2.2, 3.4, pincerTooth, MAT_ACCENT);
  }

  /* 对剖巨蝎鎏金双螯厚重弧面盾体（y = 8..98） */
  for (let y = 8; y <= 98; y += 1) {
    const t = (y - 8) / 90;
    const halfW =
      t < 0.14
        ? Math.round(16 + (t / 0.14) * 9)
        : t > 0.82
          ? Math.round(25 - ((t - 0.82) / 0.18) * 14)
          : 25;
    /* 顶部微开螯口V形观察缺口 */
    const innerNotch = y >= 91 ? Math.round((y - 90) * 0.8) : 0;

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      if (Math.abs(dx) < innerNotch) continue;
      const u = Math.abs(dx) / Math.max(1, halfW);
      const archZ = cz + Math.round((1 - u * u) * 5.2);
      const isOuterRim = Math.abs(dx) >= halfW - 2 || y <= 10 || y >= 96;
      const isCenterKeel = Math.abs(dx) <= 2 && y >= 14 && y <= 88;
      const col = isCenterKeel ? pincerTooth : isOuterRim ? darkChitin : goldCarapace;
      const scorpMat = isCenterKeel ? MAT_ACCENT : MAT_BASE;
      for (let zz = archZ - 3; zz <= archZ; zz += 1) {
        const cHex = zz < archZ - 1 ? darkChitin(cx + dx, y, zz) : col(cx + dx, y, zz);
        g.set(cx + dx, y, zz, cHex, scorpMat);
      }
    }

    /* 盾缘对称巨螯白齿破衡锯刺 */
    if (y >= 20 && y <= 84 && y % 13 === 0) {
      for (const s of [-1, 1]) {
        sweepLocal(
          g,
          [
            [cx + s * (halfW - 1), y, cz],
            [cx + s * (halfW + 4), y + 2, cz + 1],
          ],
          2.2,
          1.0,
          pincerTooth,
          MAT_ACCENT
        );
      }
    }
  }

  /* 正面赤珀蝎毒核盾脐与背面双道持盾臂箍（z = 7..25） */
  g.ellipsoid(cx, 54, cz + 6, 5.4, 7.2, 3.2, rubyVenom, MAT_ACCENT);
  for (const s of [-1, 1]) {
    sweepLocal(
      g,
      [
        [cx + s * 10, 36, cz - 1],
        [cx + s * 10, 46, cz - 7],
        [cx + s * 10, 62, cz - 7],
        [cx + s * 10, 72, cz - 1],
      ],
      2.4,
      2.4,
      gripLeather,
      MAT_BASE
    );
  }

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 14. c7_apex_gear_redsand_frilldrake（扇龙隔热氅, garment — 双通道动态染色）
 */
function buildGearRedsandFrilldrake(id, ctx) {
  const { priHex, secHex } = resolveApexGarmentDyes(ctx, 0xc8321e, 0xe8cfa0);
  const vs = 0.0088;
  const g = grid(80, 114, 36, vs);
  const cx = 40;
  const cz = 18;

  const frillCloth = qPaint('silk', priHex, 2);
  const frillShadow = qPaint('scale', shadeColorHex(priHex, 0.75), 2);
  const boneTrim = qPaint('endgrain', secHex, 2);
  const standBronze = dualTonePaint('timber', 0x3b2416, 'metal', 0xb87e2e, 4);
  const chitinClasp = qPaint('ashlar', 0x451a08, 2);
  const desertGem = paint('glaze', 0x38bdf8);

  /* 恒定通道工坊衣架底座与立柱（y = 0..98，不受主副染色影响） */
  stampBevelPlinth(g, 24, 0, 8, 56, 6, 28, 2, standBronze, MAT_GARMENT_FIXED);
  turnAxisY(g, cx, cz + 1, [[6, 5.2], [14, 3.0], [92, 2.8], [98, 4.5]], standBronze, MAT_GARMENT_FIXED);
  g.box(16, 93, cz - 1, 64, 97, cz + 3, standBronze, MAT_GARMENT_FIXED);

  /* 双侧扇骨耸肩甲与颈部天青石扣章（y = 90..109） */
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 17, 97, cz + 2, 8.5, 5.2, 6.8, boneTrim, MAT_GARMENT_DYE);
    sweepLocal(g, [[cx + s * 10, 99, cz + 1], [cx + s * 27, 107, cz - 1]], 2.4, 1.1, chitinClasp, MAT_GARMENT_FIXED);
  }
  g.ellipsoid(cx, 95, cz + 4, 9.5, 4.8, 5.8, chitinClasp, MAT_GARMENT_FIXED);
  g.ellipsoid(cx, 94, cz + 8, 3.2, 3.2, 2.2, desertGem, MAT_GARMENT_FIXED);

  /* 宽幅折扇风琴褶隔热大氅（drape + weldDrape, u = 0..48, v = 0..84） */
  drape(
    g,
    48,
    84,
    (iu, iv) => {
      const u = (iu - 24) / 24;
      const v = iv / 84;
      const fanW = 19 + v * 16;
      const pleat = Math.sin(u * Math.PI * 7) * (1.2 + v * 2.4);
      const splitNotch = Math.abs(u) < 0.08 && v > 0.72 ? (v - 0.72) * 26 : 0;
      return [
        clampInt(cx + u * fanW, 3, 76),
        clampInt(95 - v * 85 + splitNotch, 6, 100),
        clampInt(cz - 2 - v * 5 + pleat, 4, 30),
      ];
    },
    (x, y, z) => {
      if (y <= 15 || Math.abs(x - cx) >= 31) return boneTrim(x, y, z);
      return ((Math.floor((x - cx) / 4) & 1) === 0) ? frillCloth(x, y, z) : frillShadow(x, y, z);
    },
    MAT_GARMENT_DYE
  );
  weldDrape(g, 48, 84, [0, 0, 1], frillShadow, MAT_GARMENT_DYE);

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 15. c7_apex_gear_riptide_seawyrm（海蛇破浪弓, weapon_tool）
 */
function buildGearRiptideSeawyrm(id, ctx) {
  const vs = 0.009;
  const g = grid(36, 150, 56, vs);
  const cx = 18;

  const abyssalScale = dualTonePaint('scale', 0x0b4263, 'glaze', 0x0284c7, 3);
  const cyanFin = dualTonePaint('glaze', 0x22d3ee, 'glaze', 0xb8f5ff, 3);
  const seaBone = qPaint('endgrain', 0xe8f5fc, 2);
  const sinewCord = qPaint('silk', 0xf8fafc, 2);
  const coralGold = paint('metal', 0xf5b027);

  /* 深海礁石弓托底座（y = 0..8, x = 8..28, z = 6..24） */
  stampBevelPlinth(g, 8, 0, 6, 28, 7, 24, 2, abyssalScale, MAT_BASE);

  /* 双反曲怒潮海蛇鳞胶合巨弓臂（y = 5..145, z = 12..34） */
  const bowPts = [
    [cx, 5, 13],
    [cx, 22, 24],
    [cx, 46, 32],
    [cx, 75, 27],
    [cx, 104, 32],
    [cx, 128, 24],
    [cx, 145, 13],
  ];
  sweepLocal(g, bowPts, 3.2, 3.0, abyssalScale, MAT_BASE);

  /* 中央护手握把海蛇鳃翼展翅（拉宽 X 跨度达 24 格，x = 6..30, y = 66..84） */
  g.ellipsoid(cx, 75, 27, 4.8, 8.5, 4.8, seaBone, MAT_BASE);
  for (const s of [-1, 1]) {
    sweepLocal(g, [[cx + s * 3, 75, 27], [cx + s * 12, 82, 23]], 2.4, 1.1, cyanFin, MAT_ACCENT);
    sweepLocal(g, [[cx + s * 3, 73, 27], [cx + s * 10, 67, 23]], 2.2, 1.0, coralGold, MAT_ACCENT);
  }

  /* 上下弓梢逆浪荧光鱼鳍与紧绷鲸筋弓弦（z = 13） */
  sweepLocal(g, [[cx, 124, 25], [cx, 142, 33]], 2.2, 1.0, cyanFin, MAT_ACCENT);
  sweepLocal(g, [[cx, 26, 25], [cx, 10, 31]], 2.2, 1.0, cyanFin, MAT_ACCENT);
  strand(g, [[cx, 7, 13], [cx, 75, 11], [cx, 143, 13]], sinewCord, 1.0, MAT_BASE);

  /* 搭弦待发的倒刺破浪鱼叉重箭（z = 10..51） */
  strand(g, [[cx, 75, 11], [cx, 75, 48]], seaBone, 1.3, MAT_BASE);
  sweepLocal(g, [[cx, 75, 44], [cx, 75, 52]], 2.8, 0.9, cyanFin, MAT_ACCENT);
  for (const s of [-1, 1]) {
    strand(g, [[cx, 75, 47], [cx + s * 4, 75, 42]], cyanFin, 1.0, MAT_ACCENT);
    strand(g, [[cx, 75, 15], [cx + s * 3, 78, 11]], coralGold, 0.9, MAT_ACCENT);
  }

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 16. c7_apex_gear_ironbeak_hammershark（铁吻碎甲锤, weapon_tool）
 */
function buildGearIronbeakHammershark(id, ctx) {
  const vs = 0.009;
  const g = grid(78, 146, 30, vs);
  const cx = 39;
  const cz = 15;

  const whaleBone = dualTonePaint('endgrain', 0xd8e0eb, 'ashlar', 0x8a99ad, 4);
  const gripSharkskin = qPaint('scale', 0x1e293b, 2);
  const ironRostrum = dualTonePaint('metal', 0x262d38, 'ashlar', 0x454f5e, 3);
  const steelBevel = qPaint('metal', 0xdbe4f0, 2);
  const sharkEyeCyan = paint('glaze', 0x38bdf8);
  const bronzeCap = paint('metal', 0xc98a2c);

  /* 鲸骨竹节重长柄与鲨皮防滑握段（y = 0..108） */
  turnAxisY(
    g,
    cx,
    cz,
    [
      [0, 3.0],
      [4, 5.0],
      [9, 3.0],
      [104, 3.2],
      [109, 5.2],
    ],
    (x, y, z) => (y < 7 ? bronzeCap(x, y, z) : y % 14 < 8 ? gripSharkskin(x, y, z) : whaleBone(x, y, z)),
    MAT_BASE
  );

  /* 宽扁锤头鲛T字形铁骨吻横扫锤头（x = 4..74, y = 107..125, z = 6..24） */
  for (const s of [-1, 1]) {
    sweepLocal(
      g,
      [
        [cx, 115, cz],
        [cx + s * 18, 116, cz + 2],
        [cx + s * 33, 115, cz],
      ],
      7.6,
      5.8,
      ironRostrum,
      MAT_BASE
    );
    /* 前沿破甲精钢刃口与锤端电感青晶眼 */
    sweepLocal(
      g,
      [
        [cx + s * 5, 116, cz + 7],
        [cx + s * 31, 115, cz + 6],
      ],
      2.4,
      1.8,
      steelBevel,
      MAT_ACCENT
    );
    g.ellipsoid(cx + s * 34, 115, cz + 1, 2.2, 2.2, 2.6, sharkEyeCyan, MAT_ACCENT);
  }

  /* 锤顶鲨背镰刀破甲尖鳍（y = 122..142） */
  for (let y = 122; y <= 142; y += 1) {
    const t = (y - 122) / 20;
    const hw = Math.max(1, Math.round(4.5 * (1 - t)));
    const zBack = cz - Math.round(t * 5);
    g.box(cx - 1, y, zBack - hw, cx + 1, y, cz + hw, t > 0.6 ? steelBevel : ironRostrum, MAT_ACCENT);
  }

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 17. c7_apex_gear_coralback_seaturtle（珊甲护胸铠, garment — 双通道动态染色）
 */
function buildGearCoralbackSeaturtle(id, ctx) {
  const { priHex, secHex } = resolveApexGarmentDyes(ctx, 0x125e5a, 0xe04f68);
  const vs = 0.0084;
  const g = grid(76, 100, 40, vs);
  const cx = 38;
  const cz = 20;

  const carapaceMain = dualTonePaint('ashlar', priHex, 'scale', shadeColorHex(priHex, 1.18), 4);
  const kelpWeave = qPaint('silk', shadeColorHex(priHex, 0.78), 2);
  const coralRidge = qPaint('glaze', secHex, 2);
  const pearlSternum = qPaint('endgrain', 0xf5e9c6, 2);
  const reefCore = paint('glaze', 0x2ce6f5);
  const walnutStand = dualTonePaint('timber', 0x3b2314, 'metal', 0xc9963b, 4);

  /* 恒定通道胡桃木镶铜胸甲架（y = 0..94） */
  stampBevelPlinth(g, 22, 0, 9, 54, 6, 31, 2, walnutStand, MAT_GARMENT_FIXED);
  turnAxisY(g, cx, cz, [[6, 5.0], [14, 3.0], [90, 3.0], [94, 4.4]], walnutStand, MAT_GARMENT_FIXED);
  g.box(16, 82, cz - 2, 60, 86, cz + 2, walnutStand, MAT_GARMENT_FIXED);

  /* 六角海龟厚棱甲前后胸背板（y = 42..87, x = 21..55, z = 9..31） */
  for (let y = 42; y <= 87; y += 1) {
    const t = (y - 42) / 45;
    const rx = 13.5 + Math.sin(t * Math.PI * 0.85) * 4.2;
    const rz = 9.5 + Math.sin(t * Math.PI) * 2.2;
    for (let dz = -Math.ceil(rz) - 1; dz <= Math.ceil(rz) + 1; dz += 1) {
      for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx += 1) {
        if (y >= 81 && Math.abs(dx) <= 6) continue;
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0 || d < 0.75) continue;
        const isFrontPlastron = dz > 6 && Math.abs(dx) <= 5 && y >= 50 && y <= 76;
        const isCoralTrim = y <= 44 || (y >= 79 && Math.abs(dx) >= 7);
        if (isFrontPlastron) {
          g.set(cx + dx, y, cz + dz, pearlSternum(cx + dx, y, cz + dz), MAT_GARMENT_FIXED);
        } else {
          const cFn = isCoralTrim ? coralRidge : carapaceMain;
          g.set(cx + dx, y, cz + dz, cFn(cx + dx, y, cz + dz), MAT_GARMENT_DYE);
        }
      }
    }
  }
  /* 胸口导雷青晶核徽 */
  g.ellipsoid(cx, 68, cz + 12, 3.4, 4.2, 2.2, reefCore, MAT_GARMENT_FIXED);

  /* 左右对称钙化红珊瑚卸力重肩甲（x = 8..68, y = 74..95） */
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 20, 82, cz, 8.6, 6.2, 9.5, carapaceMain, MAT_GARMENT_DYE);
    sweepLocal(g, [[cx + s * 16, 86, cz + 2], [cx + s * 27, 94, cz]], 3.2, 1.2, coralRidge, MAT_GARMENT_DYE);
    sweepLocal(g, [[cx + s * 19, 85, cz - 3], [cx + s * 29, 91, cz - 5]], 2.6, 1.1, coralRidge, MAT_GARMENT_DYE);
  }

  /* 腰部前后海藻编织草裙甲帘（drape + weldDrape, y = 16..43） */
  for (const sideZ of [-1, 1]) {
    drape(
      g,
      24,
      26,
      (iu, iv) => {
        const u = (iu - 12) / 12;
        const v = iv / 26;
        return [
          clampInt(cx + u * (13 + v * 5), 14, 62),
          clampInt(43 - iv, 14, 45),
          clampInt(cz + sideZ * (9 + v * 3 + Math.sin(u * Math.PI * 3) * 1.2), 4, 35),
        ];
      },
      (x, y, z) => (y <= 20 ? coralRidge(x, y, z) : kelpWeave(x, y, z)),
      MAT_GARMENT_DYE
    );
    weldDrape(g, 24, 26, [0, 0, -sideZ], kelpWeave, MAT_GARMENT_DYE);
  }

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 18. c7_apex_gear_magmacrown_tyrant（熔冠重战盔, garment — 配胸托 Y >= 90 单连通 + 双通道动态染色）
 */
function buildGearMagmacrownTyrant(id, ctx) {
  const { priHex, secHex } = resolveApexGarmentDyes(ctx, 0x28262b, 0xe8741c);
  const vs = 0.0072;
  const g = grid(58, 96, 50, vs);
  const cx = 29;
  const cz = 24;

  const basaltHelm = dualTonePaint('metal', priHex, 'scale', shadeColorHex(priHex, 1.22), 3);
  const aventailScale = qPaint('scale', shadeColorHex(priHex, 0.78), 2);
  const magmaSeam = qPaint('glaze', secHex, 2);
  const crownFireTip = paint('glaze', 0xffe45e);
  const ironBustStand = dualTonePaint('ashlar', 0x302926, 'metal', 0xb88430, 4);

  /* 恒定通道重甲工坊胸颈托座（y = 0..46，单连通托举重战盔达 Y >= 90 格） */
  stampBevelPlinth(g, 13, 0, 10, 45, 6, 38, 2, ironBustStand, MAT_GARMENT_FIXED);
  turnAxisY(
    g,
    cx,
    cz,
    [
      [6, 11.5],
      [14, 7.6],
      [36, 6.8],
      [46, 8.2],
    ],
    ironBustStand,
    MAT_GARMENT_FIXED
  );

  /* 玄武龙鳞全覆式重战盔主体与T字破城观察窗（y = 38..72） */
  for (let y = 38; y <= 72; y += 1) {
    const ny = (y - 54) / 17.5;
    for (let dz = -15; dz <= 16; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const d = Math.hypot(dx / 13.5, ny, dz / 14.8);
        if (d > 1.0 || d < 0.74) continue;
        /* 正面威严T字面甲视窗镂空 */
        const inVisorH = dz > 8 && y >= 53 && y <= 56 && Math.abs(dx) <= 8;
        const inVisorV = dz > 8 && y >= 42 && y <= 53 && Math.abs(dx) <= 2;
        if (inVisorH || inVisorV) continue;
        const isBrowCrest = dz > 9 && y >= 57 && y <= 59 && Math.abs(dx) <= 9;
        const cFn = isBrowCrest ? magmaSeam : basaltHelm;
        g.set(cx + dx, y, cz + dz, cFn(cx + dx, y, cz + dz), MAT_GARMENT_DYE);
      }
    }
  }

  /* 后颈及双肩耐火蜥鳞披垂护颈帘（drape + weldDrape, y = 20..44） */
  drape(
    g,
    26,
    22,
    (iu, iv) => {
      const ang = ((iu / 26) * 1.25 - 0.625) * Math.PI;
      const v = iv / 22;
      const rad = 13.0 + v * 5.0;
      return [
        clampInt(cx + Math.sin(ang) * rad, 6, 51),
        clampInt(43 - iv, 18, 45),
        clampInt(cz - Math.cos(ang) * rad, 5, 42),
      ];
    },
    (x, y, z) => (y <= 24 ? magmaSeam(x, y, z) : aventailScale(x, y, z)),
    MAT_GARMENT_DYE
  );
  weldDrape(g, 26, 22, [0, 0, 1], aventailScale, MAT_GARMENT_DYE);

  /* 额顶三道冲天暴蜥熔岩冠角棱（根部随副色可染，角尖炽金恒定发光，y = 66..92） */
  sweepLocal(g, [[cx, 67, cz + 6], [cx, 82, cz - 2]], 3.8, 2.2, magmaSeam, MAT_GARMENT_DYE);
  sweepLocal(g, [[cx, 80, cz - 1], [cx, 92, cz - 8]], 2.2, 1.0, crownFireTip, MAT_GARMENT_FIXED);
  for (const s of [-1, 1]) {
    sweepLocal(
      g,
      [
        [cx + s * 8, 64, cz + 4],
        [cx + s * 14, 77, cz - 3],
      ],
      3.2,
      1.8,
      magmaSeam,
      MAT_GARMENT_DYE
    );
    sweepLocal(
      g,
      [
        [cx + s * 13, 76, cz - 2],
        [cx + s * 18, 86, cz - 8],
      ],
      1.8,
      1.0,
      crownFireTip,
      MAT_GARMENT_FIXED
    );
  }

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 19. c7_apex_gear_ashplume_firebird（余烬羽披风, garment — 双通道动态染色）
 */
function buildGearAshplumeFirebird(id, ctx) {
  const { priHex, secHex } = resolveApexGarmentDyes(ctx, 0x3d3b42, 0xeb8c28);
  const vs = 0.0088;
  const g = grid(78, 116, 36, vs);
  const cx = 39;
  const cz = 18;

  const ashFeather = dualTonePaint('feather', priHex, 'feather', shadeColorHex(priHex, 0.76), 3);
  const emberPlume = qPaint('feather', secHex, 2);
  const emberBright = qPaint('glaze', shadeColorHex(secHex, 1.24), 2);
  const ironStand = dualTonePaint('ashlar', 0x2b2930, 'metal', 0xd49b35, 4);
  const bronzeBrooch = paint('metal', 0xf0b840);

  /* 恒定通道锻铁披风架与猛禽铜爪胸扣（y = 0..100） */
  stampBevelPlinth(g, 23, 0, 8, 55, 6, 28, 2, ironStand, MAT_GARMENT_FIXED);
  turnAxisY(g, cx, cz + 1, [[6, 5.0], [14, 2.8], [94, 2.8], [100, 4.4]], ironStand, MAT_GARMENT_FIXED);
  g.box(16, 95, cz - 1, 62, 99, cz + 3, ironStand, MAT_GARMENT_FIXED);

  /* 灰烬羽立领披肩与铜爪火珀胸针（y = 92..111） */
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 16, 98, cz + 2, 9.0, 5.4, 6.8, ashFeather, MAT_GARMENT_DYE);
    sweepLocal(g, [[cx + s * 12, 101, cz], [cx + s * 25, 110, cz - 3]], 2.6, 1.1, emberPlume, MAT_GARMENT_DYE);
  }
  g.ellipsoid(cx, 97, cz + 4, 8.8, 4.6, 5.5, ashFeather, MAT_GARMENT_DYE);
  g.ellipsoid(cx, 96, cz + 8, 3.6, 3.2, 2.2, bronzeBrooch, MAT_GARMENT_FIXED);

  /* 层叠鱼鳞状火鸟尾翎披风主体与燕尾流火下摆（drape + weldDrape, u = 0..46, v = 0..86） */
  drape(
    g,
    46,
    86,
    (iu, iv) => {
      const u = (iu - 23) / 23;
      const v = iv / 86;
      const wSpan = 18 + v * 16;
      /* 尾羽五翎波浪尖摆 */
      const plumeTip = v > 0.74 ? Math.abs(Math.cos(u * Math.PI * 2.5)) * (v - 0.74) * 28 : 0;
      const flutter = Math.sin(u * Math.PI * 5 + v * 3) * (1.0 + v * 2.0);
      return [
        clampInt(cx + u * wSpan, 4, 74),
        clampInt(97 - v * 82 - plumeTip, 6, 102),
        clampInt(cz - 2 - v * 5 + flutter, 4, 30),
      ];
    },
    (x, y, z) => {
      if (y <= 26) return emberBright(x, y, z);
      if (y <= 44 || Math.abs(x - cx) >= 26) return emberPlume(x, y, z);
      return ashFeather(x, y, z);
    },
    MAT_GARMENT_DYE
  );
  weldDrape(g, 46, 86, [0, 0, 1], ashFeather, MAT_GARMENT_DYE);

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 20. c7_apex_gear_blacksteel_taildrake（黑钢断尾剑, weapon_tool）
 */
function buildGearBlacksteelTaildrake(id, ctx) {
  const vs = 0.0094;
  const g = grid(52, 162, 26, vs);
  const cx = 26;
  const cz = 13;

  const blackSteel = dualTonePaint('metal', 0x20232a, 'ashlar', 0x373c47, 4);
  const silverEdge = qPaint('metal', 0xe2e8f0, 2);
  const drakeLeather = qPaint('fur', 0x6e2c18, 2);
  const slagFuller = dualTonePaint('glaze', 0xff6b1a, 'glaze', 0xffc145, 3);

  /* 锤尾流星锤配重剑首与双手防滑龙革剑柄（y = 0..38） */
  g.ellipsoid(cx, 6, cz, 5.2, 5.6, 5.2, blackSteel, MAT_BASE);
  for (const s of [-1, 1]) {
    g.box(cx + s * 5, 5, cz - 1, cx + s * 6, 7, cz + 1, silverEdge, MAT_ACCENT);
  }
  turnAxisY(g, cx, cz, [[10, 3.0], [37, 3.2]], drakeLeather, MAT_BASE);

  /* 厚重锻砧横挡护手（x = 5..47, y = 37..45, z = 5..21 -> Z >= 16） */
  g.box(cx - 8, 37, cz - 7, cx + 8, 44, cz + 7, blackSteel, MAT_BASE);
  for (const s of [-1, 1]) {
    sweepLocal(
      g,
      [
        [cx + s * 7, 40, cz],
        [cx + s * 20, 44, cz],
      ],
      4.2,
      2.2,
      blackSteel,
      MAT_BASE
    );
    g.ellipsoid(cx + s * 14, 41, cz, 2.2, 2.2, 5.8, slagFuller, MAT_ACCENT);
  }

  /* 宽腹重型黑钢断尾大剑身：正面精钢开刃、中央炽红铁渣血槽、背面破甲重锯齿（y = 44..158） */
  for (let y = 44; y <= 158; y += 1) {
    const t = (y - 44) / 114;
    const halfW =
      t > 0.82
        ? Math.max(1, Math.round(12 * (1 - (t - 0.82) / 0.18)))
        : Math.round(9.5 + Math.sin(t * Math.PI * 0.75) * 3.0);

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      /* 右侧（+X）宽厚银白斩刃，左侧（-X）锯齿厚背，中心熔火血槽 */
      const isSharpEdge = dx >= halfW - 2;
      const isFuller = Math.abs(dx) <= 2 && t < 0.78;
      const thickZ = isSharpEdge ? 1 : isFuller ? 2 : 3;
      const col = isSharpEdge ? silverEdge : isFuller ? slagFuller : blackSteel;
      g.box(
        cx + dx,
        y,
        cz - thickZ,
        cx + dx,
        y,
        cz + thickZ,
        col,
        isSharpEdge || isFuller ? MAT_ACCENT : MAT_BASE
      );
    }

    /* 剑背（-X 侧）每隔 11 格锻出巨型断尾倒钩锯齿 */
    if (y >= 54 && y <= 134 && y % 11 === 0) {
      sweepLocal(
        g,
        [
          [cx - halfW + 1, y, cz],
          [cx - halfW - 4, y - 4, cz],
        ],
        2.2,
        1.0,
        silverEdge,
        MAT_ACCENT
      );
    }
  }

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 21. c7_apex_gear_brimstone_twinsalamander（硫火双刃戟, weapon_tool）
 */
function buildGearBrimstoneTwinsalamander(id, ctx) {
  const vs = 0.0094;
  const g = grid(58, 162, 26, vs);
  const cx = 29;
  const cz = 13;

  const darkHaft = dualTonePaint('timber', 0x28232e, 'scale', 0x4c1d7a, 5);
  const sulfurBlade = dualTonePaint('glaze', 0xf59e0b, 'metal', 0xfff08a, 3);
  const acidBlade = dualTonePaint('glaze', 0x9b3df2, 'metal', 0xf0abfc, 3);
  const darkIron = qPaint('metal', 0x27272a, 2);

  /* 黑曜箍环长戟杆（y = 0..118） */
  turnAxisY(
    g,
    cx,
    cz,
    [
      [0, 2.2],
      [6, 4.2],
      [11, 2.6],
      [102, 2.6],
      [108, 4.8],
      [118, 3.8],
    ],
    (x, y, z) => (y < 9 ? darkIron(x, y, z) : darkHaft(x, y, z)),
    MAT_BASE
  );

  /* 戟颈左右镶嵌饱满鼓胀的双鲵黄紫硫毒囊（z = 5..21 -> Z 跨度 >= 16） */
  g.ellipsoid(cx - 5, 110, cz, 5.2, 6.2, 7.6, sulfurBlade, MAT_ACCENT);
  g.ellipsoid(cx + 5, 110, cz, 5.2, 6.2, 7.6, acidBlade, MAT_ACCENT);
  g.box(cx - 4, 104, cz - 5, cx + 4, 118, cz + 5, darkIron, MAT_BASE);

  /* 左右不对称双色新月巨戟刃：左刃硫火灼金，右刃酸毒紫晶（x = 4..54, y = 92..134） */
  for (const s of [-1, 1]) {
    const bladePaint = s < 0 ? sulfurBlade : acidBlade;
    for (let dy = -20; dy <= 22; dy += 1) {
      const u = dy / 21;
      const outerX = Math.round(14 + (1 - u * u * 0.55) * 11);
      const innerX = Math.round(6 + (1 - u * u) * 7);
      for (let dx = innerX; dx <= outerX; dx += 1) {
        const isEdge = dx >= outerX - 2;
        g.box(
          cx + s * dx,
          112 + dy,
          cz - (isEdge ? 0 : 1),
          cx + s * dx,
          112 + dy,
          cz + (isEdge ? 0 : 1),
          isEdge ? bladePaint : darkIron,
          isEdge ? MAT_ACCENT : MAT_BASE
        );
      }
    }
    /* 戟轴连接横梁 */
    g.box(
      Math.min(cx, cx + s * 11),
      109,
      cz - 2,
      Math.max(cx, cx + s * 11),
      115,
      cz + 2,
      darkIron,
      MAT_BASE
    );
  }

  /* 戟顶双色螺旋蛇信破甲枪尖（y = 118..158） */
  for (let y = 118; y <= 158; y += 1) {
    const t = (y - 118) / 40;
    const hw = Math.max(1, Math.round(5.0 * (1 - t)));
    const waveX = Math.round(Math.sin(t * Math.PI * 3) * 1.5 * (1 - t));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const col = dx < 0 ? sulfurBlade : acidBlade;
      g.box(cx + waveX + dx, y, cz - 1, cx + waveX + dx, y, cz + 1, col, MAT_ACCENT);
    }
  }

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 22. c7_apex_gear_crystalcluster_blinddrake（共鸣晶法袍, garment — 双通道动态染色）
 */
function buildGearCrystalclusterBlinddrake(id, ctx) {
  const { priHex, secHex } = resolveApexGarmentDyes(ctx, 0xdde4ee, 0x7634b5);
  const vs = 0.0088;
  const g = grid(76, 114, 40, vs);
  const cx = 38;
  const cz = 20;

  const suedeRobe = dualTonePaint('silk', priHex, 'silk', shadeColorHex(priHex, 0.88), 4);
  const stoleSilk = qPaint('silk', secHex, 2);
  const stoleTrim = qPaint('silk', shadeColorHex(secHex, 1.25), 2);
  const stoneStand = dualTonePaint('ashlar', 0x343c4a, 'metal', 0xbac6d6, 4);
  const violetPrism = paint('glaze', 0xb254ff);
  const cyanPrism = paint('glaze', 0x3be3ff);
  const silverClasp = paint('metal', 0xe6eef8);

  /* 恒定通道深渊石雕法袍立架（y = 0..96） */
  stampBevelPlinth(g, 22, 0, 9, 54, 6, 31, 2, stoneStand, MAT_GARMENT_FIXED);
  turnAxisY(g, cx, cz, [[6, 5.0], [14, 2.8], [92, 2.8], [96, 4.2]], stoneStand, MAT_GARMENT_FIXED);

  /* 苍白盲龙麂皮修身长袍躯干与高领（y = 14..94） */
  for (let y = 14; y <= 94; y += 1) {
    const t = (y - 14) / 80;
    const flare = t < 0.52 ? 17 - t * 11 : 11.3 + (t - 0.52) * 8.5;
    const rz = t < 0.52 ? 12.5 - t * 5.0 : 9.8 + (t - 0.52) * 2.0;
    for (let dz = -Math.ceil(rz) - 1; dz <= Math.ceil(rz) + 1; dz += 1) {
      for (let dx = -Math.ceil(flare) - 1; dx <= Math.ceil(flare) + 1; dx += 1) {
        if (y >= 88 && Math.abs(dx) <= 5 && dz > 2) continue;
        const d = Math.hypot(dx / flare, dz / rz);
        if (d > 1.0 || d < 0.78) continue;
        const isBelt = y >= 55 && y <= 59;
        const isHem = y <= 17;
        const cFn = isBelt || isHem ? stoleSilk : suedeRobe;
        g.set(cx + dx, y, cz + dz, cFn(cx + dx, y, cz + dz), MAT_GARMENT_DYE);
      }
    }
  }

  /* 宽大垂坠咏唱广袖（drape + weldDrape, 左右对称 x = 7..69, y = 38..88） */
  for (const s of [-1, 1]) {
    drape(
      g,
      14,
      36,
      (iu, iv) => {
        const u = iu / 14;
        const v = iv / 36;
        return [
          clampInt(cx + s * (13 + u * 18), 5, 71),
          clampInt(86 - u * 10 - v * (24 + u * 16), 30, 90),
          clampInt(cz + Math.sin(v * Math.PI) * 5 - 2, 6, 33),
        ];
      },
      (x, y, z) => (Math.abs(x - cx) >= 27 ? stoleSilk(x, y, z) : suedeRobe(x, y, z)),
      MAT_GARMENT_DYE
    );
    weldDrape(g, 14, 36, [-s, 0, 0], suedeRobe, MAT_GARMENT_DYE);

    /* 双肩镶嵌盲龙紫青共鸣石英晶簇肩章（恒定通道 MAT_GARMENT_FIXED, y = 86..109） */
    g.ellipsoid(cx + s * 12, 87, cz, 6.4, 3.6, 6.8, silverClasp, MAT_GARMENT_FIXED);
    sweepLocal(g, [[cx + s * 12, 88, cz], [cx + s * 21, 108, cz - 2]], 3.4, 1.1, violetPrism, MAT_GARMENT_FIXED);
    sweepLocal(g, [[cx + s * 14, 87, cz + 2], [cx + s * 24, 101, cz + 3]], 2.8, 1.0, cyanPrism, MAT_GARMENT_FIXED);
  }

  /* 胸前垂挂副色共鸣绶带与纯银聚魔星扣（drape + weldDrape, y = 15..58） */
  g.ellipsoid(cx, 57, cz + 11, 3.4, 3.4, 2.2, silverClasp, MAT_GARMENT_FIXED);
  drape(
    g,
    10,
    42,
    (iu, iv) => {
      const u = (iu - 5) / 5;
      const v = iv / 42;
      return [
        clampInt(cx + u * (5 + v * 3.5), 20, 56),
        clampInt(56 - iv, 13, 58),
        clampInt(cz + 10 + v * 3.2, 18, 36),
      ];
    },
    (x, y, z) => (Math.abs(x - cx) >= 6 || y <= 18 ? stoleTrim(x, y, z) : stoleSilk(x, y, z)),
    MAT_GARMENT_DYE
  );
  weldDrape(g, 10, 42, [0, 0, -1], stoleSilk, MAT_GARMENT_DYE);

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 23. c7_apex_gear_gloomfungus_scythebug（镰虫轻护腿, garment — 连踏座单连通 + 双通道动态染色）
 */
function buildGearGloomfungusScythebug(id, ctx) {
  const { priHex, secHex } = resolveApexGarmentDyes(ctx, 0x312c7a, 0x2bc4c9);
  const vs = 0.0082;
  const g = grid(58, 98, 36, vs);
  const cx = 29;
  const cz = 18;

  const chitinGreave = dualTonePaint('scale', priHex, 'ashlar', shadeColorHex(priHex, 0.78), 3);
  const sporeTrim = qPaint('glaze', secHex, 2);
  const myceliumPad = qPaint('silk', shadeColorHex(priHex, 1.24), 2);
  const slatePlinth = dualTonePaint('ashlar', 0x272936, 'metal', 0xd49e35, 4);
  const violetSpur = paint('glaze', 0xc084fc);

  /* 恒定通道地底青岩连踏底座（y = 0..6，将左右成对护腿稳固联结为单连通体） */
  stampBevelPlinth(g, 10, 0, 7, 48, 6, 29, 2, slatePlinth, MAT_GARMENT_FIXED);

  /* 腰跨铰接甲带与发光孢核金扣（y = 78..91） */
  for (let y = 78; y <= 90; y += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const d = Math.hypot(dx / 15.0, dz / 9.0);
        if (d > 1.0 || d < 0.72) continue;
        const cFn = y >= 88 ? sporeTrim : chitinGreave;
        g.set(cx + dx, y, cz + dz, cFn(cx + dx, y, cz + dz), MAT_GARMENT_DYE);
      }
    }
  }
  g.ellipsoid(cx, 84, cz + 10, 3.8, 3.2, 2.2, slatePlinth, MAT_GARMENT_FIXED);
  g.ellipsoid(cx, 84, cz + 11, 2.0, 2.0, 1.8, violetSpur, MAT_GARMENT_FIXED);

  /* 左右对称菌绒护胯软帘与分段锯齿胫甲靴（s = -1, 1） */
  for (const s of [-1, 1]) {
    const lx = cx + s * 9;
    /* 菌绒侧裙护胯片（drape + weldDrape, y = 52..82） */
    drape(
      g,
      10,
      28,
      (iu, iv) => {
        const u = (iu - 5) / 5;
        const v = iv / 28;
        return [
          clampInt(cx + s * (14 + v * 5), 4, 53),
          clampInt(81 - iv, 50, 83),
          clampInt(cz + u * (8 - v * 2), 6, 30),
        ];
      },
      (x, y, z) => (y <= 56 ? sporeTrim(x, y, z) : myceliumPad(x, y, z)),
      MAT_GARMENT_DYE
    );
    weldDrape(g, 10, 28, [-s, 0, 0], chitinGreave, MAT_GARMENT_DYE);

    /* 大腿护甲、尖刺膝甲与锯齿倒刺轻胫靴（y = 6..80） */
    sweepLocal(g, [[lx, 80, cz], [lx, 46, cz + 1]], 6.2, 5.2, chitinGreave, MAT_GARMENT_DYE);
    sweepLocal(g, [[lx, 46, cz + 1], [lx, 11, cz]], 5.0, 4.4, chitinGreave, MAT_GARMENT_DYE);
    /* 无声菌绒战靴前掌（直接立于底座 y = 6..13） */
    g.ellipsoid(lx, 10, cz + 3, 5.0, 4.2, 7.6, chitinGreave, MAT_GARMENT_DYE);
    g.box(lx - 3, 9, cz + 8, lx + 3, 12, cz + 10, sporeTrim, MAT_GARMENT_DYE);

    /* 膝盖破风晶刺与外胫三道锯齿割皮倒刺 */
    sweepLocal(g, [[lx, 46, cz + 5], [lx, 54, cz + 11]], 2.6, 1.0, sporeTrim, MAT_GARMENT_DYE);
    for (const yb of [18, 27, 36]) {
      sweepLocal(
        g,
        [
          [lx + s * 4, yb, cz],
          [lx + s * 9, yb + 5, cz - 3],
        ],
        2.0,
        0.9,
        violetSpur,
        MAT_GARMENT_FIXED
      );
    }
  }

  return finalizeGearGrid(id, g, ctx);
}

/**
 * 24. c7_apex_gear_darkmagnet_armorrhino（磁角重弩炮, weapon_tool）
 * 攻城驻地三脚枢轴托架仰角架设的双轨磁犀巨角电磁重弩炮（X >= 64, Y >= 90, Z >= 64）
 */
function buildGearDarkmagnetArmorrhino(id, ctx) {
  const vs = 0.0088;
  const g = grid(74, 98, 78, vs);
  const cx = 37;

  const magnetiteIron = dualTonePaint('metal', 0x20242c, 'ashlar', 0x3b4252, 3);
  const walnutStock = qPaint('timber', 0x6b3e23, 2);
  const silverRail = qPaint('metal', 0xd6deeb, 2);
  const fluxArc = dualTonePaint('glaze', 0x38bdf8, 'glaze', 0x818cf8, 3);
  const brassGear = paint('metal', 0xdba034);

  /* 重型锻铁攻城三脚枢轴底座（y = 0..32，稳固接地） */
  stampBevelPlinth(g, 23, 0, 20, 51, 5, 48, 2, magnetiteIron, MAT_BASE);
  sweepLocal(g, [[cx, 32, 34], [21, 3, 48]], 3.2, 2.4, magnetiteIron, MAT_BASE);
  sweepLocal(g, [[cx, 32, 34], [53, 3, 48]], 3.2, 2.4, magnetiteIron, MAT_BASE);
  sweepLocal(g, [[cx, 32, 34], [cx, 3, 18]], 3.4, 2.6, magnetiteIron, MAT_BASE);

  /* 仰角 52 度重型胡桃木枪托与绞盘棘轮机匣（z = 8..42, y = 14..48） */
  sweepLocal(
    g,
    [
      [cx, 15, 10],
      [cx, 28, 24],
      [cx, 44, 40],
    ],
    5.4,
    4.8,
    walnutStock,
    MAT_BASE
  );
  /* 黄铜蓄力绞盘与扳机护圈 */
  g.ellipsoid(cx, 35, 29, 6.8, 4.8, 4.8, brassGear, MAT_ACCENT);

  /* 横向展开的复合精钢重弩弓臂与高张力钢缆弦（x = 4..70, y = 46..58, z = 30..48） */
  for (const s of [-1, 1]) {
    sweepLocal(
      g,
      [
        [cx + s * 4, 47, 43],
        [cx + s * 19, 51, 39],
        [cx + s * 33, 55, 31],
      ],
      3.6,
      2.0,
      magnetiteIron,
      MAT_BASE
    );
    strand(g, [[cx + s * 32, 55, 31], [cx, 39, 31]], silverRail, 1.0, MAT_ACCENT);
  }

  /* 并列仰射的双根磁犀重铁角电磁加速导轨与中央充能破城钢矢（y = 44..93, z = 40..73） */
  for (const s of [-1, 1]) {
    sweepLocal(
      g,
      [
        [cx + s * 5, 44, 40],
        [cx + s * 5, 68, 56],
        [cx + s * 4, 91, 71],
      ],
      3.4,
      1.8,
      magnetiteIron,
      MAT_BASE
    );
    /* 导轨内侧银白磁极线圈 */
    sweepLocal(
      g,
      [
        [cx + s * 3, 48, 43],
        [cx + s * 3, 88, 69],
      ],
      1.4,
      1.0,
      silverRail,
      MAT_ACCENT
    );
  }

  /* 悬浮加速槽中央的电磁青紫能量钢矢（直贯炮口 y = 94, z = 74） */
  sweepLocal(
    g,
    [
      [cx, 40, 36],
      [cx, 70, 57],
      [cx, 94, 74],
    ],
    2.0,
    1.1,
    fluxArc,
    MAT_ACCENT
  );

  return finalizeGearGrid(id, g, ctx);
}

/* ============================================================================
 * PART 2 规格注册表与零侵入契约升级入口（整包 48 / 48 满贯收官）
 * ========================================================================== */

export const PART2_APEX_MONSTER_SPECS = Object.freeze({
  c7_apex_coralback_seaturtle: { vs: 0.032, span: [159, 73, 178], build: buildCoralbackSeaturtleV3 },
  c7_apex_magmacrown_tyrant: { vs: 0.032, span: [53, 113, 221], build: buildMagmacrownTyrantV3 },
  c7_apex_ashplume_firebird: { vs: 0.022, span: [249, 104, 194], build: buildAshplumeFirebirdV3 },
  c7_apex_blacksteel_taildrake: { vs: 0.035, span: [183, 78, 196], build: buildBlacksteelTaildrakeV3 },
  c7_apex_brimstone_twinsalamander: { vs: 0.022, span: [75, 51, 207], build: buildBrimstoneTwinsalamanderV3 },
  c7_apex_crystalcluster_blinddrake: { vs: 0.024, span: [217, 78, 204], build: buildCrystalclusterBlinddrakeV3 },
  c7_apex_gloomfungus_scythebug: { vs: 0.022, span: [99, 80, 134], build: buildGloomfungusScythebugV3 },
  c7_apex_darkmagnet_armorrhino: { vs: 0.032, span: [55, 88, 194], build: buildDarkmagnetArmorrhinoV3 },
});

export const PART2_APEX_GEAR_SPECS = Object.freeze({
  c7_apex_gear_icecrown_mammoth: { vs: 0.009, span: [72, 142, 19], build: buildGearIcecrownMammoth },
  c7_apex_gear_frostwing_icedrake: { vs: 0.0092, span: [37, 150, 19], build: buildGearFrostwingIcedrake },
  c7_apex_gear_avalanche_sabertooth: { vs: 0.0076, span: [51, 104, 19], build: buildGearAvalancheSabertooth },
  c7_apex_gear_sandstorm_hornwhale: { vs: 0.0094, span: [29, 160, 29], build: buildGearSandstormHornwhale },
  c7_apex_gear_goldplate_scorpking: { vs: 0.008, span: [61, 99, 19], build: buildGearGoldplateScorpking },
  c7_apex_gear_redsand_frilldrake: { vs: 0.0088, span: [71, 109, 22], build: buildGearRedsandFrilldrake, isGarment: true },
  c7_apex_gear_riptide_seawyrm: { vs: 0.009, span: [27, 149, 47], build: buildGearRiptideSeawyrm },
  c7_apex_gear_ironbeak_hammershark: { vs: 0.009, span: [77, 143, 17], build: buildGearIronbeakHammershark },
  c7_apex_gear_coralback_seaturtle: { vs: 0.0084, span: [61, 96, 28], build: buildGearCoralbackSeaturtle, isGarment: true },
  c7_apex_gear_magmacrown_tyrant: { vs: 0.0072, span: [39, 94, 33], build: buildGearMagmacrownTyrant, isGarment: true },
  c7_apex_gear_ashplume_firebird: { vs: 0.0088, span: [69, 112, 21], build: buildGearAshplumeFirebird, isGarment: true },
  c7_apex_gear_blacksteel_taildrake: { vs: 0.0094, span: [45, 158, 15], build: buildGearBlacksteelTaildrake },
  c7_apex_gear_brimstone_twinsalamander: { vs: 0.0094, span: [37, 159, 15], build: buildGearBrimstoneTwinsalamander },
  c7_apex_gear_crystalcluster_blinddrake: { vs: 0.0088, span: [63, 96, 26], build: buildGearCrystalclusterBlinddrake, isGarment: true },
  c7_apex_gear_gloomfungus_scythebug: { vs: 0.0082, span: [39, 91, 24], build: buildGearGloomfungusScythebug, isGarment: true },
  c7_apex_gear_darkmagnet_armorrhino: { vs: 0.0088, span: [71, 96, 71], build: buildGearDarkmagnetArmorrhino },
});

export const PART2_APEX_MONSTER_IDS = Object.freeze(Object.keys(PART2_APEX_MONSTER_SPECS));
export const PART2_APEX_GEAR_IDS = Object.freeze(Object.keys(PART2_APEX_GEAR_SPECS));

function roundApex6(n) {
  const v = Math.round(Number(n) * 1e6) / 1e6;
  return Object.is(v, -0) ? 0 : v;
}

function roundApex4(n) {
  const v = Math.round(Number(n) * 10000) / 10000;
  return Object.is(v, -0) ? 0 : v;
}

function eulerToApexUnitQuat(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx * 0.5);
  const sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5);
  const sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5);
  const sz = Math.sin(rz * 0.5);
  const qx = sx * cy * cz + cx * sy * sz;
  const qy = cx * sy * cz - sx * cy * sz;
  const qz = cx * cy * sz + sx * sy * cz;
  const qw = cx * cy * cz - sx * sy * sz;
  const len = Math.hypot(qx, qy, qz, qw) || 1;
  return Object.freeze({
    x: roundApex6(qx / len),
    y: roundApex6(qy / len),
    z: roundApex6(qz / len),
    w: roundApex6(qw / len),
  });
}

function composeApexColMajorMat4(pos, quat, scale = { x: 1, y: 1, z: 1 }) {
  const { x, y, z, w } = quat;
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = z * z2;
  return Object.freeze([
    roundApex6((1 - (yy + zz)) * scale.x),
    roundApex6((xy + wz) * scale.x),
    roundApex6((xz - wy) * scale.x),
    0,
    roundApex6((xy - wz) * scale.y),
    roundApex6((1 - (xx + zz)) * scale.y),
    roundApex6((yz + wx) * scale.y),
    0,
    roundApex6((xz + wy) * scale.z),
    roundApex6((yz - wx) * scale.z),
    roundApex6((1 - (xx + yy)) * scale.z),
    0,
    roundApex6(pos.x),
    roundApex6(pos.y),
    roundApex6(pos.z),
    1,
  ]);
}

function makeMatrixSocket(socketId, parentBoneId, x, y, z, eulerRad = [0, 0, 0]) {
  const position = Object.freeze({
    x: roundApex4(x),
    y: roundApex4(y),
    z: roundApex4(z),
  });
  const rotation = eulerToApexUnitQuat(
    eulerRad[0] ?? 0,
    eulerRad[1] ?? 0,
    eulerRad[2] ?? 0
  );
  const scale = Object.freeze({ x: 1, y: 1, z: 1 });
  const localMatrix = composeApexColMajorMat4(position, rotation, scale);
  return Object.freeze({
    socketId,
    parentBoneId,
    position,
    rotation,
    scale,
    inheritScale: false,
    localMatrix,
  });
}

function buildApexWeaponSocketBundle(id, handedness, pSpec, sSpec, stowSpec) {
  const primaryGrip = makeMatrixSocket(
    `${id}_grip_primary`,
    pSpec.bone,
    pSpec.pos[0],
    pSpec.pos[1],
    pSpec.pos[2],
    pSpec.euler || [0, 0, 0]
  );
  const secondaryGrip = makeMatrixSocket(
    `${id}_grip_secondary`,
    sSpec.bone,
    sSpec.pos[0],
    sSpec.pos[1],
    sSpec.pos[2],
    sSpec.euler || [0, 0, 0]
  );
  const stowGrip = makeMatrixSocket(
    `${id}_grip_stow`,
    stowSpec.bone,
    stowSpec.pos[0],
    stowSpec.pos[1],
    stowSpec.pos[2],
    stowSpec.euler || [0, 0, 0]
  );
  const gripSockets = Object.freeze([primaryGrip, secondaryGrip, stowGrip]);
  return Object.freeze({
    gripSockets,
    attachmentProfile: Object.freeze({
      handedness,
      primaryGrip,
      secondaryGrip,
      stowGrip,
    }),
  });
}

const APEX_FORGED_WEAPON_SOCKETS = Object.freeze({
  // Preserved earlier sibling weapon
  c7_apex_gear_avalanche_sabertooth: buildApexWeaponSocketBundle(
    'c7_apex_gear_avalanche_sabertooth',
    'dual_wield',
    { bone: 'hand.R', pos: [0.114, 0.152, 0] },
    { bone: 'hand.L', pos: [-0.114, 0.152, 0] },
    { bone: 'back.high', pos: [0, 0.3952, -0.058] }
  ),
  // W10 Carbon-10: 9 apex forged weapon_tool items
  c7_apex_gear_blacksteel_taildrake: buildApexWeaponSocketBundle(
    'c7_apex_gear_blacksteel_taildrake',
    'two_handed',
    { bone: 'hand.R', pos: [0, 0.272, 0] },
    { bone: 'hand.L', pos: [0, 0.168, 0] },
    { bone: 'back.high', pos: [0, 0.7426, -0.042], euler: [0, 0, 0.35] }
  ),
  c7_apex_gear_brimstone_twinsalamander: buildApexWeaponSocketBundle(
    'c7_apex_gear_brimstone_twinsalamander',
    'two_handed',
    { bone: 'hand.R', pos: [0, 0.62, 0] },
    { bone: 'hand.L', pos: [0, 0.34, 0] },
    { bone: 'back.high', pos: [0, 0.7473, -0.042], euler: [0, 0, 0.32] }
  ),
  c7_apex_gear_darkmagnet_armorrhino: buildApexWeaponSocketBundle(
    'c7_apex_gear_darkmagnet_armorrhino',
    'two_handed',
    { bone: 'hand.R', pos: [0, 0.246, -0.132], euler: [0.22, 0, 0] },
    { bone: 'hand.L', pos: [-0.032, 0.368, 0.026], euler: [0.18, 0.24, 0] },
    { bone: 'back.high', pos: [0, 0.4224, -0.088], euler: [0, 0, 0.28] }
  ),
  c7_apex_gear_frostwing_icedrake: buildApexWeaponSocketBundle(
    'c7_apex_gear_frostwing_icedrake',
    'two_handed',
    { bone: 'hand.R', pos: [0, 0.285, -0.012], euler: [0.06, 0, 0] },
    { bone: 'hand.L', pos: [0, 0.148, -0.012], euler: [0.06, 0, 0] },
    { bone: 'back.high', pos: [0, 0.69, -0.048], euler: [0, 0, 0.42] }
  ),
  c7_apex_gear_goldplate_scorpking: buildApexWeaponSocketBundle(
    'c7_apex_gear_goldplate_scorpking',
    'off_hand_shield',
    { bone: 'forearm.L', pos: [-0.076, 0.424, -0.044] },
    { bone: 'hand.L', pos: [0.076, 0.424, -0.044] },
    { bone: 'back.high', pos: [0, 0.396, -0.052] }
  ),
  c7_apex_gear_icecrown_mammoth: buildApexWeaponSocketBundle(
    'c7_apex_gear_icecrown_mammoth',
    'two_handed',
    { bone: 'hand.R', pos: [0, 0.54, 0] },
    { bone: 'hand.L', pos: [0, 0.27, 0] },
    { bone: 'back.high', pos: [0, 0.639, -0.048], euler: [0, 0, 0.34] }
  ),
  c7_apex_gear_ironbeak_hammershark: buildApexWeaponSocketBundle(
    'c7_apex_gear_ironbeak_hammershark',
    'two_handed',
    { bone: 'hand.R', pos: [0, 0.558, 0] },
    { bone: 'hand.L', pos: [0, 0.279, 0] },
    { bone: 'back.high', pos: [0, 0.6435, -0.045], euler: [0, 0, 0.34] }
  ),
  c7_apex_gear_riptide_seawyrm: buildApexWeaponSocketBundle(
    'c7_apex_gear_riptide_seawyrm',
    'two_handed',
    { bone: 'hand.L', pos: [0, 0.675, -0.036] },
    { bone: 'hand.R', pos: [0, 0.675, -0.168] },
    { bone: 'back.high', pos: [0, 0.6705, -0.072], euler: [0, 0, 0.36] }
  ),
  c7_apex_gear_sandstorm_hornwhale: buildApexWeaponSocketBundle(
    'c7_apex_gear_sandstorm_hornwhale',
    'two_handed',
    { bone: 'hand.R', pos: [0, 0.312, 0] },
    { bone: 'hand.L', pos: [0, 0.178, 0] },
    { bone: 'back.high', pos: [0, 0.752, -0.058], euler: [0, 0, 0.3] }
  ),
});

export function upgradeApexPart2MonsterEntry(entry) {
  const cfg = PART2_APEX_MONSTER_SPECS[entry.id];
  if (!cfg) return entry;
  const desc = APEX_W02_PART2_DESCRIPTORS[entry.id] ?? {};
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, desc);
}

export function upgradeApexPart2GearEntry(entry) {
  const cfg = PART2_APEX_GEAR_SPECS[entry.id];
  if (!cfg) return entry;
  const sockBundle = APEX_FORGED_WEAPON_SOCKETS[entry.id];
  let overrides = {};
  if (sockBundle) {
    const nextAttachmentProfile = Object.freeze({
      ...entry.attachmentProfile,
      primaryGrip: sockBundle.attachmentProfile.primaryGrip,
      secondaryGrip: sockBundle.attachmentProfile.secondaryGrip,
      stowGrip: sockBundle.attachmentProfile.stowGrip,
    });
    const baseCreateInstance = entry.createInstance;
    overrides = {
      gripSockets: sockBundle.gripSockets,
      attachmentProfile: nextAttachmentProfile,
      createInstance() {
        const inst = baseCreateInstance();
        inst.gripSockets = sockBundle.gripSockets;
        inst.attachmentProfile = nextAttachmentProfile;
        return inst;
      },
    };
  }
  return upgrade(
    entry,
    (id, ctx = {}) => {
      const handle = cfg.build(id, ctx);
      const obj = handle.object3D;
      obj.isGroup = true;
      obj.category = entry.category;
      obj.domain = 'monsters';
      if (overrides.gripSockets) {
        handle.gripSockets = overrides.gripSockets;
        handle.attachmentProfile = overrides.attachmentProfile;
      }
      if (cfg.isGarment && Array.isArray(obj.buffers)) {
        obj.garmentMeta = entry.garmentMeta;
        obj.hybridRenderHints = entry.hybridRenderHints;
        obj.mesh = {
          geometryMode: 'greedy_micro_voxel',
          usesSmoothPrimitives: false,
          hasBakedAO: true,
          voxelSizeMeters: cfg.vs,
          totalVertices: handle.stats.vertexCount,
          drawCallCount: handle.stats.drawCalls,
          subMeshes: obj.buffers.map((buf) => ({
            materialKey: buf.materialKey,
            channelRole:
              buf.materialKey === MAT_GARMENT_FIXED
                ? 'fixed_trim'
                : 'dyeable_primary_secondary',
            vertexCount: buf.vertexCount,
            colors: buf.colors,
          })),
        };
      }
      return handle;
    },
    cfg.vs,
    cfg.span,
    overrides
  );
}
