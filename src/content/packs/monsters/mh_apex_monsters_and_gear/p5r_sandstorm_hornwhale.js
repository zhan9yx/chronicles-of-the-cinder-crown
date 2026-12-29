/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p5r_sandstorm_hornwhale.js
 * Phase 5 霸主魔物顶级素材微体素精雕：沙暴角鲸螺旋岩角素材（c7_apex_part_sandstorm_hornwhale）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地锻铜铁箍双托架（y=0 稳固着地）、砂褐鲸颅骨座（后颅腔经 g.clear() 精准挖空）、
 * 霸主级粗长右旋螺旋独角鲸沙岩长角（深雕三头右旋风蚀螺旋深沟、琥珀砂晶簇镶嵌与砂金风纹微光），
 * 善用 metallic_forged、translucent_crystal 与 emissive_rune，经 pruneFloatingVoxels 保证 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c7_apex_part_sandstorm_hornwhale';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.5078, 0.3125, 0.1953]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['monster_part', 'apex_part', 'sandstorm_hornwhale', 'spiral_horn', 'amber_crystal', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  subcategory: 'sandstorm_hornwhale_apex_trophy',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'plaster';
const MAT_FORGED = 'brass';
const MAT_CRYSTAL = 'glass';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶沙岩螺旋角、砂褐鲸颅骨座、琥珀砂晶、砂金风纹微光与锻铜铁箍色板（全整数 RGB）
const PAL = Object.freeze({
  // 沙岩螺旋长角（风蚀浅脊至深沟层次）
  sandTip: 0xf7e6c4,
  sandBright: 0xe3c38a,
  sandMid: 0xc49a5a,
  sandOchre: 0x9e7138,
  sandGroove: 0x6e4a22,
  sandDeep: 0x452c14,
  // 砂褐鲸颅骨座
  skullCream: 0xd9c7a3,
  skullSand: 0xb09872,
  skullBrown: 0x7d6546,
  skullShadow: 0x4d3c29,
  // 琥珀砂晶镶嵌（translucent_crystal）
  amberBright: 0xffc84d,
  amberMid: 0xe08a1e,
  amberDeep: 0x994c0c,
  // 砂金风纹微光（emissive_rune）
  windCore: 0xfff8d6,
  windGold: 0xffd24d,
  // 锻铜与黑铁箍托架（metallic_forged）
  bronzeBright: 0xebb063,
  bronzeMid: 0xb87330,
  bronzeDark: 0x6e3e16,
  ironMid: 0x464a54,
  ironDark: 0x22242b,
});

function setV(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

/**
 * 螺旋岩角中心轴线（自 x = 14, y = 12 起向右上方 ~25 度笔直昂起至 x = 70, y = 39）。
 */
function hornAxis(t, cz) {
  const x = 14.0 + t * 56.0;
  const y = 12.0 + t * 26.8 + Math.sin(t * Math.PI) * 1.2;
  const z = cz;
  return { x, y, z };
}

/**
 * 构建贴地锻铜铁箍托架底座（后颅托盘 + 前支角铜铁叉架 + 底部连接纵梁，稳固着地 y = 0）。
 */
function buildBronzeIronCradle(g, cz) {
  // 1. 底部贯穿锻铁纵梁底座与前后贴地宽脚（y = 0..3）
  for (let x = 8; x <= 48; x += 1) {
    const isRearPad = x >= 8 && x <= 25;
    const isFrontPad = x >= 39 && x <= 48;
    const halfZ = isRearPad ? 11.5 : (isFrontPad ? 8.5 : 4.2);
    for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz += 1) {
      const fz = Math.abs(dz) / halfZ;
      if (fz > 1.0) continue;
      for (let y = 0; y <= 3; y += 1) {
        if (y === 3 && !isRearPad && !isFrontPad && fz > 0.65) continue;
        const isBronzeTrim = (y === 2 || y === 3) && (fz > 0.78 || x === 8 || x === 25 || x === 39 || x === 48);
        const isRivet = y === 3 && (x === 10 || x === 23 || x === 41 || x === 46) && Math.abs(dz) === Math.floor(halfZ * 0.7);
        if (isRivet) {
          setV(g, x, y, cz + dz, PAL.bronzeBright, MAT_FORGED);
        } else if (isBronzeTrim) {
          setV(g, x, y, cz + dz, y === 3 ? PAL.bronzeBright : PAL.bronzeMid, MAT_FORGED);
        } else {
          setV(g, x, y, cz + dz, y === 0 ? PAL.ironDark : PAL.ironMid, MAT_FORGED);
        }
      }
    }
  }

  // 2. 前支角锻铜铁叉托架（x = 41..46，自底座向上承托螺旋岩角中段 y = 3..25）
  const { y: midHornY } = hornAxis((43.5 - 14) / 56, cz);
  for (let y = 3; y <= Math.ceil(midHornY + 2); y += 1) {
    const ty = (y - 3) / Math.max(1, midHornY - 3);
    const isFork = y >= midHornY - 5;
    for (let x = 41; x <= 46; x += 1) {
      if (!isFork) {
        // 下段单柱铁支架带铜加强筋
        const hw = Math.round(3.6 - ty * 1.2);
        for (let dz = -hw; dz <= hw; dz += 1) {
          const isTrim = x === 41 || x === 46 || Math.abs(dz) === hw;
          setV(g, x, y, cz + dz, isTrim ? PAL.bronzeMid : PAL.ironDark, MAT_FORGED);
        }
      } else {
        // 上段 U 形锻铜抱叉承托角身
        const forkSpan = 5.4;
        for (let dz = -Math.ceil(forkSpan); dz <= Math.ceil(forkSpan); dz += 1) {
          const d = Math.hypot(y - midHornY, dz);
          if (d < 3.4 || d > 5.8) continue;
          const isEdge = x === 41 || x === 46 || d > 5.0;
          setV(g, x, y, cz + dz, isEdge ? PAL.bronzeBright : PAL.bronzeDark, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建砂褐鲸颅骨座（x = 6..25, y = 3..24），带风蚀颅嵴、侧鳃翼与后颅腔 g.clear() 挖空。
 */
function buildWhaleSkullSocket(g, cz) {
  for (let x = 6; x <= 25; x += 1) {
    const tx = (x - 6) / 19; // 0 后颅断缘 -> 1 前角根骨环
    const halfZ = 10.8 * (1 - tx * 0.24) + Math.sin(tx * Math.PI) * 2.2;
    const baseY = 3.0 + tx * 2.0;
    const topY = 20.5 + Math.sin(tx * Math.PI * 0.9) * 3.8 + tx * 2.5;
    const midY = (baseY + topY) * 0.5;
    const halfY = (topY - baseY) * 0.5;

    for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz += 1) {
      for (let y = Math.floor(baseY); y <= Math.ceil(topY); y += 1) {
        const nz = dz / halfZ;
        const ny = (y - midY) / Math.max(1, halfY);
        // 鲸颅上宽下收、带双侧骨翼棱的解剖轮廓
        const wingBoost = ny > 0.15 ? 0.14 * Math.sin(ny * Math.PI) : -0.10;
        const norm = Math.pow(Math.abs(nz) / (1 + wingBoost), 2.1) + Math.pow(Math.abs(ny), 2.2);
        if (norm > 1.02) continue;

        const isOuter = norm > 0.76 || x <= 8 || x >= 23;
        if (!isOuter) {
          setV(g, x, y, cz + dz, PAL.skullShadow, MAT_SOLID);
          continue;
        }

        // 颅骨背脊双骨棱与风蚀层纹
        const isDorsalCrest = ny > 0.65 && Math.abs(Math.abs(nz) - 0.35) < 0.14;
        const isStrata = ((x * 2 + y * 3) % 7 === 0);
        const isIronCollar = (x >= 18 && x <= 21) && norm > 0.85;

        if (isIronCollar) {
          const isRim = x === 18 || x === 21;
          const isRuneStud = !isRim && (Math.abs(nz) > 0.88 || ny > 0.88) && ((Math.round(y + dz) & 3) === 0);
          if (isRuneStud) {
            setV(g, x, y, cz + dz, PAL.windGold, MAT_EMISSIVE);
          } else {
            setV(g, x, y, cz + dz, isRim ? PAL.bronzeBright : PAL.bronzeMid, MAT_FORGED);
          }
        } else if (isDorsalCrest) {
          setV(g, x, y, cz + dz, PAL.skullCream, MAT_SOLID);
        } else {
          const col = ny > 0.25
            ? (isStrata ? PAL.skullCream : PAL.skullSand)
            : (isStrata ? PAL.skullShadow : PAL.skullBrown);
          setV(g, x, y, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // 后颅断腔用 g.clear() 精准挖空（增强背视层次，严禁 colorHex = 0）
  for (let x = 6; x <= 11; x += 1) {
    for (let y = 7; y <= 16; y += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d = ((y - 11.5) / 4.2) * ((y - 11.5) / 4.2) + (dz / 4.8) * (dz / 4.8);
        if (d <= 0.75) {
          clearV(g, x, y, cz + dz);
        }
      }
    }
  }
}

/**
 * 雕刻霸主级粗长右旋螺旋独角鲸沙岩长角（三头右旋风蚀深沟 + 琥珀砂晶镶嵌 + 砂金风纹微光）。
 */
function buildRightHandedSpiralHorn(g, cz) {
  // 沿轴线切向量与法平面正交基（x 轴向右上倾斜 ~25.5 度）
  const dxA = 56.0;
  const dyA = 26.8;
  const lenA = Math.hypot(dxA, dyA);
  // 局部横截面基向量：uVec 在 XY 平面垂直于轴线，vVec 沿 Z 轴
  const ux = -dyA / lenA;
  const uy = dxA / lenA;

  const steps = 112;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const { x: ax, y: ay, z: az } = hornAxis(t, cz);

    // 粗壮长角平滑锥度：角根 r = 7.4 -> 角尖 r = 0.65
    const baseR = Math.max(0.65, 7.4 * Math.pow(1 - t * 0.91, 0.84));
    // 右旋螺旋相位（沿前进方向 +轴线 顺时针右旋 3.2 整圈，三头螺旋深沟）
    const spiralPhase = t * Math.PI * 2 * 3.2;

    // 靠近根部与中段各加一道锻铜箍环（中段箍环与前支角叉架精准咬合）
    const isRootBand = t >= 0.14 && t <= 0.19;
    const isMidBand = t >= 0.50 && t <= 0.56;
    const bandBoost = (isRootBand || isMidBand) ? 0.75 : 0;

    const ir = Math.ceil(baseR + bandBoost + 1.5);
    for (let u = -ir; u <= ir; u += 1) {
      for (let v = -ir; v <= ir; v += 1) {
        const ang = Math.atan2(v, u);
        // 三头右旋螺旋深沟：正弦深谷（-0.22*baseR）与风蚀锐脊（+0.12*baseR）
        const fluteWave = Math.sin(3 * ang - spiralPhase);
        const effR = (isRootBand || isMidBand)
          ? baseR + bandBoost
          : baseR * (1 + 0.14 * fluteWave - (fluteWave < -0.55 ? 0.08 : 0));

        const d = Math.hypot(u, v);
        if (d > effR) continue;

        const px = ax + ux * u;
        const py = ay + uy * u;
        const pz = az + v;
        if (py < 1) continue;

        const isSurface = d > effR - 1.35;
        if (!isSurface) {
          setV(g, px, py, pz, PAL.sandDeep, MAT_SOLID);
          continue;
        }

        if (isRootBand || isMidBand) {
          const isEdge = (t >= 0.14 && t <= 0.152) || (t >= 0.178 && t <= 0.19)
            || (t >= 0.50 && t <= 0.512) || (t >= 0.548 && t <= 0.56);
          const isStud = !isEdge && Math.abs(Math.sin(ang * 4)) > 0.92;
          if (isStud) {
            setV(g, px, py, pz, PAL.windGold, MAT_EMISSIVE);
          } else {
            setV(g, px, py, pz, isEdge ? PAL.bronzeBright : (u > 0 ? PAL.bronzeMid : PAL.bronzeDark), MAT_FORGED);
          }
          continue;
        }

        // 螺旋深沟谷底镶嵌砂金风纹微光与琥珀砂晶
        const inDeepGroove = fluteWave < -0.78 && t > 0.06 && t < 0.90;
        const inGrooveSlope = fluteWave < -0.35 && t > 0.05 && t < 0.92;
        const isRidgeCrest = fluteWave > 0.72;
        const isAmberNode = inDeepGroove && ((Math.floor(t * 28) % 3) === 0);

        let col = PAL.sandMid;
        let mat = MAT_SOLID;
        if (t > 0.91) {
          col = PAL.sandTip;
        } else if (isAmberNode) {
          col = ((i & 1) === 0) ? PAL.amberBright : PAL.amberMid;
          mat = MAT_CRYSTAL;
        } else if (inDeepGroove) {
          col = ((i % 4) === 0) ? PAL.windCore : PAL.windGold;
          mat = MAT_EMISSIVE;
        } else if (inGrooveSlope) {
          col = fluteWave < -0.58 ? PAL.sandDeep : PAL.sandGroove;
        } else if (isRidgeCrest) {
          col = u > 0 ? PAL.sandTip : PAL.sandBright;
        } else {
          // 沙岩风蚀条纹
          const grain = ((Math.round(px * 0.7 + py * 0.5 + pz * 0.7) & 3) === 0);
          col = u > 0
            ? (grain ? PAL.sandBright : PAL.sandMid)
            : (grain ? PAL.sandGroove : PAL.sandOchre);
        }

        setV(g, px, py, pz, col, mat);
      }
    }
  }

  // 在角身螺旋深沟沿线嵌出 6 簇微凸的棱面琥珀砂晶（强化轮廓细节与宝石质感）
  const crystalSpots = [
    { t: 0.24, k: 0, h: 3.4, r: 1.7 },
    { t: 0.32, k: 1, h: 3.2, r: 1.6 },
    { t: 0.42, k: 2, h: 3.0, r: 1.5 },
    { t: 0.62, k: 0, h: 2.8, r: 1.4 },
    { t: 0.72, k: 1, h: 2.5, r: 1.3 },
    { t: 0.80, k: 2, h: 2.2, r: 1.1 },
  ];
  for (const cs of crystalSpots) {
    const { x: ax, y: ay, z: az } = hornAxis(cs.t, cz);
    const baseR = 7.4 * Math.pow(1 - cs.t * 0.91, 0.84);
    const spiralPhase = cs.t * Math.PI * 2 * 3.2;
    // 对准三条深沟之一的谷底角度（3*ang - spiralPhase = -PI/2 + 2*k*PI）
    const ang = (spiralPhase - Math.PI * 0.5 + cs.k * Math.PI * 2) / 3;
    const dirU = Math.cos(ang);
    const dirV = Math.sin(ang);

    for (let s = 0; s <= Math.ceil(cs.h * 2); s += 1) {
      const st = s / Math.ceil(cs.h * 2);
      const radOut = Math.max(0.4, baseR * 0.72 + st * cs.h);
      const curR = Math.max(0.5, cs.r * (1 - st * 0.72));
      const cxP = ax + ux * (dirU * radOut);
      const cyP = ay + uy * (dirU * radOut);
      const czP = az + dirV * radOut;

      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oy = -2; oy <= 2; oy += 1) {
          for (let oz = -2; oz <= 2; oz += 1) {
            if (Math.hypot(ox, oy, oz) > curR) continue;
            const col = st > 0.75 ? PAL.windCore : (st > 0.35 ? PAL.amberBright : PAL.amberDeep);
            const mat = st > 0.75 ? MAT_EMISSIVE : MAT_CRYSTAL;
            setV(g, cxP + ox, cyP + oy, czP + oz, col, mat);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(76, 46, 36, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);
  _w7CraftPaint(g, 'plaster');
  const cz = 18;

  // 1. 贴地锻铜铁箍双托架（y = 0..25）
  buildBronzeIronCradle(g, cz);

  // 2. 砂褐鲸颅骨座（x = 6..25，后颅腔挖空）
  buildWhaleSkullSocket(g, cz);

  // 3. 霸主级粗长右旋螺旋独角鲸沙岩长角（风蚀螺旋深沟 + 琥珀砂晶镶嵌 + 砂金风纹微光）
  buildRightHandedSpiralHorn(g, cz);

  // 清除任何非 6-连通悬空残件，确保整体实心落地
  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
  });
}

export const buildVisual = build;

export default {
  id: DEFAULT_ID,
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
};

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}

export const entryId = 'c7_apex_part_sandstorm_hornwhale';
