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
function sealPart2EndgameBone(g, ax, ay, az) {
  const x0 = Math.max(0, Math.min(g.dimX - 2, Math.round(ax)));
  const y0 = Math.max(0, Math.min(g.dimY - 2, Math.round(ay)));
  const z0 = Math.max(0, Math.min(g.dimZ - 2, Math.round(az)));
  let fallback = 0;
  for (let r = 0; r <= 4 && !fallback; r += 1) {
    for (let dy = -r; dy <= r && !fallback; dy += 1) {
      for (let dz = -r; dz <= r && !fallback; dz += 1) {
        for (let dx = -r; dx <= r && !fallback; dx += 1) {
          const v = g.get(x0 + dx, y0 + dy, z0 + dz);
          if (v) fallback = v & 0xffffff;
        }
      }
    }
  }
  if (fallback) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = 0; dz <= 1; dz += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          if (!g.get(x0 + dx, y0 + dy, z0 + dz)) {
            g.set(x0 + dx, y0 + dy, z0 + dz, fallback, 1);
          }
        }
      }
    }
  }
  g.pruneFloatingVoxels({ policy: 'largest_component' });
}

function buildFourFoldPart2Wing(wBone, s, side, cfg) {
  const foldNames = ['shoulder', 'inner', 'wrist', 'tip'];
  const {
    parentRoot = 'torso',
    cuts,
    ridge,
    lead,
    chordAt,
    camber = 3,
    minY,
    maxY,
    minZ,
    maxZ,
    sparMat,
    cuffMat,
    clawMat = null,
    shadeFn,
  } = cfg;

  for (let i = 0; i < 4; i += 1) {
    const uStart = cuts[i];
    const uEnd = cuts[i + 1];
    const boneName = 'wing_' + side + '_' + foldNames[i];
    const parentName = i === 0 ? parentRoot : 'wing_' + side + '_' + foldNames[i - 1];
    const pivot = [s * uStart, ridge(uStart), lead(uStart)];
    const xLo = s < 0 ? -uEnd - 3 : uStart - 3;
    const xHi = s < 0 ? -uStart + 3 : uEnd + 3;

    wBone(boneName, parentName, pivot, [xLo, xHi, minY, maxY, minZ, maxZ], (wg) => {
      wg.ellipsoid(pivot[0], pivot[1], pivot[2] - 1, 2.6, 2.3, 2.6, cuffMat || sparMat);
      for (let u = uStart - 1; u <= uEnd; u += 1) {
        const along = (u - uStart) / Math.max(1, uEnd - uStart);
        const top = ridge(u);
        const front = lead(u);
        const chord = chordAt(u, i, along);
        let prevY = top;
        for (let dz = 0; dz <= chord; dz += 1) {
          const frac = dz / Math.max(1, chord);
          const drop = Math.round(camber * (frac * 0.65 + 0.35 * Math.sin(Math.PI * frac)));
          const curY = top - drop;
          const yLo = Math.min(prevY, curY) - 1;
          const yHi = dz <= 1 ? Math.max(prevY, curY) + 1 : Math.max(prevY, curY);
          for (let yy = yLo; yy <= yHi; yy += 1) {
            const col = shadeFn(s * u, yy, front - dz, i, dz, chord, u);
            if (col != null) wg.set(s * u, yy, front - dz, col);
          }
          prevY = curY;
        }
      }
      wg.limb(
        [
          [s * uStart, ridge(uStart), lead(uStart), i === 0 ? 2.4 : 1.9, i === 0 ? 2.2 : 1.7, i === 0 ? 2.4 : 1.9],
          [s * uEnd, ridge(uEnd), lead(uEnd), i === 3 ? 1.1 : 1.6, i === 3 ? 1.1 : 1.5, i === 3 ? 1.1 : 1.6],
        ],
        sparMat
      );
      if (clawMat && i === 2) {
        wg.limb(
          [
            [s * uStart, ridge(uStart) + 1, lead(uStart), 1.8, 1.8, 1.8],
            [s * (uStart + 4), ridge(uStart) + 6, lead(uStart) + 5, 0.9, 0.9, 0.9],
          ],
          clawMat
        );
      }
    });
  }
}

const W06_PART2_ENDGAME_MOTION = Object.freeze({
  c8_end_rimefeather_nightstrigid: {
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 1.96,
      sway: 0.048,
      lateral: 0.014,
      counter: 0.05,
      wingLag: 0.58,
      wingAsymmetry: 0.06,
      glideRatio: 0.65,
      tailLag: 0.52,
      crestLag: 0.24,
      curiosity: 0.36,
      breathHz: 0.56,
      breath: 0.005,
      idle: 'guard',
      windup: 0.28,
      strike: 0.14,
      recovery: 0.34,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'bank', 'dive', 'land', 'backstep',
      'attack_bite', 'attack_pounce', 'attack_wing_gust',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c8_end_starfall_prismdrake: {
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 1.18,
      sway: 0.056,
      lateral: 0.018,
      counter: 0.068,
      wingLag: 0.66,
      wingAsymmetry: 0.07,
      glideRatio: 0.5,
      tailLag: 0.74,
      crestLag: 0.28,
      curiosity: 0.16,
      breathHz: 0.42,
      breath: 0.008,
      idle: 'guard',
      windup: 0.58,
      strike: 0.22,
      recovery: 0.64,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'backstep', 'takeoff', 'fly_flap', 'fly_glide', 'bank', 'dive', 'land', 'roar',
      'attack_bite', 'attack_claw_l', 'attack_claw_r', 'attack_tail_sweep',
      'attack_charge', 'attack_pounce', 'attack_wing_gust', 'attack_breath', 'attack_stomp',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c8_end_blackmire_polyboa: {
    motionProfile: Object.freeze({
      archetype: 'serpentine',
      strideHz: 0.92,
      sway: 0.22,
      lateral: 0.022,
      counter: 0.052,
      wingLag: 0.54,
      wingAsymmetry: 0.04,
      glideRatio: 0.2,
      tailLag: 0.64,
      crestLag: 0.28,
      curiosity: 0.24,
      breathHz: 0.48,
      breath: 0.007,
      idle: 'coil',
      windup: 0.42,
      strike: 0.16,
      recovery: 0.46,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'swim', 'dive', 'surface', 'bank', 'backstep', 'roar',
      'attack_bite', 'attack_breath', 'attack_tail_sweep', 'attack_charge', 'attack_pounce',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c8_end_galewing_dunefish: {
    motionProfile: Object.freeze({
      archetype: 'avian_winged',
      strideHz: 2.05,
      sway: 0.052,
      lateral: 0.018,
      counter: 0.044,
      wingLag: 0.6,
      wingAsymmetry: 0.05,
      glideRatio: 0.72,
      tailLag: 0.64,
      crestLag: 0.2,
      curiosity: 0.28,
      breathHz: 0.68,
      breath: 0.004,
      idle: 'prowl',
      windup: 0.26,
      strike: 0.13,
      recovery: 0.32,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'takeoff', 'fly_flap', 'fly_glide', 'bank', 'dive', 'land', 'swim', 'backstep',
      'attack_tail_sweep', 'attack_wing_gust', 'attack_charge',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
});


const W13_PART2_ENDGAME_MOTION = Object.freeze({
  c8_end_jadeplate_pangolord: {
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.24,
      sway: 0.048,
      lateral: 0.018,
      counter: 0.044,
      wingLag: 0,
      wingAsymmetry: 0,
      glideRatio: 0,
      tailLag: 0.74,
      crestLag: 0.16,
      curiosity: 0.18,
      breathHz: 0.42,
      breath: 0.005,
      idle: 'guard',
      windup: 0.48,
      strike: 0.22,
      recovery: 0.54,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'backstep', 'roar',
      'attack_charge', 'attack_tail_sweep', 'attack_claw_l', 'attack_claw_r', 'attack_stomp',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c8_end_thunderhoof_violetstag: {
    motionProfile: Object.freeze({
      archetype: 'quadruped',
      strideHz: 1.94,
      sway: 0.042,
      lateral: 0.014,
      counter: 0.062,
      wingLag: 0,
      wingAsymmetry: 0,
      glideRatio: 0,
      tailLag: 0.46,
      crestLag: 0.24,
      curiosity: 0.34,
      breathHz: 0.56,
      breath: 0.005,
      idle: 'graze',
      windup: 0.34,
      strike: 0.15,
      recovery: 0.42,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'graze', 'prowl', 'backstep', 'roar',
      'attack_charge', 'attack_stomp', 'attack_tail_sweep', 'attack_breath',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c8_end_obsidian_magmaape: {
    motionProfile: Object.freeze({
      archetype: 'biped',
      strideHz: 1.54,
      sway: 0.064,
      lateral: 0.022,
      counter: 0.078,
      wingLag: 0,
      wingAsymmetry: 0,
      glideRatio: 0,
      tailLag: 0,
      crestLag: 0.18,
      curiosity: 0.24,
      breathHz: 0.48,
      breath: 0.007,
      idle: 'guard',
      windup: 0.42,
      strike: 0.18,
      recovery: 0.48,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'backstep', 'roar',
      'attack_claw_l', 'attack_claw_r', 'attack_pounce', 'attack_bite', 'attack_stomp', 'attack_charge',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
  c8_end_quicksand_goldmantis: {
    motionProfile: Object.freeze({
      archetype: 'crustacean_arachnid',
      strideHz: 1.88,
      sway: 0.052,
      lateral: 0.02,
      counter: 0.058,
      wingLag: 0.48,
      wingAsymmetry: 0.05,
      glideRatio: 0.26,
      tailLag: 0.44,
      crestLag: 0.26,
      curiosity: 0.36,
      breathHz: 0.62,
      breath: 0.005,
      idle: 'guard',
      windup: 0.32,
      strike: 0.14,
      recovery: 0.38,
    }),
    availableActions: Object.freeze([
      'idle', 'walk', 'run', 'attack', 'special',
      'prowl', 'backstep', 'roar',
      'attack_claw_l', 'attack_claw_r', 'attack_pounce', 'attack_bite', 'attack_wing_gust', 'attack_charge',
      'hit_flinch', 'stagger', 'sleep', 'death',
    ]),
  },
});

function createWorldRig(id, vs, archetype, ctx, extraSolve = null, rigOptions = {}) {
  const { sealJoints = false, ...restOpts } = rigOptions;
  const { bone, complete } = rig(id, vs, archetype, ctx, {
    ...restOpts,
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
      if (sealJoints) {
        sealPart2EndgameBone(g, anchor[0], anchor[1], anchor[2]);
      }
    });
  }

  return { wBone, complete };
}

// 1. c8_end_jadeplate_pangolord（翠甲穿山兽，quadruped，vs=0.024m，19 骨骼节点）
export function buildJadeplatePangolord(id, ctx = {}) {
  const spec = W13_PART2_ENDGAME_MOTION.c8_end_jadeplate_pangolord;
  const { wBone, complete } = createWorldRig(id, 0.024, 'quadruped', ctx, null, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const pharynxDark = paint('ashlar', 0x0b1f1a);
  const oralTongue = paint('fur', 0xb5485d);
  const upperPalate = paint('fur', 0x3b1a24);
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
    // Closed pharyngeal back-wall, ribbed upper palate & upper jaw ridge teeth
    wg.box(-4, 11, 28, 4, 15, 31, pharynxDark);
    wg.box(-3, 13, 32, 3, 14, 40, upperPalate);
    for (const s of [-1, 1]) {
      for (const z of [34, 37, 40]) {
        wg.box(s * 2, 12, z, s * 2, 13, z, rockClaw);
      }
    }
  });

  wBone('jaw', 'head', [0, 12, 29], [-6, 6, 8, 15, 28, 43], (wg) => {
    wg.limb([[0, 12, 29, 4.2, 2.2, 2.5], [0, 10, 39, 1.8, 1.4, 2.2]], bellyHide);
    wg.box(-3, 10, 29, 3, 13, 31, pharynxDark);
    wg.line([[0, 11.5, 32], [0, 11, 38], [0, 10.5, 42]], oralTongue, 1.0);
    for (const s of [-1, 1]) {
      for (const z of [34, 37]) {
        wg.box(s * 2, 11, z, s * 2, 12, z, rockClaw);
      }
    }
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
  const spec = W13_PART2_ENDGAME_MOTION.c8_end_thunderhoof_violetstag;
  const { wBone, complete } = createWorldRig(id, 0.024, 'quadruped', ctx, null, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const pharynxDark = paint('ashlar', 0x1a0b24);
  const oralTongue = paint('fur', 0xb85272);
  const upperPalate = paint('fur', 0x4f1e3a);
  const ivoryTooth = paint('endgrain', 0xf8f3e6);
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
    // Closed pharyngeal back-wall, upper palate & upper teeth
    wg.box(-3, 44, 22, 3, 47, 25, pharynxDark);
    wg.box(-2, 45, 26, 2, 46, 33, upperPalate);
    for (const s of [-1, 1]) {
      for (const z of [27, 30, 32]) {
        wg.box(s * 2, 45, z, s * 2, 45, z, ivoryTooth);
      }
    }
  });

  wBone('jaw', 'head', [0, 44, 23], [-5, 5, 41, 47, 22, 34], (wg) => {
    wg.limb([[0, 44, 23, 3.0, 1.8, 2.4], [0, 43, 32, 1.6, 1.3, 2.0]], lavenderMane);
    wg.box(-2, 43, 23, 2, 45, 25, pharynxDark);
    wg.ellipsoid(0, 44, 28, 1.6, 0.9, 3.4, oralTongue);
    for (const s of [-1, 1]) {
      for (const z of [27, 30, 32]) {
        wg.box(s * 2, 44, z, s * 2, 44, z, ivoryTooth);
      }
    }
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
  const spec = W13_PART2_ENDGAME_MOTION.c8_end_obsidian_magmaape;
  const { wBone, complete } = createWorldRig(id, 0.024, 'biped', ctx, null, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const pharynxDark = paint('ashlar', 0x160909);
  const oralTongue = paint('fur', 0xb33636);
  const upperPalate = paint('fur', 0x5c1a1a);
  const apeFang = paint('endgrain', 0xf6eedb);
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
    // Closed pharyngeal back-wall, ribbed upper palate & upper fangs
    wg.box(-4, 45, 13, 4, 49, 16, pharynxDark);
    wg.box(-4, 46, 17, 4, 47, 21, upperPalate);
    for (const s of [-1, 1]) {
      wg.box(s * 3, 45, 20, s * 3, 46, 21, apeFang);
      wg.box(s * 1, 45, 21, s * 2, 46, 21, apeFang);
    }
  });

  wBone('jaw', 'head', [0, 45, 13], [-7, 7, 40, 48, 11, 24], (wg) => {
    wg.ellipsoid(0, 44, 17, 5.0, 2.8, 5.2, obsidianGlass);
    wg.box(-4, 43, 13, 4, 45, 16, pharynxDark);
    wg.ellipsoid(0, 44.5, 18, 2.6, 1.1, 3.0, oralTongue);
    for (const x of [-2, -1, 1, 2]) {
      wg.box(x, 45, 20, x, 45, 21, apeFang);
    }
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
  const spec = W13_PART2_ENDGAME_MOTION.c8_end_quicksand_goldmantis;
  const { wBone, complete } = createWorldRig(id, 0.024, 'arachnid', ctx, null, {
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const pharynxDark = paint('ashlar', 0x211108);
  const oralLabium = paint('fur', 0x9a4822);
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
    // Closed pharyngeal back-wall, upper labrum palate & mandible serrations
    wg.box(-3, 43, 14, 3, 46, 16, pharynxDark);
    wg.box(-2, 44, 17, 2, 45, 19, darkChitin);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 5, 47, 17, 2.4, 2.8, 2.2, cyanEye);
      wg.line([[s * 2, 49, 17], [s * 4, 52, 19], [s * 6, 55, 21]], darkChitin, 0.9);
      wg.box(s * 2, 43, 18, s * 2, 44, 19, ivoryEdge);
    }
  });

  wBone('jaw', 'head', [0, 43, 17], [-5, 5, 38, 45, 15, 23], (wg) => {
    wg.ellipsoid(0, 43, 17, 3.4, 1.8, 2.2, darkChitin);
    wg.box(-3, 41, 15, 3, 43, 17, pharynxDark);
    wg.ellipsoid(0, 42.5, 18, 1.6, 0.9, 1.8, oralLabium);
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

// 5. c8_end_rimefeather_nightstrigid (凝霜夜枭兽, avian, vs=0.024m, 4-fold wings, footGap=0, oral cavity, D)
export function buildRimefeatherNightstrigid(id, ctx = {}) {
  const spec = W06_PART2_ENDGAME_MOTION.c8_end_rimefeather_nightstrigid;
  const { wBone, complete } = createWorldRig(id, 0.024, 'avian', ctx, null, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const nightSlate = paint('feather', 0x1e293b);
  const deepMidnight = paint('feather', 0x0f172a);
  const hoarfrostWhite = paint('feather', 0xf1f5f9);
  const silverPlume = paint('feather', 0xcbd5e1);
  const rimeCyan = paint('glaze', 0x38bdf8);
  const iceCrystal = paint('glaze', 0xbae6fd);
  const palateCol = 0xd66876;
  const throatWallCol = 0x782834;
  const tongueCol = 0xf08a96;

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

  // Nocturnal owl facial disc with hooked raptor maxilla, recessed coral palate & closed pharyngeal back-wall
  wBone('head', 'neck_0', [0, 45, 12], [-11, 11, 41, 56, 5, 27], (wg) => {
    wg.ellipsoid(0, 48, 13, 8.8, 6.8, 7.2, deepMidnight);
    wg.ellipsoid(0, 48, 18, 8.2, 6.2, 2.6, hoarfrostWhite);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 4, 49, 20, 2.0, 2.0, 1.4, rimeCyan);
      wg.set(s * 4, 49, 21, deepMidnight);
    }
    wg.limb([[0, 47, 20, 2.2, 2.0, 2.0], [0, 45, 24, 1.4, 1.6, 1.5], [0, 43, 25, 0.9, 1.2, 1.1]], deepMidnight);
    wg.box(-1, 45, 20, 1, 46, 23, palateCol);
    wg.box(-2, 43, 17, 2, 47, 19, throatWallCol);
  });

  wBone('jaw', 'head', [0, 43, 18], [-4, 4, 40, 46, 15, 25], (wg) => {
    wg.ellipsoid(0, 43.5, 18, 2.1, 1.6, 1.8, throatWallCol);
    wg.limb([[0, 43, 18.5, 1.9, 1.3, 1.8], [0, 42, 23, 0.9, 1.0, 1.2]], silverPlume);
    wg.box(0, 43, 19, 0, 44, 22, tongueCol);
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

  const nightstrigidWingCfg = {
    cuts: [11, 25, 39, 52, 64],
    ridge: (u) => 36 + Math.round(7 * Math.sin(((u - 11) / 53) * Math.PI * 0.85)),
    lead: (u) => 5 - Math.round(10 * ((u - 11) / 53)),
    chordAt: (u) => Math.max(6, Math.round(20 * (1 - ((u - 11) / 53) * 0.45))),
    camber: 3,
    minY: 23,
    maxY: 47,
    minZ: -25,
    maxZ: 9,
    sparMat: nightSlate,
    cuffMat: nightSlate,
    shadeFn(wx, wy, wz, foldIdx, dz, chord) {
      if (dz <= 1) return foldIdx <= 1 ? nightSlate(wx, wy, wz) : silverPlume(wx, wy, wz);
      if (dz >= chord - 2) return iceCrystal(wx, wy, wz);
      if (foldIdx >= 2) return (Math.abs(wx) + dz) % 4 === 0 ? rimeCyan(wx, wy, wz) : hoarfrostWhite(wx, wy, wz);
      return (Math.abs(wx) + dz) % 5 === 0 ? hoarfrostWhite(wx, wy, wz) : silverPlume(wx, wy, wz);
    },
  };

  for (const [side, tag] of [[-1, 'L'], [1, 'R']]) {
    buildFourFoldPart2Wing(wBone, side, tag, nightstrigidWingCfg);
  }

  wBone('tail_0', 'pelvis', [0, 22, -16], [-14, 14, 14, 26, -37, -14], (wg) => {
    wg.ellipsoid(0, 22, -16, 4.0, 2.2, 2.6, nightSlate);
    wg.tri([0, 22, -15], [-12, 16, -35], [12, 16, -35], nightSlate, iceCrystal, 1.0);
  });

  for (const [side, tag] of [[-1, 'BL'], [1, 'BR']]) {
    wBone('leg_' + tag + '_upper', 'pelvis', [side * 7, 20, -6], [side < 0 ? -13 : 3, side < 0 ? -3 : 13, 9, 23, -12, 0], (wg) => {
      wg.ellipsoid(side * 7, 20, -6, 3.6, 3.8, 3.6, silverPlume);
      wg.limb([[side * 7, 20, -6, 3.5, 3.8, 3.5], [side * 8, 10, -4, 2.6, 2.8, 2.6]], silverPlume);
    });
    wBone('leg_' + tag + '_lower', 'leg_' + tag + '_upper', [side * 8, 10, -4], [side < 0 ? -14 : 3, side < 0 ? -3 : 14, 0, 13, -10, 7], (wg) => {
      const lx = side * 8;
      wg.ellipsoid(lx, 10, -4, 2.6, 2.6, 2.6, deepMidnight);
      wg.limb([[lx, 10, -4, 2.4, 2.4, 2.4], [lx, 2.2, -2, 2.4, 1.8, 2.6]], deepMidnight);
      wg.box(lx - 2, 0, -4, lx + 2, 1, 2, deepMidnight);
      for (const dx of [-2, 0, 2]) {
        wg.box(lx + dx, 0, 1, lx + dx, 1, 5, rimeCyan);
      }
      wg.box(lx, 0, -8, lx, 1, -4, rimeCyan);
    });
  }

  return complete();
}

// 6. c8_end_starfall_prismdrake (星陨晶脊龙, winged_drake, vs=0.032m, adult scale >=5.0m length & >=5.4m span, 4-fold wings, D)
export function buildStarfallPrismdrake(id, ctx = {}) {
  const spec = W06_PART2_ENDGAME_MOTION.c8_end_starfall_prismdrake;
  const { wBone, complete } = createWorldRig(id, 0.032, 'winged_drake', ctx, null, {
    lodStep: 3,
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const astralObsidian = paint('scale', 0x0f172a);
  const deepIndigo = paint('scale', 0x312e81);
  const starlightBlue = paint('glaze', 0x38bdf8);
  const prismMagenta = paint('glaze', 0xe879f9);
  const nebulaViolet = paint('scale', 0x6366f1);
  const paleCrystal = paint('glaze', 0xe0f2fe);
  const starGold = paint('glaze', 0xfef08a);
  const palateCol = 0xc8548c;
  const throatWallCol = 0x5c1a38;
  const tongueCol = 0xe06d9e;

  const drakeScale = (x, y, z) => (y < 29 ? nebulaViolet(x, y, z) : y > 43 ? deepIndigo(x, y, z) : astralObsidian(x, y, z));

  wBone('pelvis', 'root', [0, 32, -21], [-18, 18, 21, 50, -37, -5], (wg) => {
    wg.ellipsoid(0, 32, -21, 13.0, 10.2, 14.5, drakeScale);
    for (const z of [-29, -19]) {
      wg.limb([[0, 40, z, 2.5, 2.5, 2.5], [0, 49, z - 4, 1.0, 1.2, 1.0]], starlightBlue);
    }
  });

  wBone('torso', 'pelvis', [0, 36, -3], [-21, 21, 23, 59, -9, 27], (wg) => {
    wg.limb(
      [
        [0, 34, -7, 12.8, 10.2, 6.2],
        [0, 38, 8, 15.6, 12.2, 8.2],
        [0, 41, 23, 13.2, 11.0, 6.0],
      ],
      drakeScale
    );
    wg.ellipsoid(0, 36, 23, 6.2, 6.0, 4.6, (x, y, z) => (y > 36 ? prismMagenta(x, y, z) : starlightBlue(x, y, z)));
    for (const z of [-2, 6, 14, 21]) {
      wg.limb([[0, 47, z, 2.8, 2.6, 2.6], [0, 58, z - 4, 1.1, 1.3, 1.1]], z % 4 === 0 ? prismMagenta : starlightBlue);
      for (const s of [-1, 1]) {
        wg.limb([[s * 9, 44, z, 1.8, 1.8, 1.8], [s * 14, 50, z - 2, 0.9, 1.0, 0.9]], paleCrystal);
      }
    }
  });

  wBone('neck_0', 'torso', [0, 44, 24], [-12, 12, 38, 66, 20, 45], (wg) => {
    wg.ellipsoid(0, 44, 24, 9.0, 8.4, 5.2, deepIndigo);
    wg.limb([[0, 44, 24, 8.8, 8.4, 5.4], [0, 57, 41, 6.8, 6.6, 5.0]], deepIndigo);
    for (const [ny, nz] of [[52, 30], [59, 36]]) {
      wg.limb([[0, ny, nz, 1.8, 1.8, 1.8], [0, ny + 6, nz - 3, 0.9, 1.0, 0.9]], starlightBlue);
    }
  });

  // Elder-dragon skull with crystalline horns, draconic fangs, coral-magenta palate & closed pharyngeal throat wall
  wBone('head', 'neck_0', [0, 58, 41], [-14, 14, 52, 79, 34, 69], (wg) => {
    wg.limb(
      [
        [0, 59, 42, 7.2, 6.0, 5.4],
        [0, 59, 54, 5.2, 4.4, 5.4],
        [0, 58, 65, 3.2, 2.8, 3.4],
      ],
      astralObsidian
    );
    wg.box(-3, 56, 48, 3, 57, 62, palateCol);
    wg.box(-1, 56, 49, 1, 56, 59, starlightBlue);
    wg.box(-5, 53, 43, 5, 59, 47, throatWallCol);
    for (const s of [-1, 1]) {
      wg.box(s * 5, 60, 50, s * 5, 61, 53, starGold);
      wg.limb([[s * 4, 63, 44, 2.4, 2.4, 2.4], [s * 9, 76, 36, 1.0, 1.1, 1.0]], prismMagenta);
      for (const fz of [52, 57, 62]) {
        wg.line([[s * 3, 56, fz], [s * 3, 53, fz]], paleCrystal, 0.8);
      }
    }
    wg.limb([[0, 63, 47, 1.8, 1.8, 1.8], [0, 71, 41, 0.9, 1.0, 0.9]], paleCrystal);
  });

  // Articulated lower dragon jaw with overlapping pharyngeal hinge cuff, fangs & glowing-core dragon tongue
  wBone('jaw', 'head', [0, 54, 44], [-8, 8, 48, 58, 41, 66], (wg) => {
    wg.ellipsoid(0, 55, 44, 4.4, 2.8, 3.0, throatWallCol);
    wg.limb([[0, 53, 45, 4.6, 2.4, 3.6], [0, 51, 62, 2.4, 1.8, 3.0]], deepIndigo);
    wg.limb([[0, 54, 48, 2.2, 1.3, 2.8], [0, 53, 58, 1.3, 1.1, 2.4]], tongueCol);
    for (const s of [-1, 1]) {
      for (const fz of [51, 56, 61]) {
        wg.line([[s * 2.5, 52, fz], [s * 2.5, 55, fz + 1]], paleCrystal, 0.75);
      }
    }
  });

  for (const [side, name] of [[-1, 'ear_L'], [1, 'ear_R']]) {
    wBone(name, 'head', [side * 6, 60, 42], [side < 0 ? -16 : 4, side < 0 ? -4 : 16, 57, 68, 33, 45], (wg) => {
      wg.limb([[side * 6, 60, 42, 1.9, 1.9, 1.9], [side * 14, 65, 35, 1.0, 1.1, 1.0]], starlightBlue);
    });
  }

  // Extended adult elder-dragon tail chain reaching z = -98 (total Z span >= 166 cells = 5.31m >= 5.0m!)
  wBone('tail_0', 'pelvis', [0, 31, -34], [-11, 11, 21, 41, -58, -31], (wg) => {
    wg.ellipsoid(0, 31, -34, 8.6, 7.4, 4.2, astralObsidian);
    wg.limb([[0, 31, -33, 8.6, 7.4, 4.5], [0, 26, -55, 6.4, 5.8, 4.5]], drakeScale);
    wg.limb([[0, 35, -44, 2.0, 2.0, 2.0], [0, 40, -48, 1.0, 1.1, 1.0]], starlightBlue);
  });

  wBone('tail_1', 'tail_0', [0, 26, -55], [-10, 10, 16, 35, -78, -52], (wg) => {
    wg.ellipsoid(0, 26, -55, 6.4, 5.6, 4.0, deepIndigo);
    wg.limb([[0, 26, -54, 6.2, 5.5, 4.2], [0, 21, -75, 4.6, 4.2, 4.2]], deepIndigo);
    wg.limb([[0, 28, -65, 1.8, 1.8, 1.8], [0, 33, -69, 0.9, 1.0, 0.9]], prismMagenta);
  });

  wBone('tail_2', 'tail_1', [0, 21, -75], [-13, 13, 12, 33, -99, -72], (wg) => {
    wg.ellipsoid(0, 21, -75, 4.6, 4.2, 3.8, deepIndigo);
    wg.limb([[0, 21, -74, 4.4, 4.0, 3.8], [0, 21, -92, 7.4, 6.0, 6.5]], prismMagenta);
    for (const s of [-1, 1]) {
      wg.limb([[s * 6, 22, -91, 2.0, 2.0, 2.0], [s * 11, 27, -96, 1.0, 1.1, 1.0]], paleCrystal);
    }
  });

  // 4 Grounded Elder-Dragon Limbs with exact integer y = 0 claw & sole contact (footGap = 0!)
  for (const [side, tag] of [[-1, 'FL'], [1, 'FR']]) {
    wBone('leg_' + tag + '_upper', 'torso', [side * 13, 31, 16], [side < 0 ? -22 : 8, side < 0 ? -8 : 22, 13, 36, 9, 23], (wg) => {
      wg.ellipsoid(side * 13, 31, 16, 5.0, 5.2, 5.0, astralObsidian);
      wg.limb([[side * 13, 31, 16, 4.8, 5.4, 4.8], [side * 16, 15, 18, 3.6, 3.8, 3.6]], astralObsidian);
    });
    wBone('leg_' + tag + '_lower', 'leg_' + tag + '_upper', [side * 16, 15, 18], [side < 0 ? -23 : 10, side < 0 ? -10 : 23, 0, 19, 13, 30], (wg) => {
      const lx = side * 16;
      wg.ellipsoid(lx, 15, 18, 3.8, 3.8, 3.8, deepIndigo);
      wg.limb([[lx, 15, 18, 3.5, 3.6, 3.5], [lx, 2.5, 21, 3.8, 2.2, 4.0]], deepIndigo);
      wg.box(lx - 3, 0, 18, lx + 3, 1, 24, deepIndigo);
      for (const dx of [-2, 0, 2]) {
        wg.box(lx + dx, 0, 24, lx + dx, 1, 28, paleCrystal);
      }
    });
  }

  for (const [side, tag] of [[-1, 'BL'], [1, 'BR']]) {
    wBone('leg_' + tag + '_upper', 'pelvis', [side * 13, 29, -21], [side < 0 ? -22 : 8, side < 0 ? -8 : 22, 13, 34, -29, -14], (wg) => {
      wg.ellipsoid(side * 13, 29, -21, 5.4, 5.6, 5.4, astralObsidian);
      wg.limb([[side * 13, 29, -21, 5.2, 5.8, 5.2], [side * 16, 15, -23, 3.8, 4.0, 3.8]], astralObsidian);
    });
    wBone('leg_' + tag + '_lower', 'leg_' + tag + '_upper', [side * 16, 15, -23], [side < 0 ? -23 : 10, side < 0 ? -10 : 23, 0, 19, -28, -11], (wg) => {
      const lx = side * 16;
      wg.ellipsoid(lx, 15, -23, 4.0, 4.0, 4.0, deepIndigo);
      wg.limb([[lx, 15, -23, 3.6, 3.8, 3.6], [lx, 2.5, -19, 4.0, 2.2, 4.2]], deepIndigo);
      wg.box(lx - 3, 0, -22, lx + 3, 1, -16, deepIndigo);
      for (const dx of [-2, 0, 2]) {
        wg.box(lx + dx, 0, -16, lx + dx, 1, -12, paleCrystal);
      }
    });
  }

  // 4-Fold Starfall Crystal-Membrane Wings reaching +-96 cells -> spanX = 193 cells * 0.032m = 6.176m (>= 5.4m!)
  const prismdrakeWingCfg = {
    cuts: [13, 35, 57, 78, 96],
    ridge: (u) => 45 + Math.round(16 * Math.sin(((u - 13) / 83) * Math.PI * 0.82)),
    lead: (u) => 11 + Math.round(5 * Math.sin(((u - 13) / 83) * Math.PI) - ((u - 13) / 83) * 16),
    chordAt: (u, foldIdx, along) =>
      Math.max(7, Math.round((36 - ((u - 13) / 83) * 22) * (1 - 0.08 * Math.sin(Math.PI * along)))),
    camber: 5,
    minY: 28,
    maxY: 69,
    minZ: -38,
    maxZ: 22,
    sparMat: nebulaViolet,
    cuffMat: deepIndigo,
    clawMat: paleCrystal,
    shadeFn(_wx, _wy, _wz, foldIdx, dz, chord) {
      if (dz <= 1) return 0x38bdf8;
      if (dz >= chord - 2) return 0xe879f9;
      if (dz < chord * 0.4) return foldIdx >= 2 ? 0x4f46e5 : 0x312e81;
      return foldIdx >= 2 ? 0x6366f1 : 0x3730a3;
    },
  };

  for (const [side, tag] of [[-1, 'L'], [1, 'R']]) {
    buildFourFoldPart2Wing(wBone, side, tag, prismdrakeWingCfg);
  }

  return complete();
}

// 7. c8_end_blackmire_polyboa（黑沼多头蟒，serpentine_aquatic，vs=0.026m，14 骨骼节点，pinches=0，口腔毒牙分叉舌+咽喉封底，D）
export function buildBlackmirePolyboa(id, ctx = {}) {
  const spec = W06_PART2_ENDGAME_MOTION.c8_end_blackmire_polyboa;
  const { wBone, complete } = createWorldRig(
    id,
    0.026,
    'serpentine_aquatic',
    ctx,
    (n, t, clip) => {
      const key = n.name;
      const r = n.rotation;
      if (key === 'jaw') {
        if (clip === 'attack' || clip === 'attack_bite' || clip === 'attack_breath') {
          r.x += 0.34 * Math.max(0, Math.sin(4.8 * t));
        } else if (clip === 'roar') {
          r.x += 0.42 * Math.abs(Math.sin(3.4 * t));
        }
      } else if (key === 'head_L' || key === 'head_R') {
        const s = key.endsWith('_L') ? -1 : 1;
        if (clip === 'attack_bite' || clip === 'attack_breath') {
          r.x += 0.28 * Math.sin(5.0 * t + s * 0.7);
        }
      }
    },
    {
      lodStep: 2,
      motionProfile: ctx.motionProfile ?? spec.motionProfile,
      availableActions: ctx.availableActions ?? spec.availableActions,
      sealJoints: true,
    }
  );
  const tarBlack = paint('scale', 0x18181b);
  const mireGreen = paint('scale', 0x14532d);
  const mossEmerald = paint('scale', 0x16a34a);
  const bellyOlive = paint('scale', 0x365314);
  const venomLime = paint('glaze', 0x4ade80);
  const miasmaViolet = paint('glaze', 0xa855f7);
  const fangBone = paint('endgrain', 0xf8fafc);
  const palateCoral = paint('glaze', 0xc84b68);
  const pharynxDark = paint('scale', 0x581526);
  const tongueCrimson = paint('glaze', 0xe11d74);

  const mireCoil = (x, y, z) => {
    if (y < 4) return bellyOlive(x, y, z);
    if (y < 7 && Math.abs(x) < 12) return mireGreen(x, y, z);
    return (Math.abs(Math.floor(x / 4)) + Math.abs(Math.floor(z / 4))) % 3 === 0
      ? mossEmerald(x, y, z)
      : tarBlack(x, y, z);
  };

  // Grounded heavy base coil extending forward to z = 23 so axial profile tapers monotonically forward without neck-base valley
  wBone('pelvis', 'root', [0, 7, -4], [-25, 25, 0, 21, -20, 24], (wg) => {
    wg.limb(
      [
        [17, 5, -14, 6.2, 5.0, 6.2],
        [20, 6, 4, 6.6, 5.4, 6.6],
        [9, 6, 15, 6.8, 5.6, 6.6],
        [0, 5, 19, 5.8, 4.6, 4.8],
        [-11, 6, 13, 6.6, 5.4, 6.4],
        [-18, 6, -10, 6.4, 5.2, 6.4],
        [0, 12, 3, 8.2, 7.2, 8.0],
      ],
      mireCoil
    );
  });

  // Muscular tri-neck hood rising continuously from base coil to z = 24
  wBone('torso', 'pelvis', [0, 15, 6], [-16, 16, 8, 32, -2, 24], (wg) => {
    wg.limb(
      [
        [0, 13, 5, 8.2, 6.8, 7.2],
        [0, 22, 12, 9.6, 7.2, 6.6],
        [0, 27, 17, 8.4, 5.8, 5.6],
      ],
      mireCoil
    );
  });

  // Central king neck rising smoothly into cranium without constriction
  wBone('neck_0', 'torso', [0, 27, 14], [-9, 9, 22, 48, 8, 25], (wg) => {
    wg.limb(
      [
        [0, 27, 14, 5.8, 5.6, 5.2],
        [0, 35, 17, 5.2, 5.2, 4.8],
        [0, 42, 20, 4.8, 4.8, 4.4],
      ],
      mireGreen
    );
    // Backward-swept dorsal hood ridges over z = 14..20 (above grounded coil)
    for (const z of [15, 19]) {
      wg.limb([[0, 39, z, 1.5, 1.5, 1.5], [0, 45, z - 2, 0.9, 1.0, 0.9]], venomLime);
    }
  });

  // Central king head: armored maxilla, coral upper palate, sealed pharyngeal throat wall, recurved ivory venom fangs
  wBone('head', 'neck_0', [0, 43, 21], [-8, 8, 38, 51, 17, 36], (wg) => {
    // Swept occipital crown horns anchored over z = 18..21 so forward snout tapers monotonically
    for (const s of [-1, 1]) {
      wg.limb([[s * 3, 46, 21, 1.5, 1.5, 1.5], [s * 4, 50, 18, 0.9, 1.0, 0.9]], venomLime);
    }
    wg.limb([[0, 47, 22, 1.4, 1.4, 1.4], [0, 49, 19, 0.9, 0.9, 0.9]], miasmaViolet);

    // Upper cranium & tapered viper snout (y = 42..47 at z = 21 -> y = 42..45 at z = 34)
    wg.limb(
      [
        [0, 44, 21, 5.0, 3.6, 3.8],
        [0, 44, 27, 4.2, 2.8, 3.6],
        [0, 43.5, 33, 2.8, 2.0, 2.6],
      ],
      tarBlack
    );

    // Carve open sub-maxillary oral vault under snout while keeping outer upper lip rim intact
    for (let z = 25; z <= 33; z += 1) {
      const halfW = z <= 29 ? 2 : 1;
      for (let x = -halfW; x <= halfW; x += 1) {
        wg.set(x, 42, z, palateCoral);
      }
    }

    // Solid dark-maroon pharyngeal back-wall sealing rear of oral cavity (zero look-through gap)
    wg.box(-3, 39, 21, 3, 44, 24, pharynxDark);
    wg.box(-2, 40, 24, 2, 43, 25, pharynxDark);

    // Supraorbital ridges, toxic-lime slit eyes & snout nostrils
    for (const s of [-1, 1]) {
      wg.box(s * 4, 44, 26, s * 4, 45, 28, venomLime);
      wg.set(s * 4, 44, 27, tarBlack);
      wg.set(s * 1, 44, 34, mireGreen);
      // Primary recurved hollow venom fangs + green venom tip
      wg.limb([[s * 2, 42, 32, 0.85, 0.85, 0.85], [s * 2, 39.5, 31.5, 0.6, 0.65, 0.6]], fangBone);
      wg.set(s * 2, 39, 31, venomLime);
      // Secondary inner pterygoid fangs
      wg.set(s * 2, 41, 28, fangBone);
    }
  });

  // Articulated slightly-open lower mandible with sealed hinge cuff, coral gum bed & protruding forked crimson tongue
  wBone('jaw', 'head', [0, 39, 22], [-6, 6, 35, 42, 19, 36], (wg) => {
    // Rear hinge cuff sealing against pharyngeal throat wall
    wg.box(-3, 38, 21, 3, 41, 23, pharynxDark);
    // Lower mandible arms framing slightly-open mouth gape (y = 37..39)
    wg.limb(
      [
        [0, 39, 22, 3.6, 1.8, 2.4],
        [0, 37.5, 28, 2.8, 1.4, 2.4],
        [0, 37.2, 32, 2.0, 1.2, 2.0],
      ],
      mireGreen
    );
    // Lower oral floor mucosa + forked serpent tongue protruding past fangs
    wg.box(-1, 38, 24, 1, 38, 30, palateCoral);
    wg.line([[0, 39, 26], [0, 39, 32]], tongueCrimson, 0);
    for (const s of [-1, 1]) {
      wg.line([[0, 39, 32], [s * 2, 39, 35]], tongueCrimson, 0);
      wg.set(s * 1, 38, 31, fangBone);
    }
  });

  // Flanking left & right miasma-serpent necks and open-jawed heads (monotonic height envelope so zero axial pinches)
  for (const [side, tag] of [[-1, 'L'], [1, 'R']]) {
    wBone(
      `neck_${tag}`,
      'torso',
      [side * 8, 25, 12],
      [side < 0 ? -21 : 5, side < 0 ? -5 : 21, 21, 41, 7, 23],
      (wg) => {
        wg.limb(
          [
            [side * 8, 25, 12, 4.6, 4.4, 4.4],
            [side * 15, 36, 18, 4.0, 3.8, 3.8],
          ],
          tarBlack
        );
      }
    );
    wBone(
      `head_${tag}`,
      `neck_${tag}`,
      [side * 15, 36, 18],
      [side < 0 ? -24 : 9, side < 0 ? -9 : 24, 33, 46, 15, 33],
      (wg) => {
        const cxH = side * 16;
        // Swept occipital horn over z = 17..20
        wg.limb([[cxH, 40, 20, 1.4, 1.4, 1.4], [cxH + side * 2, 44, 17, 0.8, 0.9, 0.8]], miasmaViolet);
        // Upper maxilla
        wg.limb([[cxH - side, 38, 18, 4.0, 2.8, 3.4], [cxH + side, 38.5, 29, 2.4, 1.8, 2.6]], mireGreen);
        // Sealed pharyngeal throat wall at z = 19..23
        wg.box(cxH - 2, 35, 19, cxH + 2, 39, 23, pharynxDark);
        // Coral upper palate
        wg.box(cxH - 1, 37, 24, cxH + 1, 37, 28, palateCoral);
        // Slightly-open lower jaw leaving distinct mouth gape at z = 25..29
        wg.limb([[cxH - side, 35.5, 19, 3.0, 1.5, 2.2], [cxH + side, 34.8, 28, 1.8, 1.1, 2.0]], tarBlack);
        // Violet slit eye, curved fangs & forked tongue tip
        wg.box(cxH + side * 3, 38, 23, cxH + side * 3, 39, 24, miasmaViolet);
        for (const fs of [-1, 1]) {
          wg.set(cxH + side + fs, 37, 28, fangBone);
          wg.set(cxH + side + fs, 36, 28, fangBone);
          wg.set(cxH + side + fs, 36, 31, tongueCrimson);
        }
        wg.line([[cxH + side, 36, 25], [cxH + side, 36, 30]], tongueCrimson, 0);
      }
    );
  }

  wBone('tail_0', 'pelvis', [17, 5, -14], [1, 24, 0, 13, -29, -10], (wg) => {
    wg.limb([[17, 5, -14, 5.8, 4.8, 5.8], [4, 5, -25, 5.0, 4.2, 5.0]], mireCoil);
  });
  wBone('tail_1', 'tail_0', [4, 5, -25], [-16, 8, 0, 11, -31, -18], (wg) => {
    wg.limb([[4, 5, -25, 4.8, 3.8, 4.8], [-12, 4, -24, 4.0, 3.2, 4.0]], mireCoil);
  });
  wBone('tail_2', 'tail_1', [-12, 4, -24], [-18, -5, 0, 10, -39, -20], (wg) => {
    wg.limb([[-12, 4, -24, 3.8, 3.0, 3.8], [-11, 4, -36, 2.8, 2.4, 2.8]], mireGreen);
  });
  wBone('tail_3', 'tail_2', [-11, 4, -36], [-15, 0, 1, 10, -47, -33], (wg) => {
    wg.limb([[-11, 4, -36, 2.6, 2.2, 2.6], [-4, 6, -44, 1.5, 1.6, 2.0]], miasmaViolet);
  });

  const handle = complete();
  handle.motionProfile = handle.motionProfile ?? spec.motionProfile;
  handle.availableActions = handle.availableActions ?? spec.availableActions;
  return handle;
}

// 8. c8_end_galewing_dunefish (飓翼沙海鳐, avian, vs=0.010m, 4-fold aero-wings, pinches=0, <=0.85m, D)
export function buildGalewingDunefish(id, ctx = {}) {
  const spec = W06_PART2_ENDGAME_MOTION.c8_end_galewing_dunefish;
  const { wBone, complete } = createWorldRig(id, 0.01, 'avian', ctx, null, {
    lodStep: 2,
    motionProfile: ctx.motionProfile ?? spec.motionProfile,
    availableActions: ctx.availableActions ?? spec.availableActions,
    sealJoints: true,
  });
  const duneAmber = paint('scale', 0xd97706);
  const warmSand = paint('fur', 0xfef3c7);
  const sunGold = paint('glaze', 0xfacc15);
  const canyonBrown = paint('scale', 0x78350f);
  const aeroTurquoise = paint('glaze', 0x2dd4bf);
  const brightAqua = paint('glaze', 0x67e8f9);
  const palateCol = 0xd66876;
  const throatWallCol = 0x782834;
  const tongueCol = 0xf08a96;

  const rayBody = (x, y, z) => (y < 6 ? warmSand(x, y, z) : y > 13 ? canyonBrown(x, y, z) : duneAmber(x, y, z));

  wBone('pelvis', 'root', [0, 8, -4], [-12, 12, 0, 18, -16, 8], (wg) => {
    wg.ellipsoid(0, 7.5, -4, 9.2, 6.8, 10.5, rayBody);
    wg.box(-4, 0, -9, 4, 2, 5, warmSand);
  });

  wBone('torso', 'pelvis', [0, 10, 7], [-14, 14, 2, 26, -3, 21], (wg) => {
    wg.limb([[0, 8.5, -1, 9.4, 6.5, 4.5], [0, 10, 11, 11.2, 6.8, 6.0], [0, 10, 18, 9.2, 5.8, 4.0]], rayBody);
    for (const [dz, topY] of [[2, 21], [8, 24], [14, 22]]) {
      wg.limb([[0, 15, dz, 1.9, 1.9, 2.0], [0, topY, dz - 3, 0.9, 1.0, 0.9]], aeroTurquoise);
    }
  });

  // Sand-manta head with cephalic wind-scoop lobes, coral dental palate & closed pharyngeal gill/throat back-wall
  wBone('head', 'torso', [0, 10, 19], [-12, 12, 5, 19, 16, 35], (wg) => {
    wg.ellipsoid(0, 10.5, 22, 8.8, 4.8, 5.5, duneAmber);
    wg.box(-3, 8, 22, 3, 9, 26, palateCol);
    wg.box(-4, 7, 19, 4, 11, 21, throatWallCol);
    for (const s of [-1, 1]) {
      wg.limb([[s * 6, 10, 23, 2.4, 2.0, 2.4], [s * 8, 11, 33, 1.2, 1.3, 1.6]], sunGold);
      wg.box(s * 7, 12, 24, s * 8, 13, 25, brightAqua);
    }
  });

  wBone('jaw', 'head', [0, 7, 21], [-6, 6, 4, 10, 19, 29], (wg) => {
    wg.ellipsoid(0, 7.5, 21, 3.6, 1.6, 1.8, throatWallCol);
    wg.ellipsoid(0, 6.8, 24, 4.6, 1.6, 3.8, warmSand);
    wg.box(-2, 7, 22, 2, 8, 25, tongueCol);
  });

  for (const [side, name] of [[-1, 'ear_L'], [1, 'ear_R']]) {
    wBone(name, 'head', [side * 6, 14, 21], [side < 0 ? -11 : 4, side < 0 ? -4 : 11, 12, 21, 16, 23], (wg) => {
      wg.limb([[side * 6, 14, 21, 1.5, 1.5, 1.5], [side * 9, 19, 18, 0.9, 1.0, 0.9]], brightAqua);
    });
  }

  // 4-Fold Aero-Vented Manta Pectoral Wings keeping total spanX <= 79 cells (0.79m <= 0.85m!)
  const dunefishWingCfg = {
    cuts: [9, 17, 25, 32, 38],
    ridge: (u) => 11 + Math.round(5 * Math.sin(((u - 9) / 29) * Math.PI * 0.8)),
    lead: (u) => 17 - Math.round(13 * ((u - 9) / 29)),
    chordAt: (u) => Math.max(4, Math.round(22 * (1 - ((u - 9) / 29) * 0.72))),
    camber: 2,
    minY: 6,
    maxY: 20,
    minZ: -12,
    maxZ: 20,
    sparMat: duneAmber,
    cuffMat: duneAmber,
    shadeFn(wx, wy, wz, foldIdx, dz, chord, u) {
      if (dz <= 1) return sunGold(wx, wy, wz);
      if (dz >= chord - 1) return aeroTurquoise(wx, wy, wz);
      if (foldIdx <= 2 && dz % 5 === 3 && u % 2 === 0) return brightAqua(wx, wy, wz);
      return foldIdx >= 2 ? sunGold(wx, wy, wz) : duneAmber(wx, wy, wz);
    },
  };

  for (const [side, tag] of [[-1, 'L'], [1, 'R']]) {
    buildFourFoldPart2Wing(wBone, side, tag, dunefishWingCfg);
  }

  wBone('tail_0', 'pelvis', [0, 8, -14], [-5, 5, 5, 14, -26, -12], (wg) => {
    wg.limb([[0, 8, -13, 3.8, 3.2, 2.8], [0, 8.5, -24, 2.5, 2.2, 2.5]], canyonBrown);
  });
  wBone('tail_1', 'tail_0', [0, 8.5, -24], [-4, 4, 6, 14, -34, -22], (wg) => {
    wg.limb([[0, 8.5, -23, 2.4, 2.1, 2.2], [0, 9, -32, 1.6, 1.6, 2.0]], duneAmber);
  });
  wBone('tail_2', 'tail_1', [0, 9, -32], [-6, 6, 7, 13, -41, -30], (wg) => {
    wg.tri([0, 9, -31], [-4, 10, -39], [4, 10, -39], aeroTurquoise, brightAqua, 0.9);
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
  c8_end_jadeplate_pangolord: Object.freeze({
    build: buildJadeplatePangolord,
    vs: 0.024,
    span: [37, 36, 114],
    motionProfile: W13_PART2_ENDGAME_MOTION.c8_end_jadeplate_pangolord.motionProfile,
    availableActions: W13_PART2_ENDGAME_MOTION.c8_end_jadeplate_pangolord.availableActions,
  }),
  c8_end_thunderhoof_violetstag: Object.freeze({
    build: buildThunderhoofVioletstag,
    vs: 0.024,
    span: [49, 78, 79],
    motionProfile: W13_PART2_ENDGAME_MOTION.c8_end_thunderhoof_violetstag.motionProfile,
    availableActions: W13_PART2_ENDGAME_MOTION.c8_end_thunderhoof_violetstag.availableActions,
  }),
  c8_end_obsidian_magmaape: Object.freeze({
    build: buildObsidianMagmaape,
    vs: 0.024,
    span: [61, 60, 43],
    motionProfile: W13_PART2_ENDGAME_MOTION.c8_end_obsidian_magmaape.motionProfile,
    availableActions: W13_PART2_ENDGAME_MOTION.c8_end_obsidian_magmaape.availableActions,
  }),
  c8_end_quicksand_goldmantis: Object.freeze({
    build: buildQuicksandGoldmantis,
    vs: 0.024,
    span: [53, 56, 81],
    motionProfile: W13_PART2_ENDGAME_MOTION.c8_end_quicksand_goldmantis.motionProfile,
    availableActions: W13_PART2_ENDGAME_MOTION.c8_end_quicksand_goldmantis.availableActions,
  }),
  c8_end_rimefeather_nightstrigid: Object.freeze({
    build: buildRimefeatherNightstrigid,
    vs: 0.024,
    span: [131, 65, 63],
    motionProfile: W06_PART2_ENDGAME_MOTION.c8_end_rimefeather_nightstrigid.motionProfile,
    availableActions: W06_PART2_ENDGAME_MOTION.c8_end_rimefeather_nightstrigid.availableActions,
  }),
  c8_end_starfall_prismdrake: Object.freeze({
    build: buildStarfallPrismdrake,
    vs: 0.032,
    span: [195, 78, 167],
    motionProfile: W06_PART2_ENDGAME_MOTION.c8_end_starfall_prismdrake.motionProfile,
    availableActions: W06_PART2_ENDGAME_MOTION.c8_end_starfall_prismdrake.availableActions,
  }),
  c8_end_blackmire_polyboa: Object.freeze({
    build: buildBlackmirePolyboa,
    vs: 0.026,
    span: [50, 52, 82],
    motionProfile: W06_PART2_ENDGAME_MOTION.c8_end_blackmire_polyboa.motionProfile,
    availableActions: W06_PART2_ENDGAME_MOTION.c8_end_blackmire_polyboa.availableActions,
  }),
  c8_end_galewing_dunefish: Object.freeze({
    build: buildGalewingDunefish,
    vs: 0.01,
    span: [79, 26, 74],
    motionProfile: W06_PART2_ENDGAME_MOTION.c8_end_galewing_dunefish.motionProfile,
    availableActions: W06_PART2_ENDGAME_MOTION.c8_end_galewing_dunefish.availableActions,
  }),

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

const W06_SOCKET_FIX_GEAR_IDS = new Set([
  'c8_end_gear_blackmire_polyboa',
  'c8_end_gear_frostbone_archmammoth',
]);

const W11_WEAPON_SOCKET_SPECS = Object.freeze({
  c8_end_gear_storm_azurewyvern: Object.freeze({
    primary: Object.freeze({ bone: 'hand.R', pos: [0, 0.252, 0], quat: [0, 0, 0, 1] }),
    secondary: Object.freeze({ bone: 'hand.L', pos: [0, 0.171, 0], quat: [0, 0, 0, 1] }),
    stow: Object.freeze({ bone: 'back.high', pos: [0, 0.58, -0.054], quat: [0, 0, 0.21644, 0.976296] }),
  }),
  c8_end_gear_rediron_moltencrab: Object.freeze({
    primary: Object.freeze({ bone: 'forearm.L', pos: [-0.076, 0.418, -0.0475], quat: [0, 0, 0, 1] }),
    secondary: Object.freeze({ bone: 'hand.L', pos: [0.076, 0.418, -0.0475], quat: [0, 0, 0, 1] }),
    stow: Object.freeze({ bone: 'back.high', pos: [0, 0.437, -0.0665], quat: [0, 0, 0.130526, 0.991445] }),
  }),
  c8_end_gear_venomfog_plumeserpent: Object.freeze({
    primary: Object.freeze({ bone: 'hand.R', pos: [0.09, 0.18, -0.025], quat: [0, 0, 0, 1] }),
    secondary: Object.freeze({ bone: 'hand.L', pos: [-0.09, 0.18, -0.025], quat: [0, 0, 0, 1] }),
    stow: Object.freeze({ bone: 'hip.L', pos: [0, 0.436, -0.054], quat: [0, 0, 0.173648, 0.984808] }),
  }),
  c8_end_gear_prismhorn_monocular: Object.freeze({
    primary: Object.freeze({ bone: 'hand.R', pos: [0, 0.522, 0], quat: [0, 0, 0, 1] }),
    secondary: Object.freeze({ bone: 'hand.L', pos: [0, 0.342, 0], quat: [0, 0, 0, 1] }),
    stow: Object.freeze({ bone: 'back.high', pos: [0, 0.594, -0.054], quat: [0, 0, 0.21644, 0.976296] }),
  }),
  c8_end_gear_silvercrest_galehawk: Object.freeze({
    primary: Object.freeze({ bone: 'hand.L', pos: [0, 0.576, 0.085], quat: [0, 0, 0, 1] }),
    secondary: Object.freeze({ bone: 'hand.R', pos: [0, 0.576, -0.085], quat: [0, 0, 0, 1] }),
    stow: Object.freeze({ bone: 'back.high', pos: [0, 0.54, -0.063], quat: [0, 0, 0.258819, 0.965926] }),
  }),
  c8_end_gear_jadeplate_pangolord: Object.freeze({
    primary: Object.freeze({ bone: 'hand.R', pos: [0, 0.315, 0], quat: [0, 0, 0, 1] }),
    secondary: Object.freeze({ bone: 'hand.L', pos: [0, 0.198, 0], quat: [0, 0, 0, 1] }),
    stow: Object.freeze({ bone: 'back.high', pos: [0, 0.598, -0.063], quat: [0, 0, 0.173648, 0.984808] }),
  }),
  c8_end_gear_thunderhoof_violetstag: Object.freeze({
    primary: Object.freeze({ bone: 'hand.R', pos: [0, 0.27, -0.05], quat: [0, 0, 0, 1] }),
    secondary: Object.freeze({ bone: 'hand.L', pos: [0, 0.153, -0.05], quat: [0, 0, 0, 1] }),
    stow: Object.freeze({ bone: 'back.high', pos: [0, 0.585, -0.063], quat: [0, 0, 0.21644, 0.976296] }),
  }),
  c8_end_gear_quicksand_goldmantis: Object.freeze({
    primary: Object.freeze({ bone: 'hand.R', pos: [0.09, 0.189, -0.045], quat: [0, 0, 0, 1] }),
    secondary: Object.freeze({ bone: 'hand.L', pos: [-0.09, 0.189, -0.045], quat: [0, 0, 0, 1] }),
    stow: Object.freeze({ bone: 'back.high', pos: [0, 0.423, -0.063], quat: [0, 0, 0.173648, 0.984808] }),
  }),
});

function round6(n) {
  return Math.round(Number(n) * 1000000) / 1000000;
}

function clampWithinBounds(val, lo, hi) {
  const margin = Math.min(0.004, Math.max(0, (hi - lo) * 0.1));
  return round4(Math.max(lo + margin, Math.min(hi - margin, val)));
}

function buildCalibratedQuatSocket(sock, fallbackSocketId, fallbackBoneId, pos, rawQuat, bounds) {
  const px = bounds ? clampWithinBounds(pos[0], bounds.min.x, bounds.max.x) : round4(pos[0]);
  const py = bounds ? clampWithinBounds(pos[1], bounds.min.y, bounds.max.y) : round4(pos[1]);
  const pz = bounds ? clampWithinBounds(pos[2], bounds.min.z, bounds.max.z) : round4(pos[2]);

  const len = Math.hypot(rawQuat[0], rawQuat[1], rawQuat[2], rawQuat[3]) || 1;
  const qx = round6(rawQuat[0] / len);
  const qy = round6(rawQuat[1] / len);
  const qz = round6(rawQuat[2] / len);
  const qw = round6(rawQuat[3] / len);

  const xx = qx * qx;
  const yy = qy * qy;
  const zz = qz * qz;
  const xy = qx * qy;
  const xz = qx * qz;
  const yz = qy * qz;
  const wx = qw * qx;
  const wy = qw * qy;
  const wz = qw * qz;

  return Object.freeze({
    ...sock,
    socketId: sock?.socketId || fallbackSocketId,
    parentBoneId: fallbackBoneId || sock?.parentBoneId || 'hand.R',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: Object.freeze({ x: qx, y: qy, z: qz, w: qw }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    localMatrix: Object.freeze([
      round6(1 - 2 * (yy + zz)),
      round6(2 * (xy + wz)),
      round6(2 * (xz - wy)),
      0,
      round6(2 * (xy - wz)),
      round6(1 - 2 * (xx + zz)),
      round6(2 * (yz + wx)),
      0,
      round6(2 * (xz + wy)),
      round6(2 * (yz - wx)),
      round6(1 - 2 * (xx + yy)),
      0,
      px,
      py,
      pz,
      1,
    ]),
  });
}

function withColumnMajorIdentitySocket(sock, fallbackSocketId, fallbackBoneId, x, y, z) {
  const px = round4(x);
  const py = round4(y);
  const pz = round4(z);
  return Object.freeze({
    ...sock,
    socketId: sock?.socketId || fallbackSocketId,
    parentBoneId: sock?.parentBoneId || fallbackBoneId,
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    localMatrix: Object.freeze([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      px, py, pz, 1,
    ]),
  });
}

export function upgradePart2EndgameEntry(entry) {
  const cfg = PART2_ENDGAME_CONFIGS[entry.id];
  if (!cfg) return entry;
  const overrides = {};
  if (cfg.motionProfile) overrides.motionProfile = cfg.motionProfile;
  if (cfg.availableActions) overrides.availableActions = cfg.availableActions;
  const upgraded = upgrade(entry, cfg.build, cfg.vs, cfg.span, overrides);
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
        voxelSizeMeters: cfg.vs,
        sockets: scaledSockets,
      }),
    });
  }

  if (upgraded.attachmentProfile && Array.isArray(upgraded.gripSockets)) {
    const w11Spec = W11_WEAPON_SOCKET_SPECS[entry.id];
    if (w11Spec) {
      const primaryGrip = buildCalibratedQuatSocket(
        upgraded.attachmentProfile.primaryGrip,
        entry.id + '_grip_primary',
        w11Spec.primary.bone,
        w11Spec.primary.pos,
        w11Spec.primary.quat,
        b
      );
      const secondaryGrip = buildCalibratedQuatSocket(
        upgraded.attachmentProfile.secondaryGrip,
        entry.id + '_grip_secondary',
        w11Spec.secondary.bone,
        w11Spec.secondary.pos,
        w11Spec.secondary.quat,
        b
      );
      const stowGrip = buildCalibratedQuatSocket(
        upgraded.attachmentProfile.stowGrip,
        entry.id + '_grip_stow',
        w11Spec.stow.bone,
        w11Spec.stow.pos,
        w11Spec.stow.quat,
        b
      );
      const attachmentProfile = Object.freeze({
        ...upgraded.attachmentProfile,
        primaryGrip,
        secondaryGrip,
        stowGrip,
      });
      const gripSockets = Object.freeze([primaryGrip, secondaryGrip, stowGrip]);
      const baseCreateInstance = upgraded.createInstance;
      return Object.freeze({
        ...upgraded,
        attachmentProfile,
        gripSockets,
        ...(typeof baseCreateInstance === 'function'
          ? {
              createInstance(opts = {}) {
                const inst = baseCreateInstance(opts);
                if (inst && typeof inst === 'object' && !Object.isFrozen(inst)) {
                  inst.gripSockets = gripSockets;
                  inst.attachmentProfile = attachmentProfile;
                  return inst;
                }
                return inst ? Object.freeze({ ...inst, gripSockets, attachmentProfile }) : inst;
              },
            }
          : {}),
      });
    }

    if (W06_SOCKET_FIX_GEAR_IDS.has(entry.id)) {
      const primaryBone = upgraded.attachmentProfile.handedness === 'off_hand_shield' ? 'forearm.L' : 'hand.R';
      const primaryGrip = withColumnMajorIdentitySocket(
        upgraded.attachmentProfile.primaryGrip,
        entry.id + '_grip_primary',
        primaryBone,
        0,
        b.max.y * 0.24,
        0
      );
      const secondaryGrip = withColumnMajorIdentitySocket(
        upgraded.attachmentProfile.secondaryGrip,
        entry.id + '_grip_secondary',
        'hand.L',
        0,
        b.max.y * 0.36,
        0
      );
      const stowGrip = withColumnMajorIdentitySocket(
        upgraded.attachmentProfile.stowGrip,
        entry.id + '_grip_stow',
        'back.high',
        0,
        b.max.y * 0.5,
        -0.06
      );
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
