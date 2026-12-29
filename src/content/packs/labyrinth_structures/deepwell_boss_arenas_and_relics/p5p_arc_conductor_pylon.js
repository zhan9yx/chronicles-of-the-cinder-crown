/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p5p_arc_conductor_pylon.js
 * Phase 5 深井首领竞技场机关微体素精雕：电弧导能塔柱（c8_dwb_mech_arc_conductor_pylon）
 * 纯硬质微体素精雕（VS = 1/32m，占地约 1.06m × 1.06m，高约 2.28m），无水体/布料/植被。
 * 结构包含：贴地八角玄武岩重基座与四向锻铜接地脚爪（y=0 稳固着地）、前侧导能闸控匣、
 * 三层同心绝缘陶瓷/黑石碟环、盘绕柱身的粗锻紫铜特斯拉导能线圈（内腔经 g.clear() 挖空并透出电弧芯光）、
 * 以及柱顶双叉避雷电极与高能电蓝晶核（metallic_forged + emissive_rune + translucent_crystal），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 32; // 0.03125m/体素
const DEFAULT_ID = 'c8_dwb_mech_arc_conductor_pylon';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([1.0625, 2.2813, 1.0625]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: [
    {
      id: 'arc_conductor_control',
      kind: 'control',
      socket: 'arc_switch',
      at: [0, 0.44, 0.42],
      rotation: [0, 0, 0, 1],
    },
  ],
});

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_mechanism',
  subcategory: 'arc_conductor_pylon',
  sizeM: SIZE_M,
  interactionSockets: [
    {
      id: 'arc_switch',
      kind: 'control',
      approachLocal: { position: { x: 0, y: 0, z: 0.92 }, yawRad: Math.PI },
      contactLocal: { position: { x: 0, y: 0.44, z: 0.42 }, yawRad: Math.PI },
      exitLocal: { position: { x: 0, y: 0, z: 0.92 }, yawRad: Math.PI },
    },
  ],
});

// 材质通道
const MAT_SOLID = 'stone';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_EMISSIVE = 'emissive_rune';
const MAT_CRYSTAL = 'glass';

// 20 阶玄武岩基座、绝缘陶瓷/黑石碟环、粗锻紫铜线圈、避雷电极与电弧蓝白高能核心色板（全整数 RGB）
const PAL = Object.freeze({
  // 八角玄武岩重基座
  basaltDeep: 0x1a1c24,
  basaltDark: 0x2a2d38,
  basaltMid: 0x3e4252,
  basaltLight: 0x575d70,
  // 绝缘陶瓷与黑石碟环
  ceramicBright: 0xe6e0d2,
  ceramicMid: 0xc2b9a7,
  ceramicGroove: 0x857d6e,
  obsidianDisc: 0x16171f,
  // 粗锻紫铜导能线圈与接地脚爪（metallic_forged）
  copperSpec: 0xffb885,
  copperBright: 0xd97845,
  copperMid: 0xa85228,
  copperDark: 0x6b3015,
  // 避雷电极与锻铁箍（metallic_forged）
  steelSpec: 0xe8f0fa,
  steelMid: 0x8d9cb3,
  ironDark: 0x2d323d,
  // 电弧蓝白高能晶核与脉冲电纹（emissive_rune）
  arcWhite: 0xf0ffff,
  arcCyan: 0x66f0ff,
  arcElectric: 0x2499ff,
  arcCobalt: 0x1856c9,
  // 晶体外切面（translucent_crystal）
  crystalAzure: 0x4db8ff,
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

function octDist(dx, dz) {
  return Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
}

/**
 * 构建贴地八角玄武岩重基座、四向粗锻紫铜接地脚爪与前侧电弧闸控匣（y = 0..17，稳固着地 y = 0）。
 */
function buildBasaltBaseAndGroundingClaws(g, cx, cz) {
  // 1. 阶梯八角玄武岩重基座（y = 0..15）
  for (let y = 0; y <= 15; y += 1) {
    let r = 13.0;
    if (y <= 2) r = 13.8;
    else if (y <= 5) r = 12.6;
    else if (y <= 10) r = 11.2;
    else if (y <= 13) r = 9.8;
    else r = 8.4;

    for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
      for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
        const od = octDist(dx, dz);
        if (od > r) continue;

        const isOuter = od > r - 1.4;
        const isIronCollar = (y === 5 || y === 11 || y === 15) && isOuter;
        const isRuneVein = isOuter && y >= 6 && y <= 10 && Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0.9;

        if (isRuneVein) {
          setV(g, cx + dx, y, cz + dz, y === 8 ? PAL.arcCyan : PAL.arcElectric, MAT_EMISSIVE);
        } else if (isIronCollar) {
          setV(g, cx + dx, y, cz + dz, y === 15 ? PAL.copperBright : PAL.ironDark, MAT_FORGED);
        } else {
          const brick = ((Math.floor((dx + 20) / 3) + Math.floor((dz + 20) / 3) + Math.floor(y / 2)) & 1);
          const col = y === 0
            ? PAL.basaltDeep
            : (isOuter ? (brick ? PAL.basaltLight : PAL.basaltMid) : PAL.basaltDark);
          setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // 2. 四向粗锻紫铜接地脚爪（沿 ±X / ±Z 四个正交方向伸展并深深扣紧地面 y = 0..14）
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dxD, dzD] of dirs) {
    const pxD = -dzD;
    const pzD = dxD;
    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14;
      const dist = 7.5 + t * 9.0; // 从 r = 7.5 延伸至 r = 16.5
      const topY = Math.round(14.5 - Math.pow(t, 0.85) * 11.5);
      const botY = t > 0.55 ? 0 : Math.max(0, topY - 4);
      const halfW = t > 0.72 ? 2.4 : 1.8;

      for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w += 1) {
        if (Math.abs(w) > halfW) continue;
        for (let y = botY; y <= topY; y += 1) {
          const vx = cx + dxD * dist + pxD * w;
          const vz = cz + dzD * dist + pzD * w;
          const isCrest = Math.abs(w) === 0 && y === topY;
          const isBolt = t > 0.78 && y === topY && Math.abs(w) <= 1;
          const col = isBolt
            ? PAL.steelSpec
            : (isCrest ? PAL.copperSpec : (y === 0 ? PAL.copperDark : PAL.copperBright));
          setV(g, vx, y, vz, col, isBolt ? MAT_FORGED : MAT_BRASS);
        }
      }
    }
  }

  // 3. 正面（+Z）高压导能闸控匣（y = 10..17, z = cz + 9..cz + 13，与 arc_switch 交互槽对应）
  for (let y = 10; y <= 17; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = 9; dz <= 12; dz += 1) {
        const isFront = dz === 12;
        const isGauge = isFront && Math.abs(dx) <= 1 && y >= 13 && y <= 15;
        const isTrim = Math.abs(dx) === 3 || y === 10 || y === 17;
        if (isGauge) {
          setV(g, cx + dx, y, cz + dz, y === 14 && dx === 0 ? PAL.arcWhite : PAL.arcCyan, MAT_EMISSIVE);
        } else {
          setV(g, cx + dx, y, cz + dz, isTrim ? PAL.copperBright : PAL.ironDark, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建中段导能柱芯、三层同心绝缘陶瓷/黑石碟环与盘绕柱身的粗锻紫铜特斯拉导能线圈（y = 15..52）。
 */
function buildShaftInsulatorsAndTeslaCoil(g, cx, cz) {
  // 1. 中央导能柱芯（y = 15..52，内部经 g.clear() 挖空并沿四向留出电弧芯槽）
  for (let y = 15; y <= 52; y += 1) {
    const ty = (y - 15) / 37;
    const rOut = 5.4 - ty * 1.1;
    for (let dx = -6; dx <= 6; dx += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;
        // 内部竖向高压导管以 g.clear() 挖空，中央留细亮电浆柱
        if (d < rOut - 2.0 && d > 1.2 && y > 17 && y < 50) {
          clearV(g, cx + dx, y, cz + dz);
          continue;
        }
        if (d <= 1.2) {
          setV(g, cx + dx, y, cz + dz, (y & 1) ? PAL.arcWhite : PAL.arcCyan, MAT_EMISSIVE);
          continue;
        }
        // 四向观察透槽：透出内部高压蓝白电弧
        const isSlot = (Math.abs(dx) <= 0.8 || Math.abs(dz) <= 0.8) && (y % 6 >= 2 && y % 6 <= 4);
        if (isSlot) {
          setV(g, cx + dx, y, cz + dz, PAL.arcElectric, MAT_EMISSIVE);
        } else {
          setV(g, cx + dx, y, cz + dz, d > rOut - 1.0 ? PAL.ironDark : PAL.basaltDeep, MAT_FORGED);
        }
      }
    }
  }

  // 2. 三层同心绝缘陶瓷/黑石碟环（自下而上逐层收窄：r = 10.6 / 9.8 / 9.0）
  const discs = [
    { yBase: 21, rOut: 10.6 },
    { yBase: 33, rOut: 9.8 },
    { yBase: 45, rOut: 9.0 },
  ];
  for (const dc of discs) {
    for (let dy = 0; dy <= 3; dy += 1) {
      const y = dc.yBase + dy;
      const curR = dy === 0 ? dc.rOut - 1.2 : (dy === 1 ? dc.rOut : (dy === 2 ? dc.rOut - 0.6 : dc.rOut - 2.0));
      for (let dx = -Math.ceil(curR); dx <= Math.ceil(curR); dx += 1) {
        for (let dz = -Math.ceil(curR); dz <= Math.ceil(curR); dz += 1) {
          const d = Math.hypot(dx, dz);
          if (d > curR || d < 3.6) continue;
          const isOuterSkirt = d > curR - 1.5;
          const isRingGroove = Math.abs(d - (curR - 2.6)) < 0.7;
          if (dy === 0 || dy === 3) {
            // 上下承托黑石绝缘环与紫铜压圈
            const isCopperClamp = d < 5.6;
            setV(g, cx + dx, y, cz + dz, isCopperClamp ? PAL.copperBright : PAL.obsidianDisc, isCopperClamp ? MAT_FORGED : MAT_SOLID);
          } else if (isRingGroove) {
            setV(g, cx + dx, y, cz + dz, PAL.ceramicGroove, MAT_SOLID);
          } else {
            setV(g, cx + dx, y, cz + dz, isOuterSkirt && dy === 2 ? PAL.ceramicBright : PAL.ceramicMid, MAT_SOLID);
          }
        }
      }
    }
  }

  // 3. 盘绕柱身的粗锻紫铜特斯拉导能线圈（螺旋上升 3.5 整圈，y = 16..50，通过四向绝缘支耳与柱芯 6-连通）
  const coilSteps = 220;
  for (let i = 0; i <= coilSteps; i += 1) {
    const t = i / coilSteps;
    const py = 16.5 + t * 33.5;
    const ang = t * Math.PI * 2 * 3.5;
    // 线圈半径略大于柱芯，并在经过绝缘碟环时自然外扩绕过
    const coilR = 6.9 - t * 0.9;
    const px = cx + Math.cos(ang) * coilR;
    const pz = cz + Math.sin(ang) * coilR;

    for (let ox = -1; ox <= 1; ox += 1) {
      for (let oy = -1; oy <= 1; oy += 1) {
        for (let oz = -1; oz <= 1; oz += 1) {
          if (Math.hypot(ox, oy, oz) > 1.35) continue;
          const isSpark = (i % 19 === 0) && oy === 1;
          const col = isSpark
            ? PAL.arcCyan
            : (oy === 1 ? PAL.copperSpec : (oy === -1 ? PAL.copperDark : PAL.copperBright));
          setV(g, px + ox, py + oy, pz + oz, col, isSpark ? MAT_EMISSIVE : MAT_BRASS);
        }
      }
    }

    // 每半圈加一道紫铜支架连接线圈与中央柱芯，保证线圈 100% 6-连通
    if (i % 16 === 0) {
      for (let sr = 3.5; sr <= coilR; sr += 0.8) {
        setV(g, cx + Math.cos(ang) * sr, py, cz + Math.sin(ang) * sr, PAL.copperMid, MAT_BRASS);
      }
    }
  }
}

/**
 * 构建柱顶双叉避雷电极（外展上弯铜钢电弧角）与中央电蓝高压晶核（y = 50..72）。
 */
function buildCrownElectrodesAndArcCore(g, cx, cz) {
  // 1. 柱顶高压聚能铜冠座（y = 50..55）
  for (let y = 50; y <= 55; y += 1) {
    const r = y <= 52 ? 6.4 : (y <= 54 ? 5.2 : 3.4);
    for (let dx = -7; dx <= 7; dx += 1) {
      for (let dz = -7; dz <= 7; dz += 1) {
        const od = octDist(dx, dz);
        if (od > r) continue;
        const isRim = od > r - 1.2;
        const isCoreStem = y >= 54 && od <= 1.8;
        if (isCoreStem) {
          setV(g, cx + dx, y, cz + dz, PAL.arcCyan, MAT_EMISSIVE);
        } else {
          setV(g, cx + dx, y, cz + dz, isRim ? PAL.copperSpec : (y === 52 ? PAL.steelMid : PAL.copperMid), (y === 52 && !isRim) ? MAT_FORGED : MAT_BRASS);
        }
      }
    }
  }

  // 2. 主双叉避雷电极（沿 ±X 方向外展上弯至 y = 71，末端带抛光钢电晕球与尖针）
  for (const side of [-1, 1]) {
    let prevX = cx + side * 4;
    let prevY = 52;
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      // 先优雅外展至 ±10.5，再昂首直指天穹并微内收形成双叉电弧放电间隙
      const px = Math.round(cx + side * (4.0 + Math.sin(t * Math.PI * 0.85) * 6.8 - Math.pow(t, 2.2) * 3.0));
      const py = Math.round(52 + Math.pow(t, 0.92) * 19.0);
      const xMin = Math.min(prevX, px), xMax = Math.max(prevX, px);
      const yMin = Math.min(prevY, py), yMax = Math.max(prevY, py);

      for (let x = xMin; x <= xMax; x += 1) {
        for (let y = yMin; y <= yMax; y += 1) {
          const thick = t < 0.7 ? 1 : 0;
          for (let oz = -thick; oz <= thick; oz += 1) {
            const isTip = t > 0.86;
            const isCoronaRing = i === 12 || i === 20;
            if (isTip) {
              setV(g, x, y, cz + oz, PAL.steelSpec, MAT_FORGED);
            } else if (isCoronaRing) {
              setV(g, x, y, cz + oz, PAL.steelSpec, MAT_FORGED);
              setV(g, x, y, cz + 1, PAL.copperSpec, MAT_FORGED);
              setV(g, x, y, cz - 1, PAL.copperSpec, MAT_FORGED);
            } else {
              setV(g, x, y, cz + oz, oz === 0 ? PAL.copperSpec : PAL.copperMid, MAT_FORGED);
            }
          }
        }
      }
      prevX = px;
      prevY = py;
    }
    // 电极顶端放电电晕球与蓝白火花点
    setV(g, prevX, prevY + 1, cz, PAL.arcWhite, MAT_EMISSIVE);
    setV(g, prevX - side, prevY, cz, PAL.arcCyan, MAT_EMISSIVE);
  }

  // 3. 前后正交辅助短避雷针（±Z，强化 360 度立体轮廓）
  for (const side of [-1, 1]) {
    let prevZ = cz + side * 4;
    let prevY = 52;
    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14;
      const pz = Math.round(cz + side * (4.0 + Math.sin(t * Math.PI * 0.8) * 4.5));
      const py = Math.round(52 + t * 11.0);
      for (let z = Math.min(prevZ, pz); z <= Math.max(prevZ, pz); z += 1) {
        for (let y = Math.min(prevY, py); y <= Math.max(prevY, py); y += 1) {
          setV(g, cx, y, z, t > 0.8 ? PAL.steelSpec : PAL.copperBright, MAT_FORGED);
        }
      }
      prevZ = pz;
      prevY = py;
    }
    setV(g, cx, prevY + 1, prevZ, PAL.arcCyan, MAT_EMISSIVE);
  }

  // 4. 中央高能电蓝高压晶核（y = 55..67，八棱双尖晶体，与底座及侧电极经电弧桥 6-连通）
  const coreY = 61;
  for (let y = 55; y <= 67; y += 1) {
    const ny = (y - coreY) / 6.2;
    const r = Math.max(1.0, 4.4 * (1 - Math.abs(ny) * 0.78));
    for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
      for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
        const od = octDist(dx, dz);
        if (od > r) continue;
        if (od < r * 0.48) {
          setV(g, cx + dx, y, cz + dz, PAL.arcWhite, MAT_EMISSIVE);
        } else if (od < r * 0.78) {
          setV(g, cx + dx, y, cz + dz, PAL.arcCyan, MAT_EMISSIVE);
        } else {
          const isFacet = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0.8;
          setV(g, cx + dx, y, cz + dz, isFacet ? PAL.arcElectric : PAL.crystalAzure, isFacet ? MAT_EMISSIVE : MAT_CRYSTAL);
        }
      }
    }
  }

  // 5. 晶核向左右双叉避雷电极跃迁的锯齿蓝白高压电弧桥（强化“电弧导能”一眼辨识度）
  for (const side of [-1, 1]) {
    let prevY = 62;
    for (let rx = 3; rx <= 10; rx += 1) {
      const curY = 62 + ((rx % 3 === 0) ? 1 : (rx % 3 === 2 ? -1 : 0));
      for (let y = Math.min(prevY, curY); y <= Math.max(prevY, curY); y += 1) {
        setV(g, cx + side * rx, y, cz, (rx & 1) ? PAL.arcWhite : PAL.arcCyan, MAT_EMISSIVE);
      }
      prevY = curY;
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(38, 76, 38, VS);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);
  const cx = 19;
  const cz = 19;

  // 1. 贴地八角玄武岩重基座、四向铜接地脚爪与前侧闸控匣（y = 0..17）
  buildBasaltBaseAndGroundingClaws(g, cx, cz);

  // 2. 导能柱芯、三层同心绝缘陶瓷/黑石碟环与盘绕粗锻紫铜特斯拉导能线圈（y = 15..52）
  buildShaftInsulatorsAndTeslaCoil(g, cx, cz);

  // 3. 柱顶双叉避雷电极与电蓝高压晶核及电弧桥（y = 50..72）
  buildCrownElectrodesAndArcCore(g, cx, cz);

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
