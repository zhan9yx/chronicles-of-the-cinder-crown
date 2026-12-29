/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p5r_starhusk_mantis_blade.js
 * Phase 5 深井秘层首领遗物微体素精雕：星壳螳螂镰刃（c9_dws_rel_starhusk_mantis_blade）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地玄武岩阶梯展示托架与双叉锻银托爪（y=0 稳固着地，托架底座拱窗经 g.clear() 精准镂空）、
 * 深靛星斑外骨骼捕食前肢股节与象牙骨榫肘节（metallic_forged 锻银锁销 + emissive_rune 星斑光点），
 * 以及自肘节高拱弯垂的弯月锯齿甲壳镰刀刃（外脊深靛星壳 + 内刃半透明星辉晶刃缘 translucent_crystal + 倒勾锯齿刺），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c9_dws_rel_starhusk_mantis_blade';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.4297, 0.3828, 0.1641]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['relic', 'boss_relic', 'monster_part', 'deepwell_secret', 'starhusk_mantis', 'mantis_blade', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'relic',
  subcategory: 'deepwell_boss_relic_mantis_blade',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'stone';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'glass';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶玄武岩托架、锻银卡栓、深靛星斑外骨骼、骨榫、星辉晶刃与星光斑点色板（全整数 RGB）
const PAL = Object.freeze({
  // 玄武岩展示托架
  basaltDeep: 0x14161c,
  basaltDark: 0x222630,
  basaltMid: 0x353b4a,
  basaltEdge: 0x525a6e,
  // 锻银卡栓与关节锁销（metallic_forged）
  silverSpec: 0xdbe6f5,
  silverMid: 0x8a9bb3,
  silverDark: 0x475469,
  // 深靛星斑外骨骼甲壳
  huskAbyss: 0x101329,
  huskIndigo: 0x1c234d,
  huskRoyal: 0x2b3573,
  huskViolet: 0x45357d,
  huskRim: 0x6c63a8,
  // 关节骨榫与锯齿骨刺
  boneIvory: 0xf0e7d8,
  boneWarm: 0xc2b49d,
  // 半透明星辉晶刃缘（translucent_crystal）
  cryIce: 0xc2f2ff,
  cryAzure: 0x59b8ff,
  cryAmethyst: 0x9b6eff,
  // 星斑光点与星辉刃脉（emissive_rune）
  starWhite: 0xf7fbff,
  starCyan: 0x6be8ff,
  starGold: 0xffe27a,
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
 * 构建贴地玄武岩阶梯展示托架与前后双叉锻银托柱（y = 0..22，稳固着地 y = 0）。
 */
function buildBasaltDisplayStand(g, cx, cz) {
  // 1. 两阶斜切玄武岩展台底座（y = 0..7）
  for (let y = 0; y <= 7; y++) {
    const halfX = y <= 3 ? 23 : 20;
    const halfZ = y <= 3 ? 10 : 8;
    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        // 八角斜切边角
        if (Math.abs(dx) + Math.abs(dz) > halfX + halfZ - 5) continue;
        const onRim = Math.abs(dx) >= halfX - 1 || Math.abs(dz) >= halfZ - 1;
        const isStarInlay = y === 7 && Math.abs(dz) <= 1 && (Math.abs(dx) === 0 || Math.abs(dx) === 6 || Math.abs(dx) === 12);
        if (isStarInlay) {
          setV(g, cx + dx, y, cz + dz, (dx === 0) ? PAL.starGold : PAL.starCyan, MAT_EMISSIVE);
        } else if (y === 0) {
          setV(g, cx + dx, y, cz + dz, PAL.basaltDeep, MAT_SOLID);
        } else if (onRim && (y === 3 || y === 7)) {
          setV(g, cx + dx, y, cz + dz, PAL.basaltEdge, MAT_SOLID);
        } else {
          const col = ((Math.abs(dx) + y) % 5 === 0) ? PAL.basaltDark : PAL.basaltMid;
          setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // 2. 展台中央拱形减重镂空窗（用 g.clear() 精准挖空）
  for (let y = 2; y <= 5; y++) {
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        if ((dx * dx) / 30 + ((y - 2) * (y - 2)) / 10 < 1.0) {
          clearV(g, cx + dx, y, cz + dz);
        }
      }
    }
  }

  // 3. 左后托柱（x = cx - 15，y = 7..20，承托螳螂前肢股节根部）与右前托柱（x = cx + 12，y = 7..30，承托镰刃中腹）
  const pillars = [
    { px: cx - 15, yTop: 19, forkH: 4 },
    { px: cx + 13, yTop: 29, forkH: 4 },
  ];
  for (const pil of pillars) {
    for (let y = 7; y <= pil.yTop; y++) {
      const hw = y <= 10 ? 3 : 2;
      const hd = y <= 10 ? 3 : 2;
      for (let ox = -hw; ox <= hw; ox++) {
        for (let oz = -hd; oz <= hd; oz++) {
          if (Math.abs(ox) === hw && Math.abs(oz) === hd) continue;
          const isBand = y === 11 || y === pil.yTop - 1;
          setV(
            g,
            pil.px + ox,
            y,
            cz + oz,
            isBand ? PAL.silverMid : (Math.abs(ox) === hw ? PAL.basaltDark : PAL.basaltMid),
            isBand ? MAT_FORGED : MAT_SOLID,
          );
        }
      }
    }
    // 顶部锻银 U 形托叉（牢牢抱住外骨骼与镰刃）
    for (let y = pil.yTop; y <= pil.yTop + pil.forkH; y++) {
      for (let ox = -2; ox <= 2; ox++) {
        for (let oz = -5; oz <= 5; oz++) {
          const isProng = Math.abs(oz) >= 3;
          const isSeat = y <= pil.yTop + 1;
          if (!isProng && !isSeat) continue;
          const col = (y === pil.yTop + pil.forkH || Math.abs(ox) === 0) ? PAL.silverSpec : PAL.silverDark;
          setV(g, pil.px + ox, y, cz + oz, col, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建深靛星斑外骨骼捕食前肢股节与象牙关节骨榫（x = cx - 23 .. cx - 6, y = 16..44）。
 */
function buildStarhuskFemurAndJoint(g, cx, cz) {
  // 1. 倾斜向上的深靛星斑捕食前肢股节（从 (cx-22, 18) 向上斜升至肘关节 (cx-9, 40)）
  const steps = 80;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const fx = cx - 22 + t * 13.0;
    const fy = 18.0 + t * 22.0 + Math.sin(t * Math.PI) * 2.5;
    const rMain = 3.8 + Math.sin(t * Math.PI) * 2.2;
    const rZ = 3.4 + Math.sin(t * Math.PI) * 1.4;

    const rInt = Math.ceil(rMain) + 1;
    for (let ox = -rInt; ox <= rInt; ox++) {
      for (let oz = -Math.ceil(rZ) - 1; oz <= Math.ceil(rZ) + 1; oz++) {
        const norm = Math.hypot(ox / rMain, oz / rZ);
        if (norm > 1.0) continue;

        const isSegLine = (i % 16 === 0) && norm > 0.78;
        const isStarSpot = norm > 0.80 && (((i * 7 + ox * 13 + oz * 17) & 31) === 3);
        const isRim = ox < -rMain * 0.55 && Math.abs(oz) <= 1.5;

        if (isSegLine) {
          setV(g, fx + ox, fy, cz + oz, PAL.huskAbyss, MAT_SOLID);
        } else if (isStarSpot) {
          setV(g, fx + ox, fy, cz + oz, ((i + ox) & 1) ? PAL.starCyan : PAL.starGold, MAT_EMISSIVE);
        } else if (isRim) {
          setV(g, fx + ox, fy, cz + oz, PAL.huskRim, MAT_FORGED);
        } else {
          const col = (Math.abs(oz) > rZ * 0.55) ? PAL.huskViolet : (ox > 0 ? PAL.huskRoyal : PAL.huskIndigo);
          setV(g, fx + ox, fy, cz + oz, col, MAT_SOLID);
        }
      }
    }

    // 股节内侧（+X 侧）辅助小锯齿刺
    if (t > 0.2 && t < 0.82 && i % 15 === 0) {
      for (let s = 1; s <= 3; s++) {
        setV(g, fx + rMain + s, fy - s * 0.5, cz, s === 3 ? PAL.boneIvory : PAL.boneWarm, MAT_SOLID);
      }
    }
  }

  // 2. 肘部关节骨榫球节与锻银锁销（center = (cx - 8, 41, cz)）
  const jx = cx - 8;
  const jy = 41;
  for (let dx = -5; dx <= 5; dx++) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dz = -5; dz <= 5; dz++) {
        const d = Math.hypot(dx, dy, dz);
        if (d > 4.6) continue;
        // 两侧凸出的锻银关节轴销
        if (Math.abs(dz) >= 3 && Math.hypot(dx, dy) <= 1.8) {
          setV(g, jx + dx, jy + dy, cz + dz, PAL.silverSpec, MAT_FORGED);
        } else if (dy > 2 && d > 3.2) {
          // 关节背侧星壳护甲片
          setV(g, jx + dx, jy + dy, cz + dz, PAL.huskRoyal, MAT_SOLID);
        } else {
          // 象牙骨榫球节
          const col = (d > 3.6) ? PAL.boneIvory : PAL.boneWarm;
          setV(g, jx + dx, jy + dy, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }
}

/**
 * 构建弯月锯齿甲壳镰刀刃与半透明星辉晶刃缘（x = cx - 8 .. cx + 27, y = 20..48）。
 */
function buildCrescentStarhuskScythe(g, cx, cz) {
  // 沿光滑三次贝塞尔曲线勾勒螳螂镰刀主脊：肘节 (cx-8, 42) -> 高拱刀背 -> 弯月下劈尖锋 (cx+26, 21)
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 肘节根 -> 1 弯月镰尖
    const omt = 1 - t;
    const p0 = { x: -8.0, y: 42.0 };
    const p1 = { x: 4.0,  y: 49.0 };
    const p2 = { x: 21.0, y: 42.0 };
    const p3 = { x: 27.0, y: 21.0 };

    const sx = omt * omt * omt * p0.x + 3 * omt * omt * t * p1.x + 3 * omt * t * t * p2.x + t * t * t * p3.x;
    const sy = omt * omt * omt * p0.y + 3 * omt * omt * t * p1.y + 3 * omt * t * t * p2.y + t * t * t * p3.y;

    // 切线与法线（指向外刀背与内凹晶刃）
    const tx = 3 * omt * omt * (p1.x - p0.x) + 6 * omt * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x);
    const ty = 3 * omt * omt * (p1.y - p0.y) + 6 * omt * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y);
    const tLen = Math.hypot(tx, ty) || 1;
    // 外法线（指向上/右外刀背）
    const nx = -ty / tLen;
    const ny = tx / tLen;

    // 刀身总宽（中腹宽厚，尖端锐利收细）
    const outerThick = Math.max(0.8, 3.4 * Math.pow(1 - t, 0.55));
    const innerBladeW = Math.max(0.8, 6.2 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.85) + 1.8 * (1 - t));
    const halfZMax = Math.max(0.7, 3.2 * Math.pow(1 - t, 0.62));

    // 沿法线截面绘制：u > 0 为外背深靛星壳脊，u < 0 为内凹半透明星辉晶刃缘
    const uMin = -Math.ceil(innerBladeW);
    const uMax = Math.ceil(outerThick);
    for (let u = uMin; u <= uMax; u++) {
      // 刃部向内锋锐利变薄（菱形刀刃截面）
      let localHalfZ;
      if (u >= 0) {
        const fOut = u / Math.max(0.8, outerThick);
        localHalfZ = halfZMax * Math.sqrt(Math.max(0.05, 1 - fOut * fOut * 0.78));
      } else {
        const fIn = Math.abs(u) / Math.max(0.8, innerBladeW);
        localHalfZ = halfZMax * (1 - fIn * 0.86);
      }

      const zInt = Math.max(0, Math.round(localHalfZ));
      for (let dz = -zInt; dz <= zInt; dz++) {
        const vx = cx + sx + nx * u;
        const vy = sy + ny * u;
        const vz = cz + dz;

        if (u >= 0) {
          // 外背深靛星斑外骨骼甲壳
          const isBackKeel = u >= outerThick - 0.9 && Math.abs(dz) <= 1;
          const isStarSpeck = Math.abs(dz) === zInt && (((i * 11 + u * 7 + dz * 5) & 31) === 5);
          if (isStarSpeck) {
            setV(g, vx, vy, vz, ((i + u) & 1) ? PAL.starWhite : PAL.starGold, MAT_EMISSIVE);
          } else if (isBackKeel) {
            setV(g, vx, vy, vz, PAL.huskRim, MAT_FORGED);
          } else {
            const col = (u <= 1) ? PAL.huskViolet : ((Math.abs(dz) === zInt) ? PAL.huskRoyal : PAL.huskIndigo);
            setV(g, vx, vy, vz, col, MAT_SOLID);
          }
        } else {
          // 内凹半透明星辉晶刃缘（translucent_crystal + 内部星辉脉纹 emissive_rune）
          const fIn = Math.abs(u) / Math.max(0.8, innerBladeW);
          const isCrystalVein = Math.abs(dz) === 0 && fIn > 0.25 && fIn < 0.65 && (i % 6 === 0);
          if (isCrystalVein || t > 0.92) {
            setV(g, vx, vy, vz, (fIn > 0.45 || t > 0.92) ? PAL.starWhite : PAL.starCyan, MAT_EMISSIVE);
          } else {
            let col = PAL.cryAzure;
            if (fIn > 0.72) col = PAL.cryIce;
            else if (fIn < 0.28) col = PAL.cryAmethyst;
            setV(g, vx, vy, vz, col, MAT_CRYSTAL);
          }
        }
      }
    }

    // 弯月内凹锯齿捕食刺（沿内刃每隔一段伸出倒勾晶刺与骨刺）
    if (t > 0.14 && t < 0.84 && i % 16 === 0) {
      const spineLen = Math.round(3.8 * (1 - t * 0.45));
      for (let k = 1; k <= spineLen; k++) {
        // 倒勾方向：沿 -normal 且略微朝肘部回勾
        const px = cx + sx - nx * (innerBladeW + k * 0.85) - (tx / tLen) * k * 0.45;
        const py = sy - ny * (innerBladeW + k * 0.85) - (ty / tLen) * k * 0.45;
        const col = k === spineLen ? PAL.starWhite : (k === 1 ? PAL.cryAzure : PAL.boneIvory);
        const mat = k === spineLen ? MAT_EMISSIVE : (k === 1 ? MAT_CRYSTAL : MAT_SOLID);
        setV(g, px, py, cz, col, mat);
        if (k <= 2) {
          setV(g, px, py, cz - 1, PAL.cryIce, MAT_CRYSTAL);
          setV(g, px, py, cz + 1, PAL.cryIce, MAT_CRYSTAL);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(64, 58, 40, VS);
  g.materialKeys = [MAT_SOLID];
  g._matIndexByKey = new Map([[MAT_SOLID, 1]]);
  const cx = 31;
  const cz = 20;

  // 1. 玄武岩阶梯展示托架与双叉锻银托柱（y = 0..33）
  buildBasaltDisplayStand(g, cx, cz);

  // 2. 深靛星斑外骨骼捕食前肢股节与象牙关节骨榫（y = 16..45）
  buildStarhuskFemurAndJoint(g, cx, cz);

  // 3. 弯月锯齿甲壳镰刀刃与半透明星辉晶刃缘（y = 20..49）
  buildCrescentStarhuskScythe(g, cx, cz);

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
