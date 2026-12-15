/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/mastercraftPart2.js
 * Voxel V3 Wave 16 Carbon-03 终局亚种巨兽与神兵护甲收官模块（Part 2/2，共 24 项资产）：
 * - 8 头可动骨骼亚种与终局古巨兽（creatures_fauna_and_pets）
 * - 16 件终局魔物素材锻造武器与双通道染色软布护甲（weapons_tools_and_wardrobe）
 */

import {
  MASTER,
  drape,
  finish,
  grid,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

/**
 * 解析护甲动态染色十六进制色值，兼容数值与字符串格式
 */
function resolveDyeHex(raw, fallbackHex) {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw & 0xffffff;
  }
  if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(/^#|^0x/i, '');
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
      return Number.parseInt(cleaned, 16);
    }
  }
  return fallbackHex;
}

/**
 * 沿控制点序列扫掠六连通有机体块，每个采样格式为 [x, y, z, rx, ry, rz]
 */
function sweepLimb(g, samples, mat, matKey = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.85));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        a[3] + (b[3] - a[3]) * t,
        a[4] + (b[4] - a[4]) * t,
        a[5] + (b[5] - a[5]) * t,
        mat,
        matKey
      );
    }
  }
}

/**
 * 在三维三点之间铺设六连通薄翼膜、鳍片或扁平刃面
 */
function stampMembraneTri(g, p0, p1, p2, fillMat, edgeMat, radius = 0.85, matKey = 1) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(6, Math.ceil(Math.max(d01, d02, d12) * 1.75));
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const rem = steps - i;
    for (let j = 0; j <= rem; j += 1) {
      const v = steps === 0 ? 0 : j / steps;
      const w = 1 - u - v;
      const px = p0[0] * w + p1[0] * u + p2[0] * v;
      const py = p0[1] * w + p1[1] * u + p2[1] * v;
      const pz = p0[2] * w + p1[2] * u + p2[2] * v;
      const isEdge = i <= 1 || j <= 1 || i + j >= steps - 1;
      const col = isEdge ? edgeMat : fillMat;
      if (radius <= 0.6) {
        const ix = Math.round(px);
        const iy = Math.round(py);
        const iz = Math.round(pz);
        g.set(ix, iy, iz, typeof col === 'function' ? col(ix, iy, iz) : col, matKey);
      } else {
        g.ellipsoid(px, py, pz, radius, radius, radius, col, matKey);
      }
    }
  }
}

/**
 * 沿竖直轴逐层回转阶梯轮廓 [y, r]，用于锻造台柱座、柄箍与盔座
 */
function revolveProfile(g, cx, cz, profile, color, matKey = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      g.ellipsoid(cx, y, cz, r, 0.6, r, color, matKey);
    }
  }
}

/**
 * 雕刻猎人公会锻造展示台座（落地 y = 0，带四角铆钉护铁与纹章铭牌）
 */
function stampForgePedestal(g, cx, cz, rx, rz, stoneMat, woodMat, metalMat, gemMat) {
  const x0 = Math.round(cx - rx);
  const x1 = Math.round(cx + rx);
  const z0 = Math.round(cz - rz);
  const z1 = Math.round(cz + rz);
  g.box(x0, 0, z0, x1, 2, z1, stoneMat);
  g.box(x0 + 1, 3, z0 + 1, x1 - 1, 5, z1 - 1, woodMat);
  g.box(x0 + 2, 6, z0 + 2, x1 - 2, 7, z1 - 2, stoneMat);
  for (const sx of [x0, x1 - 1]) {
    for (const sz of [z0, z1 - 1]) {
      g.box(sx, 0, sz, sx + 1, 4, sz + 1, metalMat);
    }
  }
  relief(g, Math.round(cx - 3), 2, z1, 6, 3, metalMat);
  g.set(Math.round(cx), 3, z1, gemMat);
}

/**
 * 雕刻对称锋刃（含脊线血槽、双侧斜削刃腹与 1 体素锋口高光）
 */
function sculptTaperedBlade(g, cx, cz, y0, y1, halfW0, halfW1, thick0, coreMat, fullerMat, edgeMat, zBendFn = null) {
  const span = Math.max(1, y1 - y0);
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / span;
    const hw = Math.max(0.6, halfW0 + (halfW1 - halfW0) * Math.pow(t, 0.85));
    const th = Math.max(0.6, thick0 * (1 - 0.55 * t));
    const zc = cz + (zBendFn ? zBendFn(t) : 0);
    const iHw = Math.ceil(hw);
    for (let dx = -iHw; dx <= iHw; dx += 1) {
      const u = Math.abs(dx) / Math.max(0.8, hw);
      if (u > 1.05) continue;
      const localTh = Math.max(0, Math.round(th * (1 - 0.72 * u)));
      const isEdge = Math.abs(dx) >= Math.max(1, Math.floor(hw));
      const isFuller = Math.abs(dx) <= 1 && t > 0.08 && t < 0.78;
      for (let dz = -localTh; dz <= localTh; dz += 1) {
        const iz = Math.round(zc + dz);
        const col = isEdge ? edgeMat : isFuller && Math.abs(dz) === localTh ? fullerMat : coreMat;
        g.set(Math.round(cx + dx), y, iz, col);
      }
    }
  }
}

// ============================================================================
// Group A: 8 头可动骨骼亚种与终局古巨兽（creatures_fauna_and_pets）
// ============================================================================

function makeEndgamePart2Solve(vs, extraFn = null) {
  return (n, t, clip) => {
    const key = n.name;
    const r = n.rotation;
    const p = n.position;

    if (key.startsWith('horn')) {
      if (clip === 'attack' || clip === 'graze') {
        r.x += 0.16 * Math.sin(4.5 * t);
      }
    } else if (key.startsWith('head_') || key.startsWith('neck_L') || key.startsWith('neck_R')) {
      const side = key.endsWith('_L') ? -1 : 1;
      r.y += side * 0.16 * Math.sin(2.6 * t + side);
      r.x += 0.12 * Math.cos(2.2 * t);
      if (clip === 'attack') {
        r.x += 0.38 * Math.sin(5 * t);
      } else if (clip === 'swim' || clip === 'walk' || clip === 'run') {
        r.y += side * 0.24 * Math.sin(4.2 * t);
      }
    }

    if (clip === 'subspecies_enrage') {
      const pulse = Math.sin(6 * t);
      if (key === 'pelvis' || key === 'torso') {
        p.y += vs * (2.4 + 1.6 * Math.abs(pulse));
        r.x -= 0.16 + 0.06 * pulse;
      } else if (key.startsWith('neck') || key === 'head') {
        r.x -= 0.2 - 0.08 * pulse;
        r.y += 0.12 * Math.sin(4 * t);
      } else if (key === 'jaw') {
        r.x += 0.56 + 0.14 * Math.abs(pulse);
      } else if (key.startsWith('wing') || key.startsWith('arm')) {
        r.z += n.side * (0.4 + 0.18 * pulse);
      } else if (key.startsWith('tail')) {
        r.y += 0.3 * Math.sin(5 * t);
      }
    } else if (clip === 'endgame_signature_attack') {
      const strike = Math.sin(4.5 * t);
      if (key === 'pelvis' || key === 'torso') {
        p.z += vs * 3.0 * strike;
        r.x += 0.22 * strike;
      } else if (key.startsWith('neck') || key === 'head') {
        r.x += 0.32 * strike;
      } else if (key === 'jaw') {
        r.x += 0.62 * Math.max(0, strike);
      } else if (key.startsWith('wing') || key.startsWith('arm')) {
        r.x -= 0.45 * strike;
        r.z += n.side * 0.34 * strike;
      } else if (key.startsWith('tail')) {
        r.x += 0.26 * strike;
      }
    } else if (clip === 'part_break_stagger') {
      const flinch = Math.sin(5 * t) * Math.exp(-0.4 * (t % 2));
      if (key === 'pelvis' || key === 'torso') {
        p.z -= vs * 2.4 * Math.abs(flinch);
        r.z += 0.18 * flinch;
        r.x -= 0.14;
      } else if (key.startsWith('neck') || key === 'head') {
        r.z -= 0.24 * flinch;
        r.y += 0.2 * flinch;
      } else if (key === 'jaw') {
        r.x += 0.34;
      }
    } else if (clip === 'defeat') {
      if (key === 'pelvis' || key === 'torso') {
        p.y -= vs * 4.8;
        r.z += 0.26;
        r.x += 0.12;
      } else if (key.startsWith('neck') || key === 'head') {
        r.x += 0.34;
      } else if (key.startsWith('leg') || key.startsWith('arm')) {
        r.z += n.side * 0.3;
      } else if (key.startsWith('wing')) {
        r.z -= n.side * 0.24;
      }
    }

    extraFn?.(n, t, clip, vs);
  };
}

/**
 * 统一绑定姿态世界晶格骨骼封装，确保所有父子关节天然共享六邻接体素边界
 */
function createWorldRig(id, vs, archetype, ctx, extraSolve = null) {
  const { bone, complete } = rig(id, vs, archetype, ctx, {
    solve: makeEndgamePart2Solve(vs, extraSolve),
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
        limb(samples, c, m = 1) {
          sweepLimb(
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
        tri(p0, p1, p2, fillC, edgeC, radius = 0.9, m = 1) {
          stampMembraneTri(
            g,
            [p0[0] - wx0, p0[1] - wy0, p0[2] - wz0],
            [p1[0] - wx0, p1[1] - wy0, p1[2] - wz0],
            [p2[0] - wx0, p2[1] - wy0, p2[2] - wz0],
            wrapCol(fillC),
            wrapCol(edgeC),
            radius,
            m
          );
        },
      };
      sculptFn(wg);
    });
  }

  return { wBone, complete };
}

// 1. c8_end_jadeplate_pangolord（翠甲穿山兽，quadruped，vs=0.024m，19 骨骼节点）
export function buildJadeplatePangolord(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.024, 'quadruped', ctx);
  const deepJade = paint('scale', 0x064e3b);
  const midJade = paint('scale', 0x059669);
  const brightJade = paint('glaze', 0x34d399);
  const paleJade = paint('glaze', 0xa7f3d0);
  const bellyHide = paint('fur', 0xd1fae5);
  const rockClaw = paint('endgrain', 0xe2e8f0);
  const amberEye = paint('glaze', 0xfacc15);

  const scaleBands = (x, y, z) => {
    if (y < 11) return bellyHide(x, y, z);
    const tier = Math.abs(Math.floor(z / 4)) % 3;
    if (tier === 0) return brightJade(x, y, z);
    if (tier === 1) return midJade(x, y, z);
    return deepJade(x, y, z);
  };

  wBone('pelvis', 'root', [0, 17, -13], [-17, 17, 7, 30, -25, -2], (wg) => {
    wg.ellipsoid(0, 17, -13, 12.5, 9.5, 11.0, scaleBands);
    for (const z of [-20, -14, -8]) {
      wg.ellipsoid(0, 22, z, 11.5, 4.5, 2.6, z % 4 === 0 ? brightJade : deepJade);
      wg.limb([[0, 24, z, 2.2, 2.2, 2.2], [0, 29, z - 2, 1.0, 1.2, 1.0]], paleJade);
    }
  });

  wBone('torso', 'pelvis', [0, 19, -3], [-19, 19, 8, 36, -6, 22], (wg) => {
    wg.limb(
      [
        [0, 18, -4, 12.5, 9.5, 4.5],
        [0, 20, 7, 14.5, 11.0, 6.5],
        [0, 18, 19, 11.5, 9.0, 4.5],
      ],
      scaleBands
    );
    for (const z of [-2, 3, 8, 13, 18]) {
      wg.ellipsoid(0, 25, z, 12.8 - Math.abs(z - 8) * 0.25, 4.8, 2.4, midJade);
      wg.limb([[0, 27, z, 2.4, 2.2, 2.2], [0, 34, z - 2, 1.0, 1.2, 1.0]], brightJade);
      for (const s of [-1, 1]) {
        wg.limb([[s * 8, 23, z, 2.0, 1.8, 1.8], [s * 13, 27, z - 2, 0.9, 1.0, 0.9]], paleJade);
      }
    }
  });

  wBone('neck_0', 'torso', [0, 17, 20], [-11, 11, 10, 27, 18, 30], (wg) => {
    wg.limb([[0, 17, 19, 9.5, 7.5, 3.5], [0, 16, 28, 7.2, 6.0, 3.5]], scaleBands);
    wg.ellipsoid(0, 21, 24, 8.0, 3.5, 2.4, brightJade);
  });

  wBone('head', 'neck_0', [0, 15, 28], [-9, 9, 9, 24, 26, 46], (wg) => {
    wg.limb(
      [
        [0, 15, 28, 6.6, 5.4, 3.5],
        [0, 14, 36, 4.4, 3.6, 4.0],
        [0, 12, 44, 2.2, 2.0, 2.5],
      ],
      midJade
    );
    wg.ellipsoid(0, 18, 32, 5.2, 2.6, 4.2, brightJade);
    for (const s of [-1, 1]) {
      wg.box(s * 5, 15, 34, s * 5, 16, 35, amberEye);
    }
    wg.box(-1, 12, 44, 1, 13, 45, deepJade);
  });

  wBone('jaw', 'head', [0, 12, 29], [-6, 6, 8, 15, 28, 43], (wg) => {
    wg.limb([[0, 12, 29, 4.2, 2.2, 2.5], [0, 10, 39, 1.8, 1.4, 2.2]], bellyHide);
    wg.line([[0, 11, 35], [0, 10, 42]], brightJade, 0.9);
  });

  for (const [side, name] of [[-1, 'ear_L'], [1, 'ear_R']]) {
    wBone(name, 'head', [side * 6, 18, 29], [side < 0 ? -11 : 4, side < 0 ? -4 : 11, 16, 24, 26, 32], (wg) => {
      wg.limb([[side * 6, 18, 29, 1.8, 1.8, 1.8], [side * 9, 22, 27, 1.2, 1.4, 1.2]], brightJade);
    });
  }

  wBone('tail_0', 'pelvis', [0, 14, -23], [-13, 13, 6, 23, -39, -21], (wg) => {
    wg.limb([[0, 14, -22, 9.8, 7.2, 3.5], [0, 11, -37, 7.6, 5.5, 3.5]], scaleBands);
    for (const z of [-26, -32, -37]) {
      for (const s of [-1, 1]) {
        wg.limb([[s * 7, 12, z, 1.8, 1.4, 1.8], [s * 11, 13, z - 2, 0.9, 0.9, 1.0]], brightJade);
      }
    }
  });

  wBone('tail_1', 'tail_0', [0, 10, -37], [-11, 11, 3, 18, -53, -35], (wg) => {
    wg.limb([[0, 10, -36, 7.2, 5.0, 3.0], [0, 7, -51, 5.2, 3.6, 3.0]], scaleBands);
    for (const z of [-41, -47]) {
      wg.limb([[0, 12, z, 1.8, 1.8, 1.8], [0, 16, z - 2, 0.9, 1.0, 0.9]], paleJade);
    }
  });

  wBone('tail_2', 'tail_1', [0, 7, -51], [-9, 9, 2, 14, -67, -49], (wg) => {
    wg.limb([[0, 7, -50, 4.8, 3.4, 2.8], [0, 5, -62, 6.2, 3.2, 4.0]], brightJade);
    for (const s of [-1, 0, 1]) {
      wg.limb([[s * 4, 6, -61, 1.6, 1.4, 1.6], [s * 6, 7, -66, 0.9, 0.9, 1.0]], paleJade);
    }
  });

  for (const [side, tag] of [[-1, 'FL'], [1, 'FR']]) {
    wBone(`leg_${tag}_upper`, 'torso', [side * 12, 15, 13], [side < 0 ? -19 : 9, side < 0 ? -9 : 19, 6, 20, 8, 19], (wg) => {
      wg.limb([[side * 12, 15, 13, 4.2, 4.6, 4.2], [side * 15, 8, 15, 3.4, 3.4, 3.4]], deepJade);
    });
    wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [side * 15, 8, 15], [side < 0 ? -21 : 10, side < 0 ? -10 : 21, 0, 11, 11, 25], (wg) => {
      wg.limb([[side * 15, 8, 15, 3.2, 3.2, 3.2], [side * 15, 2, 17, 3.6, 2.2, 3.6]], midJade);
      for (const dx of [-2, 0, 2]) {
        wg.limb([[side * 15 + dx, 2, 18, 1.2, 1.2, 1.5], [side * 15 + dx, 1, 24, 0.7, 0.8, 1.0]], rockClaw);
      }
    });
  }

  for (const [side, tag] of [[-1, 'BL'], [1, 'BR']]) {
    wBone(`leg_${tag}_upper`, 'pelvis', [side * 11, 14, -14], [side < 0 ? -18 : 8, side < 0 ? -8 : 18, 6, 19, -20, -9], (wg) => {
      wg.limb([[side * 11, 14, -14, 4.0, 4.4, 4.0], [side * 13, 8, -15, 3.2, 3.2, 3.2]], deepJade);
    });
    wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [side * 13, 8, -15], [side < 0 ? -19 : 9, side < 0 ? -9 : 19, 0, 11, -19, -8], (wg) => {
      wg.limb([[side * 13, 8, -15, 3.0, 3.0, 3.0], [side * 13, 2, -13, 3.2, 2.0, 3.4]], midJade);
      for (const dx of [-2, 0, 2]) {
        wg.limb([[side * 13 + dx, 2, -12, 1.1, 1.1, 1.3], [side * 13 + dx, 1, -9, 0.7, 0.8, 1.0]], rockClaw);
      }
    });
  }

  return complete();
}

// 2. c8_end_thunderhoof_violetstag（雷蹄紫角鹿，quadruped，vs=0.024m，21 骨骼节点）
export function buildThunderhoofVioletstag(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.024, 'quadruped', ctx);
  const royalViolet = paint('fur', 0x581c87);
  const deepPlum = paint('fur', 0x3b0764);
  const brightAmethyst = paint('glaze', 0xa855f7);
  const lavenderMane = paint('fur', 0xe9d5ff);
  const thunderGold = paint('metal', 0xfacc15);
  const arcCyan = paint('glaze', 0x38bdf8);

  const coatShade = (x, y, z) => (y < 24 ? lavenderMane(x, y, z) : y > 34 ? deepPlum(x, y, z) : royalViolet(x, y, z));

  wBone('pelvis', 'root', [0, 28, -15], [-13, 13, 20, 38, -26, -4], (wg) => {
    wg.ellipsoid(0, 28, -15, 9.2, 7.6, 10.2, coatShade);
    wg.limb([[0, 34, -20, 1.8, 1.8, 1.8], [0, 37, -23, 0.9, 1.0, 0.9]], arcCyan);
  });

  wBone('torso', 'pelvis', [0, 30, -3], [-14, 14, 19, 41, -7, 19], (wg) => {
    wg.limb(
      [
        [0, 29, -5, 9.0, 7.6, 4.5],
        [0, 30, 5, 9.8, 8.6, 6.0],
        [0, 32, 15, 8.8, 8.2, 4.5],
      ],
      coatShade
    );
    wg.ellipsoid(0, 27, 15, 7.6, 6.8, 4.4, lavenderMane);
    for (const z of [-1, 5, 11]) {
      wg.limb([[0, 37, z, 1.6, 1.6, 1.6], [0, 40, z - 2, 0.8, 0.9, 0.8]], thunderGold);
    }
  });

  wBone('neck_0', 'torso', [0, 34, 15], [-9, 9, 30, 50, 12, 26], (wg) => {
    wg.limb([[0, 34, 15, 6.8, 6.8, 4.2], [0, 46, 22, 4.8, 5.0, 3.8]], royalViolet);
    wg.limb([[0, 32, 18, 5.2, 5.0, 3.2], [0, 43, 24, 3.8, 3.8, 2.6]], lavenderMane);
  });

  wBone('head', 'neck_0', [0, 47, 22], [-8, 8, 43, 54, 19, 37], (wg) => {
    wg.limb(
      [
        [0, 47, 22, 4.8, 4.4, 4.0],
        [0, 47, 29, 3.6, 3.4, 3.8],
        [0, 46, 35, 2.2, 2.2, 2.4],
      ],
      deepPlum
    );
    for (const s of [-1, 1]) {
      wg.box(s * 4, 48, 27, s * 4, 49, 28, thunderGold);
    }
    wg.box(-1, 46, 35, 1, 47, 36, arcCyan);
  });

  wBone('jaw', 'head', [0, 44, 23], [-5, 5, 41, 47, 22, 34], (wg) => {
    wg.limb([[0, 44, 23, 3.0, 1.8, 2.4], [0, 43, 32, 1.6, 1.3, 2.0]], lavenderMane);
  });

  for (const [side, name] of [[-1, 'ear_L'], [1, 'ear_R']]) {
    wBone(name, 'head', [side * 4, 50, 22], [side < 0 ? -12 : 3, side < 0 ? -3 : 12, 48, 56, 17, 24], (wg) => {
      wg.limb([[side * 4, 50, 22, 1.6, 1.6, 1.6], [side * 10, 54, 19, 1.0, 1.3, 1.0]], lavenderMane);
    });
  }

  for (const [side, name] of [[-1, 'horn_L'], [1, 'horn_R']]) {
    wBone(name, 'head', [side * 3, 51, 23], [side < 0 ? -27 : 2, side < 0 ? -2 : 27, 49, 78, 9, 32], (wg) => {
      wg.limb(
        [
          [side * 3, 51, 23, 2.0, 2.0, 2.0],
          [side * 11, 59, 20, 1.7, 1.7, 1.7],
          [side * 19, 68, 16, 1.4, 1.4, 1.4],
          [side * 24, 76, 19, 0.9, 1.0, 0.9],
        ],
        brightAmethyst
      );
      wg.limb([[side * 9, 57, 21, 1.3, 1.3, 1.3], [side * 11, 64, 29, 0.8, 0.9, 0.8]], thunderGold);
      wg.limb([[side * 16, 65, 17, 1.3, 1.3, 1.3], [side * 18, 74, 24, 0.8, 0.9, 0.8]], arcCyan);
      wg.limb([[side * 19, 68, 16, 1.2, 1.2, 1.2], [side * 15, 75, 11, 0.8, 0.9, 0.8]], thunderGold);
    });
  }

  wBone('tail_0', 'pelvis', [0, 30, -24], [-5, 5, 27, 35, -31, -22], (wg) => {
    wg.limb([[0, 30, -23, 2.8, 2.6, 2.4], [0, 32, -29, 2.2, 2.2, 2.2]], royalViolet);
  });
  wBone('tail_1', 'tail_0', [0, 32, -29], [-5, 5, 29, 37, -36, -27], (wg) => {
    wg.limb([[0, 32, -29, 2.2, 2.2, 2.0], [0, 34, -34, 2.4, 2.4, 2.2]], lavenderMane);
  });
  wBone('tail_2', 'tail_1', [0, 34, -34], [-6, 6, 31, 40, -42, -32], (wg) => {
    wg.limb([[0, 34, -34, 2.2, 2.2, 2.0], [0, 37, -40, 1.2, 1.4, 1.4]], arcCyan);
  });

  for (const [side, tag] of [[-1, 'FL'], [1, 'FR']]) {
    wBone(`leg_${tag}_upper`, 'torso', [side * 8, 24, 13], [side < 0 ? -13 : 4, side < 0 ? -4 : 13, 11, 28, 9, 18], (wg) => {
      wg.limb([[side * 8, 24, 13, 3.2, 3.8, 3.2], [side * 8, 13, 14, 2.2, 2.4, 2.2]], royalViolet);
    });
    wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [side * 8, 13, 14], [side < 0 ? -13 : 4, side < 0 ? -4 : 13, 0, 16, 9, 20], (wg) => {
      wg.limb([[side * 8, 13, 14, 2.1, 2.2, 2.1], [side * 8, 2, 15, 1.9, 1.8, 2.1]], deepPlum);
      wg.box(side * 8 - 2, 0, 13, side * 8 + 2, 2, 18, thunderGold);
      wg.limb([[side * 8, 4, 13, 1.2, 1.2, 1.2], [side * 8, 8, 10, 0.7, 0.8, 0.8]], arcCyan);
    });
  }

  for (const [side, tag] of [[-1, 'BL'], [1, 'BR']]) {
    wBone(`leg_${tag}_upper`, 'pelvis', [side * 8, 24, -15], [side < 0 ? -13 : 4, side < 0 ? -4 : 13, 11, 28, -21, -11], (wg) => {
      wg.limb([[side * 8, 24, -15, 3.4, 4.0, 3.4], [side * 8, 13, -17, 2.3, 2.4, 2.3]], royalViolet);
    });
    wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [side * 8, 13, -17], [side < 0 ? -13 : 4, side < 0 ? -4 : 13, 0, 16, -22, -12], (wg) => {
      wg.limb([[side * 8, 13, -17, 2.2, 2.2, 2.2], [side * 8, 2, -15, 1.9, 1.8, 2.1]], deepPlum);
      wg.box(side * 8 - 2, 0, -17, side * 8 + 2, 2, -12, thunderGold);
      wg.limb([[side * 8, 4, -17, 1.2, 1.2, 1.2], [side * 8, 8, -20, 0.7, 0.8, 0.8]], arcCyan);
    });
  }

  return complete();
}

// 3. c8_end_obsidian_magmaape（黑曜熔拳猿，biped，vs=0.024m，15 骨骼节点）
export function buildObsidianMagmaape(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.024, 'biped', ctx);
  const obsidianGlass = paint('glaze', 0x09090b);
  const basaltFur = paint('fur', 0x27272a);
  const ashSlate = paint('ashlar', 0x3f3f46);
  const magmaCrimson = paint('glaze', 0xdc2626);
  const lavaOrange = paint('glaze', 0xf97316);
  const emberGold = paint('glaze', 0xfacc15);

  const apeChest = (x, y, z) => {
    if (z > 6 && Math.abs(x) < 8 && y > 28 && y < 43) {
      return (Math.abs(x) + y) % 4 === 0 ? lavaOrange(x, y, z) : magmaCrimson(x, y, z);
    }
    return basaltFur(x, y, z);
  };

  wBone('pelvis', 'root', [0, 21, -9], [-15, 15, 13, 30, -18, 2], (wg) => {
    wg.ellipsoid(0, 21, -9, 11.5, 7.2, 8.5, basaltFur);
    wg.ellipsoid(0, 24, -10, 12.2, 2.8, 7.8, obsidianGlass);
  });

  wBone('torso', 'pelvis', [0, 27, -4], [-21, 21, 23, 54, -13, 14], (wg) => {
    wg.limb(
      [
        [0, 26, -5, 11.5, 7.5, 7.5],
        [0, 35, 0, 15.5, 9.5, 9.5],
        [0, 42, 5, 17.0, 9.0, 8.8],
      ],
      apeChest
    );
    for (const s of [-1, 1]) {
      wg.limb([[s * 10, 46, 2, 3.2, 3.0, 3.2], [s * 17, 52, -5, 1.2, 1.4, 1.2]], lavaOrange);
      wg.limb([[s * 6, 47, -1, 2.6, 2.6, 2.6], [s * 9, 53, -8, 1.0, 1.2, 1.0]], emberGold);
    }
  });

  wBone('neck_0', 'torso', [0, 44, 7], [-10, 10, 40, 51, 2, 15], (wg) => {
    wg.ellipsoid(0, 45, 8, 8.2, 4.8, 5.5, basaltFur);
  });

  wBone('head', 'neck_0', [0, 48, 11], [-10, 10, 44, 59, 6, 24], (wg) => {
    wg.ellipsoid(0, 49, 13, 7.4, 6.2, 6.6, basaltFur);
    wg.ellipsoid(0, 52, 17, 6.8, 2.6, 3.8, obsidianGlass);
    wg.ellipsoid(0, 47, 19, 5.2, 3.4, 4.2, ashSlate);
    for (const s of [-1, 1]) {
      wg.box(s * 3, 50, 19, s * 4, 51, 20, emberGold);
    }
    wg.limb([[0, 53, 12, 2.8, 2.4, 2.8], [0, 58, 7, 1.1, 1.2, 1.2]], lavaOrange);
  });

  wBone('jaw', 'head', [0, 45, 13], [-7, 7, 40, 48, 11, 24], (wg) => {
    wg.ellipsoid(0, 44, 17, 5.0, 2.8, 5.2, obsidianGlass);
    for (const s of [-1, 1]) {
      wg.limb([[s * 3, 44, 20, 1.1, 1.1, 1.1], [s * 3, 47, 22, 0.7, 0.8, 0.7]], emberGold);
    }
  });

  for (const [side, name] of [[-1, 'ear_L'], [1, 'ear_R']]) {
    wBone(name, 'head', [side * 7, 49, 12], [side < 0 ? -13 : 5, side < 0 ? -5 : 13, 47, 55, 8, 15], (wg) => {
      wg.limb([[side * 7, 49, 12, 1.8, 1.8, 1.8], [side * 11, 53, 10, 1.0, 1.2, 1.0]], obsidianGlass);
    });
  }

  const magmaFistShade = (x, y, z) => ((Math.abs(x) + y + z) % 5 === 0 ? lavaOrange(x, y, z) : obsidianGlass(x, y, z));
  for (const [side, tag] of [[-1, 'L'], [1, 'R']]) {
    wBone(`arm_${tag}_upper`, 'torso', [side * 17, 41, 5], [side < 0 ? -29 : 13, side < 0 ? -13 : 29, 20, 48, -2, 17], (wg) => {
      wg.limb([[side * 17, 41, 5, 5.8, 6.2, 5.8], [side * 22, 24, 10, 5.2, 5.2, 5.2]], basaltFur);
      wg.ellipsoid(side * 20, 43, 5, 5.6, 4.4, 5.4, obsidianGlass);
    });
    wBone(`arm_${tag}_lower`, `arm_${tag}_upper`, [side * 22, 24, 10], [side < 0 ? -32 : 14, side < 0 ? -14 : 32, 1, 28, 4, 27], (wg) => {
      wg.limb([[side * 22, 24, 10, 5.2, 5.2, 5.2], [side * 22, 8, 17, 6.4, 6.0, 6.4]], magmaFistShade);
      wg.ellipsoid(side * 22, 6, 18, 7.2, 5.5, 7.0, magmaFistShade);
      for (const kz of [14, 18, 22]) {
        wg.limb([[side * 25, 8, kz, 1.8, 1.6, 1.6], [side * 30, 11, kz + 1, 0.9, 0.9, 0.9]], lavaOrange);
      }
      wg.box(side * 22 - 4, 4, 23, side * 22 + 4, 7, 25, emberGold);
    });
  }

  for (const [side, tag] of [[-1, 'BL'], [1, 'BR']]) {
    wBone(`leg_${tag}_upper`, 'pelvis', [side * 10, 19, -9], [side < 0 ? -18 : 6, side < 0 ? -6 : 18, 8, 23, -16, -3], (wg) => {
      wg.limb([[side * 10, 19, -9, 4.6, 4.8, 4.6], [side * 12, 10, -8, 3.8, 3.8, 3.8]], basaltFur);
    });
    wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [side * 12, 10, -8], [side < 0 ? -19 : 7, side < 0 ? -7 : 19, 0, 13, -14, 1], (wg) => {
      wg.limb([[side * 12, 10, -8, 3.6, 3.6, 3.6], [side * 12, 2, -6, 3.8, 2.2, 4.4]], ashSlate);
      wg.box(side * 12 - 4, 0, -10, side * 12 + 4, 2, -1, obsidianGlass);
    });
  }

  return complete();
}

// 4. c8_end_quicksand_goldmantis（流沙金镰虫，arachnid，vs=0.024m，21 骨骼节点）
export function buildQuicksandGoldmantis(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.024, 'arachnid', ctx);
  const burnishedGold = paint('metal', 0xf59e0b);
  const brightGold = paint('glaze', 0xfacc15);
  const desertBronze = paint('metal', 0xb45309);
  const darkChitin = paint('scale', 0x78350f);
  const ivoryEdge = paint('endgrain', 0xfef9c3);
  const cyanEye = paint('glaze', 0x38bdf8);

  wBone('pelvis', 'root', [0, 19, -5], [-10, 10, 13, 26, -15, 5], (wg) => {
    wg.ellipsoid(0, 19, -5, 7.2, 5.2, 8.2, desertBronze);
  });

  wBone('tail_0', 'pelvis', [0, 20, -13], [-11, 11, 14, 28, -29, -11], (wg) => {
    wg.limb([[0, 20, -13, 7.0, 5.0, 3.5], [0, 22, -26, 8.6, 5.8, 4.0]], (x, y, z) =>
      Math.abs(Math.floor(z / 3)) % 2 === 0 ? burnishedGold(x, y, z) : desertBronze(x, y, z)
    );
  });

  wBone('tail_1', 'tail_0', [0, 22, -27], [-10, 10, 15, 29, -43, -25], (wg) => {
    wg.limb([[0, 22, -27, 8.0, 5.4, 3.5], [0, 21, -40, 3.2, 2.6, 3.0]], burnishedGold);
    for (const s of [-1, 1]) {
      wg.limb([[s * 2, 21, -39, 1.1, 1.1, 1.2], [s * 4, 23, -42, 0.9, 0.9, 0.9]], darkChitin);
    }
  });

  for (const [side, name] of [[-1, 'wing_L_outer'], [1, 'wing_R_outer']]) {
    wBone(name, 'pelvis', [side * 4, 23, -6], [side < 0 ? -16 : 1, side < 0 ? -1 : 16, 20, 32, -39, -4], (wg) => {
      wg.tri(
        [side * 4, 23, -6],
        [side * 14, 30, -22],
        [side * 3, 24, -37],
        brightGold,
        burnishedGold,
        0.95
      );
    });
  }

  wBone('torso', 'pelvis', [0, 22, 3], [-8, 8, 19, 46, 0, 16], (wg) => {
    wg.limb(
      [
        [0, 22, 3, 5.2, 4.6, 3.5],
        [0, 33, 8, 4.0, 4.0, 3.4],
        [0, 43, 13, 4.8, 4.2, 3.5],
      ],
      burnishedGold
    );
    for (const y of [27, 33, 39]) {
      wg.ellipsoid(0, y, 3 + (y - 22) * 0.45, 6.2, 1.6, 2.4, brightGold);
    }
  });

  wBone('head', 'torso', [0, 45, 14], [-9, 9, 41, 56, 11, 23], (wg) => {
    wg.ellipsoid(0, 46, 16, 6.2, 4.4, 3.8, brightGold);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5, 47, 17, 2.4, 2.8, 2.2, cyanEye);
      wg.line([[s * 2, 49, 17], [s * 4, 52, 19], [s * 6, 55, 21]], darkChitin, 0.9);
    }
  });

  wBone('jaw', 'head', [0, 43, 17], [-5, 5, 38, 45, 15, 23], (wg) => {
    wg.ellipsoid(0, 43, 17, 3.4, 1.8, 2.2, darkChitin);
    for (const s of [-1, 1]) {
      wg.limb([[s * 2, 42, 18, 1.2, 1.2, 1.2], [s * 1, 39, 21, 0.9, 0.9, 0.9]], ivoryEdge);
    }
  });

  for (const [side, tag] of [[-1, 'L'], [1, 'R']]) {
    wBone(`arm_${tag}_upper`, 'torso', [side * 5, 40, 12], [side < 0 ? -17 : 3, side < 0 ? -3 : 17, 28, 43, 9, 24], (wg) => {
      wg.limb([[side * 5, 40, 12, 2.6, 2.6, 2.6], [side * 13, 31, 21, 2.8, 2.8, 2.8]], desertBronze);
    });
    wBone(`arm_${tag}_lower`, `arm_${tag}_upper`, [side * 13, 31, 21], [side < 0 ? -18 : 9, side < 0 ? -9 : 18, 14, 38, 18, 39], (wg) => {
      wg.limb([[side * 13, 31, 21, 2.6, 2.6, 2.6], [side * 13, 35, 31, 2.4, 2.4, 2.4]], burnishedGold);
      wg.tri(
        [side * 13, 35, 31],
        [side * 13, 23, 37],
        [side * 13, 16, 26],
        brightGold,
        ivoryEdge,
        0.95
      );
      for (const [sy, sz] of [[28, 34], [23, 33], [19, 29]]) {
        wg.line([[side * 13, sy + 1, sz - 1], [side * 13, sy - 2, sz + 2]], ivoryEdge, 0.9);
      }
    });
  }

  for (const [side, tag, z0, zKnee, zFoot] of [
    [-1, 'FL', 1, 4, 7],
    [1, 'FR', 1, 4, 7],
    [-1, 'BL', -11, -15, -20],
    [1, 'BR', -11, -15, -20],
  ]) {
    wBone(
      `leg_${tag}_upper`,
      'pelvis',
      [side * 6, 18, z0],
      [side < 0 ? -20 : 4, side < 0 ? -4 : 20, 16, 26, Math.min(z0, zKnee) - 3, Math.max(z0, zKnee) + 3],
      (wg) => {
        wg.limb([[side * 6, 18, z0, 2.2, 2.2, 2.2], [side * 17, 23, zKnee, 2.0, 2.0, 2.0]], desertBronze);
      }
    );
    wBone(
      `leg_${tag}_lower`,
      `leg_${tag}_upper`,
      [side * 17, 23, zKnee],
      [side < 0 ? -28 : 15, side < 0 ? -15 : 28, 0, 25, Math.min(zKnee, zFoot) - 3, Math.max(zKnee, zFoot) + 3],
      (wg) => {
        wg.limb(
          [
            [side * 17, 23, zKnee, 1.9, 1.9, 1.9],
            [side * 24, 8, zFoot, 1.5, 1.5, 1.5],
            [side * 25, 1, zFoot, 1.6, 1.2, 1.8],
          ],
          darkChitin
        );
        wg.box(side * 25 - 1, 0, zFoot - 1, side * 25 + 1, 1, zFoot + 1, burnishedGold);
      }
    );
  }

  return complete();
}

// 5. c8_end_rimefeather_nightstrigid（凝霜夜枭兽，avian，vs=0.024m，16 骨骼节点）
export function buildRimefeatherNightstrigid(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.024, 'avian', ctx);
  const nightSlate = paint('feather', 0x1e293b);
  const deepMidnight = paint('feather', 0x0f172a);
  const hoarfrostWhite = paint('feather', 0xf1f5f9);
  const silverPlume = paint('feather', 0xcbd5e1);
  const rimeCyan = paint('glaze', 0x38bdf8);
  const iceCrystal = paint('glaze', 0xbae6fd);

  const breastPlumage = (x, y, z) => (z > 4 && Math.abs(x) < 8 ? hoarfrostWhite(x, y, z) : nightSlate(x, y, z));

  wBone('pelvis', 'root', [0, 23, -8], [-13, 13, 16, 32, -19, 2], (wg) => {
    wg.ellipsoid(0, 23, -8, 10.2, 7.2, 9.5, nightSlate);
  });

  wBone('torso', 'pelvis', [0, 28, 0], [-15, 15, 20, 43, -9, 15], (wg) => {
    wg.limb(
      [
        [0, 26, -6, 10.2, 7.6, 5.0],
        [0, 32, 2, 12.2, 9.2, 6.5],
        [0, 38, 8, 10.8, 7.8, 5.2],
      ],
      breastPlumage
    );
  });

  wBone('neck_0', 'torso', [0, 40, 9], [-11, 11, 37, 47, 3, 17], (wg) => {
    wg.ellipsoid(0, 42, 10, 9.2, 4.2, 6.2, silverPlume);
  });

  wBone('head', 'neck_0', [0, 45, 12], [-11, 11, 41, 56, 5, 26], (wg) => {
    wg.ellipsoid(0, 48, 13, 8.8, 6.8, 7.2, deepMidnight);
    wg.ellipsoid(0, 48, 18, 8.2, 6.2, 2.6, hoarfrostWhite);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4, 49, 20, 2.0, 2.0, 1.4, rimeCyan);
      wg.set(s * 4, 49, 21, deepMidnight);
    }
    wg.limb([[0, 47, 20, 2.2, 2.2, 2.0], [0, 44, 25, 0.9, 1.2, 1.2]], deepMidnight);
  });

  wBone('jaw', 'head', [0, 43, 17], [-4, 4, 40, 46, 15, 24], (wg) => {
    wg.limb([[0, 43, 17, 2.0, 1.4, 2.0], [0, 42, 22, 0.9, 1.0, 1.2]], silverPlume);
  });

  for (const [side, name] of [[-1, 'ear_L'], [1, 'ear_R']]) {
    wBone(name, 'head', [side * 6, 52, 13], [side < 0 ? -15 : 4, side < 0 ? -4 : 15, 50, 64, 6, 16], (wg) => {
      wg.limb(
        [
          [side * 6, 52, 13, 2.0, 2.0, 2.0],
          [side * 10, 58, 10, 1.5, 1.5, 1.5],
          [side * 13, 63, 8, 0.9, 1.0, 0.9],
        ],
        iceCrystal
      );
    });
  }

  for (const [side, tag] of [[-1, 'L'], [1, 'R']]) {
    wBone(`wing_${tag}_inner`, 'torso', [side * 11, 36, 4], [side < 0 ? -34 : 9, side < 0 ? -9 : 34, 24, 44, -14, 10], (wg) => {
      wg.limb([[side * 11, 36, 4, 3.0, 2.8, 3.0], [side * 31, 40, 1, 2.4, 2.2, 2.4]], nightSlate);
      wg.tri(
        [side * 11, 36, 4],
        [side * 31, 40, 1],
        [side * 22, 26, -12],
        silverPlume,
        hoarfrostWhite,
        1.0
      );
    });
    wBone(`wing_${tag}_outer`, `wing_${tag}_inner`, [side * 31, 40, 1], [side < 0 ? -61 : 29, side < 0 ? -29 : 61, 25, 46, -18, 7], (wg) => {
      wg.limb([[side * 31, 40, 1, 2.3, 2.1, 2.3], [side * 59, 43, -5, 1.2, 1.2, 1.4]], silverPlume);
      wg.tri(
        [side * 31, 40, 1],
        [side * 59, 43, -5],
        [side * 42, 27, -16],
        hoarfrostWhite,
        iceCrystal,
        0.95
      );
    });
  }

  wBone('tail_0', 'pelvis', [0, 22, -16], [-14, 14, 14, 26, -37, -14], (wg) => {
    wg.tri([0, 22, -15], [-12, 16, -35], [12, 16, -35], nightSlate, iceCrystal, 1.0);
  });

  for (const [side, tag] of [[-1, 'BL'], [1, 'BR']]) {
    wBone(`leg_${tag}_upper`, 'pelvis', [side * 7, 20, -6], [side < 0 ? -13 : 3, side < 0 ? -3 : 13, 9, 23, -12, 0], (wg) => {
      wg.limb([[side * 7, 20, -6, 3.6, 4.0, 3.6], [side * 8, 10, -4, 2.6, 2.8, 2.6]], silverPlume);
    });
    wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [side * 8, 10, -4], [side < 0 ? -14 : 3, side < 0 ? -3 : 14, 0, 13, -10, 6], (wg) => {
      wg.limb([[side * 8, 10, -4, 2.4, 2.4, 2.4], [side * 8, 2, -2, 2.4, 1.8, 2.6]], deepMidnight);
      for (const dx of [-2, 0, 2]) {
        wg.limb([[side * 8 + dx, 2, -1, 1.0, 1.0, 1.2], [side * 8 + dx, 1, 4, 0.7, 0.8, 1.0]], rimeCyan);
      }
      wg.limb([[side * 8, 2, -4, 1.0, 1.0, 1.1], [side * 8, 1, -8, 0.7, 0.8, 0.9]], rimeCyan);
    });
  }

  return complete();
}

// 6. c8_end_starfall_prismdrake（星陨晶脊龙，winged_drake，vs=0.028m，23 骨骼节点）
export function buildStarfallPrismdrake(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.028, 'winged_drake', ctx);
  const astralObsidian = paint('scale', 0x0f172a);
  const deepIndigo = paint('scale', 0x312e81);
  const starlightBlue = paint('glaze', 0x38bdf8);
  const prismMagenta = paint('glaze', 0xe879f9);
  const nebulaViolet = paint('scale', 0x6366f1);
  const paleCrystal = paint('glaze', 0xe0f2fe);
  const starGold = paint('glaze', 0xfef08a);

  const drakeScale = (x, y, z) => (y < 23 ? nebulaViolet(x, y, z) : y > 34 ? deepIndigo(x, y, z) : astralObsidian(x, y, z));

  wBone('pelvis', 'root', [0, 25, -16], [-15, 15, 17, 39, -28, -4], (wg) => {
    wg.ellipsoid(0, 25, -16, 10.8, 8.2, 11.2, drakeScale);
    for (const z of [-22, -14]) {
      wg.limb([[0, 31, z, 2.2, 2.2, 2.2], [0, 38, z - 3, 0.9, 1.1, 0.9]], starlightBlue);
    }
  });

  wBone('torso', 'pelvis', [0, 28, -3], [-17, 17, 18, 46, -7, 20], (wg) => {
    wg.limb(
      [
        [0, 27, -5, 10.6, 8.2, 5.0],
        [0, 30, 6, 12.8, 9.8, 6.5],
        [0, 32, 17, 10.8, 8.8, 4.8],
      ],
      drakeScale
    );
    wg.ellipsoid(0, 28, 17, 5.2, 5.0, 3.8, (x, y, z) => (y > 28 ? prismMagenta(x, y, z) : starlightBlue(x, y, z)));
    for (const z of [-1, 5, 11, 16]) {
      wg.limb([[0, 37, z, 2.4, 2.2, 2.2], [0, 45, z - 3, 1.0, 1.2, 1.0]], z % 2 === 0 ? prismMagenta : starlightBlue);
      for (const s of [-1, 1]) {
        wg.limb([[s * 7, 35, z, 1.6, 1.6, 1.6], [s * 11, 40, z - 2, 0.8, 0.9, 0.8]], paleCrystal);
      }
    }
  });

  wBone('neck_0', 'torso', [0, 34, 18], [-9, 9, 30, 50, 15, 32], (wg) => {
    wg.limb([[0, 34, 18, 7.2, 6.8, 4.2], [0, 44, 29, 5.4, 5.2, 4.0]], deepIndigo);
    for (const [ny, nz] of [[41, 22], [46, 26]]) {
      wg.limb([[0, ny, nz, 1.6, 1.6, 1.6], [0, ny + 4, nz - 2, 0.8, 0.9, 0.8]], starlightBlue);
    }
  });

  wBone('head', 'neck_0', [0, 45, 30], [-10, 10, 41, 60, 25, 48], (wg) => {
    wg.limb(
      [
        [0, 45, 30, 5.6, 5.0, 4.2],
        [0, 45, 38, 4.2, 3.8, 4.2],
        [0, 44, 45, 2.6, 2.4, 2.8],
      ],
      astralObsidian
    );
    for (const s of [-1, 1]) {
      wg.box(s * 4, 46, 36, s * 4, 47, 38, starGold);
      wg.limb([[s * 3, 49, 32, 2.0, 2.0, 2.0], [s * 7, 58, 26, 0.9, 1.0, 0.9]], prismMagenta);
    }
    wg.limb([[0, 49, 34, 1.6, 1.6, 1.6], [0, 55, 30, 0.8, 0.9, 0.8]], paleCrystal);
  });

  wBone('jaw', 'head', [0, 42, 31], [-6, 6, 38, 45, 29, 46], (wg) => {
    wg.limb([[0, 42, 31, 3.8, 2.0, 2.8], [0, 41, 43, 2.0, 1.4, 2.4]], deepIndigo);
    wg.ellipsoid(0, 43, 35, 2.2, 1.2, 3.0, starlightBlue);
  });

  for (const [side, name] of [[-1, 'ear_L'], [1, 'ear_R']]) {
    wBone(name, 'head', [side * 5, 46, 30], [side < 0 ? -13 : 3, side < 0 ? -3 : 13, 44, 52, 24, 32], (wg) => {
      wg.limb([[side * 5, 46, 30, 1.6, 1.6, 1.6], [side * 11, 50, 26, 0.9, 1.1, 0.9]], starlightBlue);
    });
  }

  wBone('tail_0', 'pelvis', [0, 24, -26], [-9, 9, 17, 32, -43, -24], (wg) => {
    wg.limb([[0, 24, -25, 7.2, 6.2, 3.5], [0, 20, -41, 5.4, 4.8, 3.5]], drakeScale);
    wg.limb([[0, 27, -33, 1.8, 1.8, 1.8], [0, 31, -36, 0.9, 1.0, 0.9]], starlightBlue);
  });

  wBone('tail_1', 'tail_0', [0, 20, -41], [-8, 8, 13, 27, -58, -39], (wg) => {
    wg.limb([[0, 20, -40, 5.2, 4.5, 3.2], [0, 16, -56, 3.8, 3.4, 3.2]], deepIndigo);
    wg.limb([[0, 21, -49, 1.6, 1.6, 1.6], [0, 25, -52, 0.8, 0.9, 0.8]], prismMagenta);
  });

  wBone('tail_2', 'tail_1', [0, 16, -56], [-10, 10, 10, 25, -75, -54], (wg) => {
    wg.limb([[0, 16, -55, 3.6, 3.2, 3.0], [0, 16, -69, 6.2, 5.2, 5.6]], prismMagenta);
    for (const s of [-1, 1]) {
      wg.limb([[s * 5, 17, -69, 1.8, 1.8, 1.8], [s * 9, 21, -73, 0.9, 1.0, 0.9]], paleCrystal);
    }
  });

  for (const [side, tag] of [[-1, 'FL'], [1, 'FR']]) {
    wBone(`leg_${tag}_upper`, 'torso', [side * 11, 24, 12], [side < 0 ? -18 : 7, side < 0 ? -7 : 18, 10, 28, 7, 18], (wg) => {
      wg.limb([[side * 11, 24, 12, 4.0, 4.5, 4.0], [side * 13, 12, 14, 3.0, 3.2, 3.0]], astralObsidian);
    });
    wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [side * 13, 12, 14], [side < 0 ? -19 : 8, side < 0 ? -8 : 19, 0, 15, 10, 23], (wg) => {
      wg.limb([[side * 13, 12, 14, 2.9, 3.0, 2.9], [side * 13, 2, 16, 3.2, 2.0, 3.4]], deepIndigo);
      for (const dx of [-2, 0, 2]) {
        wg.limb([[side * 13 + dx, 2, 17, 1.0, 1.0, 1.3], [side * 13 + dx, 1, 22, 0.7, 0.8, 0.9]], paleCrystal);
      }
    });
  }

  for (const [side, tag] of [[-1, 'BL'], [1, 'BR']]) {
    wBone(`leg_${tag}_upper`, 'pelvis', [side * 11, 23, -16], [side < 0 ? -18 : 7, side < 0 ? -7 : 18, 10, 27, -23, -11], (wg) => {
      wg.limb([[side * 11, 23, -16, 4.4, 4.8, 4.4], [side * 13, 12, -18, 3.2, 3.4, 3.2]], astralObsidian);
    });
    wBone(`leg_${tag}_lower`, `leg_${tag}_upper`, [side * 13, 12, -18], [side < 0 ? -19 : 8, side < 0 ? -8 : 19, 0, 15, -22, -9], (wg) => {
      wg.limb([[side * 13, 12, -18, 3.0, 3.2, 3.0], [side * 13, 2, -15, 3.4, 2.0, 3.6]], deepIndigo);
      for (const dx of [-2, 0, 2]) {
        wg.limb([[side * 13 + dx, 2, -14, 1.0, 1.0, 1.3], [side * 13 + dx, 1, -10, 0.7, 0.8, 0.9]], paleCrystal);
      }
    });
  }

  for (const [side, tag] of [[-1, 'L'], [1, 'R']]) {
    wBone(`wing_${tag}_inner`, 'torso', [side * 11, 35, 8], [side < 0 ? -40 : 9, side < 0 ? -9 : 40, 24, 48, -16, 14], (wg) => {
      wg.limb([[side * 11, 35, 8, 3.0, 3.0, 3.0], [side * 37, 45, 4, 2.5, 2.4, 2.5]], nebulaViolet);
      wg.tri(
        [side * 11, 35, 8],
        [side * 37, 45, 4],
        [side * 24, 26, -14],
        deepIndigo,
        starlightBlue,
        0.95
      );
    });
    wBone(`wing_${tag}_outer`, `wing_${tag}_inner`, [side * 37, 45, 4], [side < 0 ? -78 : 35, side < 0 ? -35 : 78, 25, 52, -22, 12], (wg) => {
      wg.limb([[side * 37, 45, 4, 2.4, 2.3, 2.4], [side * 75, 48, -6, 1.2, 1.2, 1.4]], starlightBlue);
      wg.limb([[side * 37, 45, 4, 1.5, 1.5, 1.5], [side * 40, 50, 10, 0.8, 0.9, 0.9]], paleCrystal);
      wg.tri(
        [side * 37, 45, 4],
        [side * 75, 48, -6],
        [side * 56, 28, -20],
        nebulaViolet,
        prismMagenta,
        0.9
      );
      wg.tri(
        [side * 37, 45, 4],
        [side * 56, 28, -20],
        [side * 38, 27, -14],
        deepIndigo,
        starlightBlue,
        0.9
      );
    });
  }

  return complete();
}

// 7. c8_end_blackmire_polyboa（黑沼多头蟒，serpentine_aquatic，vs=0.026m，14 骨骼节点）
export function buildBlackmirePolyboa(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.026, 'serpentine_aquatic', ctx);
  const tarBlack = paint('scale', 0x18181b);
  const mireGreen = paint('scale', 0x14532d);
  const mossEmerald = paint('scale', 0x16a34a);
  const venomLime = paint('glaze', 0x4ade80);
  const miasmaViolet = paint('glaze', 0xa855f7);
  const fangBone = paint('endgrain', 0xf8fafc);

  const mireCoil = (x, y, z) => {
    if (y < 4) return mireGreen(x, y, z);
    return (Math.abs(Math.floor(x / 4)) + Math.abs(Math.floor(z / 4))) % 3 === 0
      ? mossEmerald(x, y, z)
      : tarBlack(x, y, z);
  };

  wBone('pelvis', 'root', [0, 7, -4], [-25, 25, 0, 18, -20, 16], (wg) => {
    wg.limb(
      [
        [17, 5, -14, 6.2, 5.0, 6.2],
        [20, 6, 4, 6.6, 5.4, 6.6],
        [6, 7, 10, 7.2, 5.8, 7.2],
        [-16, 6, 7, 6.6, 5.4, 6.6],
        [-18, 6, -10, 6.4, 5.2, 6.4],
        [0, 11, 2, 7.8, 6.5, 7.8],
      ],
      mireCoil
    );
  });

  wBone('torso', 'pelvis', [0, 15, 5], [-15, 15, 10, 29, -2, 17], (wg) => {
    wg.limb([[0, 14, 4, 7.6, 6.2, 6.8], [0, 25, 11, 9.6, 6.0, 5.8]], mireCoil);
  });

  wBone('neck_0', 'torso', [0, 26, 12], [-8, 8, 23, 45, 8, 24], (wg) => {
    wg.limb(
      [
        [0, 26, 12, 5.2, 5.0, 4.8],
        [0, 35, 15, 4.4, 4.4, 4.2],
        [0, 43, 20, 4.2, 4.0, 4.0],
      ],
      mireGreen
    );
  });

  wBone('head', 'neck_0', [0, 43, 20], [-8, 8, 40, 53, 17, 36], (wg) => {
    wg.limb([[0, 43, 20, 4.8, 4.0, 4.2], [0, 43, 33, 2.8, 2.4, 3.2]], tarBlack);
    for (const s of [-1, 1]) {
      wg.box(s * 4, 44, 26, s * 4, 45, 27, venomLime);
      wg.limb([[s * 2, 42, 31, 0.9, 0.9, 0.9], [s * 2, 39, 32, 0.6, 0.7, 0.7]], fangBone);
    }
    for (const z of [21, 25, 29]) {
      wg.limb([[0, 46, z, 1.5, 1.5, 1.5], [0, 51, z - 2, 0.8, 0.9, 0.8]], venomLime);
    }
  });

  wBone('jaw', 'head', [0, 40, 21], [-5, 5, 36, 43, 19, 34], (wg) => {
    wg.limb([[0, 40, 21, 3.4, 1.8, 2.5], [0, 38, 31, 2.0, 1.3, 2.2]], mireGreen);
  });

  for (const [side, tag] of [[-1, 'L'], [1, 'R']]) {
    wBone(`neck_${tag}`, 'torso', [side * 8, 24, 11], [side < 0 ? -21 : 5, side < 0 ? -5 : 21, 21, 39, 7, 22], (wg) => {
      wg.limb([[side * 8, 24, 11, 4.4, 4.2, 4.2], [side * 16, 36, 18, 3.8, 3.6, 3.6]], tarBlack);
    });
    wBone(`head_${tag}`, `neck_${tag}`, [side * 16, 36, 18], [side < 0 ? -24 : 10, side < 0 ? -10 : 24, 31, 46, 15, 33], (wg) => {
      wg.limb([[side * 16, 36, 18, 4.2, 3.6, 3.8], [side * 17, 36, 30, 2.4, 2.2, 2.8]], mireGreen);
      wg.limb([[side * 16, 33, 19, 3.0, 1.6, 2.4], [side * 17, 32, 28, 1.8, 1.2, 2.0]], tarBlack);
      wg.limb([[side * 16, 39, 21, 1.4, 1.4, 1.4], [side * 18, 44, 17, 0.8, 0.9, 0.8]], miasmaViolet);
      wg.set(side * 17 + side * 3, 37, 24, miasmaViolet);
      wg.limb([[side * 17 - 1, 35, 28, 0.8, 0.8, 0.8], [side * 17 - 1, 33, 29, 0.6, 0.7, 0.6]], fangBone);
    });
  }

  wBone('tail_0', 'pelvis', [17, 5, -14], [1, 24, 0, 12, -29, -10], (wg) => {
    wg.limb([[17, 5, -14, 5.8, 4.6, 5.8], [4, 5, -25, 5.0, 4.0, 5.0]], mireCoil);
  });
  wBone('tail_1', 'tail_0', [4, 5, -25], [-16, 8, 0, 11, -31, -18], (wg) => {
    wg.limb([[4, 5, -25, 4.8, 3.8, 4.8], [-12, 4, -24, 4.0, 3.2, 4.0]], mireCoil);
  });
  wBone('tail_2', 'tail_1', [-12, 4, -24], [-18, -5, 0, 10, -39, -20], (wg) => {
    wg.limb([[-12, 4, -24, 3.8, 3.0, 3.8], [-11, 4, -36, 2.8, 2.4, 2.8]], mireGreen);
  });
  wBone('tail_3', 'tail_2', [-11, 4, -36], [-15, 0, 1, 12, -47, -33], (wg) => {
    wg.limb([[-11, 4, -36, 2.6, 2.2, 2.6], [-4, 8, -44, 1.6, 2.0, 2.2]], miasmaViolet);
  });

  return complete();
}

// 8. c8_end_galewing_dunefish（飓翼沙海鳐，avian，vs=0.010m，14 骨骼节点，适配最长边 <= 0.85m 工艺门禁）
export function buildGalewingDunefish(id, ctx = {}) {
  const { wBone, complete } = createWorldRig(id, 0.01, 'avian', ctx);
  const duneAmber = paint('scale', 0xd97706);
  const warmSand = paint('fur', 0xfef3c7);
  const sunGold = paint('glaze', 0xfacc15);
  const canyonBrown = paint('scale', 0x78350f);
  const aeroTurquoise = paint('glaze', 0x2dd4bf);
  const brightAqua = paint('glaze', 0x67e8f9);

  const rayBody = (x, y, z) => (y < 6 ? warmSand(x, y, z) : y > 13 ? canyonBrown(x, y, z) : duneAmber(x, y, z));

  wBone('pelvis', 'root', [0, 8, -4], [-12, 12, 0, 18, -16, 8], (wg) => {
    wg.ellipsoid(0, 7, -4, 9.2, 6.8, 10.5, rayBody);
    wg.box(-4, 0, -10, 4, 2, 4, warmSand);
  });

  wBone('torso', 'pelvis', [0, 10, 7], [-14, 14, 3, 27, -2, 21], (wg) => {
    wg.limb([[0, 9, 0, 9.5, 6.2, 4.5], [0, 10, 11, 11.2, 6.6, 6.0], [0, 10, 18, 9.2, 5.6, 4.0]], rayBody);
    for (const [dz, topY] of [[2, 22], [8, 25], [14, 23]]) {
      wg.limb([[0, 15, dz, 2.0, 2.0, 2.2], [0, topY, dz - 3, 0.9, 1.1, 1.0]], aeroTurquoise);
    }
  });

  wBone('head', 'torso', [0, 10, 19], [-12, 12, 5, 19, 16, 35], (wg) => {
    wg.ellipsoid(0, 10, 22, 8.8, 4.8, 5.5, duneAmber);
    for (const s of [-1, 1]) {
      wg.limb([[s * 6, 10, 23, 2.4, 2.0, 2.4], [s * 8, 12, 33, 1.2, 1.3, 1.6]], sunGold);
      wg.box(s * 7, 12, 24, s * 8, 13, 25, brightAqua);
    }
  });

  wBone('jaw', 'head', [0, 7, 21], [-6, 6, 4, 10, 19, 29], (wg) => {
    wg.ellipsoid(0, 7, 24, 4.8, 1.8, 4.0, warmSand);
  });

  for (const [side, name] of [[-1, 'ear_L'], [1, 'ear_R']]) {
    wBone(name, 'head', [side * 6, 14, 21], [side < 0 ? -11 : 4, side < 0 ? -4 : 11, 12, 21, 16, 23], (wg) => {
      wg.limb([[side * 6, 14, 21, 1.5, 1.5, 1.5], [side * 9, 19, 18, 0.9, 1.0, 0.9]], brightAqua);
    });
  }

  for (const [side, tag] of [[-1, 'L'], [1, 'R']]) {
    wBone(`wing_${tag}_inner`, 'torso', [side * 10, 11, 8], [side < 0 ? -26 : 8, side < 0 ? -8 : 26, 7, 18, -9, 20], (wg) => {
      wg.tri(
        [side * 10, 11, 18],
        [side * 24, 14, 7],
        [side * 10, 10, -7],
        duneAmber,
        sunGold,
        1.0
      );
      for (const vz of [2, 8, 13]) {
        wg.line([[side * 14, 13, vz], [side * 20, 14, vz - 1]], aeroTurquoise, 0.8);
      }
    });
    wBone(`wing_${tag}_outer`, `wing_${tag}_inner`, [side * 24, 14, 7], [side < 0 ? -39 : 22, side < 0 ? -22 : 39, 9, 20, -8, 16], (wg) => {
      wg.tri(
        [side * 24, 14, 13],
        [side * 37, 17, 4],
        [side * 24, 12, -5],
        sunGold,
        aeroTurquoise,
        0.95
      );
    });
  }

  wBone('tail_0', 'pelvis', [0, 8, -14], [-5, 5, 5, 14, -26, -12], (wg) => {
    wg.limb([[0, 8, -13, 3.6, 3.0, 2.8], [0, 9, -24, 2.4, 2.2, 2.5]], canyonBrown);
  });
  wBone('tail_1', 'tail_0', [0, 9, -24], [-4, 4, 6, 15, -34, -22], (wg) => {
    wg.limb([[0, 9, -23, 2.3, 2.1, 2.2], [0, 11, -32, 1.6, 1.6, 2.0]], duneAmber);
  });
  wBone('tail_2', 'tail_1', [0, 11, -32], [-6, 6, 8, 19, -41, -30], (wg) => {
    wg.tri([0, 11, -31], [-4, 15, -39], [4, 15, -39], aeroTurquoise, brightAqua, 0.9);
  });

  return complete();
}

// ============================================================================
// Group B: 16 件终局魔物素材锻造武器与双通道软布护甲（weapons_tools_and_wardrobe）
// ============================================================================

// 9. c8_end_gear_storm_azurewyvern（雷翼斩大剑，vs=0.009m）
export function buildGearStormAzurewyvern(id, ctx = {}) {
  const vs = 0.009;
  const g = grid(48, 136, 30, vs);
  const cx = 24;
  const cz = 15;
  const darkStone = paint('ashlar', 0x0f172a);
  const wyvernWood = paint('timber', 0x1e3a8a);
  const stormGold = paint('metal', 0xfacc15);
  const azureScale = paint('scale', 0x1d4ed8);
  const thunderCyan = paint('glaze', 0x38bdf8);
  const steelEdge = paint('metal', 0xe0f2fe);

  stampForgePedestal(g, cx, cz, 12, 9, darkStone, wyvernWood, stormGold, thunderCyan);
  revolveProfile(g, cx, cz, [[7, 4.2], [11, 2.6], [14, 3.4]], stormGold);
  sweepLimb(g, [[cx, 14, cz, 2.2, 2.0, 2.0], [cx, 36, cz, 2.4, 2.0, 2.1]], wyvernWood);
  for (const y of [19, 25, 31]) {
    g.ellipsoid(cx, y, cz, 2.8, 1.1, 2.4, stormGold);
  }

  for (const s of [-1, 1]) {
    sweepLimb(
      g,
      [
        [cx, 38, cz, 3.6, 2.8, 3.0],
        [cx + s * 11, 42, cz, 2.4, 2.2, 2.2],
        [cx + s * 18, 49, cz, 1.2, 1.4, 1.3],
      ],
      stormGold
    );
  }
  g.ellipsoid(cx, 39, cz, 3.6, 3.2, 3.4, thunderCyan);

  sculptTaperedBlade(g, cx, cz, 41, 128, 9.5, 1.2, 2.4, azureScale, thunderCyan, steelEdge);
  for (const [by, baseX, tipX] of [[56, 6, 12], [74, 5, 10], [92, 3, 8], [108, 2, 6]]) {
    for (const s of [-1, 1]) {
      sweepLimb(
        g,
        [
          [cx + s * baseX, by, cz, 1.6, 1.6, 1.5],
          [cx + s * tipX, by + 6, cz, 0.9, 1.0, 0.9],
        ],
        stormGold
      );
    }
    strand(g, [[cx - 1, by - 4, cz + 1], [cx + 1, by + 2, cz + 1], [cx - 1, by + 8, cz + 1]], thunderCyan, 0.9);
  }

  return finish(id, g, ctx);
}

// 10. c8_end_gear_rediron_moltencrab（赤铁重壁盾，vs=0.0095m）
export function buildGearRedironMoltencrab(id, ctx = {}) {
  const vs = 0.0095;
  const g = grid(60, 96, 36, vs);
  const cx = 30;
  const cz = 18;
  const basaltStone = paint('ashlar', 0x18181b);
  const darkIron = paint('metal', 0x27272a);
  const redironShell = paint('scale', 0x991b1b);
  const crimsonCarapace = paint('scale', 0xdc2626);
  const moltenOrange = paint('glaze', 0xf97316);
  const slagGold = paint('metal', 0xfacc15);

  stampForgePedestal(g, cx, cz, 18, 11, basaltStone, darkIron, slagGold, moltenOrange);

  for (let y = 8; y <= 84; y += 1) {
    const v = (y - 46) / 40;
    const halfW = Math.round(21 - 4.5 * v * v);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const u = dx / Math.max(1, halfW);
      const archZ = Math.round(cz + 5 * (1 - u * u));
      const isBorder = Math.abs(dx) >= halfW - 2 || y <= 11 || y >= 81;
      const isVein = (Math.abs(dx) + y) % 11 === 0 && Math.abs(dx) < halfW - 3;
      const col = isBorder ? darkIron : isVein ? moltenOrange : Math.abs(dx) < 6 ? crimsonCarapace : redironShell;
      g.box(cx + dx, y, archZ - 1, cx + dx, y, archZ + 1, col);
    }
  }

  sweepLimb(
    g,
    [
      [cx, 10, cz + 6, 3.6, 2.5, 2.6],
      [cx, 46, cz + 8, 5.2, 4.0, 3.6],
      [cx, 85, cz + 6, 2.8, 3.0, 2.4],
    ],
    moltenOrange
  );
  g.ellipsoid(cx, 46, cz + 9, 6.2, 6.8, 3.2, slagGold);

  for (const sy of [22, 38, 54, 70]) {
    for (const s of [-1, 1]) {
      sweepLimb(
        g,
        [
          [cx + s * 19, sy, cz + 1, 2.2, 2.0, 2.0],
          [cx + s * 25, sy + 5, cz + 3, 1.0, 1.2, 1.0],
        ],
        slagGold
      );
    }
  }

  for (const s of [-1, 1]) {
    sweepLimb(
      g,
      [
        [cx + s * 8, 28, cz + 3, 1.8, 1.8, 1.8],
        [cx + s * 8, 44, cz - 5, 1.6, 1.6, 1.6],
        [cx + s * 8, 60, cz + 3, 1.8, 1.8, 1.8],
      ],
      darkIron
    );
  }

  return finish(id, g, ctx);
}

// 11. c8_end_gear_frostbone_archmammoth（霜骸碎地锤，vs=0.0095m）
export function buildGearFrostboneArchmammoth(id, ctx = {}) {
  const vs = 0.0095;
  const g = grid(62, 118, 48, vs);
  const cx = 31;
  const cz = 24;
  const slateStone = paint('ashlar', 0x0f172a);
  const ironWood = paint('timber', 0x334155);
  const steelStrap = paint('metal', 0x64748b);
  const frostBone = paint('endgrain', 0xf1f5f9);
  const paleIvory = paint('plaster', 0xe2e8f0);
  const glacierBlue = paint('glaze', 0x38bdf8);

  stampForgePedestal(g, cx, cz, 14, 12, slateStone, ironWood, steelStrap, glacierBlue);
  revolveProfile(g, cx, cz, [[7, 4.5], [12, 2.8], [76, 2.6], [82, 4.2]], ironWood);
  for (const y of [22, 38, 54, 70]) {
    g.ellipsoid(cx, y, cz, 3.3, 1.3, 3.3, steelStrap);
  }

  g.ellipsoid(cx, 92, cz, 16.5, 9.5, 10.2, (x, y, z) => (y > 96 ? frostBone(x, y, z) : paleIvory(x, y, z)));
  g.box(cx - 5, 83, cz - 10, cx + 5, 101, cz + 10, steelStrap);

  for (const s of [-1, 1]) {
    revolveProfile(g, cx + s * 17, cz, [[86, 6.2], [92, 7.4], [98, 6.2]], glacierBlue);
    sweepLimb(
      g,
      [
        [cx + s * 11, 95, cz + 5, 3.0, 3.0, 3.0],
        [cx + s * 21, 104, cz + 13, 2.0, 2.0, 2.0],
        [cx + s * 25, 112, cz + 17, 1.0, 1.2, 1.0],
      ],
      frostBone
    );
    sweepLimb(
      g,
      [
        [cx + s * 11, 95, cz - 5, 2.6, 2.6, 2.6],
        [cx + s * 19, 103, cz - 12, 1.2, 1.2, 1.2],
      ],
      glacierBlue
    );
  }
  sweepLimb(g, [[cx, 100, cz, 3.2, 2.6, 3.2], [cx, 112, cz, 1.1, 1.4, 1.1]], glacierBlue);

  return finish(id, g, ctx);
}

// 12. c8_end_gear_venomfog_plumeserpent（毒羽双曲刃，vs=0.009m，双刀一体插架六连通）
export function buildGearVenomfogPlumeserpent(id, ctx = {}) {
  const vs = 0.009;
  const g = grid(52, 104, 44, vs);
  const cx = 26;
  const cz = 20;
  const mireStone = paint('ashlar', 0x022c22);
  const jungleWood = paint('timber', 0x064e3b);
  const emeraldPlume = paint('feather', 0x10b981);
  const mintEdge = paint('glaze', 0x6ee7b7);
  const venomMagenta = paint('glaze', 0xd946ef);
  const darkGold = paint('metal', 0xd97706);

  stampForgePedestal(g, cx, cz, 17, 12, mireStone, jungleWood, darkGold, venomMagenta);
  g.box(cx - 13, 7, cz - 3, cx + 13, 12, cz + 3, jungleWood);

  for (const s of [-1, 1]) {
    const bx = cx + s * 10;
    sweepLimb(g, [[bx, 11, cz - 2, 2.2, 2.0, 2.2], [bx, 28, cz - 1, 2.2, 2.0, 2.2]], jungleWood);
    g.ellipsoid(bx, 30, cz, 4.4, 2.8, 4.6, venomMagenta);
    sweepLimb(
      g,
      [
        [bx, 30, cz - 4, 1.8, 1.6, 1.8],
        [bx + s * 4, 34, cz - 9, 1.0, 1.1, 1.0],
      ],
      darkGold
    );

    for (let y = 32; y <= 96; y += 1) {
      const t = (y - 32) / 64;
      const zCurve = cz - 2 + Math.pow(t, 1.55) * 16;
      const depth = Math.max(1.2, 6.2 * Math.sin(Math.PI * (0.15 + 0.72 * t)));
      for (let dz = 0; dz <= Math.ceil(depth); dz += 1) {
        const iz = Math.round(zCurve + dz);
        const isEdge = dz >= Math.floor(depth);
        const isVenom = Math.abs(dz - 2) <= 0.6 && t < 0.84;
        const col = isEdge ? mintEdge : isVenom ? venomMagenta : emeraldPlume;
        g.set(bx, y, iz, col);
        if (!isEdge) {
          g.set(bx - 1, y, iz, col);
          g.set(bx + 1, y, iz, col);
        }
      }
    }
  }

  return finish(id, g, ctx);
}

// 13. c8_end_gear_prismhorn_monocular（晶角导魔杖，vs=0.009m）
export function buildGearPrismhornMonocular(id, ctx = {}) {
  const vs = 0.009;
  const g = grid(48, 134, 42, vs);
  const cx = 24;
  const cz = 21;
  const abyssStone = paint('ashlar', 0x1e1b4b);
  const indigoWood = paint('timber', 0x312e81);
  const veinSilver = paint('metal', 0xe2e8f0);
  const prismCyan = paint('glaze', 0x22d3ee);
  const violetCrystal = paint('glaze', 0xa855f7);
  const eyeGold = paint('glaze', 0xfacc15);

  stampForgePedestal(g, cx, cz, 12, 11, abyssStone, indigoWood, veinSilver, prismCyan);
  revolveProfile(g, cx, cz, [[7, 3.8], [13, 2.2], [82, 2.1], [88, 3.6]], indigoWood);
  for (const y of [22, 38, 54, 70, 85]) {
    g.ellipsoid(cx, y, cz, 2.8, 1.2, 2.8, veinSilver);
  }

  for (const s of [-1, 1]) {
    sweepLimb(
      g,
      [
        [cx, 88, cz, 2.8, 2.4, 2.8],
        [cx + s * 12, 97, cz, 2.2, 2.2, 2.2],
        [cx + s * 9, 112, cz, 1.3, 1.4, 1.3],
      ],
      veinSilver
    );
    sweepLimb(
      g,
      [
        [cx + s * 5, 96, cz, 1.8, 1.8, 1.8],
        [cx + s * 14, 108, cz, 0.9, 1.0, 0.9],
      ],
      violetCrystal
    );
  }

  sweepLimb(g, [[cx, 88, cz, 2.2, 2.2, 2.2], [cx, 98, cz, 2.6, 2.6, 2.6]], veinSilver);
  g.ellipsoid(cx, 99, cz, 4.4, 4.4, 3.8, eyeGold);
  g.box(cx, 98, cz + 3, cx, 100, cz + 4, abyssStone);
  sweepLimb(
    g,
    [
      [cx, 102, cz, 3.8, 3.4, 3.8],
      [cx, 116, cz, 2.2, 2.2, 2.2],
      [cx, 129, cz, 0.9, 1.2, 0.9],
    ],
    prismCyan
  );

  return finish(id, g, ctx);
}

// 14. c8_end_gear_embermane_flamelion（烬鬃重胸铠，garment，vs=0.0095m，支持双通道动态染色）
export function buildGearEmbermaneFlamelion(id, ctx = {}) {
  const vs = 0.0095;
  const g = grid(68, 92, 46, vs);
  const cx = 34;
  const cz = 23;
  const primaryHex = resolveDyeHex(ctx.primaryDyeHex ?? ctx.primaryDye, 0xea580c);
  const secondaryHex = resolveDyeHex(ctx.secondaryDyeHex ?? ctx.secondaryDye, 0x27272a);

  const maneFur = paint('fur', primaryHex);
  const maneFlare = paint('glaze', 0xfacc15);
  const cuirassIron = paint('metal', secondaryHex);
  const crimsonLeather = paint('silk', 0x7f1d1d);
  const standWood = paint('timber', 0x451a03);
  const standStone = paint('ashlar', 0x1c1917);
  const trimGold = paint('metal', 0xd97706);

  stampForgePedestal(g, cx, cz, 15, 11, standStone, standWood, trimGold, maneFlare);
  revolveProfile(g, cx, cz, [[7, 4.0], [16, 2.6], [30, 3.2]], standWood);

  g.ellipsoid(cx, 48, cz, 15.5, 17.5, 10.5, (x, y, z) => {
    if (y <= 34) return trimGold(x, y, z);
    if (z >= cz + 7 && Math.abs(x - cx) <= 4) return maneFur(x, y, z);
    return cuirassIron(x, y, z);
  });
  g.clearBox(cx - 9, 36, cz - 5, cx + 9, 68, cz + 4);
  g.box(cx - 3, 28, cz - 3, cx + 3, 38, cz + 3, standWood);

  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 16, 60, cz, 8.2, 7.2, 9.2, maneFur);
    for (const [px, py, pz] of [[25, 74, -3], [21, 79, -7], [13, 77, -10]]) {
      sweepLimb(
        g,
        [
          [cx + s * 13, 62, cz - 2, 3.2, 3.0, 3.2],
          [cx + s * px, py, cz + pz, 1.2, 1.4, 1.2],
        ],
        py > 76 ? maneFlare : maneFur
      );
    }
  }

  for (const s of [-1, 1]) {
    drape(
      g,
      10,
      24,
      (u, v) => {
        const t = v / 24;
        const ang = (u / 10) * 1.35 + 0.2;
        const rx = 12 + t * 4;
        const rz = 8 + t * 2.5;
        return [
          cx + s * rx * Math.sin(ang),
          33 - t * 25,
          cz + rz * Math.cos(ang) + Math.sin(u * 0.9 + t * 3) * 1.1,
        ];
      },
      (x, y, z) => (y < 11 ? trimGold(x, y, z) : crimsonLeather(x, y, z))
    );
  }

  return finish(id, g, ctx);
}

// 15. c8_end_gear_silvercrest_galehawk（裂风复合弓，vs=0.009m）
export function buildGearSilvercrestGalehawk(id, ctx = {}) {
  const vs = 0.009;
  const g = grid(40, 128, 56, vs);
  const cx = 20;
  const cz = 26;
  const slateStone = paint('ashlar', 0x1e293b);
  const hawkRiser = paint('metal', 0x334155);
  const silverPinion = paint('feather', 0xe2e8f0);
  const galeCyan = paint('glaze', 0x38bdf8);
  const camGold = paint('metal', 0xfacc15);
  const cordSilk = paint('silk', 0xf8fafc);

  stampForgePedestal(g, cx, cz, 11, 13, slateStone, hawkRiser, camGold, galeCyan);
  sweepLimb(
    g,
    [
      [cx, 7, cz - 2, 3.2, 2.4, 3.2],
      [cx, 17, cz - 7, 2.8, 2.6, 2.8],
    ],
    hawkRiser
  );

  sweepLimb(
    g,
    [
      [cx, 16, cz - 7, 2.4, 2.4, 2.4],
      [cx, 38, cz + 8, 2.8, 2.8, 2.8],
      [cx, 64, cz + 14, 3.2, 3.4, 3.2],
      [cx, 90, cz + 8, 2.8, 2.8, 2.8],
      [cx, 116, cz - 7, 2.4, 2.4, 2.4],
    ],
    hawkRiser
  );

  stampMembraneTri(g, [cx, 70, cz + 12], [cx, 96, cz + 21], [cx, 118, cz - 5], silverPinion, galeCyan, 1.0);
  stampMembraneTri(g, [cx, 58, cz + 12], [cx, 32, cz + 21], [cx, 16, cz - 5], silverPinion, galeCyan, 1.0);

  g.ellipsoid(cx, 17, cz - 8, 2.2, 3.2, 3.2, camGold);
  g.ellipsoid(cx, 116, cz - 8, 2.2, 3.2, 3.2, camGold);
  g.ellipsoid(cx, 66, cz + 15, 3.4, 2.4, 3.0, camGold);
  strand(g, [[cx, 17, cz - 9], [cx, 116, cz - 9]], cordSilk, 0.9);
  strand(g, [[cx, 17, cz - 6], [cx, 64, cz + 11], [cx, 116, cz - 6]], galeCyan, 0.9);

  return finish(id, g, ctx);
}

// 16. c8_end_gear_abyssjaw_lanternwhale（渊光长披风，garment，vs=0.0095m，支持双通道动态染色）
export function buildGearAbyssjawLanternwhale(id, ctx = {}) {
  const vs = 0.0095;
  const g = grid(66, 102, 42, vs);
  const cx = 33;
  const cz = 21;
  const primaryHex = resolveDyeHex(ctx.primaryDyeHex ?? ctx.primaryDye, 0x0f172a);
  const secondaryHex = resolveDyeHex(ctx.secondaryDyeHex ?? ctx.secondaryDye, 0x22d3ee);

  const abyssLeather = paint('silk', primaryHex);
  const lureCyan = paint('glaze', secondaryHex);
  const deepIndigo = paint('silk', 0x1e1b4b);
  const claspSilver = paint('metal', 0xcbd5e1);
  const standStone = paint('ashlar', 0x090d16);
  const standWood = paint('timber', 0x1e293b);

  stampForgePedestal(g, cx, cz, 15, 10, standStone, standWood, claspSilver, lureCyan);
  revolveProfile(g, cx, cz + 2, [[7, 3.8], [40, 2.2], [78, 2.6], [84, 4.4]], standWood);

  g.ellipsoid(cx, 84, cz + 2, 15.5, 6.2, 8.2, (x, y, z) => (y >= 88 ? lureCyan(x, y, z) : deepIndigo(x, y, z)));
  g.clearBox(cx - 7, 81, cz - 1, cx + 7, 91, cz + 8);
  g.box(cx - 3, 76, cz, cx + 3, 86, cz + 4, standWood);

  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 12, 82, cz + 7, 3.6, 3.2, 3.2, claspSilver);
    g.ellipsoid(cx + s * 12, 82, cz + 9, 1.8, 1.8, 1.4, lureCyan);
  }

  drape(
    g,
    34,
    76,
    (u, v) => {
      const a = (u / 34 - 0.5) * 2.35;
      const t = v / 76;
      const rad = 13.5 + t * 11.5;
      const pleat = Math.sin(u * 1.15) * (0.6 + 1.8 * t);
      return [
        cx + Math.sin(a) * rad,
        83 - t * 76,
        cz + 2 - Math.cos(a) * (6.5 + t * 6.0) + pleat,
      ];
    },
    (x, y, z) => (y <= 10 || Math.abs(x - cx) >= 20 ? lureCyan(x, y, z) : abyssLeather(x, y, z))
  );

  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 11, 80, cz - 3],
        [cx + s * 14, 48, cz - 8],
        [cx + s * 16, 14, cz - 10],
      ],
      lureCyan,
      0.9
    );
  }

  return finish(id, g, ctx);
}

// 17. c8_end_gear_jadeplate_pangolord（翠鳞突刺枪，vs=0.009m）
export function buildGearJadeplatePangolord(id, ctx = {}) {
  const vs = 0.009;
  const g = grid(48, 138, 48, vs);
  const cx = 24;
  const cz = 24;
  const karstStone = paint('ashlar', 0x022c22);
  const darkEmerald = paint('timber', 0x064e3b);
  const jadeScale = paint('scale', 0x059669);
  const brightJade = paint('glaze', 0x34d399);
  const paleJade = paint('glaze', 0xa7f3d0);
  const bronzeTrim = paint('metal', 0xd97706);

  stampForgePedestal(g, cx, cz, 13, 13, karstStone, darkEmerald, bronzeTrim, brightJade);
  revolveProfile(g, cx, cz, [[7, 4.6], [14, 2.4], [42, 2.3], [46, 4.0]], darkEmerald);
  revolveProfile(g, cx, cz, [[46, 10.5], [50, 12.2], [54, 7.8]], bronzeTrim);
  revolveProfile(g, cx, cz, [[50, 11.4], [53, 8.6]], jadeScale);

  for (let y = 54; y <= 132; y += 1) {
    const t = (y - 54) / 78;
    const r = Math.max(0.8, 8.2 * Math.pow(1 - t, 0.88));
    const col = Math.floor(y / 5) % 2 === 0 ? jadeScale : brightJade;
    g.ellipsoid(cx, y, cz, r, 0.8, r, t > 0.88 ? paleJade : col);
  }

  for (const [by, reach] of [[66, 11], [82, 9], [98, 7], [112, 5]]) {
    for (const s of [-1, 1]) {
      sweepLimb(
        g,
        [
          [cx + s * (reach * 0.45), by + 4, cz, 1.8, 1.8, 1.8],
          [cx + s * reach, by - 3, cz, 0.9, 1.0, 0.9],
        ],
        paleJade
      );
      sweepLimb(
        g,
        [
          [cx, by + 4, cz + s * (reach * 0.45), 1.8, 1.8, 1.8],
          [cx, by - 3, cz + s * reach, 0.9, 1.0, 0.9],
        ],
        brightJade
      );
    }
  }

  return finish(id, g, ctx);
}

// 18. c8_end_gear_thunderhoof_violetstag（紫角斩太刀，vs=0.009m）
export function buildGearThunderhoofVioletstag(id, ctx = {}) {
  const vs = 0.009;
  const g = grid(38, 138, 48, vs);
  const cx = 19;
  const cz = 20;
  const steppeStone = paint('ashlar', 0x1e1b4b);
  const violetWrap = paint('silk', 0x581c87);
  const amethystBlade = paint('glaze', 0x9333ea);
  const deepPlum = paint('scale', 0x3b0764);
  const thunderGold = paint('metal', 0xfacc15);
  const hamonYellow = paint('glaze', 0xfef08a);

  stampForgePedestal(g, cx, cz, 11, 12, steppeStone, deepPlum, thunderGold, hamonYellow);
  sweepLimb(g, [[cx, 7, cz - 3, 2.2, 2.0, 2.2], [cx, 36, cz - 2, 2.2, 2.0, 2.2]], (x, y, z) =>
    y % 4 === 0 ? thunderGold(x, y, z) : violetWrap(x, y, z)
  );
  g.ellipsoid(cx, 38, cz - 2, 6.8, 1.6, 5.8, thunderGold);
  for (const s of [-1, 1]) {
    sweepLimb(g, [[cx + s * 5, 38, cz - 2, 1.4, 1.2, 1.4], [cx + s * 9, 43, cz + 1, 0.8, 0.9, 0.8]], amethystBlade);
  }

  for (let y = 40; y <= 132; y += 1) {
    const t = (y - 40) / 92;
    const zBack = cz - 3 + Math.pow(t, 1.7) * 18;
    const depth = Math.max(1.4, 5.2 - 2.2 * t);
    for (let dz = 0; dz <= Math.ceil(depth); dz += 1) {
      const iz = Math.round(zBack + dz);
      const isEdge = dz >= Math.floor(depth);
      const isSpine = dz === 0;
      const col = isEdge ? hamonYellow : isSpine ? deepPlum : amethystBlade;
      g.set(cx, y, iz, col);
      if (!isEdge) {
        g.set(cx - 1, y, iz, col);
        g.set(cx + 1, y, iz, col);
      }
    }
  }

  return finish(id, g, ctx);
}

// 19. c8_end_gear_obsidian_magmaape（黑曜重战衣，garment，vs=0.0095m，支持双通道动态染色）
export function buildGearObsidianMagmaape(id, ctx = {}) {
  const vs = 0.0095;
  const g = grid(68, 92, 46, vs);
  const cx = 34;
  const cz = 23;
  const primaryHex = resolveDyeHex(ctx.primaryDyeHex ?? ctx.primaryDye, 0x18181b);
  const secondaryHex = resolveDyeHex(ctx.secondaryDyeHex ?? ctx.secondaryDye, 0x7f1d1d);

  const obsidianPlate = paint('glaze', primaryHex);
  const fireproofCoat = paint('silk', secondaryHex);
  const magmaVein = paint('glaze', 0xf97316);
  const emberTrim = paint('metal', 0xfacc15);
  const basaltStone = paint('ashlar', 0x09090b);
  const charredWood = paint('timber', 0x27272a);

  stampForgePedestal(g, cx, cz, 15, 11, basaltStone, charredWood, emberTrim, magmaVein);
  revolveProfile(g, cx, cz, [[7, 4.0], [16, 2.6], [32, 3.2]], charredWood);

  g.ellipsoid(cx, 50, cz, 15.8, 17.2, 10.5, (x, y, z) =>
    (Math.abs(x - cx) + y + z) % 9 === 0 ? magmaVein(x, y, z) : obsidianPlate(x, y, z)
  );
  g.clearBox(cx - 9, 38, cz - 5, cx + 9, 69, cz + 4);
  g.box(cx - 3, 29, cz - 3, cx + 3, 40, cz + 3, charredWood);

  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 16, 62, cz, 8.0, 6.8, 8.8, obsidianPlate);
    for (const pz of [-4, 2]) {
      sweepLimb(
        g,
        [
          [cx + s * 15, 65, cz + pz, 2.6, 2.6, 2.6],
          [cx + s * 24, 78, cz + pz, 1.0, 1.2, 1.0],
        ],
        emberTrim
      );
    }
  }

  for (const s of [-1, 1]) {
    drape(
      g,
      12,
      26,
      (u, v) => {
        const t = v / 26;
        const ang = (u / 12) * 1.65 + 0.85;
        const rx = 12.5 + t * 4.5;
        const rz = 8.5 + t * 3.0;
        return [
          cx + s * rx * Math.sin(ang),
          35 - t * 27,
          cz + rz * Math.cos(ang) + Math.sin(u * 0.8 + t * 2.5),
        ];
      },
      (x, y, z) => (y <= 11 ? magmaVein(x, y, z) : fireproofCoat(x, y, z))
    );
  }

  return finish(id, g, ctx);
}

// 20. c8_end_gear_quicksand_goldmantis（金镰双战刃，vs=0.009m，双镰一体插架六连通）
export function buildGearQuicksandGoldmantis(id, ctx = {}) {
  const vs = 0.009;
  const g = grid(54, 102, 48, vs);
  const cx = 27;
  const cz = 20;
  const sandstone = paint('ashlar', 0x451a03);
  const desertTimber = paint('timber', 0x78350f);
  const bronzeHilt = paint('metal', 0xb45309);
  const scytheGold = paint('metal', 0xfacc15);
  const boneTooth = paint('endgrain', 0xfef9c3);
  const cyanGem = paint('glaze', 0x38bdf8);

  stampForgePedestal(g, cx, cz, 18, 12, sandstone, desertTimber, scytheGold, cyanGem);
  g.box(cx - 14, 7, cz - 3, cx + 14, 12, cz + 3, desertTimber);

  for (const s of [-1, 1]) {
    const bx = cx + s * 10;
    sweepLimb(g, [[bx, 11, cz - 2, 2.2, 2.0, 2.2], [bx, 30, cz - 1, 2.4, 2.2, 2.4]], bronzeHilt);
    g.ellipsoid(bx, 32, cz, 4.4, 2.8, 4.4, scytheGold);
    g.set(bx + s * 4, 32, cz, cyanGem);

    sweepLimb(
      g,
      [
        [bx, 33, cz - 1, 2.6, 2.4, 2.6],
        [bx, 68, cz + 6, 2.4, 2.4, 2.4],
        [bx, 92, cz + 19, 1.4, 1.4, 1.6],
        [bx, 82, cz + 24, 0.9, 1.0, 1.0],
      ],
      scytheGold
    );
    stampMembraneTri(g, [bx, 36, cz], [bx, 68, cz + 8], [bx, 91, cz + 19], scytheGold, boneTooth, 0.95);
    for (const [sy, sz] of [[46, 5], [56, 8], [66, 12], [76, 16]]) {
      sweepLimb(
        g,
        [
          [bx, sy + 2, cz + sz - 1, 1.2, 1.2, 1.2],
          [bx, sy - 3, cz + sz + 4, 0.7, 0.8, 0.8],
        ],
        boneTooth
      );
    }
  }

  return finish(id, g, ctx);
}

// 21. c8_end_gear_rimefeather_nightstrigid（霜羽潜行氅，garment，vs=0.0095m，支持双通道动态染色）
export function buildGearRimefeatherNightstrigid(id, ctx = {}) {
  const vs = 0.0095;
  const g = grid(68, 102, 42, vs);
  const cx = 34;
  const cz = 21;
  const primaryHex = resolveDyeHex(ctx.primaryDyeHex ?? ctx.primaryDye, 0xcbd5e1);
  const secondaryHex = resolveDyeHex(ctx.secondaryDyeHex ?? ctx.secondaryDye, 0x1e293b);

  const rimeCloak = paint('feather', primaryHex);
  const nightCollar = paint('feather', secondaryHex);
  const frostEdge = paint('glaze', 0x7dd3fc);
  const snowDown = paint('feather', 0xf8fafc);
  const standStone = paint('ashlar', 0x0f172a);
  const standWood = paint('timber', 0x334155);

  stampForgePedestal(g, cx, cz, 15, 10, standStone, standWood, snowDown, frostEdge);
  revolveProfile(g, cx, cz + 2, [[7, 3.8], [40, 2.2], [78, 2.6], [84, 4.4]], standWood);

  g.ellipsoid(cx, 84, cz + 2, 16.0, 6.4, 8.4, nightCollar);
  g.clearBox(cx - 7, 81, cz - 1, cx + 7, 91, cz + 8);
  g.box(cx - 3, 76, cz, cx + 3, 86, cz + 4, standWood);

  for (const s of [-1, 1]) {
    sweepLimb(
      g,
      [
        [cx + s * 12, 84, cz + 2, 3.6, 3.2, 3.6],
        [cx + s * 22, 93, cz - 4, 1.3, 1.5, 1.3],
      ],
      frostEdge
    );
  }

  drape(
    g,
    36,
    76,
    (u, v) => {
      const a = (u / 36 - 0.5) * 2.45;
      const t = v / 76;
      const scallop = Math.abs(Math.sin(u * 0.85)) * 3.5 * t;
      const rad = 14.0 + t * 12.0;
      return [
        cx + Math.sin(a) * rad,
        83 - t * 75 + scallop,
        cz + 2 - Math.cos(a) * (6.5 + t * 6.0) + Math.sin(u * 1.1) * 1.2,
      ];
    },
    (x, y, z) => (y <= 13 ? frostEdge(x, y, z) : (x + y) % 11 === 0 ? snowDown(x, y, z) : rimeCloak(x, y, z))
  );

  return finish(id, g, ctx);
}

// 22. c8_end_gear_starfall_prismdrake（星晶重战盔，garment，vs=0.0095m，支持双通道动态染色）
export function buildGearStarfallPrismdrake(id, ctx = {}) {
  const vs = 0.0095;
  const g = grid(56, 86, 56, vs);
  const cx = 28;
  const cz = 28;
  const primaryHex = resolveDyeHex(ctx.primaryDyeHex ?? ctx.primaryDye, 0x312e81);
  const secondaryHex = resolveDyeHex(ctx.secondaryDyeHex ?? ctx.secondaryDye, 0x38bdf8);

  const helmIndigo = paint('metal', primaryHex);
  const ribbonCyan = paint('silk', secondaryHex);
  const prismCore = paint('glaze', 0xf0abfc);
  const astralDark = paint('metal', 0x1e1b4b);
  const starSilver = paint('metal', 0xc7d2fe);
  const standWood = paint('timber', 0x1e293b);

  stampForgePedestal(g, cx, cz, 13, 13, astralDark, standWood, starSilver, prismCore);
  revolveProfile(g, cx, cz, [[7, 4.8], [16, 3.4], [27, 6.2], [32, 7.6]], standWood);

  g.ellipsoid(cx, 44, cz + 1, 14.5, 15.5, 15.2, (x, y, z) => (y >= 52 ? helmIndigo(x, y, z) : astralDark(x, y, z)));
  g.clearBox(cx - 8, 33, cz - 6, cx + 8, 51, cz + 8);
  g.clearBox(cx - 7, 41, cz + 8, cx + 7, 45, cz + 18);
  g.clearBox(cx - 2, 33, cz + 8, cx + 2, 41, cz + 18);
  g.box(cx - 4, 24, cz - 8, cx + 4, 36, cz + 4, standWood);

  for (const s of [-1, 1]) {
    sweepLimb(
      g,
      [
        [cx + s * 11, 38, cz + 8, 3.2, 3.2, 3.2],
        [cx + s * 8, 28, cz + 6, 2.8, 2.8, 2.8],
      ],
      helmIndigo
    );
    sweepLimb(
      g,
      [
        [cx + s * 11, 52, cz + 2, 2.6, 2.6, 2.6],
        [cx + s * 20, 69, cz - 8, 1.1, 1.3, 1.1],
      ],
      starSilver
    );
  }

  g.ellipsoid(cx, 51, cz + 13, 3.8, 4.4, 2.8, prismCore);
  sweepLimb(
    g,
    [
      [cx, 56, cz + 5, 3.2, 3.2, 3.2],
      [cx, 72, cz - 5, 2.0, 2.2, 2.0],
      [cx, 81, cz - 13, 1.0, 1.2, 1.0],
    ],
    ribbonCyan
  );

  for (const s of [-1, 1]) {
    drape(
      g,
      7,
      30,
      (u, v) => {
        const t = v / 30;
        return [
          cx + s * (2.5 + u * 0.95 + t * 2.5),
          41 - t * 33,
          cz - 9 - t * 9 + Math.sin(t * 4 + u * 0.5) * 1.3,
        ];
      },
      (x, y, z) => (y <= 11 ? prismCore(x, y, z) : ribbonCyan(x, y, z))
    );
  }

  return finish(id, g, ctx);
}

// 23. c8_end_gear_blackmire_polyboa（沼蟒重弩炮，vs=0.0095m，斜架攻城三联弩座满足 Y >= 48）
export function buildGearBlackmirePolyboa(id, ctx = {}) {
  const vs = 0.0095;
  const g = grid(72, 86, 76, vs);
  const cx = 36;
  const cz = 38;
  const mireIron = paint('metal', 0x18181b);
  const darkStock = paint('timber', 0x27272a);
  const boaHide = paint('scale', 0x14532d);
  const emeraldRail = paint('glaze', 0x22c55e);
  const miasmaDrum = paint('glaze', 0xa855f7);
  const tendonCord = paint('silk', 0xd1fae5);

  stampForgePedestal(g, cx, cz, 16, 16, mireIron, darkStock, boaHide, miasmaDrum);
  revolveProfile(g, cx, cz - 2, [[7, 4.8], [22, 3.2], [36, 4.2]], mireIron);

  sweepLimb(
    g,
    [
      [cx, 20, cz - 24, 3.8, 4.2, 3.8],
      [cx, 38, cz - 4, 4.4, 4.2, 4.4],
      [cx, 62, cz + 24, 4.0, 3.8, 4.0],
    ],
    darkStock
  );
  sweepLimb(g, [[cx, 20, cz - 22, 2.8, 2.8, 2.8], [cx, 7, cz - 12, 2.6, 2.4, 2.6]], mireIron);

  for (const s of [-1, 1]) {
    sweepLimb(
      g,
      [
        [cx + s * 4, 52, cz + 14, 2.2, 2.2, 2.2],
        [cx + s * 11, 7, cz + 12, 2.0, 2.0, 2.0],
      ],
      boaHide
    );
    sweepLimb(
      g,
      [
        [cx + s * 4, 55, cz + 16, 3.4, 3.0, 3.4],
        [cx + s * 20, 56, cz + 10, 2.6, 2.4, 2.6],
        [cx + s * 31, 58, cz - 1, 1.5, 1.6, 1.5],
      ],
      boaHide
    );
    strand(g, [[cx + s * 30, 58, cz - 1], [cx + s * 3, 43, cz - 1]], tendonCord, 0.9);
  }

  for (const dx of [-4, 0, 4]) {
    sweepLimb(
      g,
      [
        [cx + dx, 43, cz, 1.3, 1.3, 1.3],
        [cx + dx, 68, cz + 29, 1.1, 1.1, 1.3],
      ],
      emeraldRail
    );
  }
  g.ellipsoid(cx, 52, cz + 6, 5.6, 4.2, 5.2, miasmaDrum);

  return finish(id, g, ctx);
}

// 24. c8_end_gear_galewing_dunefish（飓翼轻护腿，garment，vs=0.009m，支持双通道动态染色且适配最长边 <= 0.85m）
export function buildGearGalewingDunefish(id, ctx = {}) {
  const vs = 0.009;
  const g = grid(56, 78, 38, vs);
  const cx = 28;
  const cz = 19;
  const primaryHex = resolveDyeHex(ctx.primaryDyeHex ?? ctx.primaryDye, 0xd97706);
  const secondaryHex = resolveDyeHex(ctx.secondaryDyeHex ?? ctx.secondaryDye, 0x2dd4bf);

  const duneLeather = paint('fur', primaryHex);
  const aeroFin = paint('glaze', secondaryHex);
  const darkBoot = paint('timber', 0x451a03);
  const desertStone = paint('ashlar', 0x292524);
  const buckleGold = paint('metal', 0xfacc15);

  stampForgePedestal(g, cx, cz, 16, 10, desertStone, darkBoot, buckleGold, aeroFin);

  for (const s of [-1, 1]) {
    const lx = cx + s * 8;
    g.box(lx - 4, 7, cz - 3, lx + 4, 11, cz + 6, darkBoot);
    sweepLimb(
      g,
      [
        [lx, 11, cz + 1, 4.4, 3.6, 4.6],
        [lx, 32, cz, 4.2, 3.8, 4.2],
        [lx + s * 1, 54, cz, 4.8, 4.2, 4.6],
      ],
      duneLeather
    );
    g.ellipsoid(lx, 33, cz + 4, 3.2, 3.6, 2.2, buckleGold);
    stampMembraneTri(
      g,
      [lx + s * 4, 38, cz],
      [lx + s * 16, 49, cz - 7],
      [lx + s * 12, 18, cz - 4],
      aeroFin,
      buckleGold,
      0.95
    );
  }

  g.ellipsoid(cx, 61, cz, 14.2, 6.2, 7.6, darkBoot);
  g.clearBox(cx - 9, 63, cz - 4, cx + 9, 70, cz + 4);
  g.ellipsoid(cx, 61, cz + 7, 3.8, 3.4, 2.2, buckleGold);

  for (const s of [-1, 1]) {
    drape(
      g,
      8,
      24,
      (u, v) => {
        const t = v / 24;
        return [
          cx + s * (5 + u * 1.15 + t * 2.0),
          58 - t * 28,
          cz - 6 - t * 4 + Math.sin(u * 0.8 + t * 3),
        ];
      },
      (x, y, z) => (y <= 33 ? aeroFin(x, y, z) : duneLeather(x, y, z))
    );
  }

  return finish(id, g, ctx);
}

// ============================================================================
// Part 2 实测 LOD0 跨度注册表与描述符升级入口（24 项终局巨兽与神兵护甲）
// ============================================================================

export const PART2_ENDGAME_CONFIGS = Object.freeze({
  // 8 头可动骨骼亚种与终局古巨兽
  c8_end_jadeplate_pangolord: Object.freeze({ build: buildJadeplatePangolord, vs: 0.024, span: [37, 36, 114] }),
  c8_end_thunderhoof_violetstag: Object.freeze({ build: buildThunderhoofVioletstag, vs: 0.024, span: [49, 78, 79] }),
  c8_end_obsidian_magmaape: Object.freeze({ build: buildObsidianMagmaape, vs: 0.024, span: [61, 60, 43] }),
  c8_end_quicksand_goldmantis: Object.freeze({ build: buildQuicksandGoldmantis, vs: 0.024, span: [53, 56, 81] }),
  c8_end_rimefeather_nightstrigid: Object.freeze({ build: buildRimefeatherNightstrigid, vs: 0.024, span: [121, 64, 63] }),
  c8_end_starfall_prismdrake: Object.freeze({ build: buildStarfallPrismdrake, vs: 0.028, span: [153, 60, 122] }),
  c8_end_blackmire_polyboa: Object.freeze({ build: buildBlackmirePolyboa, vs: 0.026, span: [50, 52, 83] }),
  c8_end_galewing_dunefish: Object.freeze({ build: buildGalewingDunefish, vs: 0.01, span: [75, 27, 74] }),

  // 16 件终局魔物素材锻造武器与双通道软布护甲
  c8_end_gear_storm_azurewyvern: Object.freeze({ build: buildGearStormAzurewyvern, vs: 0.009, span: [39, 129, 20] }),
  c8_end_gear_rediron_moltencrab: Object.freeze({ build: buildGearRedironMoltencrab, vs: 0.0095, span: [53, 89, 24] }),
  c8_end_gear_frostbone_archmammoth: Object.freeze({ build: buildGearFrostboneArchmammoth, vs: 0.0095, span: [53, 114, 32] }),
  c8_end_gear_venomfog_plumeserpent: Object.freeze({ build: buildGearVenomfogPlumeserpent, vs: 0.009, span: [35, 97, 30] }),
  c8_end_gear_prismhorn_monocular: Object.freeze({ build: buildGearPrismhornMonocular, vs: 0.009, span: [29, 131, 24] }),
  c8_end_gear_embermane_flamelion: Object.freeze({ build: buildGearEmbermaneFlamelion, vs: 0.0095, span: [53, 81, 24] }),
  c8_end_gear_silvercrest_galehawk: Object.freeze({ build: buildGearSilvercrestGalehawk, vs: 0.009, span: [23, 120, 36] }),
  c8_end_gear_abyssjaw_lanternwhale: Object.freeze({ build: buildGearAbyssjawLanternwhale, vs: 0.0095, span: [47, 90, 25] }),
  c8_end_gear_jadeplate_pangolord: Object.freeze({ build: buildGearJadeplatePangolord, vs: 0.009, span: [27, 133, 28] }),
  c8_end_gear_thunderhoof_violetstag: Object.freeze({ build: buildGearThunderhoofVioletstag, vs: 0.009, span: [23, 133, 32] }),
  c8_end_gear_obsidian_magmaape: Object.freeze({ build: buildGearObsidianMagmaape, vs: 0.0095, span: [51, 80, 24] }),
  c8_end_gear_quicksand_goldmantis: Object.freeze({ build: buildGearQuicksandGoldmantis, vs: 0.009, span: [37, 94, 38] }),
  c8_end_gear_rimefeather_nightstrigid: Object.freeze({ build: buildGearRimefeatherNightstrigid, vs: 0.0095, span: [49, 95, 24] }),
  c8_end_gear_starfall_prismdrake: Object.freeze({ build: buildGearStarfallPrismdrake, vs: 0.0095, span: [43, 83, 36] }),
  c8_end_gear_blackmire_polyboa: Object.freeze({ build: buildGearBlackmirePolyboa, vs: 0.0095, span: [65, 70, 58] }),
  c8_end_gear_galewing_dunefish: Object.freeze({ build: buildGearGalewingDunefish, vs: 0.009, span: [49, 66, 23] }),
});

export function upgradePart2EndgameEntry(entry) {
  const cfg = PART2_ENDGAME_CONFIGS[entry.id];
  if (!cfg) return entry;
  const upgraded = upgrade(entry, cfg.build, cfg.vs, cfg.span);
  const b = upgraded.bounds;

  if (upgraded.creatureMeta) {
    const scaledSockets = Object.freeze(
      upgraded.creatureMeta.sockets.map((sock) => {
        if (sock.socketId === 'head') {
          return Object.freeze({
            ...sock,
            position: Object.freeze({ x: 0, y: round4(b.max.y * 0.78), z: round4(b.max.z * 0.66) }),
          });
        }
        if (sock.socketId === 'chest') {
          return Object.freeze({
            ...sock,
            position: Object.freeze({ x: 0, y: round4(b.max.y * 0.52), z: 0 }),
          });
        }
        return sock;
      })
    );
    return Object.freeze({
      ...upgraded,
      creatureMeta: Object.freeze({
        ...upgraded.creatureMeta,
        sockets: scaledSockets,
      }),
    });
  }

  if (upgraded.attachmentProfile && Array.isArray(upgraded.gripSockets)) {
    const primaryGrip = Object.freeze({
      ...upgraded.attachmentProfile.primaryGrip,
      position: Object.freeze({ x: 0, y: round4(b.max.y * 0.24), z: 0 }),
    });
    const secondaryGrip = Object.freeze({
      ...upgraded.attachmentProfile.secondaryGrip,
      position: Object.freeze({ x: 0, y: round4(b.max.y * 0.36), z: 0 }),
    });
    const stowGrip = Object.freeze({
      ...upgraded.attachmentProfile.stowGrip,
      position: Object.freeze({ x: 0, y: round4(b.max.y * 0.5), z: -0.06 }),
    });
    return Object.freeze({
      ...upgraded,
      attachmentProfile: Object.freeze({
        ...upgraded.attachmentProfile,
        primaryGrip,
        secondaryGrip,
        stowGrip,
      }),
      gripSockets: Object.freeze([primaryGrip, secondaryGrip, stowGrip]),
    });
  }

  return upgraded;
}
export { MASTER };
